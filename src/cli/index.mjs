// Zero-dependency Agent-Aware CLI for OverageIndex (DX + AX dual-mode).
// 100% offline deterministic BigInt math; clean JSON on stdout with --json; structured errors on stderr.

import {
  loadPricingSchema,
  loadPackageMeta,
  freshnessMeta,
  runAudit,
  runDrillNewRelic,
  runDrillGrafana,
  runDrillBetterStack,
  buildSchemasReport
} from './shared.mjs';
import { startMcpServer } from '../mcp/server.mjs';

function createStyler({ isTty = Boolean(process.stdout.isTTY), forcePlain = false } = {}) {
  const disabled =
    forcePlain ||
    !isTty ||
    Boolean(process.env.NO_COLOR) ||
    Boolean(process.env.OVERAGEINDEX_NO_TUI);

  const wrap = (code) => (str) => (disabled ? String(str) : `\x1b[${code}m${str}\x1b[0m`);
  return {
    enabled: !disabled,
    accent: wrap('1;34'),   // Blue headers / landmarks
    cmd: wrap('37'),        // Command / flag targets
    pass: wrap('32'),       // Success
    warn: wrap('33'),       // Conditional / warning
    fail: wrap('1;31'),     // Error / overage cliff
    muted: wrap('90'),      // Metadata / defaults
    id: wrap('36'),         // Identifiers / URLs
    bold: wrap('1')
  };
}

// Pad BEFORE applying ANSI color wrappers so column alignment never drifts
function padCell(raw, width, align = 'left') {
  const s = String(raw);
  if (s.length >= width) return s;
  return align === 'right' ? s.padStart(width) : s.padEnd(width);
}

function wantsJson(argv) {
  return argv.includes('--json');
}

function failValidation(schema, message, { hint = null, jsonMode = false } = {}) {
  const meta = freshnessMeta(schema);
  if (jsonMode) {
    process.stderr.write(
      `${JSON.stringify({ ...meta, error: message, code: 'INVALID_ARGUMENT', hint }, null, 2)}\n`
    );
  } else {
    const s = createStyler({ isTty: Boolean(process.stderr.isTTY) });
    process.stderr.write(`${s.fail('Error:')} ${message}\n`);
    if (hint) {
      process.stderr.write(`${s.muted('Hint:')}  ${hint}\n`);
    }
  }
  return 2;
}

function parseFlags(argv, spec) {
  const out = {};
  const seen = new Set();
  const positionals = [];

  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token === '--') {
      positionals.push(...argv.slice(i + 1));
      break;
    }
    if (!token.startsWith('-') || token === '-') {
      positionals.push(token);
      continue;
    }

    let flag = token;
    let inlineVal = null;
    const eqIdx = token.indexOf('=');
    if (eqIdx > 0) {
      flag = token.slice(0, eqIdx);
      inlineVal = token.slice(eqIdx + 1);
    }

    const def = spec[flag];
    if (!def) {
      return { ok: false, error: `Unknown option: ${flag}` };
    }
    if (seen.has(def.key)) {
      return { ok: false, error: `Duplicate option: ${flag}` };
    }
    seen.add(def.key);

    if (def.type === 'boolean') {
      if (inlineVal !== null) {
        return { ok: false, error: `Option ${flag} does not accept a value` };
      }
      out[def.key] = true;
    } else {
      let val = inlineVal;
      if (val === null) {
        if (i + 1 >= argv.length) {
          return { ok: false, error: `Option ${flag} requires a value` };
        }
        val = argv[++i];
      }
      if (val === '') {
        return { ok: false, error: `Option ${flag} requires a non-empty value` };
      }
      out[def.key] = val;
    }
  }

  return { ok: true, flags: out, positionals };
}

function renderRootHelp(schema, pkg) {
  const s = createStyler();
  const meta = freshnessMeta(schema);
  return [
    `${s.accent('OverageIndex')} ${s.muted(`v${pkg.version} · schema ${meta.schemaVersion} · verified ${meta.pricingVerifiedAt} · offline: true`)}`,
    'Deterministic 30-day cloud log bill & incident spike simulator, offline CLI, and local MCP server.',
    '',
    s.accent('Usage:'),
    `  ${s.cmd('overageindex <command> [options]')}`,
    '',
    s.accent('Core Simulation:'),
    `  ${padCell('audit', 24)} Simulate 30-day hot log bills & incident spikes (Datadog, OpenObserve, SigNoz)`,
    '',
    s.accent('Standalone Drills:'),
    `  ${padCell('drill new-relic', 24)} Evaluate New Relic Standard 5-seat cap vs Pro cliff & 5 Full + 1 Core`,
    `  ${padCell('drill grafana', 24)} Evaluate Grafana Cloud DPM amplification (60s -> 15s scrape interval)`,
    `  ${padCell('drill better-stack', 24)} Evaluate Better Stack regional ingest (US/EU/SG) with Unverified boundaries`,
    '',
    s.accent('Reference & Integration:'),
    `  ${padCell('schemas', 24)} Print locked USD rate card, official source URLs, and Unverified boundaries`,
    `  ${padCell('mcp', 24)} Start 100% offline local stdio MCP server (JSON-RPC 2.0, 4 read-only tools)`,
    '',
    s.accent('Global Flags:'),
    `  ${padCell('-h, --help', 24)} Show help for root or any subcommand`,
    `  ${padCell('-V, --version', 24)} Print CLI version, schemaVersion, and pricingVerifiedAt`,
    '',
    s.accent('Examples:'),
    '  overageindex audit --json',
    '  overageindex audit --scenario 03 --markdown',
    '  overageindex audit --baseline-gb 300 --baseline-events-m 300 --commit-m 300 --query-unknown --json',
    '  overageindex drill new-relic --full-users 6 --json',
    '  overageindex mcp',
    '',
    `${s.muted(`schemaVersion: ${meta.schemaVersion} · pricingVerifiedAt: ${meta.pricingVerifiedAt} · verifyUrl: ${meta.verifyUrl} · offline: true`)}`
  ].join('\n');
}

function renderAuditHelp(schema) {
  const s = createStyler();
  const meta = freshnessMeta(schema);
  return [
    `${s.accent('overageindex audit')} — Simulate 30-day hot log bills and incident spikes`,
    '',
    'Compares Datadog Standard Logs, OpenObserve Cloud On-Demand, and SigNoz Cloud Teams in fixed',
    'alphabetical order using exact BigInt rational math. Defaults to Scenario 01 (300 GB / 300M,',
    '24h 5x sync spike). Refuses OpenObserve totals when --query-unknown is set.',
    '',
    s.accent('Options:'),
    `  ${padCell('--scenario <01..12|id>', 30)} Load one of the 12 audited workload presets`,
    `  ${padCell('--baseline-gb <n>', 30)} Baseline 30-day ingested log volume in GB (default: 300)`,
    `  ${padCell('--baseline-events-m <n>', 30)} Baseline 30-day searchable log lines in millions (default: 300)`,
    `  ${padCell('--commit-m <n>', 30)} Locked Datadog monthly commitment in millions (default: 300)`,
    `  ${padCell('--query-gb <n>', 30)} OpenObserve monthly query scan volume in GB (default: 3000)`,
    `  ${padCell('--query-unknown', 30)} Mark OpenObserve query GB unknown (explicitly refuses total/delta)`,
    `  ${padCell('--incident-query-gb <n>', 30)} Override OpenObserve query scan GB during the spike month`,
    `  ${padCell('--incident-query-unknown', 30)} Mark spike-month OpenObserve query GB unknown`,
    `  ${padCell('--spike-hours <n>', 30)} Spike duration in hours within a 720h month (default: 24)`,
    `  ${padCell('--spike-multiplier <n>', 30)} Traffic multiplier during spike >= 1 (default: 5)`,
    `  ${padCell('--spike-mode <mode>', 30)} sync | payload | baseline (default: sync)`,
    `  ${padCell('--json | --markdown | --text', 30)} Output format (default: --text)`,
    `  ${padCell('--share-url', 30)} Include canonical #fragment share URL`,
    `  ${padCell('--round-share', 30)} Round numeric inputs in the #fragment share URL`,
    '',
    s.accent('Examples:'),
    '  overageindex audit --json',
    '  overageindex audit --scenario 02 --text --share-url',
    '  overageindex audit --query-unknown --json',
    '  overageindex audit --spike-hours 72 --spike-multiplier 5 --spike-mode sync --markdown',
    '',
    s.muted(`schemaVersion: ${meta.schemaVersion} · pricingVerifiedAt: ${meta.pricingVerifiedAt} · verifyUrl: ${meta.verifyUrl} · offline: true`)
  ].join('\n');
}

function renderDrillHelp(schema, target = null) {
  const s = createStyler();
  const meta = freshnessMeta(schema);
  if (target === 'new-relic') {
    return [
      `${s.accent('overageindex drill new-relic')} — Evaluate New Relic Standard 5-seat cap vs Pro cliff`,
      '',
      s.accent('Options:'),
      `  ${padCell('--edition <standard|pro>', 30)} Plan tier (default: standard)`,
      `  ${padCell('--full-users <n>', 30)} Full platform user count (default: 5)`,
      `  ${padCell('--core-users <n>', 30)} Core ($49/seat) user count (default: 0)`,
      `  ${padCell('--billing <annual|monthly|payg>', 30)} Highlight a Pro billing cadence`,
      `  ${padCell('--json', 30)} Output deterministic JSON`,
      '',
      s.accent('Examples:'),
      '  overageindex drill new-relic --full-users 6 --json',
      '  overageindex drill new-relic --edition pro --full-users 6 --billing annual --json',
      '  overageindex drill new-relic --full-users 5 --core-users 1',
      '',
      s.muted(`schemaVersion: ${meta.schemaVersion} · pricingVerifiedAt: ${meta.pricingVerifiedAt} · verifyUrl: ${meta.verifyUrl} · offline: true`)
    ].join('\n');
  }
  if (target === 'grafana') {
    return [
      `${s.accent('overageindex drill grafana')} — Evaluate Grafana Cloud scrape-interval DPM multiplier`,
      '',
      s.accent('Options:'),
      `  ${padCell('--active-series <n>', 30)} Active metric series P95 (default: 8000)`,
      `  ${padCell('--scrape-interval <n>', 30)} Prometheus scrape interval in seconds (default: 60)`,
      `  ${padCell('--json', 30)} Output deterministic JSON`,
      '',
      s.accent('Examples:'),
      '  overageindex drill grafana --active-series 8000 --scrape-interval 15 --json',
      '  overageindex drill grafana --active-series 8000 --scrape-interval 60',
      '',
      s.muted(`schemaVersion: ${meta.schemaVersion} · pricingVerifiedAt: ${meta.pricingVerifiedAt} · verifyUrl: ${meta.verifyUrl} · offline: true`)
    ].join('\n');
  }
  if (target === 'better-stack') {
    return [
      `${s.accent('overageindex drill better-stack')} — Evaluate Better Stack regional ingest (US/EU/SG)`,
      '',
      s.accent('Options:'),
      `  ${padCell('--monthly-gb <n>', 30)} Monthly log ingest volume in GB (default: 303; first 3 GB free)`,
      `  ${padCell('--json', 30)} Output deterministic JSON`,
      '',
      s.accent('Examples:'),
      '  overageindex drill better-stack --monthly-gb 303 --json',
      '  overageindex drill better-stack --monthly-gb 1000',
      '',
      s.muted(`schemaVersion: ${meta.schemaVersion} · pricingVerifiedAt: ${meta.pricingVerifiedAt} · verifyUrl: ${meta.verifyUrl} · offline: true`)
    ].join('\n');
  }
  return [
    `${s.accent('overageindex drill <target>')} — Run standalone observability billing cliff drills`,
    '',
    s.accent('Targets:'),
    `  ${padCell('new-relic', 20)} 5 -> 6 Full User seat cliff (Standard cap vs Pro & 5 Full + 1 Core)`,
    `  ${padCell('grafana', 20)} Scrape interval DPM amplification (60s -> 15s)`,
    `  ${padCell('better-stack', 20)} Regional ingest rates (US/EU/SG) with Unverified retention/30d total`,
    '',
    s.accent('Examples:'),
    '  overageindex drill new-relic --full-users 6 --json',
    '  overageindex drill grafana --active-series 8000 --scrape-interval 15 --json',
    '  overageindex drill better-stack --monthly-gb 303 --json',
    '',
    s.muted(`schemaVersion: ${meta.schemaVersion} · pricingVerifiedAt: ${meta.pricingVerifiedAt} · verifyUrl: ${meta.verifyUrl} · offline: true`)
  ].join('\n');
}

function renderSchemasHelp(schema) {
  const s = createStyler();
  const meta = freshnessMeta(schema);
  return [
    `${s.accent('overageindex schemas')} — Inspect locked rate card, source URLs, and Unverified boundaries`,
    '',
    s.accent('Options:'),
    `  ${padCell('--json', 24)} Output full machine-readable schema report as JSON`,
    '',
    s.accent('Examples:'),
    '  overageindex schemas',
    '  overageindex schemas --json',
    '',
    s.muted(`schemaVersion: ${meta.schemaVersion} · pricingVerifiedAt: ${meta.pricingVerifiedAt} · verifyUrl: ${meta.verifyUrl} · offline: true`)
  ].join('\n');
}

function renderMcpHelp(schema) {
  const s = createStyler();
  const meta = freshnessMeta(schema);
  return [
    `${s.accent('overageindex mcp')} — Start 100% offline local stdio MCP server`,
    '',
    'Speaks newline-delimited JSON-RPC 2.0 over stdin/stdout (protocol versions 2024-11-05 & 2025-03-26).',
    'Exposes 4 read-only deterministic tools (audit_log_overage, drill_new_relic_seat_cliff,',
    'drill_grafana_metrics_dpm, get_pricing_schemas) and resource overageindex://pricing-schemas/v1.',
    '',
    s.accent('Examples:'),
    '  overageindex mcp',
    '  npx -y overageindex mcp',
    '',
    s.muted(`schemaVersion: ${meta.schemaVersion} · pricingVerifiedAt: ${meta.pricingVerifiedAt} · verifyUrl: ${meta.verifyUrl} · offline: true`)
  ].join('\n');
}

function renderAuditText(data, { includeShareUrl = false } = {}) {
  const s = createStyler();
  const lines = [];
  lines.push(
    `${s.accent('OverageIndex 30-Day Hot Log Audit')} ${s.muted(`(offline: true · schemaVersion: ${data.schemaVersion} · pricingVerifiedAt: ${data.pricingVerifiedAt})`)}`
  );
  lines.push(
    `Inputs: baseline=${data.inputs.baselineGb} GB / ${data.inputs.baselineEventsM}M events · commit=${data.inputs.commitM}M · query=${data.inputs.queryGb === null ? 'unknown' : `${data.inputs.queryGb} GB`} · spike=${data.inputs.spikeMode} (${data.inputs.spikeHours}h × ${data.inputs.spikeMultiplier}x)`
  );
  lines.push(
    `Incident month: ${data.expanded.incidentGb} GB (+${data.expanded.extraGb} GB) · ${data.expanded.incidentEventsM}M events (+${data.expanded.extraEventsM}M)`
  );
  lines.push('');

  const wVendor = 36;
  const wAmt = 12;
  const wDelta = 12;
  const wStatus = 14;
  lines.push(
    `${s.muted(padCell('Vendor Plan', wVendor))}  ${s.muted(padCell('Baseline', wAmt, 'right'))}  ${s.muted(padCell('Incident', wAmt, 'right'))}  ${s.muted(padCell('Delta', wDelta, 'right'))}  ${s.muted(padCell('Status', wStatus))}`
  );
  lines.push(s.muted('-'.repeat(wVendor + wAmt * 2 + wDelta + wStatus + 8)));

  for (const v of data.vendors) {
    const baseStr = padCell(v.baselineUSD || 'REFUSED', wAmt, 'right');
    const incStr = padCell(v.incidentUSD || 'REFUSED', wAmt, 'right');
    const rawDelta = v.deltaUSD || 'REFUSED';
    const deltaPadded = padCell(rawDelta, wDelta, 'right');
    const deltaCol =
      v.refused
        ? s.warn(deltaPadded)
        : v.indexOverageDeltaCents && v.indexOverageDeltaCents > 0
          ? s.fail(deltaPadded)
          : deltaPadded;
    const statusPadded = padCell(v.status, wStatus);
    const statusCol = v.refused ? s.warn(statusPadded) : s.pass(statusPadded);
    lines.push(`${padCell(v.displayName, wVendor)}  ${baseStr}  ${incStr}  ${deltaCol}  ${statusCol}`);
    if (v.refused && v.refusalReason) {
      lines.push(`  ${s.warn(`↳ ${v.refusalReason}`)}`);
    }
  }

  if (data.datadogDivergence) {
    const d = data.datadogDivergence;
    lines.push('');
    lines.push(
      `${s.accent('Datadog Sync vs Payload Divergence')} (${d.spikeHours}h × ${d.spikeMultiplier}x, +${d.extraGb} GB): ` +
        `Sync ${s.fail(`${d.syncIncidentUSD} (${d.syncDeltaUSD})`)} vs Payload ${d.payloadIncidentUSD} (${d.payloadDeltaUSD}) → ${s.fail(d.syncVsPayloadRatio)}`
    );
  }

  if (includeShareUrl) {
    lines.push('');
    lines.push(`Share URL: ${s.id(data.shareUrl)}`);
  }

  lines.push('');
  lines.push(
    s.muted(
      `schemaVersion: ${data.schemaVersion} | pricingVerifiedAt: ${data.pricingVerifiedAt} | verifyUrl: ${data.verifyUrl} | offline: true`
    )
  );
  lines.push(s.muted(`Disclaimer: ${data.disclaimer}`));
  return lines.join('\n');
}

function renderNewRelicText(data) {
  const s = createStyler();
  const lines = [
    `${s.accent('OverageIndex Drill: New Relic Seat Cliff')} ${s.muted(`(offline: true · schemaVersion: ${data.schemaVersion} · pricingVerifiedAt: ${data.pricingVerifiedAt})`)}`,
    `Edition: ${data.edition} · Full Users: ${data.fullUsers} · Core Users: ${data.coreUsers} · Status: ${data.status}`,
    ''
  ];

  if (data.status === 'over_limit') {
    lines.push(s.fail(`REFUSED (${data.status}): Standard caps at ${data.maxFullUsers} Full Users.`));
    lines.push(data.message);
    lines.push(`Alternative (5 Full + 1 Core): ${data.comparison5Full1CoreUSD}/mo`);
    lines.push(s.muted(`Hint: overageindex drill new-relic --edition pro --full-users ${data.fullUsers} --json`));
  } else if (data.edition === 'standard') {
    lines.push(`Total: ${s.bold(data.totalUSD)}/mo (${data.formulaText})`);
    lines.push(`Reference (5 Full + 1 Core): ${data.comparison5Full1CoreUSD}/mo`);
  } else {
    lines.push('Pro Edition Seat Options:');
    for (const key of ['annual', 'monthly', 'payg']) {
      const opt = data.proOptions[key];
      const mark = data.selectedBilling === key ? ' [selected]' : '';
      lines.push(
        `  ${padCell(opt.label, 38)}  ${padCell(opt.totalUSD, 12, 'right')}/mo  (${opt.deltaVs5StandardUSD} vs 5 Std)${mark}`
      );
    }
    lines.push(`Reference (5 Full + 1 Core): ${data.comparison5Full1CoreUSD}/mo`);
  }

  lines.push('');
  lines.push(
    s.muted(
      `schemaVersion: ${data.schemaVersion} | pricingVerifiedAt: ${data.pricingVerifiedAt} | verifyUrl: ${data.verifyUrl} | offline: true`
    )
  );
  return lines.join('\n');
}

function renderGrafanaText(data) {
  const s = createStyler();
  return [
    `${s.accent('OverageIndex Drill: Grafana Cloud DPM Amplification')} ${s.muted(`(offline: true · schemaVersion: ${data.schemaVersion} · pricingVerifiedAt: ${data.pricingVerifiedAt})`)}`,
    `Active Series: ${data.activeSeries} · Scrape Interval: ${data.scrapeIntervalSec}s (${data.dpmPerSeries} DPM/series)`,
    `Total DPM: ${data.totalDpm} · Billable Series: ${data.billableSeries} · Excess over ${data.includedSeries}: ${data.excessSeries}`,
    `Illustrative First-Tier Overage (${data.firstTierRatePerThousandUSD}/1k): ${Number(data.illustrativeFirstTierCents) > 0 ? s.fail(data.illustrativeFirstTierUSD) : s.pass(data.illustrativeFirstTierUSD)}/mo (excludes ${data.proPlatformFeeUSD} Pro base fee)`,
    `Formula: ${data.formulaText}`,
    '',
    s.muted(
      `schemaVersion: ${data.schemaVersion} | pricingVerifiedAt: ${data.pricingVerifiedAt} | verifyUrl: ${data.verifyUrl} | offline: true`
    )
  ].join('\n');
}

function renderBetterStackText(data) {
  const s = createStyler();
  const lines = [
    `${s.accent('OverageIndex Drill: Better Stack Regional Ingest')} ${s.muted(`(offline: true · schemaVersion: ${data.schemaVersion} · pricingVerifiedAt: ${data.pricingVerifiedAt})`)}`,
    `Volume: ${data.ingestedGb} GB ingested − ${data.freeIngestGb} GB free = ${data.billableIngestGb} GB billable · Status: ${data.status}`,
    ''
  ];
  lines.push(
    `${s.muted(padCell('Region', 18))}  ${s.muted(padCell('Rate/GB', 10, 'right'))}  ${s.muted(padCell('Ingest', 10, 'right'))}  ${s.muted(padCell('Retention', 12))}  ${s.muted(padCell('30d Total', 12))}`
  );
  lines.push(s.muted('-'.repeat(70)));
  for (const r of data.regions) {
    lines.push(
      `${padCell(`${r.label} (${r.code})`, 18)}  ${padCell(r.ingestRateUSD, 10, 'right')}  ${padCell(r.ingestUSD, 10, 'right')}  ${s.warn(padCell(r.retentionStatus, 12))}  ${s.warn(padCell(r.total30dStatus, 12))}`
    );
  }
  lines.push('');
  lines.push(`Boundary: ${data.unverifiedBoundary}`);
  lines.push(
    s.muted(
      `schemaVersion: ${data.schemaVersion} | pricingVerifiedAt: ${data.pricingVerifiedAt} | verifyUrl: ${data.verifyUrl} | offline: true`
    )
  );
  return lines.join('\n');
}

function renderSchemasText(data) {
  const s = createStyler();
  const lines = [
    `${s.accent('OverageIndex Locked Pricing Schema')} ${s.muted(`(offline: true · schemaVersion: ${data.schemaVersion} · pricingVerifiedAt: ${data.pricingVerifiedAt})`)}`,
    `Scope: ${data.scope.billingDays}d (${data.scope.billingHours}h) · ${data.scope.region} ${data.scope.channel} · ${data.scope.retentionDays}d retention · ${data.scope.indexPct}% indexed · ${data.currency}`,
    '',
    s.accent('Main 30-Day Hot Log Plans:')
  ];
  for (const p of data.plans) {
    const rateSummary = p.lines
      .map((l) =>
        l.op === 'linear'
          ? `${l.label}: $${l.rate}/${l.unit}`
          : `${l.label}: $${l.committedRate}/${l.unit} commit, $${l.excessRate}/${l.unit} excess`
      )
      .join(' | ');
    const floor = p.total.op === 'floorSpend' ? ` (min $${p.total.minimumUSD}/mo)` : '';
    lines.push(`  - ${p.displayName}: ${rateSummary}${floor}`);
  }
  lines.push('', s.accent('Unverified & Excluded Boundaries:'));
  for (const b of data.unverifiedBoundaries) {
    lines.push(`  - ${b.vendor} (${b.status}): ${b.boundary} — ${b.reason}`);
  }
  lines.push('', s.accent(`Official Public Sources (${Object.keys(data.sources).length}):`));
  for (const [id, src] of Object.entries(data.sources)) {
    lines.push(`  - [${id}] ${src.vendor}: ${src.url} (checked ${src.checkedAt})`);
  }
  lines.push(
    '',
    s.muted(
      `schemaVersion: ${data.schemaVersion} | pricingVerifiedAt: ${data.pricingVerifiedAt} | verifyUrl: ${data.verifyUrl} | offline: true`
    )
  );
  return lines.join('\n');
}

export async function runCli(argv) {
  const schema = loadPricingSchema();
  const pkg = loadPackageMeta();
  const jsonMode = wantsJson(argv);

  if (argv.length === 0 || argv[0] === '--help' || argv[0] === '-h' || argv[0] === 'help') {
    process.stdout.write(`${renderRootHelp(schema, pkg)}\n`);
    return 0;
  }

  if (argv[0] === '--version' || argv[0] === '-V' || argv[0] === '-v') {
    const versionPayload = {
      name: pkg.name,
      version: pkg.version,
      ...freshnessMeta(schema)
    };
    if (argv.includes('--json')) {
      process.stdout.write(`${JSON.stringify(versionPayload, null, 2)}\n`);
    } else {
      process.stdout.write(
        `${pkg.name} ${pkg.version} (schemaVersion: ${versionPayload.schemaVersion}, pricingVerifiedAt: ${versionPayload.pricingVerifiedAt}, verifyUrl: ${versionPayload.verifyUrl}, offline: true)\n`
      );
    }
    return 0;
  }

  const [cmd, ...rest] = argv;

  if (cmd === 'audit') {
    if (rest.includes('--help') || rest.includes('-h')) {
      process.stdout.write(`${renderAuditHelp(schema)}\n`);
      return 0;
    }
    const parsed = parseFlags(rest, {
      '--scenario': { key: 'scenario', type: 'value' },
      '--baseline-gb': { key: 'baselineGb', type: 'value' },
      '--baseline-events-m': { key: 'baselineEventsM', type: 'value' },
      '--commit-m': { key: 'commitM', type: 'value' },
      '--query-gb': { key: 'queryGb', type: 'value' },
      '--query-unknown': { key: 'queryUnknown', type: 'boolean' },
      '--incident-query-gb': { key: 'incidentQueryGb', type: 'value' },
      '--incident-query-unknown': { key: 'incidentQueryUnknown', type: 'boolean' },
      '--spike-hours': { key: 'spikeHours', type: 'value' },
      '--spike-multiplier': { key: 'spikeMultiplier', type: 'value' },
      '--spike-mode': { key: 'spikeMode', type: 'value' },
      '--json': { key: 'json', type: 'boolean' },
      '--markdown': { key: 'markdown', type: 'boolean' },
      '--text': { key: 'text', type: 'boolean' },
      '--share-url': { key: 'shareUrl', type: 'boolean' },
      '--round-share': { key: 'roundShare', type: 'boolean' }
    });
    if (!parsed.ok) {
      return failValidation(schema, parsed.error, {
        hint: 'overageindex audit --help',
        jsonMode
      });
    }
    if (parsed.positionals.length > 0) {
      return failValidation(schema, `Unexpected positional argument(s): ${parsed.positionals.join(' ')}`, {
        hint: 'overageindex audit --help',
        jsonMode
      });
    }

    const f = parsed.flags;
    const formats = [f.json, f.markdown, f.text].filter(Boolean).length;
    if (formats > 1) {
      return failValidation(schema, 'Options --json, --markdown, and --text are mutually exclusive', {
        hint: 'overageindex audit --json',
        jsonMode
      });
    }
    if (f.queryUnknown && f.queryGb !== undefined) {
      return failValidation(schema, 'Options --query-gb and --query-unknown cannot be used together', {
        hint: 'overageindex audit --query-unknown --json',
        jsonMode
      });
    }
    if (f.incidentQueryUnknown && f.incidentQueryGb !== undefined) {
      return failValidation(
        schema,
        'Options --incident-query-gb and --incident-query-unknown cannot be used together',
        {
          hint: 'overageindex audit --incident-query-unknown --json',
          jsonMode
        }
      );
    }

    const auditOpts = {
      scenario: f.scenario,
      baselineGb: f.baselineGb,
      baselineEventsM: f.baselineEventsM,
      commitM: f.commitM,
      queryGb: f.queryUnknown ? null : f.queryGb,
      incidentQueryGb: f.incidentQueryUnknown ? null : f.incidentQueryGb,
      spikeHours: f.spikeHours,
      spikeMultiplier: f.spikeMultiplier,
      spikeMode: f.spikeMode,
      roundShare: Boolean(f.roundShare)
    };

    const res = runAudit(schema, auditOpts, { defaultQueryUnknown: false });
    if (!res.ok) {
      return failValidation(schema, res.errors.join('; '), {
        hint: 'overageindex audit --help',
        jsonMode
      });
    }

    if (f.json) {
      process.stdout.write(`${JSON.stringify(res.data, null, 2)}\n`);
    } else if (f.markdown) {
      process.stdout.write(`${res.data.markdown}\n`);
    } else {
      process.stdout.write(`${renderAuditText(res.data, { includeShareUrl: Boolean(f.shareUrl) })}\n`);
    }
    return 0;
  }

  if (cmd === 'drill') {
    if (rest.length === 0 || rest[0] === '--help' || rest[0] === '-h') {
      process.stdout.write(`${renderDrillHelp(schema)}\n`);
      return 0;
    }
    const [target, ...drillRest] = rest;

    if (target === 'new-relic') {
      if (drillRest.includes('--help') || drillRest.includes('-h')) {
        process.stdout.write(`${renderDrillHelp(schema, 'new-relic')}\n`);
        return 0;
      }
      const parsed = parseFlags(drillRest, {
        '--edition': { key: 'edition', type: 'value' },
        '--full-users': { key: 'fullUsers', type: 'value' },
        '--core-users': { key: 'coreUsers', type: 'value' },
        '--billing': { key: 'billing', type: 'value' },
        '--json': { key: 'json', type: 'boolean' }
      });
      if (!parsed.ok || parsed.positionals.length > 0) {
        return failValidation(
          schema,
          parsed.ok ? `Unexpected argument(s): ${parsed.positionals.join(' ')}` : parsed.error,
          { hint: 'overageindex drill new-relic --help', jsonMode }
        );
      }
      const res = runDrillNewRelic(schema, parsed.flags);
      if (!res.ok) {
        return failValidation(schema, res.errors.join('; '), {
          hint: 'overageindex drill new-relic --edition standard --full-users 6 --json',
          jsonMode
        });
      }
      process.stdout.write(
        parsed.flags.json ? `${JSON.stringify(res.data, null, 2)}\n` : `${renderNewRelicText(res.data)}\n`
      );
      return 0;
    }

    if (target === 'grafana') {
      if (drillRest.includes('--help') || drillRest.includes('-h')) {
        process.stdout.write(`${renderDrillHelp(schema, 'grafana')}\n`);
        return 0;
      }
      const parsed = parseFlags(drillRest, {
        '--active-series': { key: 'activeSeries', type: 'value' },
        '--scrape-interval': { key: 'scrapeIntervalSec', type: 'value' },
        '--json': { key: 'json', type: 'boolean' }
      });
      if (!parsed.ok || parsed.positionals.length > 0) {
        return failValidation(
          schema,
          parsed.ok ? `Unexpected argument(s): ${parsed.positionals.join(' ')}` : parsed.error,
          { hint: 'overageindex drill grafana --help', jsonMode }
        );
      }
      const res = runDrillGrafana(schema, parsed.flags);
      if (!res.ok) {
        return failValidation(schema, res.errors.join('; '), {
          hint: 'overageindex drill grafana --active-series 8000 --scrape-interval 15 --json',
          jsonMode
        });
      }
      process.stdout.write(
        parsed.flags.json ? `${JSON.stringify(res.data, null, 2)}\n` : `${renderGrafanaText(res.data)}\n`
      );
      return 0;
    }

    if (target === 'better-stack') {
      if (drillRest.includes('--help') || drillRest.includes('-h')) {
        process.stdout.write(`${renderDrillHelp(schema, 'better-stack')}\n`);
        return 0;
      }
      const parsed = parseFlags(drillRest, {
        '--monthly-gb': { key: 'monthlyGb', type: 'value' },
        '--json': { key: 'json', type: 'boolean' }
      });
      if (!parsed.ok || parsed.positionals.length > 0) {
        return failValidation(
          schema,
          parsed.ok ? `Unexpected argument(s): ${parsed.positionals.join(' ')}` : parsed.error,
          { hint: 'overageindex drill better-stack --help', jsonMode }
        );
      }
      const res = runDrillBetterStack(schema, parsed.flags);
      if (!res.ok) {
        return failValidation(schema, res.errors.join('; '), {
          hint: 'overageindex drill better-stack --monthly-gb 303 --json',
          jsonMode
        });
      }
      process.stdout.write(
        parsed.flags.json ? `${JSON.stringify(res.data, null, 2)}\n` : `${renderBetterStackText(res.data)}\n`
      );
      return 0;
    }

    return failValidation(schema, `Unknown drill target: "${target}". Expected new-relic, grafana, or better-stack`, {
      hint: 'overageindex drill --help',
      jsonMode
    });
  }

  if (cmd === 'schemas') {
    if (rest.includes('--help') || rest.includes('-h')) {
      process.stdout.write(`${renderSchemasHelp(schema)}\n`);
      return 0;
    }
    const parsed = parseFlags(rest, {
      '--json': { key: 'json', type: 'boolean' }
    });
    if (!parsed.ok || parsed.positionals.length > 0) {
      return failValidation(
        schema,
        parsed.ok ? `Unexpected argument(s): ${parsed.positionals.join(' ')}` : parsed.error,
        { hint: 'overageindex schemas --help', jsonMode }
      );
    }
    const report = buildSchemasReport(schema);
    if (!report.ok) {
      return failValidation(schema, report.errors.join('; '), { jsonMode });
    }
    process.stdout.write(
      parsed.flags.json ? `${JSON.stringify(report.data, null, 2)}\n` : `${renderSchemasText(report.data)}\n`
    );
    return 0;
  }

  if (cmd === 'mcp') {
    if (rest.includes('--help') || rest.includes('-h')) {
      process.stdout.write(`${renderMcpHelp(schema)}\n`);
      return 0;
    }
    if (rest.length > 0) {
      return failValidation(schema, `Unexpected option(s) for mcp: ${rest.join(' ')}`, {
        hint: 'overageindex mcp',
        jsonMode
      });
    }
    return await startMcpServer();
  }

  return failValidation(schema, `Unknown command: "${cmd}"`, {
    hint: 'overageindex --help',
    jsonMode
  });
}
