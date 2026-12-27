// Six vendor-specific billing cliff, metering trap, and excluded-vendor transparency pages.
// Every calculated dollar figure, series count, break-even, and source metadata is derived from pricing-schemas.json.

import {
  computeNextMonthRecommit,
  computeQueryCrossover,
  computeSigNozIncremental,
  simulateHotLogs
} from '../engine/core.mjs';
import { Rat } from '../engine/decimal.mjs';
import {
  evaluateBetterStackRegional,
  evaluateGrafanaDpm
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

/* ---------- 6) Grafana Cloud DPM Pricing ---------- */

function grafanaDpmPage(schema) {
  const gf60 = evaluateGrafanaDpm(schema, { activeSeries: '8000', scrapeIntervalSec: '60' });
  const gf30 = evaluateGrafanaDpm(schema, { activeSeries: '8000', scrapeIntervalSec: '30' });
  const gf20 = evaluateGrafanaDpm(schema, { activeSeries: '8000', scrapeIntervalSec: '20' });
  const gf15 = evaluateGrafanaDpm(schema, { activeSeries: '8000', scrapeIntervalSec: '15' });
  const gf10 = evaluateGrafanaDpm(schema, { activeSeries: '8000', scrapeIntervalSec: '10' });
  const gf5 = evaluateGrafanaDpm(schema, { activeSeries: '8000', scrapeIntervalSec: '5' });

  const intervals = [gf60, gf30, gf20, gf15, gf10, gf5];
  const scaleCounts = ['5000', '8000', '10000', '15000', '25000'].map((s) => ({
    s,
    r60: evaluateGrafanaDpm(schema, { activeSeries: s, scrapeIntervalSec: '60' }),
    r30: evaluateGrafanaDpm(schema, { activeSeries: s, scrapeIntervalSec: '30' }),
    r15: evaluateGrafanaDpm(schema, { activeSeries: s, scrapeIntervalSec: '15' })
  }));

  const link = (series, interval) =>
    fragmentFor(schema, WORKLOAD_SCENARIOS[0], { drill: 'grafana', gfSeries: series, gfInterval: interval });
  const ratio = timesRatio(gf15.billableSeries, gf60.billableSeries);
  const includedText = gf60.includedSeries.formatNumber(0);
  const rateText = usd(gf60.firstTierRatePerThousand);
  const platformFeeText = usd(gf60.proPlatformFeeUSD);
  const includedDpm = schema.drills.grafanaDpm.includedDpmPerSeries;

  const faq = [
    {
      name: 'Why does changing scrape_interval from 60s to 15s raise a Grafana Cloud metrics bill without adding any new series?',
      answer: `Grafana Cloud computes billable series as max(P95 active series, P95 total DPM / ${includedDpm}). At 8,000 active series and 60s scrape, total DPM is ${gf60.totalDpm.formatNumber(0)} (${gf60.billableSeries.formatNumber(0)} billable, inside the ${includedText} included allowance). At 15s, each series emits ${qty(gf15.dpmPerSeries)} DPM (${gf15.totalDpm.formatNumber(0)} total DPM), turning 8,000 series into ${gf15.billableSeries.formatNumber(0)} billable series and ${gf15.excessSeries.formatNumber(0)} excess series (${usd(gf15.illustrativeFirstTierUSD)}/mo illustrative first-tier overage).`
    },
    {
      name: `Does the ${usd(gf15.illustrativeFirstTierUSD)} figure include the Grafana Cloud Pro platform fee?`,
      answer: `No. The ${usd(gf15.illustrativeFirstTierUSD)} figure multiplies ${gf15.excessSeries.formatNumber(0)} excess billable series by the starting tier rate of ${rateText} per 1,000 series. The ${platformFeeText}/mo Pro platform fee, volume discounts, logs, traces, and active users are excluded.`
    },
    {
      name: 'What happens at a 10-second scrape interval on 8,000 active series?',
      answer: `At 10s, each series emits ${qty(gf10.dpmPerSeries)} DPM (${gf10.totalDpm.formatNumber(0)} total DPM), producing ${gf10.billableSeries.formatNumber(0)} billable series, ${gf10.excessSeries.formatNumber(0)} excess series above ${includedText}, and ${usd(gf10.illustrativeFirstTierUSD)}/mo at the illustrative ${rateText}/1k starting tier.`
    },
    {
      name: 'Can I check a Prometheus scrape interval change from the command line?',
      answer: `Yes. Run npx overageindex drill grafana --active-series 8000 --scrape-interval 15 --json to compute exact DPM, billable series, excess series, and illustrative first-tier USD offline.`
    }
  ];

  const intervalRows = intervals.map((r) => {
    const sec = r.scrapeIntervalSec.toFixed(0);
    const hasExcess = !r.excessSeries.isZero();
    return {
      cls: sec === '15' ? 'is-cross' : '',
      cells: [
        { html: `<a href="${esc(link('8000', sec))}">${esc(`${sec}s scrape`)}</a>`, cls: 'row-key' },
        { html: esc(`${qty(r.dpmPerSeries)} DPM`) },
        { html: esc(r.totalDpm.formatNumber(0)) },
        { html: esc(r.billableSeries.formatNumber(0)) },
        { html: esc(r.excessSeries.formatNumber(0)), cls: hasExcess ? 'is-red' : '' },
        { html: esc(usd(r.illustrativeFirstTierUSD)), cls: hasExcess ? 'is-red' : '' }
      ]
    };
  });

  const scaleRows = scaleCounts.map((row) => ({
    cells: [
      { html: esc(`${Rat.from(row.s).formatNumber(0)} series`), cls: 'row-key' },
      { html: esc(`${row.r60.billableSeries.formatNumber(0)} (${usd(row.r60.illustrativeFirstTierUSD)})`) },
      { html: esc(`${row.r30.billableSeries.formatNumber(0)} (${usd(row.r30.illustrativeFirstTierUSD)})`) },
      {
        html: esc(`${row.r15.billableSeries.formatNumber(0)} (${usd(row.r15.illustrativeFirstTierUSD)})`),
        cls: row.r15.excessSeries.isZero() ? '' : 'is-red'
      }
    ]
  }));

  const firstCrossing = scaleCounts.find((r) => !r.r15.excessSeries.isZero()) || scaleCounts[scaleCounts.length - 1];
  const maxFig = Number(gf10.billableSeries.toFixed(0));
  const sections = [
    section({
      id: 'dpm-formula',
      title: `How 8,000 series become ${gf15.billableSeries.formatNumber(0)} billable series`,
      meta: `${includedText} series included · ${includedDpm} DPM per series · ${rateText}/1k starting tier`,
      body: `${prose(
        `Grafana Cloud Pro includes ${includedText} active series at ${includedDpm} data point per minute (DPM) per series. When Prometheus scrapes faster than every 60 seconds, total DPM rises linearly even though the number of active time series does not move.`,
        `Under the documented formula max(P95 active series, P95 total DPM / ${includedDpm}), tightening 8,000 series from 60s to 15s lifts billable series from ${gf60.billableSeries.formatNumber(0)} (${usd(gf60.illustrativeFirstTierUSD)} excess) to ${gf15.billableSeries.formatNumber(0)} (${gf15.excessSeries.formatNumber(0)} excess = ${usd(gf15.illustrativeFirstTierUSD)}/mo at the ${rateText}/1k starting tier).`
      )}
          ${table(
            'Grafana Cloud DPM amplification on 8,000 steady active series',
            [
              { text: 'Scrape interval' },
              { text: 'DPM / series', num: true },
              { text: 'Total DPM', num: true },
              { text: 'Billable series', num: true },
              { text: `Excess over ${includedText}`, num: true },
              { text: 'Illustrative first-tier', num: true }
            ],
            intervalRows
          )}
          ${actions(
            deepLink(link('8000', '15'), 'Open 8,000 series at 15s in simulator', true),
            deepLink(link('8000', '60'), 'Open 60s baseline')
          )}`
    }),
    section({
      id: 'series-scale',
      title: 'Series count vs scrape interval matrix',
      meta: 'Billable series and illustrative first-tier overage',
      body: `${prose(
        `Even a ${Rat.from(firstCrossing.s).formatNumber(0)}-series cluster crosses the ${includedText} included threshold when scraping every 15 seconds (${firstCrossing.r15.billableSeries.formatNumber(0)} billable series, ${usd(firstCrossing.r15.illustrativeFirstTierUSD)}/mo excess). Larger clusters amplify both active series and DPM simultaneously.`
      )}
          ${table(
            'Grafana Cloud billable series across cluster sizes and scrape intervals',
            [
              { text: 'Active series (P95)' },
              { text: '60s scrape (1 DPM)', num: true },
              { text: '30s scrape (2 DPM)', num: true },
              { text: '15s scrape (4 DPM)', num: true }
            ],
            scaleRows
          )}`
    }),
    section({
      id: 'cli-check',
      title: 'Check a scrape-interval edit offline',
      body: `${prose('Run the Grafana DPM drill locally before merging a Prometheus global scrape_interval change:')}
          ${code(
            [
              'npx overageindex drill grafana --active-series 8000 --scrape-interval 60',
              'npx overageindex drill grafana --active-series 8000 --scrape-interval 15 --json'
            ].join('\n'),
            'Grafana DPM CLI commands'
          )}`
    }),
    scopeSection([
      `Models steady P95 active series and P95 total DPM at the starting tier rate (${rateText}/1k excess series). Volume tier discounts above higher series counts are not modeled.`,
      `Excludes the ${platformFeeText}/mo Grafana Cloud Pro base platform fee, active user seats, Grafana Logs, Tempo traces, and synthetic monitoring.`,
      'Assumes uniform scrape_interval across all active series; mixed per-job scrape intervals require summing DPM per job before applying the formula.'
    ]),
    relatedSection([
      { path: '/datadog-vs-new-relic-vs-grafana-billing-cliffs/', label: 'Datadog vs New Relic vs Grafana cliffs', note: 'how DPM amplification compares with log and seat cliffs' },
      { path: '/ci-observability-cost-gate/', label: 'CI/CD observability cost gate', note: 'block scrape_interval regressions automatically in pull requests' },
      { path: '/observability-cost-mcp-server/', label: 'MCP server and CLI', note: 'run drill_grafana_metrics_dpm from Claude Desktop, Cursor, or Codex' }
    ]),
    faqSection(faq),
    sourceSection(schema, gf60.refs)
  ];

  return {
    path: '/grafana-cloud-dpm-pricing/',
    title: `Grafana Cloud DPM pricing: 60s to 15s turns 8,000 series into ${gf15.billableSeries.formatNumber(0)} (${usd(gf15.illustrativeFirstTierUSD)})`,
    description: `Worked Grafana Cloud metrics DPM calculator guide: why tightening Prometheus scrape_interval from 60s to 15s on 8,000 series creates ${gf15.excessSeries.formatNumber(0)} excess billable series (${usd(gf15.illustrativeFirstTierUSD)}/mo illustrative first-tier).`,
    summary: `Steady 8,000 series: 60s (${gf60.billableSeries.formatNumber(0)} billable, ${usd(gf60.illustrativeFirstTierUSD)}), 30s (${gf30.billableSeries.formatNumber(0)}, ${usd(gf30.illustrativeFirstTierUSD)}), 15s (${gf15.billableSeries.formatNumber(0)}, ${usd(gf15.illustrativeFirstTierUSD)}), 10s (${gf10.billableSeries.formatNumber(0)}, ${usd(gf10.illustrativeFirstTierUSD)}) at ${rateText}/1k starting tier`,
    faq,
    bodyHtml: sheet({
      schema,
      h1: `Grafana Cloud scrape interval pricing: 60s to 15s multiplies billable series by ${ratio}`,
      deck: `Keeping active series under ${includedText} does not keep a Grafana Cloud metrics bill at zero if Prometheus scrapes every 15 seconds. On 8,000 active series, 15s scraping generates ${gf15.totalDpm.formatNumber(0)} DPM and ${usd(gf15.illustrativeFirstTierUSD)}/mo in illustrative first-tier excess.`,
      figure: figure({
        kicker: `8,000 active series across scrape intervals (${includedText} included allowance)`,
        ratio,
        rows: [
          figureRow({
            label: `10s scrape (${qty(gf10.dpmPerSeries)} DPM/series)`,
            amount: usd(gf10.illustrativeFirstTierUSD),
            red: true,
            barHtml: bar({ ink: Number(Rat.min(gf10.billableSeries, gf10.includedSeries).toFixed(0)), over: Number(gf10.excessSeries.toFixed(0)), max: maxFig, hatchId: 'hatch-gf-10' }),
            foot: `${gf10.billableSeries.formatNumber(0)} billable (${gf10.excessSeries.formatNumber(0)} excess) at ${rateText}/1k`
          }),
          figureRow({
            label: `15s scrape (${qty(gf15.dpmPerSeries)} DPM/series)`,
            amount: usd(gf15.illustrativeFirstTierUSD),
            red: true,
            barHtml: bar({ ink: Number(Rat.min(gf15.billableSeries, gf15.includedSeries).toFixed(0)), over: Number(gf15.excessSeries.toFixed(0)), max: maxFig, hatchId: 'hatch-gf-15' }),
            foot: `${gf15.billableSeries.formatNumber(0)} billable (${gf15.excessSeries.formatNumber(0)} excess) at ${rateText}/1k`
          }),
          figureRow({
            label: `60s scrape (${qty(gf60.dpmPerSeries)} DPM/series)`,
            amount: usd(gf60.illustrativeFirstTierUSD),
            barHtml: bar({ ink: Number(Rat.min(gf60.billableSeries, gf60.includedSeries).toFixed(0)), max: maxFig }),
            foot: `${gf60.billableSeries.formatNumber(0)} billable (within ${includedText} included allowance)`
          })
        ]
      }),
      sections
    })
  };
}

/* ---------- 7) SigNoz Minimum Spend Floor ---------- */

function signozFloorPage(schema) {
  const szPlan = schema.plans.find((p) => p.id === 'signoz.teams.monthly.logsOnly');
  const szRate = Rat.from(szPlan.lines[0].rate);
  const szFloor = Rat.from(szPlan.total.minimumUSD);
  const floorEdge = szFloor.div(szRate);

  const belowEdge = Rat.max(floorEdge.sub(Rat.from('0.5')), Rat.ONE);
  const aboveEdge = floorEdge.add(Rat.from('0.5'));
  const rawVolEntries = [
    { rat: Rat.from('40'), str: '40', isFloorEdge: false },
    { rat: Rat.from('80'), str: '80', isFloorEdge: false },
    { rat: Rat.from('100'), str: '100', isFloorEdge: false },
    { rat: belowEdge, str: belowEdge.toFixed(6), isFloorEdge: false },
    { rat: floorEdge, str: floorEdge.toFixed(6), isFloorEdge: true },
    { rat: aboveEdge, str: aboveEdge.toFixed(6), isFloorEdge: false },
    { rat: Rat.from('200'), str: '200', isFloorEdge: false },
    { rat: Rat.from('300'), str: '300', isFloorEdge: false }
  ];
  const uniqueVols = [];
  for (const entry of rawVolEntries) {
    const existing = uniqueVols.find((x) => x.rat.eq(entry.rat));
    if (existing) {
      if (entry.isFloorEdge) existing.isFloorEdge = true;
    } else {
      uniqueVols.push({ ...entry });
    }
  }
  uniqueVols.sort((a, b) => a.rat.cmp(b.rat));

  const volumes = uniqueVols.map((entry) => {
    const gb = entry.rat;
    const sim = simulateHotLogs(schema, {
      ingestedGB: gb,
      indexedM: gb,
      committedM: gb,
      queryGB: '0',
      spikeMode: 'baseline'
    });
    const sz = simVendor(sim, 'SigNoz').baseline;
    const effPerGb = sz.total.div(gb);
    return {
      gb,
      isFloorEdge: entry.isFloorEdge,
      sz,
      effPerGb,
      sc: { ingestedGB: entry.str, indexedM: entry.str, committedM: entry.str, queryGB: '0', spikeWindowHours: '0', spikeFactor: '1', spikeMode: 'baseline' }
    };
  });

  const earlySim = simulateHotLogs(schema, WORKLOAD_SCENARIOS[4]);
  const szEarly = simVendor(earlySim, 'SigNoz');
  const floorEdgeSc = {
    ...WORKLOAD_SCENARIOS[5],
    ingestedGB: floorEdge.toFixed(6),
    indexedM: floorEdge.toFixed(6),
    committedM: floorEdge.toFixed(6)
  };
  const floorSpikeSim = simulateHotLogs(schema, {
    ...floorEdgeSc,
    spikeWindowHours: '24',
    spikeFactor: '5',
    spikeMode: 'sync'
  });
  const szFloorSpike = simVendor(floorSpikeSim, 'SigNoz');

  const rawPriors = ['0', '20', '30', szFloor.toFixed(0), '80'];
  const uniquePriors = rawPriors
    .filter((v, i, arr) => arr.findIndex((x) => Rat.from(x).eq(Rat.from(v))) === i)
    .sort((a, b) => Rat.from(a).cmp(Rat.from(b)));
  const incCases = uniquePriors.map((prior) => ({
    prior: Rat.from(prior),
    added: Rat.from('30'),
    res: computeSigNozIncremental({ priorUsageUSD: prior, addedLogUSD: '30', minimumUSD: szPlan.total.minimumUSD })
  }));
  const inc30 = incCases.find((c) => c.prior.toFixed(0) === '30');

  const faq = [
    {
      name: `Is SigNoz Teams ${usd(szFloor)} a flat fee added on top of ${usd(szRate)}/GB?`,
      answer: `No. SigNoz Teams applies a ${usd(szFloor)} monthly minimum spend floor across account usage: max(${usd(szFloor)}, usage). At 300 GB, the bill is ${usd(volumes[volumes.length - 1].sz.total)} (not ${usd(volumes[volumes.length - 1].sz.total.add(szFloor))}).`
    },
    {
      name: `At what monthly log volume does the SigNoz ${usd(szFloor)} minimum floor stop applying?`,
      answer: `At exactly ${qty(floorEdge)} GB (${qty(floorEdge)} × ${usd(szRate)} = ${usd(szFloor)}). Below ${qty(floorEdge)} GB, a standalone logs-only account pays ${usd(szFloor)}. Above ${qty(floorEdge)} GB, every extra GB costs ${usd(szRate)}.`
    },
    {
      name: 'Why does a 24-hour 5x spike add $0.00 on an 80 GB SigNoz baseline?',
      answer: `An 80 GB baseline plus a 24-hour 5x spike reaches ${qty(earlySim.expanded.incident.ingestedGB)} GB (${usd(szEarly.incident.rawSum)} raw usage), which is still below the ${usd(szFloor)} minimum spend floor. The monthly bill stays ${usd(szEarly.incident.total)} (${signed(szEarly.delta)}).`
    },
    {
      name: 'What does $30 of logs add to an existing SigNoz account spending $30 on traces?',
      answer: `Because the existing account was already billed the ${usd(szFloor)} minimum floor, moving combined usage from $30.00 to $60.00 changes the bill from ${usd(inc30.res.before)} to ${usd(inc30.res.after)} — an incremental increase of ${usd(inc30.res.incremental)}.`
    }
  ];

  const addedLogsGB = Rat.from('30').div(szRate);
  const volRows = volumes.map((v) => ({
    cls: v.isFloorEdge ? 'is-cross' : '',
    cells: [
      { html: `<a href="${esc(fragmentFor(schema, v.sc))}">${escText(`${qty(v.gb)} GB`)}</a>`, cls: 'row-key' },
      { html: esc(usd(v.sz.rawSum)) },
      { html: esc(v.isFloorEdge ? 'At floor' : v.sz.floorApplied ? 'Floor active' : 'Above floor') },
      { html: esc(usd(v.sz.total)) },
      { html: esc(`${usd(v.effPerGb)}/GB`) }
    ]
  }));

  const incRows = incCases.map((c) => ({
    cls: c.prior.toFixed(0) === '30' ? 'is-cross' : '',
    cells: [
      { html: esc(usd(c.prior)), cls: 'row-key' },
      { html: esc(usd(c.added)) },
      { html: esc(usd(c.res.before)) },
      { html: esc(usd(c.res.after)) },
      { html: esc(signed(c.res.incremental)) }
    ]
  }));

  const at40 = volumes[0];
  const at300 = volumes[volumes.length - 1];
  const maxFig = Number(at300.sz.total.toFixed(2));
  const sections = [
    section({
      id: 'floor-boundary',
      title: `The ${qty(floorEdge)} GB floor boundary`,
      meta: `Formula: max(${usd(szFloor)}, GB × ${usd(szRate)})`,
      body: `${prose(
        `A common spreadsheet mistake when modeling SigNoz Cloud Teams is treating the ${usd(szFloor)} minimum spend as an additive base fee (${usd(szFloor)} + ${usd(szRate)}/GB). The verified public pricing rule is a floor: max(${usd(szFloor)}, usage).`,
        `Below ${qty(floorEdge)} GB, effective per-GB cost rises because the floor holds the invoice at ${usd(szFloor)} (for example, ${usd(at40.effPerGb)}/GB at 40 GB). At ${qty(floorEdge)} GB and above, the effective rate locks at ${usd(szRate)}/GB.`
      )}
          ${table(
            'SigNoz Cloud Teams standalone logs bill around the floor boundary',
            [
              { text: 'Monthly ingest' },
              { text: 'Raw usage', num: true },
              { text: 'Floor status' },
              { text: 'Billed total', num: true },
              { text: 'Effective rate', num: true }
            ],
            volRows
          )}
          ${actions(
            deepLink(fragmentFor(schema, floorEdgeSc), `Open ${qty(floorEdge)} GB floor edge`, true),
            deepLink(fragmentFor(schema, WORKLOAD_SCENARIOS[4]), 'Open 80 GB floor-absorbed spike')
          )}`
    }),
    section({
      id: 'spike-absorption',
      title: 'Floor absorption during an incident spike',
      body: prose(
        `On an 80 GB baseline (Scenario 05), a 24-hour 5x spike adds ${qty(earlySim.expanded.delta.extraGB)} GB, taking monthly usage to ${qty(earlySim.expanded.incident.ingestedGB)} GB (${usd(szEarly.incident.rawSum)} raw). Because that remains under ${usd(szFloor)}, the spike adds ${usd(szEarly.delta)}.`,
        `Starting right on the ${qty(floorEdge)} GB edge, the same 24-hour 5x spike adds ${qty(floorSpikeSim.expanded.delta.extraGB)} GB and bills every extra gigabyte immediately (${signed(szFloorSpike.delta)}, taking the month from ${usd(szFloorSpike.baseline.total)} to ${usd(szFloorSpike.incident.total)}).`
      )
    }),
    section({
      id: 'incremental-account',
      title: 'Existing-account incremental cost (shared multi-signal floor)',
      meta: `Adding $30.00 of logs (${qty(addedLogsGB)} GB) to existing traces/metrics spend`,
      body: `${prose(
        `Because SigNoz’s ${usd(szFloor)} minimum applies across the entire account rather than per signal, adding logs to an existing SigNoz account costs max(${usd(szFloor)}, prior + logs) − max(${usd(szFloor)}, prior).`
      )}
          ${table(
            'SigNoz incremental log cost across prior non-log account usage',
            [
              { text: 'Prior non-log usage' },
              { text: 'Added logs', num: true },
              { text: 'Bill before', num: true },
              { text: 'Bill after', num: true },
              { text: 'Incremental delta', num: true }
            ],
            incRows
          )}`
    }),
    scopeSection([
      `Models SigNoz Cloud Teams 30-day log retention (${usd(szRate)}/GB) and the ${usd(szFloor)} monthly minimum spend floor.`,
      'Metrics samples, trace ingestion, longer retention tiers, Enterprise plans, and self-hosted infrastructure are excluded.',
      'Public US list prices only; startup credits and negotiated discounts are omitted.'
    ]),
    relatedSection([
      { path: '/datadog-vs-signoz-log-pricing/', label: 'Datadog vs SigNoz log pricing', note: 'how event indexing compares with SigNoz per-GB pricing' },
      { path: '/openobserve-vs-signoz-log-pricing/', label: 'OpenObserve vs SigNoz log pricing', note: `where the ${usd(szFloor)} floor crosses OpenObserve On-Demand` },
      { path: '/log-spike-incident-cost/', label: 'Log spike incident cost', note: 'comparing retry storms and weekend loops across three plans' }
    ]),
    faqSection(faq),
    sourceSection(schema, ['SZ_PRICING'])
  ];

  return {
    path: '/signoz-minimum-spend-pricing/',
    title: `SigNoz minimum spend pricing: ${usd(szFloor)} floor ends at ${qty(floorEdge)} GB (${usd(szRate)}/GB)`,
    description: `How SigNoz Cloud Teams’ ${usd(szFloor)} monthly minimum spend floor works for 30-day logs: ${qty(floorEdge)} GB crossover, floor-absorbed spikes at 80 GB (${signed(szEarly.delta)}), and existing-account incremental math.`,
    summary: `SigNoz Teams floor max(${usd(szFloor)}, ${usd(szRate)}/GB) ends at ${qty(floorEdge)} GB; 80 GB 24h 5x spike adds ${signed(szEarly.delta)}; $30 prior + $30 logs adds ${signed(inc30.res.incremental)} incremental`,
    faq,
    bodyHtml: sheet({
      schema,
      h1: `SigNoz Cloud Teams ${usd(szFloor)} minimum spend floor: exact ${qty(floorEdge)} GB cutoff`,
      deck: `SigNoz’s ${usd(szFloor)} minimum is a floor, not a surcharge. Standalone log usage up to ${qty(floorEdge)} GB bills ${usd(szFloor)} flat, absorbing small spikes; every gigabyte past ${qty(floorEdge)} GB bills ${usd(szRate)}.`,
      figure: figure({
        kicker: `Floor boundary vs linear scaling (${usd(szRate)}/GB, 30d logs)`,
        ratio: `${qty(floorEdge)} GB`,
        rows: [
          figureRow({
            label: '300 GB (above floor, linear)',
            amount: usd(at300.sz.total),
            barHtml: bar({ ink: Number(at300.sz.total.toFixed(2)), max: maxFig }),
            foot: `300 GB × ${usd(szRate)} = ${usd(at300.sz.total)} (${usd(szRate)}/GB effective)`
          }),
          figureRow({
            label: `${qty(floorEdge)} GB (exact floor edge)`,
            amount: usd(szFloor),
            barHtml: bar({ ink: Number(szFloor.toFixed(2)), max: maxFig }),
            foot: `${qty(floorEdge)} GB × ${usd(szRate)} = ${usd(szFloor)} (${usd(szRate)}/GB effective)`
          }),
          figureRow({
            label: '80 GB + 24h 5x spike (90.67 GB)',
            amount: usd(szEarly.incident.total),
            barHtml: bar({ ink: Number(szEarly.incident.rawSum.toFixed(2)), over: Number(szFloor.sub(szEarly.incident.rawSum).toFixed(2)), max: maxFig, hatchId: 'hatch-sz-floor' }),
            foot: `${usd(szEarly.incident.rawSum)} raw usage padded to ${usd(szFloor)} floor (${signed(szEarly.delta)} spike delta)`
          })
        ]
      }),
      sections
    })
  };
}

/* ---------- 8) OpenObserve Query Scan Pricing ---------- */

function openObserveQueryPage(schema) {
  const ooPlan = schema.plans.find((p) => p.id === 'oo.cloud.ondemand');
  const ooIngestRate = Rat.from(ooPlan.lines.find((l) => l.id === 'ingest').rate);
  const ooQueryRate = Rat.from(ooPlan.lines.find((l) => l.id === 'query').rate);
  const ooExcluded = schema.coverageBoundaries.find((b) => b.vendor === 'OpenObserve').excluded;
  const crossQ = computeDdOoCrossQ(schema);
  const crossMult = crossQ.div(Rat.from('300'));
  const crossSc = { ...WORKLOAD_SCENARIOS[7], queryGB: crossQ.toFixed(0), incidentQueryGB: crossQ.toFixed(0) };

  const rawMultEntries = [
    { rat: Rat.from('0'), isCross: false },
    { rat: Rat.from('5'), isCross: false },
    { rat: Rat.from('10'), isCross: false },
    { rat: crossMult, isCross: true },
    { rat: Rat.from('20'), isCross: false },
    { rat: Rat.from('30'), isCross: false }
  ];
  const uniqueMults = [];
  for (const entry of rawMultEntries) {
    const existing = uniqueMults.find((x) => x.rat.eq(entry.rat));
    if (existing) {
      if (entry.isCross) existing.isCross = true;
    } else {
      uniqueMults.push({ ...entry });
    }
  }
  uniqueMults.sort((a, b) => a.rat.cmp(b.rat));

  const multipliers = uniqueMults.map((entry) => {
    const multRat = entry.rat;
    const qGB = entry.isCross ? crossQ : Rat.from('300').mul(multRat);
    const sim = simulateHotLogs(schema, {
      ingestedGB: '300',
      indexedM: '60',
      committedM: '0',
      queryGB: qGB,
      spikeMode: 'baseline'
    });
    const oo = simVendor(sim, 'OpenObserve').baseline;
    const dd = simVendor(sim, 'Datadog').baseline;
    return {
      mult: qty(multRat),
      isCross: entry.isCross,
      qGB,
      ingest: oo.lines[0].amount,
      query: oo.lines[1].amount,
      total: oo.total,
      ddTotal: dd.total,
      share: pct(oo.lines[1].amount, oo.total),
      sc: { ingestedGB: '300', indexedM: '60', committedM: '0', queryGB: qGB.toFixed(0), spikeWindowHours: '0', spikeFactor: '1', spikeMode: 'baseline' }
    };
  });

  const unknownSim = simulateHotLogs(schema, WORKLOAD_SCENARIOS[9]);
  const ooUnknown = simVendor(unknownSim, 'OpenObserve');

  const surgeCases = [
    { label: 'Steady query scan (3,000 GB → 3,000 GB)', incQ: '3000' },
    { label: '2x outage debugging scan (3,000 GB → 6,000 GB)', incQ: '6000' },
    { label: '4x war-room scan surge (3,000 GB → 12,000 GB)', incQ: '12000' }
  ].map((c) => {
    const sc = { ...WORKLOAD_SCENARIOS[0], incidentQueryGB: c.incQ };
    const sim = simulateHotLogs(schema, sc);
    const oo = simVendor(sim, 'OpenObserve');
    return { ...c, sc, oo };
  });

  const m0 = multipliers.find((m) => m.qGB.isZero());
  const m10 = multipliers.find((m) => m.qGB.eq(Rat.from('3000')));
  const mCross = multipliers.find((m) => m.isCross);
  const m30 = multipliers.find((m) => m.qGB.eq(Rat.from('9000')));
  const cross = computeQueryCrossover(schema, { queryPoints: [crossQ] });

  const faq = [
    {
      name: 'How much does OpenObserve Cloud charge for query scans?',
      answer: `On public On-Demand list prices, OpenObserve Cloud charges ${usd(ooQueryRate)} per GB scanned in queries, on top of ${usd(ooIngestRate)}/GB for log ingestion (30-day default retention).`
    },
    {
      name: 'How large can the query-scan share of an OpenObserve bill become?',
      answer: `At 300 GB ingested, ingestion is ${usd(m0.ingest)}. Scanning 10x ingest (3,000 GB) adds ${usd(m10.query)} (${m10.share} of the ${usd(m10.total)} total). Scanning 30x ingest (9,000 GB) adds ${usd(m30.query)} (${m30.share} of the ${usd(m30.total)} total).`
    },
    {
      name: 'Why does OverageIndex refuse OpenObserve totals when query GB is unknown?',
      answer: `Because silently substituting 0 GB queried drops the bill from ${usd(mCross.total)} (at ${qty(crossQ)} GB) or ${usd(m30.total)} (at 9,000 GB) down to ${usd(m0.ingest)} and hides the exact ${usd(cross.datadogOnDemand.total)} crossover against Datadog on-demand.`
    },
    {
      name: 'Can incident troubleshooting double OpenObserve’s spike delta?',
      answer: `Yes. On the 300 GB baseline, a 24-hour 5x ingest spike adds ${usd(surgeCases[0].oo.delta)} when query scan stays at 3,000 GB, but rises to ${usd(surgeCases[1].oo.delta)} if outage debugging doubles scanned data to 6,000 GB, and ${usd(surgeCases[2].oo.delta)} at 12,000 GB.`
    }
  ];

  const multRows = multipliers.map((m) => ({
    cls: m.isCross ? 'is-cross' : '',
    cells: [
      { html: `<a href="${esc(fragmentFor(schema, m.sc))}">${escText(`${m.mult}x (${qty(m.qGB)} GB)`)}</a>`, cls: 'row-key' },
      { html: esc(usd(m.ingest)) },
      { html: esc(usd(m.query)) },
      { html: esc(m.share) },
      { html: esc(usd(m.total)), cls: m.total.cmp(m.ddTotal) > 0 ? 'is-red' : '' }
    ]
  }));
  multRows.push({
    cls: 'is-refused',
    cells: [
      { html: `<a href="${esc(fragmentFor(schema, WORKLOAD_SCENARIOS[9]))}">Unknown (blank)</a>`, cls: 'row-key is-red' },
      { html: esc(usd(ooUnknown.baseline.lines[0].amount)) },
      { html: 'Unknown', cls: 'cell-refused' },
      { html: '—' },
      { html: 'Refused', cls: 'cell-refused' }
    ]
  });

  const surgeRows = surgeCases.map((c) => ({
    cells: [
      { html: `<a href="${esc(fragmentFor(schema, c.sc))}">${esc(c.label)}</a>`, cls: 'row-key' },
      { html: esc(usd(c.oo.baseline.total)) },
      { html: esc(usd(c.oo.incident.lines[0].amount)) },
      { html: esc(usd(c.oo.incident.lines[1].amount)) },
      { html: esc(usd(c.oo.incident.total)) },
      { html: esc(signed(c.oo.delta)), cls: c.incQ === '3000' ? '' : 'is-red' }
    ]
  }));

  const maxFig = Number(m30.total.toFixed(2));
  const sections = [
    section({
      id: 'scan-multipliers',
      title: 'Query scan multiplier table at 300 GB ingested',
      meta: `On-Demand ingest ${usd(ooIngestRate)}/GB + query scan ${usd(ooQueryRate)}/GB`,
      body: `${prose(
        `Ingest volume is only part of an OpenObserve Cloud On-Demand bill. Every scheduled alert, auto-refreshing dashboard panel, and ad-hoc grep scans stored data at ${usd(ooQueryRate)}/GB.`,
        `At 300 GB monthly ingest (${usd(m0.ingest)} base ingestion), the table below shows how the monthly bill climbs from 0x to 30x scan ratios — and why leaving query scan blank forces an explicit refusal instead of silently defaulting to zero.`
      )}
          ${table(
            'OpenObserve Cloud On-Demand bill across query scan multipliers at 300 GB',
            [
              { text: 'Monthly scan ratio' },
              { text: 'Ingest fee', num: true },
              { text: 'Query scan fee', num: true },
              { text: 'Query share', num: true },
              { text: 'Month total', num: true }
            ],
            multRows
          )}
          ${actions(
            deepLink(fragmentFor(schema, WORKLOAD_SCENARIOS[9]), 'Open unknown-query refusal in simulator', true),
            deepLink(fragmentFor(schema, crossSc), `Open ${qty(crossQ)} GB crossover`)
          )}`
    }),
    section({
      id: 'outage-surge',
      title: 'Outage debugging: when ingest and query scan spike together',
      meta: '300 GB baseline + 24h 5x ingest spike (340 GB incident month)',
      body: `${prose(
        `During a major outage, engineers query logs far more heavily than during a quiet month. OverageIndex lets you set an incident-month query scan separately from baseline query scan so war-room dashboard refreshes are priced explicitly.`
      )}
          ${table(
            'OpenObserve outage query surge scenarios',
            [
              { text: 'Query behavior during incident' },
              { text: 'Baseline', num: true },
              { text: 'Incident ingest', num: true },
              { text: 'Incident query', num: true },
              { text: 'Incident total', num: true },
              { text: 'Added to bill', num: true }
            ],
            surgeRows
          )}`
    }),
    scopeSection([
      `Uses OpenObserve Cloud On-Demand list rates (${usd(ooIngestRate)}/GB ingest + ${usd(ooQueryRate)}/GB query scan, 30-day default retention).`,
      `Excluded OpenObserve scope per schema: ${ooExcluded}`,
      'Does not estimate how much data your specific SQL/search queries will scan; measure scanned GB from your query engine before committing.'
    ]),
    relatedSection([
      { path: '/datadog-vs-openobserve-log-pricing/', label: 'Datadog vs OpenObserve log pricing', note: `exact ${qty(crossQ)} GB query crossover against Datadog on-demand` },
      { path: '/openobserve-vs-signoz-log-pricing/', label: 'OpenObserve vs SigNoz log pricing', note: 'per-GB comparison with and without query scan fees' },
      { path: '/observability-bill-audit-checklist/', label: '12-scenario bill audit checklist', note: 'includes Scenarios 07–10 for query crossover and refusal' }
    ]),
    faqSection(faq),
    sourceSection(schema, ['OO_PRICING', 'OO_MODELS', 'DD_LIST', 'DD_LOG_BILLING'])
  ];

  return {
    path: '/openobserve-query-scan-pricing/',
    title: `OpenObserve query scan pricing: ${usd(m0.ingest)} ingest vs ${usd(m30.total)} at 30x scan`,
    description: `How OpenObserve Cloud’s ${usd(ooQueryRate)}/GB query scan meter scales from ${usd(m0.ingest)} (Q=0) to ${usd(m30.total)} (Q=9,000 GB) at 300 GB ingest, plus outage query surges and unknown-query refusal.`,
    summary: `At 300 GB ingest (${usd(m0.ingest)}), OpenObserve On-Demand reaches ${usd(m10.total)} (10x scan), ${usd(mCross.total)} (${mCross.mult}x crossover at ${qty(crossQ)} GB), and ${usd(m30.total)} (30x scan, ${m30.share} query); unknown Q refuses total`,
    faq,
    bodyHtml: sheet({
      schema,
      h1: `OpenObserve query scan pricing: why unknown query GB refuses a total`,
      deck: `At 300 GB ingested, OpenObserve’s ${usd(ooQueryRate)}/GB scan charge adds ${usd(m10.query)} at 10x scan and ${usd(m30.query)} at 30x scan (${m30.share} of the bill). Treating unknown query volume as zero hides the real cost.`,
      figure: figure({
        kicker: `300 GB ingested (${usd(m0.ingest)} base) as monthly query scan climbs`,
        ratio: m30.share,
        rows: [
          figureRow({
            label: '30x scan (9,000 GB queried)',
            amount: usd(m30.total),
            red: true,
            barHtml: bar({ ink: Number(m30.ingest.toFixed(2)), over: Number(m30.query.toFixed(2)), max: maxFig, hatchId: 'hatch-oo-30' }),
            foot: `${usd(m30.ingest)} ingest + ${usd(m30.query)} query scan (${m30.share} of total)`
          }),
          figureRow({
            label: `${mCross.mult}x scan (${qty(crossQ)} GB — Datadog on-demand tie)`,
            amount: usd(mCross.total),
            red: true,
            barHtml: bar({ ink: Number(mCross.ingest.toFixed(2)), over: Number(mCross.query.toFixed(2)), max: maxFig, hatchId: 'hatch-oo-15' }),
            foot: `${usd(mCross.ingest)} ingest + ${usd(mCross.query)} query scan`
          }),
          figureRow({
            label: '0x scan (0 GB queried — ingest only)',
            amount: usd(m0.total),
            barHtml: bar({ ink: Number(m0.ingest.toFixed(2)), max: maxFig }),
            foot: `Ingest only; never assumed when query volume is unknown`
          })
        ]
      }),
      sections
    })
  };
}

/* ---------- 9) Better Stack Regional Log Pricing ---------- */

function betterStackRegionalPage(schema) {
  const bs303 = evaluateBetterStackRegional(schema, { ingestedGB: '303' });
  const eu = bs303.regions.find((r) => r.code === 'EU');
  const us = bs303.regions.find((r) => r.code === 'US');
  const sg = bs303.regions.find((r) => r.code === 'SG');

  const ladder = ['3', '53', '103', '303', '1003', '2403'].map((gbStr) => {
    const res = evaluateBetterStackRegional(schema, { ingestedGB: gbStr });
    const rEu = res.regions.find((r) => r.code === 'EU');
    const rUs = res.regions.find((r) => r.code === 'US');
    const rSg = res.regions.find((r) => r.code === 'SG');
    return { gbStr, res, rEu, rUs, rSg, spread: rSg.ingestUSD.sub(rEu.ingestUSD) };
  });

  const sgVsEu = timesRatio(sg.ingestRate, eu.ingestRate);
  const sgVsUs = timesRatio(sg.ingestRate, us.ingestRate);
  const link = (bsGb) => fragmentFor(schema, WORKLOAD_SCENARIOS[0], { drill: 'betterstack', bsGb });

  const faq = [
    {
      name: 'How much does Better Stack Telemetry charge per GB of log ingestion by region?',
      answer: `After the ${qty(bs303.freeIngestGB)} GB (${bs303.freeRetentionDays}-day) free allowance, verified pay-as-you-go list ingestion rates are ${usd(eu.ingestRate)}/GB in Europe, ${usd(us.ingestRate)}/GB in the United States, and ${usd(sg.ingestRate)}/GB in Singapore.`
    },
    {
      name: `Why is Better Stack Singapore ${sgVsEu} more expensive than Europe on ingestion?`,
      answer: `Singapore lists at ${usd(sg.ingestRate)}/GB versus Europe at ${usd(eu.ingestRate)}/GB (${sgVsEu}) and US at ${usd(us.ingestRate)}/GB (${sgVsUs}). On 303 GB ingested (${qty(bs303.billableIngestGB)} GB billable), ingestion alone is ${usd(eu.ingestUSD)} in EU, ${usd(us.ingestUSD)} in US, and ${usd(sg.ingestUSD)} in SG.`
    },
    {
      name: 'Why does OverageIndex list Better Stack retention list rates but refuse to calculate a 30-day total?',
      answer: `Better Stack’s pricing page and public API publish retention list prices (${usd(eu.retentionRate)} EU, ${usd(us.retentionRate)} US, ${usd(sg.retentionRate)} SG per GB-month), but do not document invoice-verified rules for cross-month inventory rollover, first-month storage ramp, or partial-month proration. Until verified, retention fees and 30-day totals remain Unverified.`
    }
  ];

  const ladderRows = ladder.map((r) => ({
    cls: r.gbStr === '303' ? 'is-cross' : '',
    cells: [
      { html: `<a href="${esc(link(r.gbStr))}">${escText(`${r.gbStr} GB`)}</a>`, cls: 'row-key' },
      { html: escText(`${qty(r.res.billableIngestGB)} GB`) },
      { html: esc(usd(r.rEu.ingestUSD)) },
      { html: esc(usd(r.rUs.ingestUSD)) },
      { html: esc(usd(r.rSg.ingestUSD)), cls: r.rSg.ingestUSD.isZero() ? '' : 'is-red' },
      { html: esc(usd(r.spread)) },
      { html: 'Unverified', cls: 'cell-refused' }
    ]
  }));

  const maxFig = Number(sg.ingestUSD.toFixed(2));
  const sections = [
    section({
      id: 'regional-ladder',
      title: 'Verified regional ingest across six monthly volumes',
      meta: `First ${qty(bs303.freeIngestGB)} GB free · retention & 30d total refused`,
      body: `${prose(
        `Better Stack publishes regional ingestion rates through both its pricing page and its public JSON pricing API. Data residency choice changes ingestion costs sharply: Europe is ${usd(eu.ingestRate)}/GB, United States is ${usd(us.ingestRate)}/GB, and Singapore is ${usd(sg.ingestRate)}/GB (${sgVsEu} EU).`,
        `Every row below subtracts the ${qty(bs303.freeIngestGB)} GB free allowance and reports verified ingestion only. Retention fees and 30-day totals stay explicitly Unverified.`
      )}
          ${table(
            'Better Stack Telemetry regional ingest ladder',
            [
              { text: 'Monthly ingest' },
              { text: 'Billable GB', num: true },
              { text: 'EU ingest', num: true },
              { text: 'US ingest', num: true },
              { text: 'SG ingest', num: true },
              { text: 'SG minus EU', num: true },
              { text: '30d total' }
            ],
            ladderRows
          )}
          ${actions(
            deepLink(link('303'), 'Open 303 GB regional table in simulator', true),
            deepLink(link('1003'), 'Open 1,003 GB regional table')
          )}`
    }),
    section({
      id: 'retention-boundary',
      title: 'Why retention fees are separated from ingestion',
      body: `${prose(
        `Published retention list rates are ${usd(eu.retentionRate)}/GB-month (EU), ${usd(us.retentionRate)}/GB-month (US), and ${usd(sg.retentionRate)}/GB-month (SG). Because public documentation does not prove how cross-month rolling retention inventory or month-1 ramp is billed on actual invoices, multiplying those numbers by 30 days would be an unverified assumption.`,
        `Run the offline CLI drill to inspect both the verified ingest numbers and the explicit Unverified boundary flags in structured JSON:`
      )}
          ${code('npx overageindex drill better-stack --monthly-gb 303 --json', 'Better Stack regional CLI command')}`
    }),
    scopeSection([
      `Verified regional ingestion only (US, EU, SG) after the ${qty(bs303.freeIngestGB)} GB free allowance.`,
      'Retention fees and 30-day totals are intentionally marked Unverified and refused.',
      'Excludes Better Stack uptime plans, incident management seats, bundles, and private contracts.'
    ]),
    relatedSection([
      { path: '/datadog-vs-better-stack-log-pricing/', label: 'Datadog vs Better Stack log pricing', note: 'comparing verified ingestion without fabricating a 30d total' },
      { path: '/why-honeycomb-axiom-clickhouse-are-excluded/', label: 'Excluded and deferred vendors', note: 'why OverageIndex marks uncertain meters Unverified' },
      { path: '/pricing-changes/', label: 'Rate card revisions', note: 'official Better Stack API and pricing doc digests' }
    ]),
    faqSection(faq),
    sourceSection(schema, bs303.refs)
  ];

  return {
    path: '/better-stack-regional-log-pricing/',
    title: `Better Stack regional log pricing: ${usd(eu.ingestUSD)} EU, ${usd(us.ingestUSD)} US, ${usd(sg.ingestUSD)} SG at 303 GB`,
    description: `Verified Better Stack Telemetry pay-as-you-go log ingest across Europe (${usd(eu.ingestRate)}/GB), US (${usd(us.ingestRate)}/GB), and Singapore (${usd(sg.ingestRate)}/GB) after ${qty(bs303.freeIngestGB)} GB free, with explicit Unverified retention boundaries.`,
    summary: `303 GB (${qty(bs303.billableIngestGB)} GB billable): EU ${usd(eu.ingestUSD)}, US ${usd(us.ingestUSD)}, SG ${usd(sg.ingestUSD)} (${sgVsEu} EU); retention & 30d total explicitly Unverified`,
    faq,
    bodyHtml: sheet({
      schema,
      h1: `Better Stack regional log ingest: Singapore costs ${sgVsEu} Europe`,
      deck: `For 303 GB ingested (${qty(bs303.billableIngestGB)} GB billable after ${qty(bs303.freeIngestGB)} GB free), verified Better Stack ingestion runs ${usd(eu.ingestUSD)} in Europe, ${usd(us.ingestUSD)} in the US, and ${usd(sg.ingestUSD)} in Singapore. Retention fees and 30-day totals remain refused until invoice-verified.`,
      figure: figure({
        kicker: `303 GB monthly ingest (${qty(bs303.billableIngestGB)} GB billable) — Singapore vs Europe`,
        ratio: sgVsEu,
        rows: [
          figureRow({
            label: `Singapore (${usd(sg.ingestRate)}/GB)`,
            amount: usd(sg.ingestUSD),
            red: true,
            barHtml: bar({ ink: Number(eu.ingestUSD.toFixed(2)), over: Number(sg.ingestUSD.sub(eu.ingestUSD).toFixed(2)), max: maxFig, hatchId: 'hatch-bs-sg' }),
            foot: `${usd(sg.ingestUSD.sub(eu.ingestUSD))} more than EU on ingest alone`
          }),
          figureRow({
            label: `United States (${usd(us.ingestRate)}/GB)`,
            amount: usd(us.ingestUSD),
            barHtml: bar({ ink: Number(us.ingestUSD.toFixed(2)), max: maxFig }),
            foot: `${usd(us.ingestRate)}/GB verified list ingest`
          }),
          figureRow({
            label: `Europe (${usd(eu.ingestRate)}/GB)`,
            amount: usd(eu.ingestUSD),
            barHtml: bar({ ink: Number(eu.ingestUSD.toFixed(2)), max: maxFig }),
            foot: `Lowest verified regional ingest rate`
          })
        ]
      }),
      sections
    })
  };
}

/* ---------- 10) Datadog Log Commitment Sizing & Overage Penalty ---------- */

function datadogCommitmentPage(schema) {
  const ddPlan = schema.plans.find((p) => p.id === 'dd.logs.standard.monthly');
  const ingestRate = Rat.from(ddPlan.lines.find((l) => l.id === 'ingest').rate);
  const indexLine = ddPlan.lines.find((l) => l.id === 'index');
  const commitRate = Rat.from(indexLine.committedRate);
  const excessRate = Rat.from(indexLine.excessRate);
  const penaltyPerM = excessRate.sub(commitRate);
  const surchargePct = pct(penaltyPerM, commitRate);
  const asymmetryRatio = timesRatio(commitRate, penaltyPerM);

  // Boundary table around C=300M
  const boundaryPoints = ['250', '299', '300', '301', '340', '420'].map((mStr) => {
    const sim = simulateHotLogs(schema, {
      ingestedGB: '300',
      indexedM: mStr,
      committedM: '300',
      queryGB: '3000',
      spikeMode: 'baseline'
    });
    const dd = simVendor(sim, 'Datadog').baseline;
    const idx = dd.lines.find((l) => l.id === 'index');
    const unusedM = Rat.max(idx.commit.sub(idx.qty), Rat.ZERO);
    const wasteUSD = unusedM.mul(commitRate);
    return {
      m: Rat.from(mStr),
      dd,
      idx,
      unusedM,
      wasteUSD,
      sc: { ingestedGB: '300', indexedM: mStr, committedM: '300', queryGB: '3000', spikeWindowHours: '0', spikeFactor: '1', spikeMode: 'baseline' }
    };
  });

  // Commitment sizing table for 300 GB / 300M baseline + 24h 5x sync storm
  const incidentBreakEvenM = Rat.from(300).add(Rat.from(40).mul(excessRate).div(commitRate));
  const rawCommitEntries = [
    { rat: Rat.from('0'), str: '0', isBreakEven: false },
    { rat: Rat.from('200'), str: '200', isBreakEven: false },
    { rat: Rat.from('250'), str: '250', isBreakEven: false },
    { rat: Rat.from('300'), str: '300', isBreakEven: false },
    { rat: Rat.from('340'), str: '340', isBreakEven: false },
    { rat: incidentBreakEvenM, str: incidentBreakEvenM.toFixed(6), isBreakEven: true },
    { rat: Rat.from('400'), str: '400', isBreakEven: false }
  ];
  const uniqueCommits = [];
  for (const entry of rawCommitEntries) {
    const existing = uniqueCommits.find((x) => x.rat.eq(entry.rat));
    if (existing) {
      if (entry.isBreakEven) existing.isBreakEven = true;
    } else {
      uniqueCommits.push({ ...entry });
    }
  }
  uniqueCommits.sort((a, b) => a.rat.cmp(b.rat));

  const commitLevels = uniqueCommits.map((entry) => {
    const sc = { ...WORKLOAD_SCENARIOS[0], committedM: entry.str };
    const sim = simulateHotLogs(schema, { ...sc, committedM: entry.rat });
    const dd = simVendor(sim, 'Datadog');
    return { c: entry.rat, isBreakEven: entry.isBreakEven, sc, dd };
  });

  const c0 = commitLevels.find((x) => x.c.isZero());
  const c300 = commitLevels.find((x) => x.c.eq(Rat.from('300')));
  const c340 = commitLevels.find((x) => x.c.eq(Rat.from('340')));
  const cEven = commitLevels.find((x) => x.isBreakEven);
  const c400 = commitLevels.find((x) => x.c.eq(Rat.from('400')));

  const fleetSim = simulateHotLogs(schema, WORKLOAD_SCENARIOS[11]);
  const ddFleet = simVendor(fleetSim, 'Datadog');
  const fleetBaseIdx = ddFleet.baseline.lines.find((l) => l.id === 'index');

  const recommit = computeNextMonthRecommit(schema, {
    ingestedGB: '300',
    indexedM: '300',
    lockedCommittedM: '300'
  });

  const faq = [
    {
      name: 'How much more expensive is Datadog on-demand log indexing than a monthly commitment?',
      answer: `On 30-day list prices, committed indexing is ${usd(commitRate)} per million events and on-demand excess is ${usd(excessRate)} per million — a ${usd(penaltyPerM)}/M (${surchargePct}) overage surcharge.`
    },
    {
      name: 'What happens if my team commits to 300M Datadog log events and only indexes 250M?',
      answer: `Committed events are billed in full whether used or not. Indexing 250M events on a 300M commitment still bills ${usd(boundaryPoints[0].dd.total)} (${usd(boundaryPoints[0].wasteUSD)} paid for 50M unused committed events).`
    },
    {
      name: 'Why is over-committing by 1M events worse than under-committing by 1M events?',
      answer: `Over-committing by 1M wastes the full ${usd(commitRate)} committed rate, whereas under-committing by 1M pays only the ${usd(penaltyPerM)} overage spread above commitment — a ${asymmetryRatio} asymmetry (${usd(commitRate)} waste vs ${usd(penaltyPerM)} penalty per million events).`
    },
    {
      name: 'How much does a 300M commitment save compared with pure on-demand (C=0)?',
      answer: `On a steady 300 GB / 300M month, pure on-demand (C=0) totals ${usd(c0.dd.baseline.total)} while a matched 300M commitment totals ${usd(c300.dd.baseline.total)} — saving ${usd(c0.dd.baseline.total.sub(c300.dd.baseline.total))} per month.`
    }
  ];

  const boundaryRows = boundaryPoints.map((p) => ({
    cls: p.m.toFixed(0) === '300' ? 'is-cross' : '',
    cells: [
      { html: `<a href="${esc(fragmentFor(schema, p.sc))}">${esc(`${qty(p.m)}M`)}</a>`, cls: 'row-key mono' },
      { html: esc(usd(p.idx.committedAmount)) },
      { html: esc(usd(p.idx.overageAmount)), cls: p.idx.overageAmount.isZero() ? '' : 'is-red' },
      { html: esc(p.unusedM.isZero() ? '$0.00' : `${usd(p.wasteUSD)} (${qty(p.unusedM)}M)`) },
      { html: esc(usd(p.dd.total)) }
    ]
  }));

  const sizingRows = commitLevels.map((lv) => ({
    cls: lv.c.toFixed(0) === '300' ? 'is-cross' : '',
    cells: [
      { html: `<a href="${esc(fragmentFor(schema, lv.sc))}">${esc(`${qty(lv.c)}M commit`)}</a>`, cls: 'row-key mono' },
      { html: esc(usd(lv.dd.baseline.total)) },
      { html: esc(usd(lv.dd.incident.total)) },
      { html: esc(signed(lv.dd.delta)), cls: lv.dd.indexOverageDelta.isZero() ? '' : 'is-red' },
      { html: esc(usd(lv.dd.indexOverageDelta)) }
    ]
  }));

  const maxFig = Number(c0.dd.incident.total.toFixed(2));
  const sections = [
    section({
      id: 'boundary',
      title: 'The 300M commitment cliff: unused waste vs on-demand surcharge',
      meta: `300 GB ingest (${usd(ingestRate)}/GB) · ${usd(commitRate)}/M commit · ${usd(excessRate)}/M excess`,
      body: `${prose(
        `Datadog’s log billing documentation states that a monthly commitment is billed in full even when volume drops, while every event above the commitment is billed at the on-demand rate (${usd(excessRate)}/M, or ${surchargePct} above the ${usd(commitRate)}/M month-to-month rate).`,
        `Because wasting 1M committed events costs ${usd(commitRate)} while spilling 1M events into on-demand costs only ${usd(penaltyPerM)} extra, over-committing hurts ${asymmetryRatio} as fast per million events as under-committing.`
      )}
          ${table(
            'Datadog bill across indexed event volumes with a fixed 300M commitment',
            [
              { text: 'Actual indexed events' },
              { text: 'Committed fee', num: true },
              { text: 'On-demand overage', num: true },
              { text: 'Unused commit waste', num: true },
              { text: 'Month total', num: true }
            ],
            boundaryRows
          )}`
    }),
    section({
      id: 'sizing-sensitivity',
      title: 'Sizing commitment for a 300M baseline with a 24h 5x spike',
      meta: 'Quiet month (300M) vs retry-storm month (340M)',
      body: `${prose(
        `Compare seven commitment choices on the same 300 GB / 300M workload. Moving from C=0 (pure on-demand) to C=300M cuts the quiet month from ${usd(c0.dd.baseline.total)} to ${usd(c300.dd.baseline.total)}. Committing above 300M raises every quiet month; during the 340M incident month, the bill is lowest at the spike volume C=340M (${usd(c340.dd.incident.total)}), breaks even with C=300M (${usd(c300.dd.incident.total)}) at C=${qty(incidentBreakEvenM)}M (${usd(cEven.dd.incident.total)}), and rises to ${usd(c400.dd.incident.total)} at C=400M.`
      )}
          ${table(
            'Datadog commitment sizing sensitivity across quiet and spike months',
            [
              { text: 'Monthly commitment' },
              { text: 'Quiet month (300M)', num: true },
              { text: 'Spike month (340M)', num: true },
              { text: 'Spike delta', num: true },
              { text: 'Spike index overage', num: true }
            ],
            sizingRows
          )}
          ${actions(
            deepLink(fragmentFor(schema, c300.sc), 'Open matched 300M commitment', true),
            deepLink(fragmentFor(schema, WORKLOAD_SCENARIOS[11]), 'Open 2,400M chronic overage fleet')
          )}`
    }),
    section({
      id: 'chronic-overage',
      title: 'Chronic baseline overage on a 2,400 GB fleet (Scenario 12)',
      body: prose(
        `When commitment lags steady growth — as in Scenario 12 (2,400 GB / 2,400M events on a 2,000M commitment) — the team already pays ${usd(fleetBaseIdx.overageAmount)}/mo of on-demand overage (${qty(fleetBaseIdx.overageQty)}M × ${usd(excessRate)}) before any incident happens, bringing the baseline month to ${usd(ddFleet.baseline.total)}.`,
        `A 24-hour 5x retry storm then adds another ${qty(fleetSim.expanded.delta.extraIndexedM)}M events entirely at ${usd(excessRate)}/M, lifting the incident bill by ${usd(ddFleet.delta)} to ${usd(ddFleet.incident.total)}. Re-committing next month also needs the event-size check (${qty(recommit.flipEventsM)}M break-even vs SigNoz at 300 GB).`
      )
    }),
    scopeSection([
      `Models month-to-month list commitment (${usd(commitRate)}/M) plus on-demand excess (${usd(excessRate)}/M) for 30-day retention.`,
      'Annual commitment rates, multi-year enterprise tier discounts, Flex Logs, and exclusion filters are excluded.',
      'Commitment stays locked during intra-month spikes and only changes on a separate next-month renewal decision.'
    ]),
    relatedSection([
      { path: '/datadog-log-indexing-cost/', label: 'Datadog log indexing cost', note: 'sync vs payload spikes and 72-hour weekend loop math' },
      { path: '/datadog-vs-signoz-log-pricing/', label: 'Datadog vs SigNoz log pricing', note: 're-commitment break-even by average log event size' },
      { path: '/observability-bill-audit-checklist/', label: '12-scenario bill audit checklist', note: 'all 12 audited benchmarks including Scenario 12' }
    ]),
    faqSection(faq),
    sourceSection(schema, ['DD_LIST', 'DD_LOG_BILLING'])
  ];

  return {
    path: '/datadog-log-commitment-overage/',
    title: `Datadog log commitment overage: ${usd(commitRate)}/M vs ${usd(excessRate)}/M (${asymmetryRatio} sizing asymmetry)`,
    description: `How Datadog 30-day log commitment sizing works: ${usd(commitRate)}/M committed vs ${usd(excessRate)}/M on-demand (${surchargePct} surcharge), why over-committing costs ${asymmetryRatio} per million events, and Scenario 12 chronic overage.`,
    summary: `Datadog ${usd(commitRate)}/M committed vs ${usd(excessRate)}/M excess (${surchargePct} surcharge, ${asymmetryRatio} over-commit asymmetry); 300M steady ${usd(c300.dd.baseline.total)} vs C=0 ${usd(c0.dd.baseline.total)} vs C=400M ${usd(c400.dd.baseline.total)}`,
    faq,
    bodyHtml: sheet({
      schema,
      h1: `Datadog log commitment overage: why over-committing hurts ${asymmetryRatio} more than under-committing`,
      deck: `Unused Datadog log commitment wastes ${usd(commitRate)} per million events; spilling into on-demand adds only ${usd(penaltyPerM)} per million (${surchargePct}). Over-committing above 300M raises every quiet month; the incident month is lowest at 340M (${usd(c340.dd.incident.total)}) and breaks even with C=300M (${usd(c300.dd.incident.total)}) at ${qty(incidentBreakEvenM)}M.`,
      figure: figure({
        kicker: `300 GB / 300M baseline + 24h 5x spike across three commitment levels`,
        ratio: asymmetryRatio,
        rows: [
          figureRow({
            label: 'C = 0M (pure on-demand)',
            amount: usd(c0.dd.incident.total),
            red: true,
            barHtml: bar({ ink: Number(c0.dd.baseline.total.toFixed(2)), over: Number(c0.dd.delta.toFixed(2)), max: maxFig, hatchId: 'hatch-dd-c0' }),
            foot: `${usd(c0.dd.baseline.total)} baseline ${signed(c0.dd.delta)} spike — every event at ${usd(excessRate)}/M`
          }),
          figureRow({
            label: 'C = 400M (over-committed for spikes)',
            amount: usd(c400.dd.incident.total),
            barHtml: bar({ ink: Number(c400.dd.baseline.total.toFixed(2)), over: Number(c400.dd.delta.toFixed(2)), max: maxFig, hatchId: 'hatch-dd-c400' }),
            foot: `${usd(c400.dd.baseline.total)} baseline (${usd(Rat.from(100).mul(commitRate))} unused waste) ${signed(c400.dd.delta)} spike`
          }),
          figureRow({
            label: 'C = 300M (matched to baseline)',
            amount: usd(c300.dd.incident.total),
            red: true,
            barHtml: bar({ ink: Number(c300.dd.baseline.total.toFixed(2)), over: Number(c300.dd.delta.toFixed(2)), max: maxFig, hatchId: 'hatch-dd-c300' }),
            foot: `${usd(c300.dd.baseline.total)} baseline ${signed(c300.dd.delta)} spike — lowest of the three charted levels in both quiet and spike months`
          })
        ]
      }),
      sections
    })
  };
}

/* ---------- 11) Why Honeycomb, Axiom & ClickHouse Are Excluded ---------- */

function excludedVendorsPage(schema) {
  const excludedNames = ['Honeycomb', 'Axiom', 'ClickHouse Observability', 'Better Stack'];
  const boundaries = schema.coverageBoundaries.filter((b) => excludedNames.includes(b.vendor));
  const includedBoundaries = schema.coverageBoundaries.filter((b) => b.placement.startsWith('Main Table'));

  const hc = schema.sources.HC_PRICING;
  const hcThrottle = schema.sources.HC_THROTTLE;
  const ax = schema.sources.AX_PRICING;
  const ch = schema.sources.CH_PRICING;
  const bs = schema.sources.BS_PRICING;

  const faq = [
    {
      name: 'Why is Honeycomb excluded from OverageIndex dollar comparisons?',
      answer: `${hc.diffNotes} Public pricing (${hc.section}, checked ${hc.checkedAt}) covers base bounds, and ${hcThrottle.section} (${hcThrottle.checkedAt}), so OverageIndex shows quota throttling risk only and refuses to extrapolate a dollar bill.`
    },
    {
      name: 'Why is Axiom excluded from the 30-day hot log main table?',
      answer: `${ax.diffNotes} Axiom publishes ${ax.section} (checked ${ax.checkedAt}), which cannot be converted deterministically from monthly ingest GB and scanned query GB without guessing cluster compute efficiency.`
    },
    {
      name: 'Why is ClickHouse Observability marked Deferred (Beta)?',
      answer: `${ch.diffNotes} Checked ${ch.checkedAt}: ${ch.section}. OverageIndex waits for GA list rates and finalized search quota rules before modeling dollar totals.`
    },
    {
      name: 'How many vendors are fully compared in the 30-day hot log table right now?',
      answer: `${includedBoundaries.length} plans (${includedBoundaries.map((b) => b.vendor).join(', ')}) have complete deterministic 30-day formulas in rate card ${schema.revision}, verified ${schema.verifiedAt}.`
    }
  ];

  const boundaryRows = boundaries.map((b) => ({
    cells: [
      { html: esc(b.vendor), cls: 'row-key' },
      { html: esc(b.placement) },
      { html: escText(b.included) },
      { html: escText(b.excluded) }
    ]
  }));

  const sections = [
    section({
      id: 'boundary-table',
      title: 'Four vendors where OverageIndex refuses a 30-day dollar total',
      meta: `Rate card ${schema.revision} · verified ${schema.verifiedAt}`,
      body: `${prose(
        `Most cloud cost calculators silently invent assumptions so every vendor column has a dollar number. OverageIndex does the opposite: if a vendor’s public pricing page omits intermediate overage tiers, bills an incommensurable compute unit, sits in temporary beta pricing, or lacks invoice-verified retention rollover rules, we refuse the total and explain why.`
      )}
          ${table(
            'Excluded, deferred, and partial vendors in OverageIndex',
            [
              { text: 'Vendor' },
              { text: 'Placement' },
              { text: 'What is documented' },
              { text: 'Why 30d dollar total is refused' }
            ],
            boundaryRows,
            'ref-table is-prose'
          )}
          ${actions(
            deepLink('/methodology/#coverage-table', 'Open full coverage matrix on Methodology', true),
            deepLink('/pricing-changes/', 'View all 17 source digests')
          )}`
    }),
    section({
      id: 'vendor-notes',
      title: 'Exact source-verified boundary for each vendor',
      body: `<ul class="topic-list">
            <li><strong>Honeycomb (checked ${esc(hc.checkedAt)}):</strong> ${escText(hc.section)}. ${escText(hc.diffNotes)} Quota risk: ${escText(hcThrottle.section)}.</li>
            <li><strong>Axiom (checked ${esc(ax.checkedAt)}):</strong> ${escText(ax.section)}. ${escText(ax.diffNotes)}</li>
            <li><strong>ClickHouse Observability (checked ${esc(ch.checkedAt)}):</strong> ${escText(ch.section)}. ${escText(ch.diffNotes)}</li>
            <li><strong>Better Stack (checked ${esc(bs.checkedAt)}):</strong> ${escText(bs.section)}. ${escText(bs.diffNotes)}</li>
          </ul>`
    }),
    section({
      id: 'reproducible-set',
      title: 'Which plans ARE fully modeled for 30-day hot logs',
      body: `${prose(
        `Among the vendors reviewed, only three plans publish complete, deterministic 30-day hot log formulas derivable strictly from ingested GB, indexed events, commitment, and scanned query GB: ${includedBoundaries.map((b) => b.vendor).join(', ')}. New Relic seats and Grafana Cloud metrics DPM are modeled in isolated drills so unrelated signals never mix.`
      )}
          ${actions(deepLink('/', 'Open the 30-day hot log simulator'))}`
    }),
    scopeSection([
      'Exclusion is not a product quality judgment; it strictly reflects whether public documentation supports deterministic cent-exact 30-day hot log math without hidden assumptions.',
      'If a vendor publishes GA list rates, complete intermediate overage tiers, or invoice-verified retention rules, send the official documentation link via the Methodology correction process.',
      'No dollar comparisons are estimated for Honeycomb, Axiom, or ClickHouse Observability on this site or in the CLI/MCP server.'
    ]),
    relatedSection([
      { path: '/better-stack-regional-log-pricing/', label: 'Better Stack regional log pricing', note: 'verified regional ingest vs unverified retention' },
      { path: '/pricing-changes/', label: 'Rate card revisions', note: 'all 17 official source URLs and SHA-256 digests' },
      { path: '/datadog-vs-signoz-log-pricing/', label: 'Datadog vs SigNoz log pricing', note: 'example of two fully reproducible 30-day hot log plans' }
    ]),
    faqSection(faq),
    sourceSection(schema, ['HC_PRICING', 'HC_THROTTLE', 'AX_PRICING', 'CH_PRICING', 'BS_PRICING', 'BS_API'])
  ];

  return {
    path: '/why-honeycomb-axiom-clickhouse-are-excluded/',
    title: 'Why Honeycomb, Axiom, and ClickHouse Observability are excluded from 30-day log totals',
    description: `Documented factual boundaries for why Honeycomb (unpublished tiers / 2-month throttle), Axiom (compute GB-hours), ClickHouse Observability (beta pricing), and Better Stack retention are refused rather than guessed.`,
    summary: `Exact refusal reasons verified ${schema.verifiedAt}: Honeycomb unpublished Pro tiers & 2-month throttling, Axiom compute GB-hours, ClickHouse 50% beta discount, Better Stack unverified retention rollover`,
    faq,
    bodyHtml: sheet({
      schema,
      h1: 'Why Honeycomb, Axiom, and ClickHouse are excluded from 30-day dollar comparisons',
      deck: 'Refusing to guess is part of the calculator. When a vendor omits intermediate overage tiers, meters compute GB-hours, or publishes temporary beta rates, OverageIndex documents the source boundary instead of fabricating a dollar column.',
      figure: `<p class="topic-status">Checked ${esc(schema.verifiedAt)} · ${includedBoundaries.length} full 30-day log plans · ${boundaries.length} partial, excluded, or deferred vendors</p>`,
      sections
    })
  };
}

export function buildCliffPages(schema) {
  return [
    grafanaDpmPage(schema),
    signozFloorPage(schema),
    openObserveQueryPage(schema),
    betterStackRegionalPage(schema),
    datadogCommitmentPage(schema),
    excludedVendorsPage(schema)
  ];
}
