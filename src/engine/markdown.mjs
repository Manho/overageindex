import { LEGAL_DISCLAIMER } from './core.mjs';

export function buildMarkdownReconciliation(sim, schema, opts = {}) {
  const { includeSources = true } = opts;
  if (!sim || !sim.ok) {
    return '# OverageIndex Reconciliation Sheet\n\nScenario is invalid and cannot be exported.';
  }

  const inp = sim.inputs;
  const exp = sim.expanded;
  const qBaseText = inp.queryGB === null ? 'Unknown (refused)' : `${inp.queryGB.formatNumber(2)} GB`;
  const qIncText = exp.incident.queryGB === null ? 'Unknown (refused)' : `${exp.incident.queryGB.formatNumber(2)} GB`;
  const modeLabel =
    inp.spikeMode === 'baseline'
      ? 'Baseline (no incident spike)'
      : inp.spikeMode === 'sync'
        ? `${inp.spikeWindowHours.formatNumber(0)}h ${inp.spikeFactor.formatNumber(2)}x spike (events scale synchronously)`
        : `${inp.spikeWindowHours.formatNumber(0)}h ${inp.spikeFactor.formatNumber(2)}x spike (larger payload bytes only, event count fixed)`;

  const lines = [];
  lines.push('# OverageIndex — 30-Day Hot Log Reconciliation Sheet');
  lines.push('');
  lines.push(`- **Status**: Synthetic Example · Public List Prices · Verified ${sim.verifiedAt}`);
  lines.push(`- **Schema Revision**: \`${sim.revision}\` (Engine v${sim.engine})`);
  lines.push(`- **Scope**: ${sim.scope.billingDays}-day period (${sim.scope.billingHours}h) · ${sim.scope.region} · ${sim.scope.channel} · ${sim.scope.retentionDays}d retention · ${sim.scope.indexPct}% indexed · ${sim.currency}`);
  lines.push(`- **Baseline Inputs**: Ingest = \`${inp.ingestedGB.formatNumber(2)} GB\`, Indexed Events = \`${inp.indexedM.formatNumber(2)}M\`, Locked Datadog Commitment = \`${inp.committedM.formatNumber(2)}M\`, OpenObserve Query Scan = \`${qBaseText}\``);
  lines.push(`- **Incident Scenario**: ${modeLabel} → Ingest = \`${exp.incident.ingestedGB.formatNumber(2)} GB\` (+${exp.delta.extraGB.formatNumber(2)} GB), Indexed Events = \`${exp.incident.indexedM.formatNumber(2)}M\` (+${exp.delta.extraIndexedM.formatNumber(2)}M), Locked Commitment = \`${exp.incident.committedM.formatNumber(2)}M\` (unchanged), Query Scan = \`${qIncText}\``);
  lines.push('');
  lines.push('## Main 30-Day Hot Log Comparison (Fixed Alphabetical Order)');
  lines.push('');
  lines.push('| Vendor Plan | Baseline (30d) | Incident Month (30d) | Incident Delta | Status | Formula (Incident) |');
  lines.push('|---|---:|---:|---:|---|---|');

  const referencedIds = new Set();

  for (const row of sim.rows) {
    for (const l of row.incident.lines) {
      for (const r of l.refs) referencedIds.add(r);
    }
    for (const r of row.incident.refs) referencedIds.add(r);

    const baseStr = row.baseline.total !== null ? row.baseline.total.formatUSD() : 'Partial / Refused';
    const incStr = row.incident.total !== null ? row.incident.total.formatUSD() : 'Partial / Refused';
    const deltaStr = row.delta !== null ? row.delta.formatUSD({ signed: true }) : 'Refused';
    const formulaSummary = row.incident.lines.map((l) => `${l.label}: ${l.formulaText}`).join('; ');
    lines.push(`| ${row.displayName} | ${baseStr} | ${incStr} | ${deltaStr} | \`${row.status}\` | ${formulaSummary} |`);
  }

  lines.push('');
  lines.push('## Exclusions & Assumptions');
  lines.push('');
  lines.push('- Public list prices only; excludes private enterprise discounts, committed spend credits, taxes, egress fees, migration labor, and unlisted signals (hosts, containers, metrics, APM traces).');
  lines.push('- Equal billable ingest GB across vendors is an explicit modeling assumption; vendor compression and metering points differ.');
  lines.push('- Datadog monthly commitment remains locked across incident toggles and is never auto-recontracted.');
  lines.push('- SigNoz $49/mo minimum spend applies to standalone logs-only accounts; existing multi-signal accounts incur incremental spend only.');
  lines.push('- OpenObserve requires explicit query scan GB; when unknown, only ingestion is shown and totals/deltas are refused.');

  if (includeSources && schema && schema.sources) {
    lines.push('');
    lines.push('## Official Public Sources');
    lines.push('');
    for (const id of [...referencedIds].sort()) {
      const src = schema.sources[id];
      if (!src) continue;
      lines.push(`- **${src.vendor}** (${id}, verified ${src.checkedAt}): ${src.section} — ${src.url}`);
    }
  }

  lines.push('');
  lines.push('## Disclaimer');
  lines.push('');
  lines.push(`> ${LEGAL_DISCLAIMER}`);
  lines.push('');
  lines.push('Offline recomputation: `node scripts/recompute.mjs` · Canonical URL: https://overageindex.com/');
  return lines.join('\n');
}
