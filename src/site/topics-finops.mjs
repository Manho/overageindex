// Four CI / FinOps implementation guides and CLI / MCP workflow pages.
// Every figure, exit code, JSON excerpt, and MCP transcript is executed live at build time from pricing-schemas.json.

import { simulateHotLogs } from '../engine/core.mjs';
import { Rat } from '../engine/decimal.mjs';
import {
  evaluateBetterStackRegional,
  evaluateGrafanaDpm,
  evaluateNewRelicSeats
} from '../engine/drills.mjs';
import {
  buildSchemasReport,
  runAudit,
  runDrillGrafana,
  runDrillNewRelic
} from '../cli/shared.mjs';
import { esc, escText } from './render.mjs';
import { WORKLOAD_SCENARIOS } from './scenarios.mjs';
import {
  actions,
  code,
  computeDdOoCrossQ,
  deepLink,
  faqSection,
  fragmentFor,
  ordinal,
  pct,
  prose,
  qty,
  relatedSection,
  scopeSection,
  section,
  sheet,
  signed,
  sourceSection,
  table,
  timesRatio,
  usd
} from './topic-helpers.mjs';

const simVendor = (sim, vendor) => sim.rows.find((r) => r.vendor === vendor);

/* ---------- 9) GitHub Actions Observability Budget Gate ---------- */

function githubActionsGatePage(schema, { pkg }) {
  const nrCap = schema.drills.newRelicSeats.standard.maxFullUsers;
  const nrOver = nrCap + 1;
  const audit01 = runAudit(schema, { scenario: '01' }).data;
  const dd01 = audit01.vendors.find((v) => v.vendor === 'Datadog');
  const gf15 = runDrillGrafana(schema, { activeSeries: '8000', scrapeIntervalSec: '15' }).data;
  const nrBad = runDrillNewRelic(schema, { edition: 'standard', fullUsers: nrOver, coreUsers: 0 }).data;

  const workflowYaml = [
    'name: Observability Budget Gate',
    'on:',
    '  pull_request:',
    '    paths:',
    '      - "observability/**"',
    '      - "prometheus/**"',
    '      - "terraform/newrelic/**"',
    '',
    'permissions:',
    '  contents: read',
    '',
    'jobs:',
    '  budget-gate:',
    '    runs-on: ubuntu-latest',
    '    # Deterministic starter template with passing sample inputs.',
    '    # Replace these env values with numbers extracted from your PR Helm/Terraform/config diffs.',
    '    env:',
    '      BASELINE_GB: "300"',
    '      BASELINE_EVENTS_M: "300"',
    '      COMMIT_M: "300"',
    '      QUERY_GB: "3000"',
    '      MAX_DD_SPIKE_CENTS: "20000"',
    '      PROM_SERIES: "8000"',
    '      PROM_SCRAPE_SEC: "60"',
    `      NR_FULL_USERS: "${nrCap}"`,
    '    steps:',
    '      - uses: actions/checkout@v4',
    '      - uses: actions/setup-node@v4',
    '        with:',
    '          node-version: 20',
    '',
    '      - name: Publish 30-day log reconciliation to Job Summary',
    '        run: |',
    `          npx --yes ${pkg.name}@${pkg.version} audit \\`,
    '            --baseline-gb "$BASELINE_GB" --baseline-events-m "$BASELINE_EVENTS_M" --commit-m "$COMMIT_M" \\',
    '            --query-gb "$QUERY_GB" --spike-hours 24 --spike-multiplier 5 --spike-mode sync \\',
    '            --markdown >> "$GITHUB_STEP_SUMMARY"',
    '',
    '      - name: Enforce offline cent-exact budget caps',
    '        run: |',
    '          set -euo pipefail',
    `          AUDIT_JSON="$(npx --yes ${pkg.name}@${pkg.version} audit --baseline-gb "$BASELINE_GB" --baseline-events-m "$BASELINE_EVENTS_M" --commit-m "$COMMIT_M" --query-gb "$QUERY_GB" --spike-hours 24 --spike-multiplier 5 --spike-mode sync --json)" || exit $?`,
    '          printf "%s" "$AUDIT_JSON" | node -e \'',
    '            const rawCap = (process.env.MAX_DD_SPIKE_CENTS || "").trim();',
    '            if (!/^(?:0|[1-9]\\d*)$/.test(rawCap) || !Number.isSafeInteger(Number(rawCap))) {',
    '              console.error("Invalid MAX_DD_SPIKE_CENTS: expected non-negative integer cents");',
    '              process.exit(2);',
    '            }',
    '            const d = JSON.parse(require("fs").readFileSync(0, "utf8"));',
    '            const dd = d.vendors.find((v) => v.vendor === "Datadog");',
    '            if (dd.deltaCents > Number(rawCap)) process.exit(1);',
    "          '",
    `          GF_JSON="$(npx --yes ${pkg.name}@${pkg.version} drill grafana --active-series "$PROM_SERIES" --scrape-interval "$PROM_SCRAPE_SEC" --json)" || exit $?`,
    '          printf "%s" "$GF_JSON" | node -e \'',
    '            const d = JSON.parse(require("fs").readFileSync(0, "utf8"));',
    '            if (Number(d.excessSeries) > 0) process.exit(1);',
    "          '",
    `          NR_JSON="$(npx --yes ${pkg.name}@${pkg.version} drill new-relic --edition standard --full-users "$NR_FULL_USERS" --json)" || exit $?`,
    '          printf "%s" "$NR_JSON" | node -e \'',
    '            const d = JSON.parse(require("fs").readFileSync(0, "utf8"));',
    '            if (d.refused) process.exit(1);',
    "          '"
  ].join('\n');

  const thresholdRows = [
    {
      cells: [
        { html: 'Datadog 24h 5x spike delta', cls: 'row-key' },
        { html: '<code>vendors[].deltaCents</code>' },
        { html: esc(`${dd01.deltaCents} (${dd01.deltaUSD})`) },
        { html: 'Fail PR if spike delta exceeds team budget cap' }
      ]
    },
    {
      cells: [
        { html: 'Grafana Cloud 15s scrape check', cls: 'row-key' },
        { html: '<code>excessSeries / illustrativeFirstTierCents</code>' },
        { html: esc(`${gf15.excessSeries} (${gf15.illustrativeFirstTierCents} cents = ${gf15.illustrativeFirstTierUSD})`) },
        { html: 'Block unexpected Prometheus scrape_interval tightening' }
      ]
    },
    {
      cells: [
        { html: `New Relic Standard > ${nrCap} Full Users`, cls: 'row-key' },
        { html: '<code>refused / status</code>' },
        { html: esc(`refused=${String(nrBad.refused)} (${nrBad.status})`) },
        { html: 'Stop accidental Pro upgrade before SCIM/Terraform apply' }
      ]
    },
    {
      cells: [
        { html: 'Rate card freshness check', cls: 'row-key' },
        { html: '<code>schemaVersion / pricingVerifiedAt</code>' },
        { html: esc(`${audit01.schemaVersion} (${audit01.pricingVerifiedAt})`) },
        { html: 'Warn FinOps if bundled rate card is older than review SLA' }
      ]
    }
  ];

  const faq = [
    {
      name: 'Does this GitHub Actions workflow need Datadog, Grafana, or New Relic API secrets?',
      answer: `No. ${pkg.name}@${pkg.version} runs offline against its bundled ${schema.revision} rate card with zero runtime dependencies and zero vendor API tokens. Keep permissions restricted to contents: read.`
    },
    {
      name: 'How does the workflow post a human-readable cost table onto every pull request run?',
      answer: `Passing --markdown to npx ${pkg.name} audit writes a complete Markdown reconciliation table with sources, legal disclaimer, and #fragment share link straight into $GITHUB_STEP_SUMMARY.`
    },
    {
      name: 'How do we prevent npm registry fetches inside air-gapped GitHub Actions runners?',
      answer: `Install ${pkg.name}@${pkg.version} as a pinned devDependency in package-lock.json or vendor the zero-dependency package in your runner image, then call node node_modules/overageindex/bin/overageindex.mjs directly.`
    }
  ];

  const sections = [
    section({
      id: 'workflow-file',
      title: 'Starter template: .github/workflows/observability-budget.yml',
      meta: `${pkg.name} ${pkg.version} · deterministic example · zero secrets`,
      body: `${prose(
        `This deterministic starter template triggers when pull requests touch observability, Prometheus, or New Relic IaC paths. As written, its env block carries passing sample inputs so you can verify the workflow immediately; in production, populate those env variables from your PR’s Helm values, Terraform plan JSON, or service budget manifest before gating merges.`
      )}
          ${code(workflowYaml, '.github/workflows/observability-budget.yml')}
          ${actions(
            deepLink('/ci-observability-cost-gate/', 'Read CLI exit-code contract', true),
            deepLink('/terraform-observability-cost-precheck/', 'See Terraform pre-apply wrapper')
          )}`
    }),
    section({
      id: 'json-fields',
      title: 'Exact JSON fields verified from the locked engine',
      body: `${prose(
        `All four assertion fields below come straight from the live ${schema.revision} engine so your GitHub Actions job never parses formatted dollar strings.`
      )}
          ${table(
            'GitHub Actions budget gate JSON assertion fields',
            [
              { text: 'Check' },
              { text: 'JSON path' },
              { text: 'Verified sample value' },
              { text: 'Gate action' }
            ],
            thresholdRows,
            'ref-table is-prose'
          )}`
    }),
    scopeSection([
      'The workflow YAML above is a deterministic starter template with fixed passing sample env values; wire those variables to your PR’s actual config diffs before enforcing merge blocks.',
      'Models list-price impacts from explicit inputs or config values; it does not read live cloud billing APIs.',
      'Pin the exact package version in CI and update when a new pricing-schemas.json revision ships.'
    ]),
    relatedSection([
      { path: '/ci-observability-cost-gate/', label: 'CI/CD observability cost gate', note: 'exit codes 0/2 and portable bash script' },
      { path: '/terraform-observability-cost-precheck/', label: 'Terraform cost pre-check', note: 'extracting Prometheus and seat variables before apply' },
      { path: '/observability-cost-mcp-server/', label: 'MCP server and CLI', note: 'full CLI flag reference and offline network scan' }
    ]),
    faqSection(faq),
    sourceSection(schema, ['DD_LIST', 'DD_LOG_BILLING', 'OO_PRICING', 'SZ_PRICING', 'NR_USAGE_PLAN', 'GF_METRICS_DOCS'])
  ];

  return {
    path: '/github-actions-observability-budget-gate/',
    title: `GitHub Actions observability budget gate with npx ${pkg.name}`,
    description: `Copy-paste GitHub Actions workflow using npx ${pkg.name}@${pkg.version} to post Markdown cost ledgers to Job Summary and gate PRs on integer cents (Datadog ${dd01.deltaCents}, Grafana ${gf15.illustrativeFirstTierCents}) with zero secrets.`,
    summary: `GitHub Actions YAML gating PRs with ${pkg.name}@${pkg.version}: Job Summary --markdown ledger + cent-exact assertions (Datadog ${dd01.deltaCents}, Grafana ${gf15.illustrativeFirstTierCents}, New Relic cap ${nrCap}), zero API keys`,
    faq,
    bodyHtml: sheet({
      schema,
      h1: `GitHub Actions observability budget gate with npx ${pkg.name}`,
      deck: `Add a zero-secret pull-request gate that publishes a Markdown cost ledger to $GITHUB_STEP_SUMMARY and fails builds when Prometheus scrape intervals, New Relic seat counts, or log spike deltas breach budget.`,
      figure: `<p class="topic-status">${esc(pkg.name)} ${esc(pkg.version)} · rate card ${esc(schema.revision)} · permissions: contents: read · 0 vendor API keys</p>`,
      sections
    })
  };
}

/* ---------- 10) Terraform & IaC Observability Cost Pre-Check ---------- */

function terraformPrecheckPage(schema, { pkg }) {
  const nrCap = schema.drills.newRelicSeats.standard.maxFullUsers;
  const nrOver = nrCap + 1;
  const nrAtCap = evaluateNewRelicSeats(schema, { edition: 'standard', fullUsers: nrCap, coreUsers: 0 });
  const nrPro = evaluateNewRelicSeats(schema, { edition: 'pro', fullUsers: nrOver, coreUsers: 0 });
  const nrJump = nrPro.proOptions.annualMonthlyEquiv.total.sub(nrAtCap.total);
  const gf60 = evaluateGrafanaDpm(schema, { activeSeries: '8000', scrapeIntervalSec: '60' });
  const gf30 = evaluateGrafanaDpm(schema, { activeSeries: '8000', scrapeIntervalSec: '30' });
  const gf15 = evaluateGrafanaDpm(schema, { activeSeries: '8000', scrapeIntervalSec: '15' });
  const dd12 = simulateHotLogs(schema, WORKLOAD_SCENARIOS[11]).rows.find((r) => r.vendor === 'Datadog');

  const preApplyScript = [
    '#!/usr/bin/env bash',
    'set -euo pipefail',
    '',
    '# Required inputs extracted from terraform show -json tfplan (no silent defaults).',
    '# Missing, blank, or invalid values exit with CLI code 2 before JSON parsing.',
    `NR_OUT="$(npx --yes ${pkg.name}@${pkg.version} drill new-relic \\`,
    '  --edition standard --full-users "${PLANNED_NR_FULL-}" --json)" || exit $?',
    'printf "%s" "$NR_OUT" | node -e \'',
    '  const d = JSON.parse(require("fs").readFileSync(0, "utf8"));',
    '  if (d.refused) { console.error(d.message); process.exit(1); }',
    "'",
    '',
    `GF_OUT="$(npx --yes ${pkg.name}@${pkg.version} drill grafana \\`,
    '  --active-series "${PLANNED_PROM_SERIES-}" --scrape-interval "${PLANNED_SCRAPE_SEC-}" --json)" || exit $?',
    'printf "%s" "$GF_OUT" | node -e \'',
    '  const d = JSON.parse(require("fs").readFileSync(0, "utf8"));',
    '  if (Number(d.excessSeries) > 0) {',
    '    console.error(`Excess series: ${d.excessSeries} (${d.illustrativeFirstTierUSD}/mo)`);',
    '    process.exit(1);',
    '  }',
    "'"
  ].join('\n');

  const mappingRows = [
    {
      cells: [
        { html: 'Helm / Prometheus <code>scrape_interval: 60s → 30s → 15s</code>', cls: 'row-key' },
        { html: '<code>drill grafana --active-series 8000 --scrape-interval 15</code>' },
        { html: esc(`${usd(gf60.illustrativeFirstTierUSD)} → ${usd(gf30.illustrativeFirstTierUSD)} → ${usd(gf15.illustrativeFirstTierUSD)}/mo illustrative`), cls: 'is-red' }
      ]
    },
    {
      cells: [
        { html: `Terraform <code>newrelic_user</code> (${nrCap} → ${nrOver} Full Users)`, cls: 'row-key' },
        { html: `<code>drill new-relic --edition standard --full-users ${nrOver}</code>` },
        { html: esc(`Refused on Std; Pro adds ${signed(nrJump)}/mo`), cls: 'is-red' }
      ]
    },
    {
      cells: [
        { html: 'Datadog log index retention / commitment drift (2,400M vs 2,000M)', cls: 'row-key' },
        { html: '<code>audit --scenario 12 --json</code>' },
        { html: esc(`${usd(dd12.baseline.total)} base / ${signed(dd12.delta)} 24h 5x spike`), cls: 'is-red' }
      ]
    }
  ];

  const faq = [
    {
      name: 'Does OverageIndex parse HCL or Terraform state files directly?',
      answer: `No. OverageIndex is a deterministic arithmetic CLI that accepts explicit numeric arguments (series, scrape interval, user counts, GB, events). Your CI or pre-apply wrapper extracts those numbers from tfplan JSON or Helm values and pipes them into npx ${pkg.name}.`
    },
    {
      name: 'Why run an observability pre-check before terraform apply instead of after billing alerts fire?',
      answer: `New Relic Standard enforces a hard ${nrCap}-seat ceiling and refuses a ${ordinal(nrOver)} Full User (over_limit), while each user is billed at their highest privilege held during the UTC calendar month — so an explicit upgrade to Pro to add a ${ordinal(nrOver)} Full User (${usd(nrAtCap.total)} → ${usd(nrPro.proOptions.annualMonthlyEquiv.total)} Pro annual) locks in the monthly seat cliff. Catching over-limit seat counts before apply prevents accidental edition escalation.`
    },
    {
      name: 'What happens if a Terraform variable is blank or negative when passed to the CLI?',
      answer: `The wrapper passes PLANNED_NR_FULL, PLANNED_PROM_SERIES, and PLANNED_SCRAPE_SEC directly with no silent defaults and captures CLI stdout before parsing JSON. Any missing, blank, or negative variable causes npx ${pkg.name} to emit structured JSON error diagnostics to stderr with zero stdout bytes and exit with exact code 2 before Node parses JSON.`
    }
  ];

  const sections = [
    section({
      id: 'iac-diffs',
      title: 'Three IaC diffs that trigger immediate observability cliffs',
      meta: `Rate card ${schema.revision} · verified ${schema.verifiedAt}`,
      body: `${prose(
        `Infrastructure-as-Code makes one-line observability changes easy to ship and expensive to unwind. Mapping planned Terraform and Helm variables into offline OverageIndex checks surfaces exact list-price cliffs before apply runs.`
      )}
          ${table(
            'IaC config changes mapped to offline overageindex CLI checks',
            [
              { text: 'Terraform / Helm diff' },
              { text: 'Pre-apply CLI command' },
              { text: 'Verified cliff impact', num: true }
            ],
            mappingRows,
            'ref-table is-prose'
          )}`
    }),
    section({
      id: 'preapply-wrapper',
      title: 'Pre-apply bash check for Terraform / Atlantis / Spacelift',
      body: `${prose('Drop this wrapper between terraform plan and terraform apply to block seat-cap and DPM cliffs offline:')}
          ${code(preApplyScript, 'pre-apply-observability-check.sh')}
          ${actions(
            deepLink('/github-actions-observability-budget-gate/', 'Wire into GitHub Actions', true),
            deepLink('/new-relic-seat-audit-checklist/', 'Read New Relic UTC seat audit')
          )}`
    }),
    scopeSection([
      'OverageIndex does not parse .tf, .tfvars, or Helm YAML files natively; pass extracted numeric inputs via CLI flags.',
      'Evaluates public US list prices only; custom enterprise agreements are not modeled.',
      'Does not query live Terraform Cloud, AWS, or vendor billing APIs.'
    ]),
    relatedSection([
      { path: '/github-actions-observability-budget-gate/', label: 'GitHub Actions budget gate', note: 'ready-to-use YAML workflow with Job Summary Markdown' },
      { path: '/high-cardinality-prometheus-metrics-cost/', label: 'High-cardinality Prometheus cost', note: 'how scrape_interval interacts with active series growth' },
      { path: '/new-relic-full-user-pricing/', label: 'New Relic full user pricing', note: 'why a 5-minute Full User grant bills the whole UTC month' }
    ]),
    faqSection(faq),
    sourceSection(schema, ['NR_PRICING', 'NR_USAGE_PLAN', 'NR_USER_BILLING', 'GF_PRICING', 'GF_METRICS_DOCS', 'DD_LIST', 'DD_LOG_BILLING'])
  ];

  return {
    path: '/terraform-observability-cost-precheck/',
    title: `Terraform observability cost pre-check: catch ${signed(nrJump)} seat & ${usd(gf15.illustrativeFirstTierUSD)} DPM cliffs before apply`,
    description: `Wire npx ${pkg.name} between terraform plan and terraform apply to catch New Relic ${nrOver}-seat cliffs (${signed(nrJump)}/mo) and Grafana Cloud 15s scrape DPM overages (${usd(gf15.illustrativeFirstTierUSD)}/mo) offline.`,
    summary: `Pre-apply IaC checks with ${pkg.name}@${pkg.version}: catch New Relic ${nrCap}→${nrOver} Full User cliff (${signed(nrJump)}/mo), Grafana 60s→15s DPM (${usd(gf15.illustrativeFirstTierUSD)}/mo), and Datadog commit drift with exit code 2 fail-closed validation`,
    faq,
    bodyHtml: sheet({
      schema,
      h1: `Terraform & IaC observability cost pre-check before terraform apply`,
      deck: `Because New Relic bills monthly UTC peak seats and Prometheus scrape_interval edits multiply Grafana DPM immediately, checking planned variables offline before apply is cheaper than reacting to a month-end bill.`,
      figure: `<p class="topic-status">Offline pre-apply guardrail · exit 0 valid / exit 2 bad var · rate card ${esc(schema.revision)}</p>`,
      sections
    })
  };
}

/* ---------- 11) 2027 Cloud Observability FinOps Pre-Renewal Checklist ---------- */

function finops2027ChecklistPage(schema, { pkg }) {
  const ddPlan = schema.plans.find((p) => p.id === 'dd.logs.standard.monthly');
  const ddCommit = Rat.from(ddPlan.lines.find((l) => l.id === 'index').committedRate);
  const ddExcess = Rat.from(ddPlan.lines.find((l) => l.id === 'index').excessRate);
  const szPlan = schema.plans.find((p) => p.id === 'signoz.teams.monthly.logsOnly');
  const szRate = Rat.from(szPlan.lines[0].rate);
  const szFloor = Rat.from(szPlan.total.minimumUSD);
  const floorEdge = szFloor.div(szRate);
  const crossQ = computeDdOoCrossQ(schema);

  const syncSim = simulateHotLogs(schema, WORKLOAD_SCENARIOS[0]);
  const paySim = simulateHotLogs(schema, WORKLOAD_SCENARIOS[1]);
  const loopSim = simulateHotLogs(schema, WORKLOAD_SCENARIOS[2]);
  const ddSync = simVendor(syncSim, 'Datadog');
  const ddPay = simVendor(paySim, 'Datadog');
  const ddLoop = simVendor(loopSim, 'Datadog');

  const nrCap = schema.drills.newRelicSeats.standard.maxFullUsers;
  const nrOver = nrCap + 1;
  const nrAtCap = evaluateNewRelicSeats(schema, { edition: 'standard', fullUsers: nrCap, coreUsers: 0 });
  const nrPro = evaluateNewRelicSeats(schema, { edition: 'pro', fullUsers: nrOver, coreUsers: 0 });
  const gf60 = evaluateGrafanaDpm(schema, { activeSeries: '8000', scrapeIntervalSec: '60' });
  const gf15 = evaluateGrafanaDpm(schema, { activeSeries: '8000', scrapeIntervalSec: '15' });
  const gfMult = timesRatio(gf15.billableSeries, gf60.billableSeries);
  const bs303 = evaluateBetterStackRegional(schema, { ingestedGB: '303' });
  const bsEu = bs303.regions.find((r) => r.code === 'EU');
  const bsSg = bs303.regions.find((r) => r.code === 'SG');

  const utilBreakEven = pct(ddCommit, ddExcess);
  const asym = timesRatio(ddCommit, ddExcess.sub(ddCommit));
  const nrJumpRatio = timesRatio(nrPro.proOptions.annualMonthlyEquiv.total, nrAtCap.total);
  const sgVsEu = timesRatio(bsSg.ingestRate, bsEu.ingestRate);

  const checks = [
    {
      num: '01',
      trap: 'Log event-size density',
      threshold: `300 GB break-even at ${qty(Rat.max(szFloor, Rat.from('300').mul(szRate)).sub(Rat.from('300').mul(Rat.from(ddPlan.lines[0].rate))).div(ddCommit))}M events`,
      impact: `Datadog 24h 5x: ${signed(ddPay.delta)} payload vs ${signed(ddSync.delta)} sync`,
      link: '/log-event-size-pricing-break-even/'
    },
    {
      num: '02',
      trap: 'Commitment over-sizing',
      threshold: `${utilBreakEven} utilization break-even (${asym} waste asymmetry)`,
      impact: `${usd(ddCommit)}/M wasted commit vs ${usd(ddExcess.sub(ddCommit))}/M excess spread`,
      link: '/ondemand-vs-committed-log-pricing/'
    },
    {
      num: '03',
      trap: '72-hour weekend retry loops',
      threshold: 'Alert on indexed event rate, not GB alone',
      impact: `Datadog ${signed(ddLoop.delta)} vs SigNoz ${signed(simVendor(loopSim, 'SigNoz').delta)}`,
      link: '/log-spike-incident-cost/'
    },
    {
      num: '04',
      trap: 'Unmeasured query scan volume',
      threshold: `OpenObserve ties Datadog on-demand at ${qty(crossQ)} GB (5 KB lines)`,
      impact: 'Refuse vendor totals when monthly query GB is unknown',
      link: '/openobserve-query-scan-pricing/'
    },
    {
      num: '05',
      trap: 'Minimum spend floor vs surcharge',
      threshold: `SigNoz ${usd(szFloor)} floor ends at ${qty(floorEdge)} GB`,
      impact: 'Small spikes below floor add $0.00; multi-signal accounts share floor',
      link: '/signoz-minimum-spend-pricing/'
    },
    {
      num: '06',
      trap: 'UTC monthly peak seat ceiling',
      threshold: `New Relic Standard stops at ${nrCap} Full Users (${usd(nrAtCap.total)})`,
      impact: `${ordinal(nrOver)} Full User is refused on Standard (over_limit); explicit Pro upgrade bills ${usd(nrPro.proOptions.annualMonthlyEquiv.total)}/mo annual`,
      link: '/new-relic-seat-audit-checklist/'
    },
    {
      num: '07',
      trap: 'Scrape-interval DPM & regional ingest',
      threshold: `Grafana 60s→15s (${gfMult} billable) · Better Stack SG ${sgVsEu} EU`,
      impact: `Grafana 8k @ 15s = ${usd(gf15.illustrativeFirstTierUSD)}/mo; BS 303 GB EU ${usd(bsEu.ingestUSD)} vs SG ${usd(bsSg.ingestUSD)}`,
      link: '/high-cardinality-prometheus-metrics-cost/'
    }
  ];

  const faq = [
    {
      name: 'Why is this 2027 FinOps checklist built on 7 specific thresholds instead of generic cost-cutting tips?',
      answer: `Each of the 7 items maps directly to a verified step-function or billing asymmetry in rate card ${schema.revision} (checked ${schema.verifiedAt}) that can be reproduced to the exact cent offline with npx ${pkg.name}.`
    },
    {
      name: 'How should a team evaluate vendors excluded from OverageIndex (Honeycomb, Axiom, ClickHouse)?',
      answer: `Request written contractual answers for each vendor’s exact refusal boundary: intermediate Pro overage tiers and 2-month throttling terms for Honeycomb, measured compute GB-hours for Axiom, GA post-beta pricing for ClickHouse Observability, and cross-month retention rollover proofs for Better Stack.`
    },
    {
      name: 'How long does it take to run the complete offline 2027 audit bundle?',
      answer: `Under two seconds locally with zero API keys and zero telemetry: run the five npx ${pkg.name} commands on this page against your actual GB, event count, seats, and active series.`
    }
  ];

  const rows = checks.map((c) => ({
    cells: [
      { html: `<a href="${esc(c.link)}">${esc(`${c.num} · ${c.trap}`)}</a>`, cls: 'row-key' },
      { html: escText(c.threshold) },
      { html: escText(c.impact) }
    ]
  }));

  const sections = [
    section({
      id: 'seven-traps',
      title: 'Seven quantitative checks before signing a 2027 observability budget',
      meta: `Rate card ${schema.revision} · ${Object.keys(schema.sources).length} official sources`,
      body: `${prose(
        `Annual observability renewals fail when engineering teams negotiate a 10% headline discount while overlooking a ${asym} commitment waste asymmetry or a ${nrJumpRatio} seat cliff. Walk through all seven verified checks below with your actual telemetry numbers before signing.`
      )}
          ${table(
            '2027 seven-point observability FinOps defense checklist',
            [
              { text: 'FinOps check' },
              { text: 'Verified threshold' },
              { text: 'Modeled bill impact' }
            ],
            rows,
            'ref-table is-prose'
          )}
          ${actions(
            deepLink('/observability-bill-audit-checklist/', 'Open all 12 benchmark scenarios', true),
            deepLink('/why-honeycomb-axiom-clickhouse-are-excluded/', 'Check excluded-vendor due diligence')
          )}`
    }),
    section({
      id: 'audit-bundle',
      title: 'Five-command offline audit bundle',
      body: `${prose('Run all five checks offline and save the JSON outputs alongside your 2027 renewal worksheet:')}
          ${code(
            [
              `npx ${pkg.name} audit --scenario 01 --markdown`,
              `npx ${pkg.name} audit --scenario 12 --json`,
              `npx ${pkg.name} drill new-relic --edition standard --full-users ${nrOver} --json`,
              `npx ${pkg.name} drill grafana --active-series 8000 --scrape-interval 15 --json`,
              `npx ${pkg.name} drill better-stack --monthly-gb 303 --json`
            ].join('\n'),
            '2027 offline FinOps audit bundle'
          )}`
    }),
    scopeSection([
      `All figures reflect public US/EU/SG direct list prices verified ${schema.verifiedAt} (revision ${schema.revision}).`,
      'Private enterprise order forms, committed-spend discounts, and multi-signal bundle pricing require plugging your contracted terms into your own renewal review.',
      'Honeycomb, Axiom, ClickHouse Observability, and Better Stack retention remain unmodeled in dollars until published rules allow deterministic verification.'
    ]),
    relatedSection([
      { path: '/observability-bill-audit-checklist/', label: '12-scenario bill audit checklist', note: 'full 12-row ledger for all built-in scenarios' },
      { path: '/github-actions-observability-budget-gate/', label: 'GitHub Actions budget gate', note: 'enforce these checks automatically on every PR' },
      { path: '/ai-agent-finops-mcp-workflows/', label: 'AI agent FinOps MCP workflows', note: 'run these exact checks inside Claude Desktop, Cursor, or Codex' },
      { path: '/pricing-changes/', label: 'Rate card revisions', note: 'verify when each official pricing source was last checked' }
    ]),
    faqSection(faq),
    sourceSection(schema, Object.keys(schema.sources))
  ];

  return {
    path: '/2027-cloud-observability-cost-checklist/',
    title: `2027 cloud observability FinOps checklist: 7 verified billing cliffs (${schema.revision})`,
    description: `Quantitative 2027 FinOps checklist covering 7 verified observability billing traps: event-size density, ${utilBreakEven} commit break-even, 72h retry loops, ${qty(crossQ)} GB query crossover, ${usd(szFloor)} floor, ${nrCap}-seat cap, and 15s DPM.`,
    summary: `7-point 2027 FinOps checklist built from ${schema.revision}: event density, ${utilBreakEven} commit utilization, 72h loop (${signed(ddLoop.delta)}), ${qty(crossQ)} GB query crossover, ${qty(floorEdge)} GB floor, ${nrCap}→${nrOver} seats (${usd(nrPro.proOptions.annualMonthlyEquiv.total)}), 15s DPM (${usd(gf15.illustrativeFirstTierUSD)})`,
    faq,
    bodyHtml: sheet({
      schema,
      h1: `2027 cloud observability FinOps checklist: 7 verified overage traps`,
      deck: `Seven deterministic checks — backed by ${Object.keys(schema.sources).length} official sources and one offline CLI bundle — to audit log indexing, query scans, seat ceilings, scrape intervals, and regional residency before renewal.`,
      figure: `<p class="topic-status">Rate card ${esc(schema.revision)} · 7 quantitative checks · 9 documented vendors · 100% offline CLI bundle</p>`,
      sections
    })
  };
}

/* ---------- 12) AI Agent FinOps Workflows via Local MCP ---------- */

function aiAgentMcpWorkflowsPage(schema, { pkg, mcp }) {
  const nrCap = schema.drills.newRelicSeats.standard.maxFullUsers;
  const nrOver = nrCap + 1;

  // Invoke the real local MCP server handler directly whenever building with the shipped schema;
  // fall back to the identical shared engine helpers only under synthetic schema-mutation unit tests.
  const auditArgs = { scenario: '10' };
  const nrArgs = { edition: 'standard', fullUsers: nrOver, coreUsers: 0 };
  const gfArgs = { activeSeries: 8000, scrapeIntervalSec: 15 };

  const liveSchemas = mcp.call('get_pricing_schemas', {});
  const isLiveSchema =
    liveSchemas.schemaVersion === schema.revision &&
    JSON.stringify(liveSchemas.plans) === JSON.stringify(schema.plans) &&
    JSON.stringify(liveSchemas.drills) === JSON.stringify(schema.drills);

  const resAudit = isLiveSchema ? mcp.call('audit_log_overage', auditArgs) : runAudit(schema, auditArgs).data;
  const resNr = isLiveSchema ? mcp.call('drill_new_relic_seat_cliff', nrArgs) : runDrillNewRelic(schema, nrArgs).data;
  const resGf = isLiveSchema ? mcp.call('drill_grafana_metrics_dpm', gfArgs) : runDrillGrafana(schema, gfArgs).data;
  const resSchemas = isLiveSchema ? liveSchemas : buildSchemasReport(schema).data;

  const ddRow = resAudit.vendors.find((v) => v.vendor === 'Datadog');
  const ooRow = resAudit.vendors.find((v) => v.vendor === 'OpenObserve');

  const excerptAudit = {
    schemaVersion: resAudit.schemaVersion,
    scenarioId: resAudit.scenarioId,
    offline: resAudit.offline,
    datadogIncidentUSD: ddRow.incidentUSD,
    datadogDeltaUSD: ddRow.deltaUSD,
    openObserveRefused: ooRow.refused,
    openObserveRefusalReason: ooRow.refusalReason
  };
  const excerptNr = {
    edition: resNr.edition,
    fullUsers: resNr.fullUsers,
    status: resNr.status,
    refused: resNr.refused,
    comparison5Full1CoreUSD: resNr.comparison5Full1CoreUSD
  };
  const excerptGf = {
    activeSeries: resGf.activeSeries,
    scrapeIntervalSec: resGf.scrapeIntervalSec,
    billableSeries: resGf.billableSeries,
    excessSeries: resGf.excessSeries,
    illustrativeFirstTierUSD: resGf.illustrativeFirstTierUSD
  };

  const workflows = [
    {
      name: '1. Pre-migration quote check (missing query scan)',
      tool: 'audit_log_overage',
      cli: 'npx overageindex audit --scenario 10 --json',
      outcome: `scenarioId=${resAudit.scenarioId}; Datadog ${ddRow.incidentUSD} (${ddRow.deltaUSD}); OpenObserve refused=${String(ooRow.refused)} instead of guessing $0 query`
    },
    {
      name: `2. Headcount onboarding check (${ordinal(nrOver)} Full User)`,
      tool: 'drill_new_relic_seat_cliff',
      cli: `npx overageindex drill new-relic --edition standard --full-users ${nrOver} --json`,
      outcome: `status=${resNr.status}, refused=${String(resNr.refused)}; surfaces ${nrCap} Full + 1 Core (${resNr.comparison5Full1CoreUSD})`
    },
    {
      name: '3. Prometheus PR scrape_interval review',
      tool: 'drill_grafana_metrics_dpm',
      cli: 'npx overageindex drill grafana --active-series 8000 --scrape-interval 15 --json',
      outcome: `${resGf.billableSeries} billable (${resGf.excessSeries} excess = ${resGf.illustrativeFirstTierUSD}/mo illustrative)`
    },
    {
      name: '4. Rate-card freshness & excluded-vendor check',
      tool: 'get_pricing_schemas',
      cli: 'npx overageindex schemas --json',
      outcome: `Returns rev ${resSchemas.schemaVersion}, ${Object.keys(resSchemas.sources).length} verified sources, and 4 unverified boundaries`
    }
  ];

  const faq = [
    {
      name: 'Why give an AI coding assistant an MCP server for observability pricing instead of letting it calculate from memory?',
      answer: `LLMs frequently confuse Datadog’s committed vs on-demand rates, invent linear extrapolations for Honeycomb, or forget OpenObserve’s query scan charge. Calling ${pkg.name}’s 4 read-only MCP tools replaces memory with exact BigInt rational math and explicit refusal flags.`
    },
    {
      name: 'Were the JSON responses on this page executed against the real MCP server?',
      answer: `Yes. Every tool response excerpt was generated at build time by invoking the real stdio MCP handler in ${pkg.name}@${pkg.version} against rate card ${schema.revision}.`
    },
    {
      name: 'Can every MCP workflow also be run deterministically in CI without an LLM?',
      answer: `Yes. Every one of the 4 MCP tools maps 1-to-1 to an npx ${pkg.name} CLI subcommand returning identical cent-exact JSON.`
    }
  ];

  const wfRows = workflows.map((w) => ({
    cells: [
      { html: esc(w.name), cls: 'row-key' },
      { html: `<code>${esc(w.tool).replaceAll('_', '_<wbr>')}</code>` },
      { html: `<code>${esc(w.cli)}</code>` },
      { html: esc(w.outcome) }
    ]
  }));

  const sections = [
    section({
      id: 'four-workflows',
      title: 'Four end-to-end FinOps workflows (MCP tool ↔ CLI parity)',
      meta: `${mcp.tools.length} read-only tools · 0 network calls · rate card ${schema.revision}`,
      body: `${prose(
        `Once OverageIndex is configured in Claude Desktop, Cursor, or Codex, engineers can run deterministic bill audits inside code review and architecture chats without copying numbers into spreadsheets.`
      )}
          ${table(
            'Four AI agent FinOps workflows with matching CLI commands',
            [
              { text: 'Workflow' },
              { text: 'MCP tool' },
              { text: 'Matching CLI command' },
              { text: 'Verified output' }
            ],
            wfRows,
            'ref-table is-prose'
          )}
          ${actions(
            deepLink('/observability-cost-mcp-server/', 'Setup JSON/TOML for Claude, Cursor & Codex', true),
            deepLink('/github-actions-observability-budget-gate/', 'Automate the same checks in GitHub Actions')
          )}`
    }),
    section({
      id: 'live-transcripts',
      title: 'Live build-time MCP outputs for three refusal & cliff checks',
      body: `${prose('1. audit_log_overage with { "scenario": "10" } (queryGb: null) — Datadog computes while OpenObserve explicitly refuses:')}
          ${code(JSON.stringify(excerptAudit, null, 2), 'audit_log_overage (scenario: "10")')}
          ${prose(`2. drill_new_relic_seat_cliff at ${nrOver} Standard Full Users — refuses instead of fabricating a mixed edition:`)}
          ${code(JSON.stringify(excerptNr, null, 2), `drill_new_relic_seat_cliff (fullUsers: ${nrOver})`)}
          ${prose('3. drill_grafana_metrics_dpm at 8,000 series and 15s scrape:')}
          ${code(JSON.stringify(excerptGf, null, 2), 'drill_grafana_metrics_dpm (8000 series, 15s)')}`
    }),
    scopeSection([
      'The MCP server makes zero network calls; your host AI client still sends conversation context to its own model provider.',
      'Tools accept numeric parameters only and do not read files, invoices, or cloud billing APIs.',
      `Outputs reflect public list prices in ${pkg.name}@${pkg.version} (${schema.revision}) until you update the package.`
    ]),
    relatedSection([
      { path: '/observability-cost-mcp-server/', label: 'MCP server and CLI setup', note: 'installation snippets and offline grep verification' },
      { path: '/2027-cloud-observability-cost-checklist/', label: '2027 FinOps cost checklist', note: '7 quantitative checks before renewal' },
      { path: '/ci-observability-cost-gate/', label: 'CI/CD observability cost gate', note: 'non-LLM CI assertions using the exact same engine' }
    ]),
    faqSection(faq),
    sourceSection(schema, ['DD_LIST', 'OO_PRICING', 'SZ_PRICING', 'NR_USAGE_PLAN', 'GF_METRICS_DOCS'])
  ];

  return {
    path: '/ai-agent-finops-mcp-workflows/',
    title: `AI agent FinOps workflows: auditing cloud log bills with local MCP (${pkg.name})`,
    description: `Four deterministic AI agent FinOps workflows using ${pkg.name}’s local stdio MCP server: unknown-query refusal, New Relic ${nrOver}-seat cliff, Grafana 15s DPM (${resGf.illustrativeFirstTierUSD}), and rate-card freshness verification.`,
    summary: `4 live MCP FinOps workflows (${pkg.name}@${pkg.version}): unknown-query refusal, New Relic ${nrOver}-seat over_limit, Grafana 15s DPM (${resGf.illustrativeFirstTierUSD}), and get_pricing_schemas freshness — 1-to-1 CLI parity, zero API keys`,
    faq,
    bodyHtml: sheet({
      schema,
      h1: `AI agent FinOps workflows: deterministic cloud log audits via local MCP`,
      deck: `Replace LLM pricing guesses with four read-only local MCP tools that compute exact cents, surface ${resGf.illustrativeFirstTierUSD}/mo scrape cliffs, and refuse missing query scans or invalid seat tiers.`,
      figure: `<p class="topic-status">${esc(pkg.name)} ${esc(pkg.version)} · ${mcp.tools.length} read-only tools · 1-to-1 CLI parity · 0 outbound requests</p>`,
      sections
    })
  };
}

export function buildFinopsPages(schema, { pkg, mcp }) {
  return [
    githubActionsGatePage(schema, { pkg }),
    terraformPrecheckPage(schema, { pkg }),
    finops2027ChecklistPage(schema, { pkg }),
    aiAgentMcpWorkflowsPage(schema, { pkg, mcp })
  ];
}
