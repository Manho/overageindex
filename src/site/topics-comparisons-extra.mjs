// Four additional cross-vendor comparison pages (zero overlap with topics-comparisons.mjs).
// Every dollar amount, ratio, break-even, and deep link is computed from pricing-schemas.json via src/engine/*.

import { simulateHotLogs } from '../engine/core.mjs';
import { Rat } from '../engine/decimal.mjs';
import {
  evaluateBetterStackRegional,
  evaluateGrafanaDpm,
  evaluateNewRelicSeats
} from '../engine/drills.mjs';
import { esc, escText } from './render.mjs';
import { WORKLOAD_SCENARIOS } from './scenarios.mjs';
import {
  actions,
  bar,
  code,
  computeDdOoCrossQ,
  deepLink,
  faqSection,
  figure,
  figureRow,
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

function getPlanRates(schema) {
  const ddPlan = schema.plans.find((p) => p.id === 'dd.logs.standard.monthly');
  const ooPlan = schema.plans.find((p) => p.id === 'oo.cloud.ondemand');
  const szPlan = schema.plans.find((p) => p.id === 'signoz.teams.monthly.logsOnly');
  return {
    ddIngest: Rat.from(ddPlan.lines.find((l) => l.id === 'ingest').rate),
    ddCommit: Rat.from(ddPlan.lines.find((l) => l.id === 'index').committedRate),
    ddExcess: Rat.from(ddPlan.lines.find((l) => l.id === 'index').excessRate),
    ooIngest: Rat.from(ooPlan.lines.find((l) => l.id === 'ingest').rate),
    ooQuery: Rat.from(ooPlan.lines.find((l) => l.id === 'query').rate),
    szRate: Rat.from(szPlan.lines[0].rate),
    szFloor: Rat.from(szPlan.total.minimumUSD)
  };
}

/* ---------- 1) SigNoz vs Better Stack ---------- */

function signozVsBetterStackPage(schema) {
  const { szRate, szFloor } = getPlanRates(schema);
  const floorEdgeGB = szFloor.div(szRate);
  const bs303 = evaluateBetterStackRegional(schema, { ingestedGB: '303' });
  const eu = bs303.regions.find((r) => r.code === 'EU');
  const us = bs303.regions.find((r) => r.code === 'US');
  const sg = bs303.regions.find((r) => r.code === 'SG');

  const tiers = [
    { label: 'Small team (53 GB)', gb: '53' },
    { label: 'Floor zone (103 GB)', gb: '103' },
    { label: 'Growth service (303 GB)', gb: '303' },
    { label: 'Mid-scale fleet (1,003 GB)', gb: '1003' },
    { label: 'High-volume fleet (2,403 GB)', gb: '2403' }
  ].map((t) => {
    const sc = {
      ingestedGB: t.gb,
      indexedM: t.gb,
      committedM: t.gb,
      queryGB: '0',
      spikeWindowHours: '24',
      spikeFactor: '5',
      spikeMode: 'sync'
    };
    const sim = simulateHotLogs(schema, sc);
    const sz = simVendor(sim, 'SigNoz');
    const bsBase = evaluateBetterStackRegional(schema, { ingestedGB: t.gb });
    const bsInc = evaluateBetterStackRegional(schema, { ingestedGB: sim.expanded.incident.ingestedGB.toFixed(2) });
    return {
      ...t,
      sc,
      sim,
      sz,
      bsBase,
      bsInc,
      euBase: bsBase.regions.find((r) => r.code === 'EU'),
      usBase: bsBase.regions.find((r) => r.code === 'US'),
      sgBase: bsBase.regions.find((r) => r.code === 'SG'),
      usDelta: bsInc.regions.find((r) => r.code === 'US').ingestUSD.sub(bsBase.regions.find((r) => r.code === 'US').ingestUSD),
      sgDelta: bsInc.regions.find((r) => r.code === 'SG').ingestUSD.sub(bsBase.regions.find((r) => r.code === 'SG').ingestUSD)
    };
  });

  const tSmall = tiers[0];
  const tGrowth = tiers[2];
  const tScale = tiers[3];
  const sgVsEu = timesRatio(sg.ingestRate, eu.ingestRate);
  const szVsUsIngest = timesRatio(tGrowth.sz.baseline.total, tGrowth.usBase.ingestUSD);
  const linkBs = (gb) => fragmentFor(schema, WORKLOAD_SCENARIOS[3], { drill: 'betterstack', bsGb: gb });

  const faq = [
    {
      name: 'Why does SigNoz show a complete 30-day total while Better Stack shows ingestion only?',
      answer: `SigNoz Cloud Teams publishes a complete 30-day log formula: max(${usd(szFloor)}, ${usd(szRate)}/GB), which totals ${usd(tGrowth.sz.baseline.total)} at 303 GB. Better Stack publishes verified regional ingestion (${usd(eu.ingestRate)} EU, ${usd(us.ingestRate)} US, ${usd(sg.ingestRate)} SG per GB after ${qty(bs303.freeIngestGB)} GB free), but lacks invoice-verified rules for cross-month retention rollover and first-month ramp, so its 30-day total stays Unverified.`
    },
    {
      name: 'How do SigNoz and Better Stack compare at 303 GB monthly log volume?',
      answer: `At 303 GB, SigNoz Teams bills ${usd(tGrowth.sz.baseline.total)} all-in for 30-day retention. Better Stack charges ${usd(tGrowth.euBase.ingestUSD)} (EU), ${usd(tGrowth.usBase.ingestUSD)} (US), or ${usd(tGrowth.sgBase.ingestUSD)} (SG) for verified ingestion alone (${qty(tGrowth.bsBase.billableIngestGB)} GB billable) — before retention fees are added.`
    },
    {
      name: `What happens to a 53 GB team during a 24-hour 5x spike on SigNoz vs Better Stack?`,
      answer: `A 24-hour 5x spike adds ${qty(tSmall.sim.expanded.delta.extraGB)} GB. SigNoz stays flat at its ${usd(szFloor)} minimum floor (${signed(tSmall.sz.delta)}), because total volume stays below ${qty(floorEdgeGB)} GB. Better Stack US ingestion rises by ${signed(tSmall.usDelta)} and Singapore ingestion rises by ${signed(tSmall.sgDelta)} (retention still unverified).`
    },
    {
      name: 'Can I reproduce both SigNoz and Better Stack calculations offline?',
      answer: `Yes. Run npx overageindex audit --baseline-gb 303 --baseline-events-m 303 --commit-m 303 --query-gb 0 --spike-mode baseline --json alongside npx overageindex drill better-stack --monthly-gb 303 --json.`
    }
  ];

  const tierRows = tiers.map((t) => ({
    cls: t.gb === '303' ? 'is-cross' : '',
    cells: [
      { html: `<a href="${esc(linkBs(t.gb))}">${esc(t.label)}</a>`, cls: 'row-key' },
      { html: esc(usd(t.sz.baseline.total)) },
      { html: esc(usd(t.euBase.ingestUSD)) },
      { html: esc(usd(t.usBase.ingestUSD)) },
      { html: esc(usd(t.sgBase.ingestUSD)), cls: 'is-red' },
      { html: 'Unverified · Refused', cls: 'cell-refused' }
    ]
  }));

  const spikeRows = [tSmall, tGrowth, tScale].map((t) => ({
    cells: [
      { html: `<a href="${esc(fragmentFor(schema, t.sc))}">${esc(t.label)}</a>`, cls: 'row-key' },
      { html: escText(`${qty(t.sim.expanded.delta.extraGB)} GB`) },
      { html: esc(signed(t.sz.delta)) },
      { html: esc(signed(t.usDelta)) },
      { html: esc(signed(t.sgDelta)), cls: 'is-red' },
      { html: 'Unverified', cls: 'cell-refused' }
    ]
  }));

  const maxFig = Number(Rat.max(tGrowth.sz.baseline.total, tGrowth.sgBase.ingestUSD).toFixed(2));
  const sections = [
    section({
      id: 'tier-ledger',
      title: 'Five volume tiers: SigNoz 30d total vs Better Stack regional ingest',
      meta: `SigNoz ${usd(szFloor)} floor ends at ${qty(floorEdgeGB)} GB · Better Stack deducts ${qty(bs303.freeIngestGB)} GB free`,
      body: `${prose(
        `Teams leaving Datadog frequently shortlist SigNoz Cloud Teams and Better Stack Telemetry together. Both bill by gigabyte with no per-event indexing surcharge, but their public pricing completeness differs sharply.`,
        `SigNoz Teams gives one verified 30-day log total: max(${usd(szFloor)}, ${usd(szRate)}/GB). Better Stack verifies regional pay-as-you-go ingestion (${usd(eu.ingestRate)} EU, ${usd(us.ingestRate)} US, ${usd(sg.ingestRate)} SG per GB after ${qty(bs303.freeIngestGB)} GB free), while list retention rates (${usd(eu.retentionRate)}/${usd(us.retentionRate)}/${usd(sg.retentionRate)} per GB-month) lack invoice-verified cross-month rollover rules. Never treat a Better Stack ingestion-only figure as an apples-to-apples 30-day total.`
      )}
          ${table(
            'SigNoz 30-day log total vs Better Stack regional ingestion across five volume tiers',
            [
              { text: 'Workload tier' },
              { text: 'SigNoz 30d total', num: true },
              { text: 'Better Stack EU ingest', num: true },
              { text: 'Better Stack US ingest', num: true },
              { text: 'Better Stack SG ingest', num: true },
              { text: 'Better Stack 30d total' }
            ],
            tierRows
          )}
          ${actions(
            deepLink(linkBs('303'), 'Open 303 GB regional drill', true),
            deepLink(fragmentFor(schema, tGrowth.sc), 'Open 303 GB spike in simulator')
          )}`
    }),
    section({
      id: 'spike-delta',
      title: '24-hour 5x incident spike deltas at Small, Growth, and Scale',
      meta: 'SigNoz floor absorption vs linear regional ingestion',
      body: `${prose(
        `At 53 GB (Small), SigNoz absorbs the entire 24-hour 5x burst (${qty(tSmall.sim.expanded.delta.extraGB)} extra GB) inside its ${usd(szFloor)} monthly floor (${signed(tSmall.sz.delta)}), whereas Better Stack meters every extra gigabyte past ${qty(bs303.freeIngestGB)} GB free immediately.`,
        `At 303 GB (Growth), SigNoz adds ${signed(tGrowth.sz.delta)} all-in for 30-day retention, while Better Stack adds ${signed(tGrowth.usDelta)} (US) or ${signed(tGrowth.sgDelta)} (SG) on ingestion alone — with Singapore ingestion alone already ${sgVsEu} Europe and close to SigNoz’s all-in 30-day rate.`
      )}
          ${table(
            '24h 5x spike delta: SigNoz 30d vs Better Stack ingest-only',
            [
              { text: 'Workload tier' },
              { text: 'Extra volume', num: true },
              { text: 'SigNoz 30d delta', num: true },
              { text: 'Better Stack US ingest delta', num: true },
              { text: 'Better Stack SG ingest delta', num: true },
              { text: 'Better Stack retention delta' }
            ],
            spikeRows
          )}`
    }),
    section({
      id: 'cli-verify',
      title: 'Reproduce both vendors from the command line',
      body: `${prose('Run the exact 303 GB SigNoz audit and Better Stack regional drill offline:')}
          ${code(
            [
              'npx overageindex audit --baseline-gb 303 --baseline-events-m 303 --commit-m 303 --query-gb 0 --spike-hours 24 --spike-multiplier 5 --spike-mode sync --json',
              'npx overageindex drill better-stack --monthly-gb 303 --json'
            ].join('\n'),
            'SigNoz vs Better Stack CLI commands'
          )}`
    }),
    scopeSection([
      `SigNoz models standalone Cloud Teams 30-day logs: max(${usd(szFloor)}, ${usd(szRate)}/GB). Existing multi-signal SigNoz accounts use the incremental floor formula.`,
      'Better Stack retention fees and 30-day totals are strictly marked Unverified and refused until cross-month inventory rollover and first-month ramp billing are invoice-verified.',
      'Public US/EU/SG direct list prices only; bundles, uptime monitors, seats, traces, and metrics are excluded.'
    ]),
    relatedSection([
      { path: '/signoz-minimum-spend-pricing/', label: `SigNoz ${usd(szFloor)} minimum spend floor`, note: `exact ${qty(floorEdgeGB)} GB cutoff and multi-signal incremental math` },
      { path: '/better-stack-regional-log-pricing/', label: 'Better Stack regional log pricing', note: 'full EU, US, and Singapore ingest ladder and retention boundary' },
      { path: '/openobserve-vs-better-stack-log-pricing/', label: 'OpenObserve vs Better Stack log pricing', note: 'query-scan refusal vs retention-rollover refusal' },
      { path: '/datadog-vs-better-stack-log-pricing/', label: 'Datadog vs Better Stack log pricing', note: 'comparing Datadog ingest and 30d indexing against Better Stack ingest' }
    ]),
    faqSection(faq),
    sourceSection(schema, ['SZ_PRICING', 'BS_PRICING', 'BS_API', 'BS_API_DOCS'])
  ];

  return {
    path: '/signoz-vs-better-stack-log-pricing/',
    title: `SigNoz vs Better Stack log pricing: ${usd(tGrowth.sz.baseline.total)} 30d total vs ${usd(tGrowth.usBase.ingestUSD)} US ingest at 303 GB`,
    description: `Compare SigNoz Cloud Teams (${usd(tGrowth.sz.baseline.total)} complete 30-day total at 303 GB) against Better Stack Telemetry verified regional ingest (${usd(tGrowth.euBase.ingestUSD)} EU, ${usd(tGrowth.usBase.ingestUSD)} US, ${usd(tGrowth.sgBase.ingestUSD)} SG; retention unverified).`,
    summary: `At 303 GB: SigNoz 30d total ${usd(tGrowth.sz.baseline.total)} vs Better Stack ingest-only EU ${usd(tGrowth.euBase.ingestUSD)} / US ${usd(tGrowth.usBase.ingestUSD)} / SG ${usd(tGrowth.sgBase.ingestUSD)}; 53 GB spike absorbed by SigNoz floor (${signed(tSmall.sz.delta)}); Better Stack 30d total Unverified`,
    faq,
    bodyHtml: sheet({
      schema,
      h1: `SigNoz vs Better Stack log pricing: complete 30-day total vs regional ingest only`,
      deck: `At 303 GB, SigNoz Teams costs ${usd(tGrowth.sz.baseline.total)} all-in for 30-day logs (${szVsUsIngest} Better Stack’s ${usd(tGrowth.usBase.ingestUSD)} US ingestion line). Better Stack’s Singapore ingestion alone reaches ${usd(tGrowth.sgBase.ingestUSD)} before unverified retention fees.`,
      figure: figure({
        kicker: `303 GB monthly log volume — SigNoz 30d total vs Better Stack ingest only`,
        ratio: sgVsEu,
        rows: [
          figureRow({
            label: `SigNoz Cloud Teams (30d total, ${usd(szRate)}/GB)`,
            amount: usd(tGrowth.sz.baseline.total),
            barHtml: bar({ ink: Number(tGrowth.sz.baseline.total.toFixed(2)), max: maxFig }),
            foot: `Includes 30-day log retention; ${usd(szFloor)} monthly minimum cleared above ${qty(floorEdgeGB)} GB`
          }),
          figureRow({
            label: `Better Stack Singapore ingest only (${usd(sg.ingestRate)}/GB)`,
            amount: usd(tGrowth.sgBase.ingestUSD),
            red: true,
            barHtml: bar({ ink: Number(tGrowth.euBase.ingestUSD.toFixed(2)), over: Number(tGrowth.sgBase.ingestUSD.sub(tGrowth.euBase.ingestUSD).toFixed(2)), max: maxFig, hatchId: 'hatch-sz-bs-sg' }),
            foot: `${qty(tGrowth.bsBase.billableIngestGB)} GB billable after ${qty(bs303.freeIngestGB)} GB free; retention & 30d total Unverified`
          }),
          figureRow({
            label: `Better Stack US ingest only (${usd(us.ingestRate)}/GB)`,
            amount: usd(tGrowth.usBase.ingestUSD),
            barHtml: bar({ ink: Number(tGrowth.usBase.ingestUSD.toFixed(2)), max: maxFig }),
            foot: `${usd(tGrowth.euBase.ingestUSD)} in EU (${sgVsEu} lower than SG); retention & 30d total Unverified`
          })
        ]
      }),
      sections
    })
  };
}

/* ---------- 2) OpenObserve vs Better Stack ---------- */

function openObserveVsBetterStackPage(schema) {
  const { ooIngest, ooQuery } = getPlanRates(schema);
  const bs303 = evaluateBetterStackRegional(schema, { ingestedGB: '303' });
  const eu = bs303.regions.find((r) => r.code === 'EU');
  const us = bs303.regions.find((r) => r.code === 'US');
  const sg = bs303.regions.find((r) => r.code === 'SG');
  const ooExcluded = schema.coverageBoundaries.find((b) => b.vendor === 'OpenObserve').excluded;

  const tiers = [
    { label: 'Small (53 GB, Q=530 GB)', gb: '53', q: '530' },
    { label: 'Growth (303 GB, Q=3,030 GB)', gb: '303', q: '3030' },
    { label: 'Scale (1,003 GB, Q=10,030 GB)', gb: '1003', q: '10030' }
  ].map((t) => {
    const sc = {
      ingestedGB: t.gb,
      indexedM: t.gb,
      committedM: t.gb,
      queryGB: t.q,
      spikeWindowHours: '24',
      spikeFactor: '5',
      spikeMode: 'sync'
    };
    const sim = simulateHotLogs(schema, sc);
    const oo = simVendor(sim, 'OpenObserve');
    const simUnk = simulateHotLogs(schema, { ...sc, queryGB: null, incidentQueryGB: null });
    const ooUnk = simVendor(simUnk, 'OpenObserve');
    const bs = evaluateBetterStackRegional(schema, { ingestedGB: t.gb });
    return {
      ...t,
      sc,
      sim,
      oo,
      ooUnk,
      bs,
      eu: bs.regions.find((r) => r.code === 'EU'),
      us: bs.regions.find((r) => r.code === 'US'),
      sg: bs.regions.find((r) => r.code === 'SG')
    };
  });

  const tGrowth = tiers[1];
  const ooVsUsIngest = timesRatio(tGrowth.oo.baseline.total, tGrowth.us.ingestUSD);
  const ooVsSgIngest = timesRatio(tGrowth.oo.baseline.total, tGrowth.sg.ingestUSD);

  const faq = [
    {
      name: 'What is the biggest hidden billing trap when comparing OpenObserve and Better Stack?',
      answer: `Each vendor hides a different unpriced line item if you look only at headline ingest rates: OpenObserve requires knowing monthly query scan GB (${usd(ooQuery)}/GB) and refuses a total when query scan is blank, while Better Stack verifies regional ingest (${usd(eu.ingestRate)} EU / ${usd(us.ingestRate)} US / ${usd(sg.ingestRate)} SG per GB) but refuses a 30-day total until retention rollover is invoice-verified.`
    },
    {
      name: 'How much does 303 GB cost on OpenObserve Cloud On-Demand vs Better Stack ingestion?',
      answer: `At 303 GB with 10x query scan (3,030 GB), OpenObserve Cloud On-Demand totals ${usd(tGrowth.oo.baseline.total)} (${usd(tGrowth.oo.baseline.lines[0].amount)} ingest + ${usd(tGrowth.oo.baseline.lines[1].amount)} query scan, 30-day default retention included). Better Stack’s verified ingestion alone is ${usd(tGrowth.eu.ingestUSD)} (EU), ${usd(tGrowth.us.ingestUSD)} (US), or ${usd(tGrowth.sg.ingestUSD)} (SG) before retention.`
    },
    {
      name: 'What does a 24-hour 5x spike add on OpenObserve vs Better Stack at 303 GB?',
      answer: `Adding ${qty(tGrowth.sim.expanded.delta.extraGB)} GB increases OpenObserve On-Demand by ${signed(tGrowth.oo.delta)} when query scan stays constant. On Better Stack, the same extra gigabytes add ${signed(tGrowth.sim.expanded.delta.extraGB.mul(us.ingestRate))} (US ingest) or ${signed(tGrowth.sim.expanded.delta.extraGB.mul(sg.ingestRate))} (SG ingest), excluding unverified retention.`
    }
  ];

  const tierRows = tiers.map((t) => ({
    cls: t.gb === '303' ? 'is-cross' : '',
    cells: [
      { html: `<a href="${esc(fragmentFor(schema, t.sc))}">${esc(t.label)}</a>`, cls: 'row-key' },
      { html: esc(usd(t.oo.baseline.lines[0].amount)) },
      { html: esc(usd(t.oo.baseline.total)) },
      { html: esc(usd(t.eu.ingestUSD)) },
      { html: esc(usd(t.us.ingestUSD)) },
      { html: esc(usd(t.sg.ingestUSD)), cls: 'is-red' },
      { html: 'Unverified', cls: 'cell-refused' }
    ]
  }));

  const refusalRows = [
    {
      cells: [
        { html: 'OpenObserve Cloud On-Demand', cls: 'row-key' },
        { html: esc(`${usd(ooIngest)}/GB ingest (30d retention included)`) },
        { html: esc(`Query scan (${usd(ooQuery)}/GB) when Q is blank`) },
        { html: esc(`Shows ${usd(tGrowth.ooUnk.baseline.lines[0].amount)} ingest; refuses total & delta`) }
      ]
    },
    {
      cells: [
        { html: 'Better Stack Telemetry', cls: 'row-key' },
        { html: esc(`EU ${usd(eu.ingestRate)} / US ${usd(us.ingestRate)} / SG ${usd(sg.ingestRate)} after ${qty(bs303.freeIngestGB)} GB free`) },
        { html: 'Cross-month retention rollover & ramp billing' },
        { html: esc(`Shows ${usd(tGrowth.eu.ingestUSD)} / ${usd(tGrowth.us.ingestUSD)} / ${usd(tGrowth.sg.ingestUSD)} ingest; refuses 30d total`) }
      ]
    }
  ];

  const maxFig = Number(tGrowth.oo.baseline.total.toFixed(2));
  const sections = [
    section({
      id: 'comparison-ledger',
      title: 'Small, Growth, and Scale comparison (53 GB to 1,003 GB)',
      meta: `OpenObserve On-Demand (${usd(ooIngest)}/GB + ${usd(ooQuery)}/GB query) vs Better Stack regional ingest`,
      body: `${prose(
        `OpenObserve Cloud On-Demand includes 30-day default retention in its ${usd(ooIngest)}/GB ingestion rate and adds ${usd(ooQuery)}/GB for query scans. Better Stack separates regional ingestion from retention, with list ingest rates ranging from ${usd(eu.ingestRate)}/GB (EU) to ${usd(sg.ingestRate)}/GB (SG) after ${qty(bs303.freeIngestGB)} GB free.`,
        `At 303 GB with 10x query scanning, OpenObserve’s complete 30-day total (${usd(tGrowth.oo.baseline.total)}) is ${ooVsUsIngest} Better Stack’s US ingestion line (${usd(tGrowth.us.ingestUSD)}) and ${ooVsSgIngest} Better Stack’s Singapore ingestion line (${usd(tGrowth.sg.ingestUSD)}) — though Better Stack still requires adding your invoice-verified retention charge.`
      )}
          ${table(
            'OpenObserve 30d On-Demand vs Better Stack regional ingest',
            [
              { text: 'Workload tier' },
              { text: 'OO ingest only', num: true },
              { text: 'OO 30d total (10x Q)', num: true },
              { text: 'BS EU ingest', num: true },
              { text: 'BS US ingest', num: true },
              { text: 'BS SG ingest', num: true },
              { text: 'BS 30d total' }
            ],
            tierRows
          )}
          ${actions(
            deepLink(fragmentFor(schema, tGrowth.sc), 'Open 303 GB in simulator', true),
            deepLink(fragmentFor(schema, WORKLOAD_SCENARIOS[9]), 'Open OpenObserve Q-unknown refusal')
          )}`
    }),
    section({
      id: 'two-refusals',
      title: 'Two different refusal boundaries to verify before buying',
      body: `${prose(
        `Neither vendor should be budgeted from a single headline ingest rate. Before signing, measure monthly scanned query GB for OpenObserve and request written retention-rollover billing examples from Better Stack.`
      )}
          ${table(
            'Explicit refusal boundaries on OpenObserve vs Better Stack',
            [
              { text: 'Vendor' },
              { text: 'Verified meter' },
              { text: 'Missing / unverified meter' },
              { text: 'Engine behavior at 303 GB' }
            ],
            refusalRows,
            'ref-table is-prose'
          )}`
    }),
    section({
      id: 'cli-verify',
      title: 'Verify both refusal boundaries locally',
      body: `${prose('Run OpenObserve with both explicit and unknown query scan alongside the Better Stack regional drill:')}
          ${code(
            [
              'npx overageindex audit --baseline-gb 303 --baseline-events-m 303 --commit-m 303 --query-gb 3030 --spike-mode baseline --json',
              'npx overageindex audit --baseline-gb 303 --baseline-events-m 303 --commit-m 303 --query-unknown --spike-mode baseline --json',
              'npx overageindex drill better-stack --monthly-gb 303 --json'
            ].join('\n'),
            'OpenObserve vs Better Stack CLI commands'
          )}`
    }),
    scopeSection([
      `OpenObserve models public On-Demand rates (${usd(ooIngest)}/GB ingest + ${usd(ooQuery)}/GB query scan). Excluded per schema: ${ooExcluded}`,
      'Better Stack retention fees and 30-day totals stay marked Unverified pending invoice proof of cross-month rollover and first-month ramp.',
      'Self-hosted OpenObserve infrastructure and Better Stack uptime bundles are excluded.'
    ]),
    relatedSection([
      { path: '/openobserve-query-scan-pricing/', label: 'OpenObserve query scan pricing', note: 'how 0x to 30x scan ratios reshape the OpenObserve invoice' },
      { path: '/better-stack-regional-log-pricing/', label: 'Better Stack regional log pricing', note: 'EU, US, and Singapore ingestion ladder and retention boundary' },
      { path: '/signoz-vs-better-stack-log-pricing/', label: 'SigNoz vs Better Stack log pricing', note: 'comparing SigNoz 30d floor math against Better Stack regional ingest' },
      { path: '/openobserve-vs-signoz-log-pricing/', label: 'OpenObserve vs SigNoz log pricing', note: 'full 30-day per-GB comparison from 20 GB to 2,400 GB' }
    ]),
    faqSection(faq),
    sourceSection(schema, ['OO_PRICING', 'OO_MODELS', 'BS_PRICING', 'BS_API', 'BS_API_DOCS'])
  ];

  return {
    path: '/openobserve-vs-better-stack-log-pricing/',
    title: `OpenObserve vs Better Stack log pricing: ${usd(tGrowth.oo.baseline.total)} 30d On-Demand vs ${usd(tGrowth.us.ingestUSD)} US ingest`,
    description: `Compare OpenObserve Cloud On-Demand (${usd(ooIngest)}/GB + ${usd(ooQuery)}/GB query scan) against Better Stack Telemetry regional ingest (${usd(eu.ingestRate)} EU / ${usd(us.ingestRate)} US / ${usd(sg.ingestRate)} SG) across Small, Growth, and Scale tiers.`,
    summary: `At 303 GB: OpenObserve On-Demand ${usd(tGrowth.oo.baseline.total)} (10x query scan, 30d included) vs Better Stack ingest-only EU ${usd(tGrowth.eu.ingestUSD)} / US ${usd(tGrowth.us.ingestUSD)} / SG ${usd(tGrowth.sg.ingestUSD)}; contrasts query-unknown refusal with retention-unverified refusal`,
    faq,
    bodyHtml: sheet({
      schema,
      h1: `OpenObserve vs Better Stack log pricing: query-metered 30d cloud vs regional ingest`,
      deck: `At 303 GB, OpenObserve On-Demand bills ${usd(tGrowth.oo.baseline.total)} with 10x query scan (30d retention included). Better Stack’s verified ingestion spans ${usd(tGrowth.eu.ingestUSD)} (EU) to ${usd(tGrowth.sg.ingestUSD)} (SG), with 30-day retention still unverified.`,
      figure: figure({
        kicker: `303 GB monthly volume — OpenObserve 30d On-Demand (10x Q) vs Better Stack ingest only`,
        ratio: ooVsUsIngest,
        rows: [
          figureRow({
            label: 'OpenObserve Cloud On-Demand (30d, Q=3,030 GB)',
            amount: usd(tGrowth.oo.baseline.total),
            red: true,
            barHtml: bar({ ink: Number(tGrowth.oo.baseline.lines[0].amount.toFixed(2)), over: Number(tGrowth.oo.baseline.lines[1].amount.toFixed(2)), max: maxFig, hatchId: 'hatch-oo-bs-oo' }),
            foot: `${usd(tGrowth.oo.baseline.lines[0].amount)} ingest + ${usd(tGrowth.oo.baseline.lines[1].amount)} query scan (30d retention included)`
          }),
          figureRow({
            label: `Better Stack Singapore ingest only (${usd(sg.ingestRate)}/GB)`,
            amount: usd(tGrowth.sg.ingestUSD),
            barHtml: bar({ ink: Number(tGrowth.sg.ingestUSD.toFixed(2)), max: maxFig }),
            foot: `Ingest only (${qty(tGrowth.bs.billableIngestGB)} GB billable); retention & 30d total Unverified`
          }),
          figureRow({
            label: `Better Stack US ingest only (${usd(us.ingestRate)}/GB)`,
            amount: usd(tGrowth.us.ingestUSD),
            barHtml: bar({ ink: Number(tGrowth.us.ingestUSD.toFixed(2)), max: maxFig }),
            foot: `EU ingest is ${usd(tGrowth.eu.ingestUSD)}; retention & 30d total Unverified`
          })
        ]
      }),
      sections
    })
  };
}

/* ---------- 3) Datadog vs OpenObserve vs SigNoz (3-Way Tier Showdown) ---------- */

function threeWayLogsPage(schema) {
  const { ddIngest, ddCommit, ddExcess, ooIngest, ooQuery, szRate, szFloor } = getPlanRates(schema);
  const crossQ = computeDdOoCrossQ(schema);

  const tiers = [
    { name: 'Small startup (80 GB / 80M, C=80M, Q=800 GB)', sc: WORKLOAD_SCENARIOS[4] },
    { name: 'Growth team (300 GB / 300M, C=300M, Q=3,000 GB)', sc: WORKLOAD_SCENARIOS[0] },
    { name: 'Scale cluster (1,000 GB / 1,000M, C=1,000M, Q=10,000 GB)', sc: { ingestedGB: '1000', indexedM: '1000', committedM: '1000', queryGB: '10000', incidentQueryGB: '10000', spikeWindowHours: '24', spikeFactor: '5', spikeMode: 'sync' } },
    { name: 'High-volume fleet (2,400 GB / 2,400M, C=2,000M, Q=24,000 GB)', sc: WORKLOAD_SCENARIOS[11] }
  ].map((t) => {
    const syncSim = simulateHotLogs(schema, t.sc);
    const paySim = simulateHotLogs(schema, { ...t.sc, spikeMode: 'payload' });
    return {
      ...t,
      syncSim,
      paySim,
      dd: simVendor(syncSim, 'Datadog'),
      ddPay: simVendor(paySim, 'Datadog'),
      oo: simVendor(syncSim, 'OpenObserve'),
      sz: simVendor(syncSim, 'SigNoz')
    };
  });

  const tSmall = tiers[0];
  const tGrowth = tiers[1];
  const tFleet = tiers[3];
  const growthDdVsSz = timesRatio(tGrowth.dd.incident.total, tGrowth.sz.incident.total);
  const fleetBaseDdVsSz = timesRatio(tFleet.dd.baseline.total, tFleet.sz.baseline.total);

  const faq = [
    {
      name: 'How do Datadog, OpenObserve, and SigNoz compare at Small (80 GB), Growth (300 GB), and Fleet (2,400 GB) scales?',
      answer: `On 1 KB log lines with 10x query scan and a 24h 5x retry storm: at 80 GB, Datadog totals ${usd(tSmall.dd.incident.total)}, OpenObserve ${usd(tSmall.oo.incident.total)}, SigNoz ${usd(tSmall.sz.incident.total)} (floor absorbed). At 300 GB, Datadog ${usd(tGrowth.dd.incident.total)}, OpenObserve ${usd(tGrowth.oo.incident.total)}, SigNoz ${usd(tGrowth.sz.incident.total)}. At 2,400 GB (C=2,000M), Datadog ${usd(tFleet.dd.incident.total)}, OpenObserve ${usd(tFleet.oo.incident.total)}, SigNoz ${usd(tFleet.sz.incident.total)}.`
    },
    {
      name: 'Which vendor has the highest overage share during a 24-hour 5x retry storm?',
      answer: `At 300 GB / 300M (C=300M), the spike accounts for ${pct(tGrowth.dd.delta, tGrowth.dd.incident.total)} of Datadog’s incident month (${signed(tGrowth.dd.delta)}, of which ${usd(tGrowth.dd.indexOverageDelta)} is on-demand index overage), ${pct(tGrowth.oo.delta, tGrowth.oo.incident.total)} of OpenObserve’s (${signed(tGrowth.oo.delta)}), and ${pct(tGrowth.sz.delta, tGrowth.sz.incident.total)} of SigNoz’s (${signed(tGrowth.sz.delta)}).`
    },
    {
      name: 'Does Datadog always cost more than OpenObserve and SigNoz across all log shapes?',
      answer: `No. When log lines are large (low event count per GB), Datadog’s ${usd(ddIngest)}/GB ingest rate dominates over indexing. On a 24h 5x payload-only spike at 300 GB, Datadog adds only ${signed(tGrowth.ddPay.delta)} compared with OpenObserve ${signed(tGrowth.oo.delta)} and SigNoz ${signed(tGrowth.sz.delta)}.`
    },
    {
      name: 'Why are Honeycomb, Axiom, and Better Stack not columns in this 3-way table?',
      answer: `Only Datadog, OpenObserve, and SigNoz publish complete, deterministic 30-day hot log formulas derivable strictly from gigabytes, events, commitment, and query scan GB without fabricating missing tiers or retention rules.`
    }
  ];

  const baseRows = tiers.map((t) => ({
    cls: t.sc.id === 'retry-storm-24h-sync' ? 'is-cross' : '',
    cells: [
      { html: `<a href="${esc(fragmentFor(schema, t.sc))}">${esc(t.name)}</a>`, cls: 'row-key' },
      { html: esc(usd(t.dd.baseline.total)) },
      { html: esc(usd(t.oo.baseline.total)) },
      { html: esc(usd(t.sz.baseline.total)) },
      { html: esc(timesRatio(t.dd.baseline.total, t.sz.baseline.total)) }
    ]
  }));

  const spikeRows = tiers.map((t) => ({
    cells: [
      { html: `<a href="${esc(fragmentFor(schema, t.sc))}">${esc(t.name)}</a>`, cls: 'row-key' },
      { html: esc(`${usd(t.dd.incident.total)} (${signed(t.dd.delta)}, ${pct(t.dd.delta, t.dd.incident.total)})`), cls: 'is-red' },
      { html: esc(signed(t.ddPay.delta)) },
      { html: esc(`${usd(t.oo.incident.total)} (${signed(t.oo.delta)})`) },
      { html: esc(`${usd(t.sz.incident.total)} (${signed(t.sz.delta)})`) }
    ]
  }));

  const maxFig = Number(tGrowth.dd.incident.total.toFixed(2));
  const sections = [
    section({
      id: 'baseline-ladder',
      title: 'Quiet-month baseline across four company scales',
      meta: '1,000 bytes/event · 10x monthly query scan · 30-day retention',
      body: `${prose(
        `These three plans are the complete verified 30-day hot log main table in OverageIndex: Datadog Standard Logs (${usd(ddIngest)}/GB + ${usd(ddCommit)}/M committed / ${usd(ddExcess)}/M excess), OpenObserve Cloud On-Demand (${usd(ooIngest)}/GB + ${usd(ooQuery)}/GB scanned), and SigNoz Cloud Teams (max(${usd(szFloor)}, ${usd(szRate)}/GB)).`,
        `On 1 KB log lines, the three plans diverge cleanly across Small (80 GB), Growth (300 GB), Scale (1,000 GB), and Fleet (2,400 GB) tiers. Notice that at 2,400 GB (Scenario 12, C=2,000M), Datadog already carries chronic baseline on-demand overage before any outage begins, widening the quiet-month baseline gap with SigNoz to ${fleetBaseDdVsSz}.`
      )}
          ${table(
            '3-way quiet-month baseline across four workload scales',
            [
              { text: 'Workload tier' },
              { text: 'Datadog (30d)', num: true },
              { text: 'OpenObserve (30d)', num: true },
              { text: 'SigNoz Teams (30d)', num: true },
              { text: 'Datadog / SigNoz', num: true }
            ],
            baseRows
          )}
          ${actions(
            deepLink(fragmentFor(schema, tSmall.sc), 'Open Small 80 GB'),
            deepLink(fragmentFor(schema, tGrowth.sc), 'Open Growth 300 GB', true),
            deepLink(fragmentFor(schema, tFleet.sc), 'Open Fleet 2,400 GB')
          )}`
    }),
    section({
      id: 'spike-ladder',
      title: '24-hour 5x incident month: sync storm vs payload bloat',
      meta: 'Datadog commitment locked · OpenObserve steady Q',
      body: `${prose(
        `During a 24-hour 5x retry storm (sync mode), Datadog’s excess event meter drives the steepest spike jump at every scale, whereas during a payload-bloat spike (same extra gigabytes, zero extra events) Datadog’s marginal delta drops below both OpenObserve and SigNoz above the ${usd(szFloor)} floor.`
      )}
          ${table(
            '3-way 24h 5x incident totals and deltas across four scales',
            [
              { text: 'Workload tier' },
              { text: 'Datadog sync total (delta, share)', num: true },
              { text: 'Datadog payload delta', num: true },
              { text: 'OpenObserve total (delta)', num: true },
              { text: 'SigNoz total (delta)', num: true }
            ],
            spikeRows
          )}`
    }),
    section({
      id: 'cli-verify',
      title: 'Reproduce all three tiers offline with one CLI',
      body: `${prose('Run the built-in Small (05), Growth (01), and Fleet (12) scenarios locally:')}
          ${code(
            [
              'npx overageindex audit --scenario 05 --json',
              'npx overageindex audit --scenario 01 --json',
              'npx overageindex audit --scenario 12 --json'
            ].join('\n'),
            '3-way tier audit CLI commands'
          )}`
    }),
    scopeSection([
      'Models 30-day full-index hot logs (100% of events indexed) on US direct public list prices only.',
      'OpenObserve holds query scan steady at 10x baseline GB; heavier dashboarding shifts OpenObserve upward (crossing Datadog on-demand at 5 KB lines above ' + `${qty(crossQ)} GB` + ').',
      'Excludes negotiated enterprise contracts, Datadog Flex Logs/exclusion filters, OpenObserve 12-month contracts, and self-hosted labor.'
    ]),
    relatedSection([
      { path: '/datadog-vs-signoz-log-pricing/', label: 'Datadog vs SigNoz log pricing', note: '1v1 deep dive on event-size break-even' },
      { path: '/datadog-vs-openobserve-log-pricing/', label: 'Datadog vs OpenObserve log pricing', note: `1v1 deep dive on the ${qty(crossQ)} GB query crossover` },
      { path: '/openobserve-vs-signoz-log-pricing/', label: 'OpenObserve vs SigNoz log pricing', note: '1v1 volume ladder from 20 GB to 2,400 GB' },
      { path: '/log-event-size-pricing-break-even/', label: 'Log event size break-even', note: 'how 250 B to 20 KB lines reorder all three vendors' }
    ]),
    faqSection(faq),
    sourceSection(schema, ['DD_LIST', 'DD_LOG_BILLING', 'OO_PRICING', 'OO_MODELS', 'SZ_PRICING'])
  ];

  return {
    path: '/datadog-vs-openobserve-vs-signoz-log-pricing/',
    title: `Datadog vs OpenObserve vs SigNoz log pricing: ${usd(tGrowth.dd.incident.total)} vs ${usd(tGrowth.oo.incident.total)} vs ${usd(tGrowth.sz.incident.total)} at 300 GB`,
    description: `Three-way 30-day hot log pricing comparison across Small (80 GB), Growth (300 GB), Scale (1,000 GB), and Fleet (2,400 GB) workloads — quiet baselines, 24h 5x retry storms, and payload-bloat deltas.`,
    summary: `3-way 24h 5x sync totals: 80 GB (${usd(tSmall.dd.incident.total)} / ${usd(tSmall.oo.incident.total)} / ${usd(tSmall.sz.incident.total)}), 300 GB (${usd(tGrowth.dd.incident.total)} / ${usd(tGrowth.oo.incident.total)} / ${usd(tGrowth.sz.incident.total)}), 2,400 GB (${usd(tFleet.dd.incident.total)} / ${usd(tFleet.oo.incident.total)} / ${usd(tFleet.sz.incident.total)})`,
    faq,
    bodyHtml: sheet({
      schema,
      h1: `Datadog vs OpenObserve vs SigNoz: 3-way 30-day log pricing from 80 GB to 2,400 GB`,
      deck: `Side-by-side 30-day bills for all three verified hot log plans across Small, Growth, Scale, and Fleet tiers. At 300 GB with a 24h 5x retry storm, Datadog totals ${usd(tGrowth.dd.incident.total)} (${growthDdVsSz} SigNoz’s ${usd(tGrowth.sz.incident.total)}), while OpenObserve lands at ${usd(tGrowth.oo.incident.total)}.`,
      figure: figure({
        kicker: `Growth tier (300 GB / 300M, Q=3,000 GB) + 24h 5x retry storm`,
        ratio: growthDdVsSz,
        rows: [
          figureRow({
            label: 'Datadog Standard Logs (30d)',
            amount: usd(tGrowth.dd.incident.total),
            red: true,
            barHtml: bar({ ink: Number(tGrowth.dd.baseline.total.toFixed(2)), over: Number(tGrowth.dd.delta.toFixed(2)), max: maxFig, hatchId: 'hatch-3w-dd' }),
            foot: `${usd(tGrowth.dd.baseline.total)} base ${signed(tGrowth.dd.delta)} spike (${pct(tGrowth.dd.delta, tGrowth.dd.incident.total)} of month)`
          }),
          figureRow({
            label: 'OpenObserve Cloud On-Demand (30d)',
            amount: usd(tGrowth.oo.incident.total),
            barHtml: bar({ ink: Number(tGrowth.oo.baseline.total.toFixed(2)), over: Number(tGrowth.oo.delta.toFixed(2)), max: maxFig, hatchId: 'hatch-3w-oo' }),
            foot: `${usd(tGrowth.oo.baseline.total)} base ${signed(tGrowth.oo.delta)} spike (at 3,000 GB scanned)`
          }),
          figureRow({
            label: 'SigNoz Cloud Teams (30d)',
            amount: usd(tGrowth.sz.incident.total),
            barHtml: bar({ ink: Number(tGrowth.sz.baseline.total.toFixed(2)), over: Number(tGrowth.sz.delta.toFixed(2)), max: maxFig, hatchId: 'hatch-3w-sz' }),
            foot: `${usd(tGrowth.sz.baseline.total)} base ${signed(tGrowth.sz.delta)} spike at ${usd(szRate)}/GB`
          })
        ]
      }),
      sections
    })
  };
}

/* ---------- 4) New Relic vs Grafana Cloud Pricing Cliffs ---------- */

function newRelicVsGrafanaPage(schema) {
  const nrCap = schema.drills.newRelicSeats.standard.maxFullUsers;
  const nrOver = nrCap + 1;
  const nr5 = evaluateNewRelicSeats(schema, { edition: 'standard', fullUsers: nrCap, coreUsers: 0 });
  const nr5Core1 = evaluateNewRelicSeats(schema, { edition: 'standard', fullUsers: nrCap, coreUsers: 1 });
  const nr6Pro = evaluateNewRelicSeats(schema, { edition: 'pro', fullUsers: nrOver, coreUsers: 0 });
  const nr10Std = evaluateNewRelicSeats(schema, { edition: 'standard', fullUsers: nrCap, coreUsers: 5 });
  const nr10Pro = evaluateNewRelicSeats(schema, { edition: 'pro', fullUsers: nrCap + 5, coreUsers: 0 });
  const nr15Std = evaluateNewRelicSeats(schema, { edition: 'standard', fullUsers: nrCap, coreUsers: 10 });
  const nr15Pro = evaluateNewRelicSeats(schema, { edition: 'pro', fullUsers: nrCap + 10, coreUsers: 0 });
  const nrJump = nr6Pro.proOptions.annualMonthlyEquiv.total.sub(nr5.total);

  const gf8k60 = evaluateGrafanaDpm(schema, { activeSeries: '8000', scrapeIntervalSec: '60' });
  const gf8k15 = evaluateGrafanaDpm(schema, { activeSeries: '8000', scrapeIntervalSec: '15' });
  const gf8k10 = evaluateGrafanaDpm(schema, { activeSeries: '8000', scrapeIntervalSec: '10' });
  const gf15k15 = evaluateGrafanaDpm(schema, { activeSeries: '15000', scrapeIntervalSec: '15' });
  const gf25k15 = evaluateGrafanaDpm(schema, { activeSeries: '25000', scrapeIntervalSec: '15' });

  const nrRatio = timesRatio(nr6Pro.proOptions.annualMonthlyEquiv.total, nr5.total);
  const gfRatio = timesRatio(gf8k15.billableSeries, gf8k60.billableSeries);
  const nrExcluded = schema.coverageBoundaries.find((b) => b.vendor === 'New Relic').excluded;
  const gfExcluded = schema.coverageBoundaries.find((b) => b.vendor === 'Grafana Cloud').excluded;

  const faq = [
    {
      name: 'Why are New Relic seats and Grafana Cloud DPM compared without adding them into a combined bill?',
      answer: `New Relic’s drill prices user seats only (excluding data ingest), whereas Grafana Cloud’s drill prices Prometheus metrics excess series driven by DPM (excluding the ${usd(gf8k60.proPlatformFeeUSD)} Pro fee, active user seats, logs, and traces). Comparing their step-function cliff mechanics side by side keeps each meter honest.`
    },
    {
      name: 'Which cliff hits harder for a small engineering team: New Relic’s seat cap or Grafana Cloud’s 15s scrape interval?',
      answer: `New Relic Standard enforces a hard ${nrCap}-seat ceiling and refuses a ${ordinal(nrOver)} Full User (over_limit); billing all ${nrOver} Full Users requires an explicit upgrade of the entire account to Pro (${usd(nr5.total)}/mo to ${usd(nr6Pro.proOptions.annualMonthlyEquiv.total)}/mo annual, ${signed(nrJump)}/mo, or ${nrRatio}). Tightening 8,000 Prometheus series from 60s to 15s on Grafana Cloud turns 8,000 series into ${gf8k15.billableSeries.formatNumber(0)} billable series (${usd(gf8k15.illustrativeFirstTierUSD)}/mo illustrative first-tier excess).`
    },
    {
      name: 'How do engineering teams avoid each cliff without switching vendors?',
      answer: `On New Relic, keep non-admin readers on Core seats (${nrCap} Full + 1 Core stays on Standard at ${usd(nr5Core1.total)}/mo) and audit roles before UTC month-end. On Grafana Cloud, keep global Prometheus scrape_interval at 60s and apply 15s scraping only to critical jobs.`
    }
  ];

  const nrRows = [
    {
      label: `${nrCap} Full Users (at Standard cap)`,
      std: usd(nr5.total),
      pro: 'Not required',
      delta: '$0.00 (baseline)',
      href: fragmentFor(schema, WORKLOAD_SCENARIOS[0], { drill: 'newrelic', nrEdition: 'standard', nrFull: nrCap, nrCore: 0 })
    },
    {
      label: `${nrOver} Full Users (exceeds Standard cap)`,
      std: `Refused (max ${nrCap} Full)`,
      pro: usd(nr6Pro.proOptions.annualMonthlyEquiv.total),
      delta: `${signed(nrJump)} vs ${nrCap} Std Full`,
      red: true,
      href: fragmentFor(schema, WORKLOAD_SCENARIOS[0], { drill: 'newrelic', nrEdition: 'standard', nrFull: nrOver, nrCore: 0 })
    },
    {
      label: `${nrOver} users (${nrCap} Full + 1 Core vs ${nrOver} Pro Full)`,
      std: usd(nr5Core1.total),
      pro: usd(nr6Pro.proOptions.annualMonthlyEquiv.total),
      delta: `${signed(nr6Pro.proOptions.annualMonthlyEquiv.total.sub(nr5Core1.total))} vs Std hybrid`,
      red: true,
      href: fragmentFor(schema, WORKLOAD_SCENARIOS[0], { drill: 'newrelic', nrEdition: 'pro', nrFull: nrOver, nrCore: 0 })
    },
    {
      label: `${nrCap + 5} users (${nrCap} Full + 5 Core vs ${nrCap + 5} Pro Full)`,
      std: usd(nr10Std.total),
      pro: usd(nr10Pro.proOptions.annualMonthlyEquiv.total),
      delta: `${signed(nr10Pro.proOptions.annualMonthlyEquiv.total.sub(nr10Std.total))} vs Std hybrid`,
      red: true,
      href: fragmentFor(schema, WORKLOAD_SCENARIOS[0], { drill: 'newrelic', nrEdition: 'pro', nrFull: nrCap + 5, nrCore: 0 })
    },
    {
      label: `${nrCap + 10} users (${nrCap} Full + 10 Core vs ${nrCap + 10} Pro Full)`,
      std: usd(nr15Std.total),
      pro: usd(nr15Pro.proOptions.annualMonthlyEquiv.total),
      delta: `${signed(nr15Pro.proOptions.annualMonthlyEquiv.total.sub(nr15Std.total))} vs Std hybrid`,
      red: true,
      href: fragmentFor(schema, WORKLOAD_SCENARIOS[0], { drill: 'newrelic', nrEdition: 'pro', nrFull: nrCap + 10, nrCore: 0 })
    }
  ].map((r) => ({
    cls: r.std.startsWith('Refused') ? 'is-refused' : '',
    cells: [
      { html: `<a href="${esc(r.href)}">${esc(r.label)}</a>`, cls: 'row-key' },
      { html: esc(r.std), cls: r.std.startsWith('Refused') ? 'cell-refused' : '' },
      { html: esc(r.pro), cls: r.red ? 'is-red' : '' },
      { html: esc(r.delta), cls: r.red ? 'is-red' : '' }
    ]
  }));

  const gfRows = [
    { label: '8,000 series @ 60s (1 DPM)', res: gf8k60, s: '8000', i: '60' },
    { label: '8,000 series @ 15s (4 DPM)', res: gf8k15, s: '8000', i: '15' },
    { label: '8,000 series @ 10s (6 DPM)', res: gf8k10, s: '8000', i: '10' },
    { label: '15,000 series @ 15s (4 DPM)', res: gf15k15, s: '15000', i: '15' },
    { label: '25,000 series @ 15s (4 DPM)', res: gf25k15, s: '25000', i: '15' }
  ].map((r) => ({
    cls: r.s === '8000' && r.i === '15' ? 'is-cross' : '',
    cells: [
      { html: `<a href="${esc(fragmentFor(schema, WORKLOAD_SCENARIOS[0], { drill: 'grafana', gfSeries: r.s, gfInterval: r.i }))}">${esc(r.label)}</a>`, cls: 'row-key' },
      { html: esc(r.res.totalDpm.formatNumber(0)) },
      { html: esc(r.res.billableSeries.formatNumber(0)) },
      { html: esc(r.res.excessSeries.formatNumber(0)), cls: r.res.excessSeries.isZero() ? '' : 'is-red' },
      { html: esc(usd(r.res.illustrativeFirstTierUSD)), cls: r.res.excessSeries.isZero() ? '' : 'is-red' }
    ]
  }));

  const maxFig = Number(Rat.max(nrJump, gf25k15.illustrativeFirstTierUSD).toFixed(2));
  const sections = [
    section({
      id: 'newrelic-cliff',
      title: 'New Relic: discrete headcount cliff at the Standard seat cap',
      meta: `Standard caps at ${nrCap} Full Users (${usd(nr5.total)}) · single edition per account`,
      body: `${prose(
        `New Relic’s sharpest non-linear jump is triggered by an HR or SSO event: granting a ${ordinal(nrOver)} Full User seat. Standard enforces a hard ${nrCap}-seat ceiling and refuses a ${ordinal(nrOver)} Full User (over_limit) rather than billing a mixed account. Keeping all ${nrOver} engineers on Full Users requires explicitly moving the entire account to Pro (${usd(nr5.total)} → ${usd(nr6Pro.proOptions.annualMonthlyEquiv.total)}, +${usd(nrJump)}/mo vs ${nrCap} Std Full); assigning additional engineers to Core seats stays on Standard hybrid.`
      )}
          ${table(
            'New Relic Standard ceiling refusal, Standard hybrid, and explicit Pro annual totals',
            [
              { text: 'Team composition' },
              { text: 'Standard / hybrid', num: true },
              { text: 'Explicit Pro annual', num: true },
              { text: 'Monthly delta (explicit baseline)', num: true }
            ],
            nrRows
          )}`
    }),
    section({
      id: 'grafana-cliff',
      title: 'Grafana Cloud: config-driven DPM cliff on Prometheus scrape intervals',
      meta: `${gf8k60.includedSeries.formatNumber(0)} included series · ${usd(gf8k60.firstTierRatePerThousand)}/1k starting tier`,
      body: `${prose(
        `Grafana Cloud’s sharpest non-linear jump is triggered by a one-line YAML diff: shortening Prometheus scrape_interval. Because billable series equals max(P95 active series, P95 total DPM / ${schema.drills.grafanaDpm.includedDpmPerSeries}), cutting scrape interval from 60s to 15s scales billable series by ${gfRatio} even when active series never change.`,
        `At 25,000 active series scraped every 15s, billable series hit ${gf25k15.billableSeries.formatNumber(0)} (${gf25k15.excessSeries.formatNumber(0)} excess = ${usd(gf25k15.illustrativeFirstTierUSD)}/mo illustrative first-tier overage).`
      )}
          ${table(
            'Grafana Cloud DPM billable series and illustrative first-tier excess',
            [
              { text: 'Metrics profile' },
              { text: 'Total DPM', num: true },
              { text: 'Billable series', num: true },
              { text: 'Excess series', num: true },
              { text: 'Illustrative first-tier', num: true }
            ],
            gfRows
          )}
          ${actions(
            deepLink(fragmentFor(schema, WORKLOAD_SCENARIOS[0], { drill: 'newrelic', nrEdition: 'pro', nrFull: nrOver, nrCore: 0 }), `Open New Relic ${nrOver}-seat drill`, true),
            deepLink(fragmentFor(schema, WORKLOAD_SCENARIOS[0], { drill: 'grafana', gfSeries: '8000', gfInterval: '15' }), 'Open Grafana 15s drill')
          )}`
    }),
    section({
      id: 'cli-verify',
      title: 'Reproduce both drills offline',
      body: `${prose('Run both standalone drills directly via the offline CLI:')}
          ${code(
            [
              `npx overageindex drill new-relic --edition standard --full-users ${nrOver} --json`,
              `npx overageindex drill new-relic --edition pro --full-users ${nrOver} --billing annual --json`,
              'npx overageindex drill grafana --active-series 8000 --scrape-interval 15 --json',
              'npx overageindex drill grafana --active-series 25000 --scrape-interval 15 --json'
            ].join('\n'),
            'New Relic vs Grafana Cloud CLI commands'
          )}`
    }),
    scopeSection([
      `New Relic drill models seats only. Excluded per schema: ${nrExcluded}`,
      `Grafana Cloud drill models starting-tier DPM excess series only. Excluded per schema: ${gfExcluded}`,
      'Meters are strictly isolated; do not sum seat costs and metrics DPM costs into a full-stack TCO.'
    ]),
    relatedSection([
      { path: '/new-relic-full-user-pricing/', label: 'New Relic full user pricing', note: 'seat-by-seat Standard progression and UTC peak billing rule' },
      { path: '/grafana-cloud-dpm-pricing/', label: 'Grafana Cloud DPM pricing', note: 'full 60s to 5s scrape interval ladder' },
      { path: '/high-cardinality-prometheus-metrics-cost/', label: 'High-cardinality Prometheus metrics cost', note: 'cardinality explosion × scrape interval matrix up to 100k series' },
      { path: '/seat-based-vs-usage-based-observability-cliffs/', label: 'Seat-based vs usage-based cliffs', note: 'exact +1 unit marginal cost at every vendor cliff' }
    ]),
    faqSection(faq),
    sourceSection(schema, ['NR_PRICING', 'NR_USAGE_PLAN', 'NR_USER_BILLING', 'GF_PRICING', 'GF_METRICS_DOCS'])
  ];

  return {
    path: '/new-relic-vs-grafana-cloud-pricing-cliffs/',
    title: `New Relic vs Grafana Cloud pricing cliffs: ${signed(nrJump)} seat jump vs ${usd(gf8k15.illustrativeFirstTierUSD)} DPM jump`,
    description: `Compare New Relic’s ${nrCap}-to-${nrOver} Full User seat cliff (${usd(nr5.total)} to ${usd(nr6Pro.proOptions.annualMonthlyEquiv.total)}/mo) against Grafana Cloud’s Prometheus scrape-interval DPM cliff (${usd(gf8k15.illustrativeFirstTierUSD)} to ${usd(gf25k15.illustrativeFirstTierUSD)}/mo illustrative).`,
    summary: `Isolated cliffs: New Relic ${nrCap}→${nrOver} Full Users ${usd(nr5.total)}→${usd(nr6Pro.proOptions.annualMonthlyEquiv.total)} (${signed(nrJump)}, ${nrRatio}) vs Grafana Cloud 60s→15s on 8k series (${usd(gf8k15.illustrativeFirstTierUSD)}) and 25k series (${usd(gf25k15.illustrativeFirstTierUSD)})`,
    faq,
    bodyHtml: sheet({
      schema,
      h1: `New Relic vs Grafana Cloud pricing cliffs: headcount ceilings vs scrape-interval DPM`,
      deck: `New Relic Standard refuses a ${ordinal(nrOver)} Full User (over_limit), requiring an explicit Pro upgrade adding ${signed(nrJump)}/mo vs ${nrCap} Standard Full Users; Grafana Cloud jumps when a Prometheus config edit cuts scrape_interval from 60s to 15s (${usd(gf8k15.illustrativeFirstTierUSD)}/mo at 8k series, ${usd(gf25k15.illustrativeFirstTierUSD)}/mo at 25k series).`,
      figure: figure({
        kicker: `Monthly jump at each vendor’s modeled cliff (isolated meters, not summed)`,
        ratio: nrRatio,
        rows: [
          figureRow({
            label: `New Relic: ${nrCap} Std → ${nrOver} Pro annual Full Users`,
            amount: signed(nrJump),
            red: true,
            barHtml: bar({ ink: 0, over: Number(nrJump.toFixed(2)), max: maxFig, hatchId: 'hatch-nrgf-nr' }),
            foot: `${usd(nr5.total)} → ${usd(nr6Pro.proOptions.annualMonthlyEquiv.total)}/mo (seats only; ${nrCap} Full + 1 Core = ${usd(nr5Core1.total)})`
          }),
          figureRow({
            label: 'Grafana Cloud: 25,000 series @ 15s scrape',
            amount: signed(gf25k15.illustrativeFirstTierUSD),
            red: true,
            barHtml: bar({ ink: 0, over: Number(gf25k15.illustrativeFirstTierUSD.toFixed(2)), max: maxFig, hatchId: 'hatch-nrgf-gf25' }),
            foot: `${gf25k15.billableSeries.formatNumber(0)} billable (${gf25k15.excessSeries.formatNumber(0)} excess at ${usd(gf25k15.firstTierRatePerThousand)}/1k)`
          }),
          figureRow({
            label: 'Grafana Cloud: 8,000 series @ 15s scrape',
            amount: signed(gf8k15.illustrativeFirstTierUSD),
            barHtml: bar({ ink: Number(gf8k15.illustrativeFirstTierUSD.toFixed(2)), max: maxFig }),
            foot: `${gf8k15.billableSeries.formatNumber(0)} billable (${gf8k15.excessSeries.formatNumber(0)} excess; 60s = ${usd(gf8k60.illustrativeFirstTierUSD)})`
          })
        ]
      }),
      sections
    })
  };
}

export function buildExtraComparisonPages(schema) {
  return [
    signozVsBetterStackPage(schema),
    openObserveVsBetterStackPage(schema),
    threeWayLogsPage(schema),
    newRelicVsGrafanaPage(schema)
  ];
}
