// Four 2027 engineering architecture and incident-scale bill breakdown pages.
// Every figure, multiplier, percentage, and deep link is computed from pricing-schemas.json via src/engine/*.

import { simulateHotLogs } from '../engine/core.mjs';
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

/* ---------- 5) Kubernetes CrashLoopBackOff Log Overage Cost ---------- */

function k8sCrashLoopPage(schema) {
  const ddPlan = schema.plans.find((p) => p.id === 'dd.logs.standard.monthly');
  const ddExcess = Rat.from(ddPlan.lines.find((l) => l.id === 'index').excessRate);
  const szRate = Rat.from(schema.plans.find((p) => p.id === 'signoz.teams.monthly.logsOnly').lines[0].rate);

  // Kubernetes crash loops emit dense short lines (~500 bytes/event = 2M events per GB, so 300 GB = 600M events).
  const denseBase = {
    ingestedGB: '300',
    indexedM: '600',
    committedM: '600',
    queryGB: '3000',
    incidentQueryGB: '3000'
  };

  const durations = [
    { label: '6h crash loop (5x)', hours: '6', factor: '5' },
    { label: '12h overnight crash loop (5x)', hours: '12', factor: '5' },
    { label: '24h crash loop (5x)', hours: '24', factor: '5' },
    { label: '48h weekend deploy loop (5x)', hours: '48', factor: '5' },
    { label: '72h unnoticed loop (5x)', hours: '72', factor: '5' },
    { label: '24h severe pod storm (10x)', hours: '24', factor: '10' }
  ].map((d) => {
    const sc = { ...denseBase, spikeWindowHours: d.hours, spikeFactor: d.factor, spikeMode: 'sync' };
    const sim = simulateHotLogs(schema, sc);
    return {
      ...d,
      sc,
      sim,
      dd: simVendor(sim, 'Datadog'),
      oo: simVendor(sim, 'OpenObserve'),
      sz: simVendor(sim, 'SigNoz')
    };
  });

  // Compare 500 B/event crash loop against 1 KB/event baseline on same 300 GB, 24h 5x
  const sim1kb = simulateHotLogs(schema, WORKLOAD_SCENARIOS[0]);
  const dd1kb = simVendor(sim1kb, 'Datadog');
  const d24 = durations[2];
  const d72 = durations[4];
  const d10x = durations[5];
  const denseVs1kb = timesRatio(d24.dd.delta, dd1kb.delta);
  const ddVsSz24 = timesRatio(d24.dd.delta, d24.sz.delta);

  const clusters = [
    { label: 'Small cluster (100 GB / 200M events)', gb: '100', m: '200', q: '1000' },
    { label: 'Mid cluster (300 GB / 600M events)', gb: '300', m: '600', q: '3000' },
    { label: 'Production cluster (1,000 GB / 2,000M events)', gb: '1000', m: '2000', q: '10000' }
  ].map((c) => {
    const sc = {
      ingestedGB: c.gb,
      indexedM: c.m,
      committedM: c.m,
      queryGB: c.q,
      incidentQueryGB: c.q,
      spikeWindowHours: '24',
      spikeFactor: '5',
      spikeMode: 'sync'
    };
    const sim = simulateHotLogs(schema, sc);
    return {
      ...c,
      sc,
      sim,
      dd: simVendor(sim, 'Datadog'),
      oo: simVendor(sim, 'OpenObserve'),
      sz: simVendor(sim, 'SigNoz')
    };
  });

  const faq = [
    {
      name: 'Why does a Kubernetes CrashLoopBackOff flood cost more per GB on Datadog than normal application logs?',
      answer: `Pod restart errors, health-check failures, and short container stderr lines often average ~500 bytes per event (2M events per GB) instead of 1,000 bytes (1M per GB). Because Datadog indexes per event (${usd(ddExcess)}/M excess), a 24h 5x loop on 300 GB adds ${signed(d24.dd.delta)} at 500 bytes/event versus ${signed(dd1kb.delta)} at 1,000 bytes/event (${denseVs1kb}).`
    },
    {
      name: 'Does high event density affect OpenObserve or SigNoz during a CrashLoopBackOff storm?',
      answer: `No. Both OpenObserve Cloud and SigNoz Teams meter gigabytes, not event counts. On 300 GB, a 24h 5x flood adds ${qty(d24.sim.expanded.delta.extraGB)} GB — costing ${signed(d24.oo.delta)} on OpenObserve (at steady query scan) and ${signed(d24.sz.delta)} on SigNoz whether lines are 500 bytes or 5,000 bytes.`
    },
    {
      name: 'What does a 72-hour weekend CrashLoopBackOff loop add on a 300 GB / 600M cluster?',
      answer: `It adds ${qty(d72.sim.expanded.delta.extraGB)} GB and ${qty(d72.sim.expanded.delta.extraIndexedM)}M events: Datadog adds ${signed(d72.dd.delta)} (${usd(d72.dd.indexOverageDelta)} index overage), OpenObserve adds ${signed(d72.oo.delta)}, and SigNoz adds ${signed(d72.sz.delta)}.`
    }
  ];

  const durRows = durations.map((d) => ({
    cls: d.hours === '24' && d.factor === '5' ? 'is-cross' : '',
    cells: [
      { html: `<a href="${esc(fragmentFor(schema, d.sc))}">${esc(d.label)}</a>`, cls: 'row-key' },
      { html: escText(`${qty(d.sim.expanded.delta.extraGB)} GB / ${qty(d.sim.expanded.delta.extraIndexedM)}M`) },
      { html: esc(`${signed(d.dd.delta)} (${pct(d.dd.delta, d.dd.incident.total)})`), cls: 'is-red' },
      { html: esc(signed(d.oo.delta)) },
      { html: esc(signed(d.sz.delta)) }
    ]
  }));

  const clusterRows = clusters.map((c) => ({
    cells: [
      { html: `<a href="${esc(fragmentFor(schema, c.sc))}">${esc(c.label)}</a>`, cls: 'row-key' },
      { html: esc(usd(c.dd.baseline.total)) },
      { html: esc(signed(c.dd.delta)), cls: 'is-red' },
      { html: esc(signed(c.oo.delta)) },
      { html: esc(signed(c.sz.delta)) }
    ]
  }));

  const maxFig = Number(d72.dd.delta.toFixed(2));
  const sections = [
    section({
      id: 'duration-matrix',
      title: 'CrashLoopBackOff flood cost from 6 hours to 72 hours (500 bytes/event)',
      meta: '300 GB / 600M baseline · C=600M locked · Q=3,000 GB steady',
      body: `${prose(
        `A broken Kubernetes deployment stuck in CrashLoopBackOff rarely writes huge JSON documents; it emits thousands of short 400–600 byte stderr lines per second. At 500 bytes per event (600M events in 300 GB), a 24-hour 5x flood emits ${qty(d24.sim.expanded.delta.extraIndexedM)}M extra events in just ${qty(d24.sim.expanded.delta.extraGB)} GB.`,
        `On Datadog, that 24-hour burst adds ${signed(d24.dd.delta)} — ${ddVsSz24} SigNoz’s ${signed(d24.sz.delta)} (${usd(szRate)}/GB) and ${denseVs1kb} the cost of the same gigabytes at 1 KB/event.`
      )}
          ${table(
            'Kubernetes CrashLoopBackOff overage cost across durations (500 bytes/event)',
            [
              { text: 'Crash loop profile' },
              { text: 'Extra GB / events', num: true },
              { text: 'Datadog delta (% of month)', num: true },
              { text: 'OpenObserve delta', num: true },
              { text: 'SigNoz delta', num: true }
            ],
            durRows
          )}
          ${actions(
            deepLink(fragmentFor(schema, d24.sc), 'Open 24h 500B crash loop in simulator', true),
            deepLink(fragmentFor(schema, d72.sc), 'Open 72h weekend loop')
          )}`
    }),
    section({
      id: 'cluster-scale',
      title: 'Impact across three Kubernetes cluster sizes (24h 5x)',
      body: `${prose(
        `On a 1,000 GB / 2,000M production cluster, a single 24-hour 5x CrashLoopBackOff event adds ${signed(clusters[2].dd.delta)} on Datadog versus ${signed(clusters[2].oo.delta)} on OpenObserve and ${signed(clusters[2].sz.delta)} on SigNoz.`
      )}
          ${table(
            '24h 5x CrashLoopBackOff delta across three cluster scales',
            [
              { text: 'Cluster scale (500 B/event)' },
              { text: 'Datadog base', num: true },
              { text: 'Datadog 24h delta', num: true },
              { text: 'OpenObserve delta', num: true },
              { text: 'SigNoz delta', num: true }
            ],
            clusterRows
          )}`
    }),
    section({
      id: 'cli-verify',
      title: 'Reproduce the CrashLoopBackOff calculation locally',
      body: `${prose('Pass --baseline-events-m 600 on 300 GB to model 500-byte container log lines offline:')}
          ${code(
            [
              'npx overageindex audit --baseline-gb 300 --baseline-events-m 600 --commit-m 600 --query-gb 3000 --spike-hours 24 --spike-multiplier 5 --spike-mode sync --json',
              'npx overageindex audit --baseline-gb 300 --baseline-events-m 600 --commit-m 600 --query-gb 3000 --spike-hours 72 --spike-multiplier 5 --spike-mode sync --json'
            ].join('\n'),
            'Kubernetes CrashLoopBackOff CLI commands'
          )}`
    }),
    scopeSection([
      'Models 30-day hot logs with 100% of container stderr/stdout events indexed; Fluent Bit / Vector drop filters and Datadog exclusion filters are modeled only by lowering input volume.',
      'Does not include Kubernetes host/node/container agent fees or APM tracing costs.',
      'Public US direct list prices only; negotiated vendor credits are excluded.'
    ]),
    relatedSection([
      { path: '/log-event-size-pricing-break-even/', label: 'Log event size break-even', note: 'why short 250 B–500 B lines penalize event-indexed billing' },
      { path: '/log-spike-incident-cost/', label: 'Log spike incident cost', note: 'standard 1 KB/event duration and multiplier matrix' },
      { path: '/microservices-debug-logging-overage-cost/', label: 'Microservices DEBUG logging cost', note: 'comparing verbose line fan-out vs JSON payload bloat' },
      { path: '/github-actions-observability-budget-gate/', label: 'GitHub Actions budget gate', note: 'fail PRs when modeled spike cost exceeds budget' }
    ]),
    faqSection(faq),
    sourceSection(schema, ['DD_LIST', 'DD_LOG_BILLING', 'OO_PRICING', 'OO_MODELS', 'SZ_PRICING'])
  ];

  return {
    path: '/kubernetes-crashloop-log-overage-cost/',
    title: `Kubernetes CrashLoopBackOff log overage cost: ${signed(d24.dd.delta)} (24h) to ${signed(d72.dd.delta)} (72h)`,
    description: `Calculate the exact 30-day log overage cost of a Kubernetes CrashLoopBackOff flood (500 bytes/event) across Datadog (${signed(d24.dd.delta)} for 24h 5x), OpenObserve (${signed(d24.oo.delta)}), and SigNoz (${signed(d24.sz.delta)}).`,
    summary: `500 B/event K8s CrashLoopBackOff (300 GB / 600M): 24h 5x adds Datadog ${signed(d24.dd.delta)} (${denseVs1kb} 1 KB/event), OpenObserve ${signed(d24.oo.delta)}, SigNoz ${signed(d24.sz.delta)}; 72h 5x Datadog ${signed(d72.dd.delta)}; 24h 10x Datadog ${signed(d10x.dd.delta)}`,
    faq,
    bodyHtml: sheet({
      schema,
      h1: `Kubernetes CrashLoopBackOff log overage cost: why short restart lines multiply Datadog bills`,
      deck: `Short 500-byte container crash lines pack twice as many events into every gigabyte as 1 KB logs. On a 300 GB cluster, a 24-hour 5x CrashLoopBackOff loop adds ${signed(d24.dd.delta)} on Datadog (${ddVsSz24} SigNoz’s ${signed(d24.sz.delta)}) — and ${signed(d72.dd.delta)} if it runs all weekend.`,
      figure: figure({
        kicker: `300 GB / 600M cluster (500 B/event) — Datadog overage across crash loop shapes`,
        ratio: ddVsSz24,
        rows: [
          figureRow({
            label: '72h × 5x weekend crash loop (+120 GB / +240M events)',
            amount: signed(d72.dd.delta),
            red: true,
            barHtml: bar({ ink: Number(d72.dd.delta.sub(d72.dd.indexOverageDelta).toFixed(2)), over: Number(d72.dd.indexOverageDelta.toFixed(2)), max: maxFig, hatchId: 'hatch-k8s-72' }),
            foot: `${usd(d72.dd.indexOverageDelta)} index overage (${pct(d72.dd.delta, d72.dd.incident.total)} of incident month)`
          }),
          figureRow({
            label: '24h × 10x pod storm (+90 GB / +180M events)',
            amount: signed(d10x.dd.delta),
            red: true,
            barHtml: bar({ ink: Number(d10x.dd.delta.sub(d10x.dd.indexOverageDelta).toFixed(2)), over: Number(d10x.dd.indexOverageDelta.toFixed(2)), max: maxFig, hatchId: 'hatch-k8s-10x' }),
            foot: `${usd(d10x.dd.indexOverageDelta)} index overage vs SigNoz ${signed(d10x.sz.delta)}`
          }),
          figureRow({
            label: '24h × 5x crash loop (+40 GB / +80M events)',
            amount: signed(d24.dd.delta),
            red: true,
            barHtml: bar({ ink: Number(d24.dd.delta.sub(d24.dd.indexOverageDelta).toFixed(2)), over: Number(d24.dd.indexOverageDelta.toFixed(2)), max: maxFig, hatchId: 'hatch-k8s-24' }),
            foot: `${denseVs1kb} the cost of 1 KB/event logs (${signed(dd1kb.delta)}) for the exact same 40 GB`
          })
        ]
      }),
      sections
    })
  };
}

/* ---------- 6) High-Cardinality Prometheus Metrics Cost ---------- */

function highCardinalityMetricsPage(schema) {
  const includedText = Rat.from(schema.drills.grafanaDpm.includedSeries).formatNumber(0);
  const includedDpm = schema.drills.grafanaDpm.includedDpmPerSeries;
  const rateText = usd(Rat.from(schema.drills.grafanaDpm.firstTierRatePerThousandUSD));
  const platformFeeText = usd(Rat.from(schema.drills.grafanaDpm.proPlatformFeeUSD));

  const seriesLevels = ['5000', '10000', '25000', '50000', '100000'].map((s) => ({
    s,
    r60: evaluateGrafanaDpm(schema, { activeSeries: s, scrapeIntervalSec: '60' }),
    r30: evaluateGrafanaDpm(schema, { activeSeries: s, scrapeIntervalSec: '30' }),
    r15: evaluateGrafanaDpm(schema, { activeSeries: s, scrapeIntervalSec: '15' }),
    r10: evaluateGrafanaDpm(schema, { activeSeries: s, scrapeIntervalSec: '10' })
  }));

  // Cardinality explosion incident: 5,000 baseline series multiplied by 1x, 2x, 5x, 10x at 15s scrape
  const explosions = [
    { label: 'Baseline (5,000 series, 60s)', s: '5000', i: '60' },
    { label: 'Tighten scrape only (5,000 series, 15s)', s: '5000', i: '15' },
    { label: '2x label growth (10,000 series, 15s)', s: '10000', i: '15' },
    { label: '5x pod/route explosion (25,000 series, 15s)', s: '25000', i: '15' },
    { label: '10x unbounded label leak (50,000 series, 15s)', s: '50000', i: '15' }
  ].map((e) => ({ ...e, res: evaluateGrafanaDpm(schema, { activeSeries: e.s, scrapeIntervalSec: e.i }) }));

  const e5k15 = explosions[1].res;
  const e25k15 = explosions[3].res;
  const e50k15 = explosions[4].res;
  const s100k = seriesLevels[4];
  const ampRatio = timesRatio(e50k15.billableSeries, e5k15.billableSeries);
  const link = (s, i) => fragmentFor(schema, WORKLOAD_SCENARIOS[0], { drill: 'grafana', gfSeries: s, gfInterval: i });

  const faq = [
    {
      name: 'Why do high-cardinality Prometheus labels and fast scrape intervals compound on Grafana Cloud?',
      answer: `Grafana Cloud computes billable series as max(P95 active series, P95 total DPM / ${includedDpm}). Adding an unbounded label multiplies active series, while a 15-second scrape interval emits ${qty(e5k15.dpmPerSeries)} DPM per series — multiplying billable series by ${timesRatio(e5k15.billableSeries, explosions[0].res.billableSeries)} relative to 60s scraping.`
    },
    {
      name: 'What does a 5x cardinality jump from 5,000 to 25,000 active series cost at a 15s scrape interval?',
      answer: `At 25,000 active series and 15s scrape, total DPM hits ${e25k15.totalDpm.formatNumber(0)} (${e25k15.billableSeries.formatNumber(0)} billable series, ${e25k15.excessSeries.formatNumber(0)} excess above ${includedText}), which equals ${usd(e25k15.illustrativeFirstTierUSD)}/mo at the illustrative ${rateText}/1k starting tier before volume discounts.`
    },
    {
      name: 'Are Grafana Cloud volume tier discounts included at 50,000 or 100,000 active series?',
      answer: `No. Every USD number uses the public ${rateText}/1k starting tier rate strictly as an illustrative upper-bound baseline and excludes the ${platformFeeText}/mo Pro fee, negotiated volume discounts, logs, and traces.`
    }
  ];

  const matrixRows = seriesLevels.map((row) => ({
    cls: row.s === '25000' ? 'is-cross' : '',
    cells: [
      { html: `<a href="${esc(link(row.s, '15'))}">${esc(`${Rat.from(row.s).formatNumber(0)} series`)}</a>`, cls: 'row-key' },
      { html: esc(`${row.r60.billableSeries.formatNumber(0)} (${usd(row.r60.illustrativeFirstTierUSD)})`) },
      { html: esc(`${row.r30.billableSeries.formatNumber(0)} (${usd(row.r30.illustrativeFirstTierUSD)})`) },
      { html: esc(`${row.r15.billableSeries.formatNumber(0)} (${usd(row.r15.illustrativeFirstTierUSD)})`), cls: row.r15.excessSeries.isZero() ? '' : 'is-red' },
      { html: esc(`${row.r10.billableSeries.formatNumber(0)} (${usd(row.r10.illustrativeFirstTierUSD)})`), cls: row.r10.excessSeries.isZero() ? '' : 'is-red' }
    ]
  }));

  const expRows = explosions.map((e) => ({
    cells: [
      { html: `<a href="${esc(link(e.s, e.i))}">${esc(e.label)}</a>`, cls: 'row-key' },
      { html: esc(e.res.totalDpm.formatNumber(0)) },
      { html: esc(e.res.billableSeries.formatNumber(0)) },
      { html: esc(e.res.excessSeries.formatNumber(0)), cls: e.res.excessSeries.isZero() ? '' : 'is-red' },
      { html: esc(usd(e.res.illustrativeFirstTierUSD)), cls: e.res.excessSeries.isZero() ? '' : 'is-red' }
    ]
  }));

  const maxFig = Number(e50k15.illustrativeFirstTierUSD.toFixed(2));
  const sections = [
    section({
      id: 'cardinality-matrix',
      title: '2D matrix: active series (5k–100k) × scrape interval (60s–10s)',
      meta: `${includedText} included series · ${includedDpm} DPM/series · ${rateText}/1k illustrative starting tier`,
      body: `${prose(
        `A single high-cardinality Prometheus label (such as user_id, trace_id, or raw HTTP path) turns a quiet 5,000-series cluster into 25,000 or 50,000 active series overnight. When Prometheus also scrapes every 15s or 10s, billable series scale multiplicatively.`,
        `At 100,000 active series, keeping scrape_interval at 60s produces ${s100k.r60.billableSeries.formatNumber(0)} billable series (${usd(s100k.r60.illustrativeFirstTierUSD)} illustrative starting tier), while 15s scraping pushes billable series to ${s100k.r15.billableSeries.formatNumber(0)} (${usd(s100k.r15.illustrativeFirstTierUSD)} illustrative).`
      )}
          ${table(
            'Grafana Cloud billable series and illustrative USD across cardinality and scrape intervals',
            [
              { text: 'P95 active series' },
              { text: '60s (1 DPM)', num: true },
              { text: '30s (2 DPM)', num: true },
              { text: '15s (4 DPM)', num: true },
              { text: '10s (6 DPM)', num: true }
            ],
            matrixRows
          )}
          ${actions(
            deepLink(link('25000', '15'), 'Open 25k series @ 15s in simulator', true),
            deepLink(link('50000', '15'), 'Open 50k series @ 15s')
          )}`
    }),
    section({
      id: 'label-explosion',
      title: 'Anatomy of a 10x label explosion on a 15-second scrape job',
      body: `${prose(
        `Starting from 5,000 active series at 60s (${usd(explosions[0].res.illustrativeFirstTierUSD)} excess), tightening scrape_interval to 15s already pushes billable series to ${e5k15.billableSeries.formatNumber(0)} (${usd(e5k15.illustrativeFirstTierUSD)}). If a subsequent deploy leaks a 10x cardinality label (50,000 series), billable series leap ${ampRatio} to ${e50k15.billableSeries.formatNumber(0)} (${usd(e50k15.illustrativeFirstTierUSD)} illustrative starting tier).`
      )}
          ${table(
            'Step-by-step Prometheus label explosion at 15s scrape',
            [
              { text: 'Failure stage' },
              { text: 'Total DPM', num: true },
              { text: 'Billable series', num: true },
              { text: 'Excess series', num: true },
              { text: 'Illustrative first-tier', num: true }
            ],
            expRows
          )}`
    }),
    section({
      id: 'cli-verify',
      title: 'Run the high-cardinality drill offline before deploying relabel rules',
      body: `${prose('Test projected P95 series counts and scrape intervals locally with zero network calls:')}
          ${code(
            [
              'npx overageindex drill grafana --active-series 25000 --scrape-interval 15 --json',
              'npx overageindex drill grafana --active-series 50000 --scrape-interval 15 --json',
              'npx overageindex drill grafana --active-series 50000 --scrape-interval 60 --json'
            ].join('\n'),
            'High-cardinality Grafana DPM CLI commands'
          )}`
    }),
    scopeSection([
      `Uses the public ${rateText}/1k starting tier rate strictly as an illustrative calculation; high-volume Grafana Cloud tier discounts are not modeled.`,
      `Excludes the ${platformFeeText}/mo Pro platform fee, active users, logs, traces, and adaptive metrics aggregation discounts.`,
      'Assumes uniform scrape_interval across reported active series.'
    ]),
    relatedSection([
      { path: '/grafana-cloud-dpm-pricing/', label: 'Grafana Cloud DPM pricing', note: 'focused 8,000-series scrape ladder from 60s to 5s' },
      { path: '/new-relic-vs-grafana-cloud-pricing-cliffs/', label: 'New Relic vs Grafana Cloud cliffs', note: 'comparing metrics DPM cliffs against seat ceilings' },
      { path: '/terraform-observability-cost-precheck/', label: 'Terraform cost pre-check', note: 'block Prometheus scrape_interval regressions before apply' }
    ]),
    faqSection(faq),
    sourceSection(schema, e5k15.refs)
  ];

  return {
    path: '/high-cardinality-prometheus-metrics-cost/',
    title: `High-cardinality Prometheus metrics cost: 25k to 50k series at 15s (${usd(e25k15.illustrativeFirstTierUSD)}–${usd(e50k15.illustrativeFirstTierUSD)})`,
    description: `Exact Grafana Cloud DPM billable series matrix for high-cardinality Prometheus label explosions from 5,000 to 100,000 active series across 60s, 30s, 15s, and 10s scrape intervals.`,
    summary: `Grafana Cloud cardinality × 15s scrape (illustrative ${rateText}/1k): 5k (${usd(e5k15.illustrativeFirstTierUSD)}), 25k (${usd(e25k15.illustrativeFirstTierUSD)}), 50k (${usd(e50k15.illustrativeFirstTierUSD)}), 100k (${usd(s100k.r15.illustrativeFirstTierUSD)}); excludes ${platformFeeText} Pro fee & volume discounts`,
    faq,
    bodyHtml: sheet({
      schema,
      h1: `High-cardinality Prometheus metrics cost: when label explosions meet 15s scraping`,
      deck: `An unbounded Prometheus label multiplies active series while a 15-second scrape interval multiplies DPM per series by ${timesRatio(e5k15.billableSeries, explosions[0].res.billableSeries)}. Together, 50,000 leaked series at 15s create ${e50k15.billableSeries.formatNumber(0)} billable series (${usd(e50k15.illustrativeFirstTierUSD)}/mo illustrative first-tier excess).`,
      figure: figure({
        kicker: `Illustrative first-tier excess at 15s scrape as active series grow (${rateText}/1k)`,
        ratio: ampRatio,
        rows: [
          figureRow({
            label: '50,000 active series @ 15s (10x label leak)',
            amount: usd(e50k15.illustrativeFirstTierUSD),
            red: true,
            barHtml: bar({ ink: 0, over: Number(e50k15.illustrativeFirstTierUSD.toFixed(2)), max: maxFig, hatchId: 'hatch-hc-50k' }),
            foot: `${e50k15.billableSeries.formatNumber(0)} billable (${e50k15.excessSeries.formatNumber(0)} excess above ${includedText})`
          }),
          figureRow({
            label: '25,000 active series @ 15s (5x label leak)',
            amount: usd(e25k15.illustrativeFirstTierUSD),
            red: true,
            barHtml: bar({ ink: 0, over: Number(e25k15.illustrativeFirstTierUSD.toFixed(2)), max: maxFig, hatchId: 'hatch-hc-25k' }),
            foot: `${e25k15.billableSeries.formatNumber(0)} billable (${e25k15.excessSeries.formatNumber(0)} excess)`
          }),
          figureRow({
            label: '5,000 active series @ 15s (no label leak)',
            amount: usd(e5k15.illustrativeFirstTierUSD),
            barHtml: bar({ ink: Number(e5k15.illustrativeFirstTierUSD.toFixed(2)), max: maxFig }),
            foot: `${e5k15.billableSeries.formatNumber(0)} billable (${e5k15.excessSeries.formatNumber(0)} excess; 60s = ${usd(explosions[0].res.illustrativeFirstTierUSD)})`
          })
        ]
      }),
      sections
    })
  };
}

/* ---------- 7) Microservices DEBUG Logging & JSON Payload Bloat Cost ---------- */

function debugLoggingOveragePage(schema) {
  const base = WORKLOAD_SCENARIOS[3]; // 300 GB / 300M / C=300M / Q=3000

  const profiles = [
    { label: '24h forgotten DEBUG flag (3x)', hours: '24', factor: '3' },
    { label: '24h noisy DEBUG rollout (5x)', hours: '24', factor: '5' },
    { label: '72h weekend DEBUG flag (5x)', hours: '72', factor: '5' },
    { label: '168h (7-day) forgotten DEBUG flag (3x)', hours: '168', factor: '3' },
    { label: '168h (7-day) forgotten DEBUG flag (5x)', hours: '168', factor: '5' }
  ].map((p) => {
    const scPay = { ...base, spikeWindowHours: p.hours, spikeFactor: p.factor, spikeMode: 'payload' };
    const scSync = { ...base, spikeWindowHours: p.hours, spikeFactor: p.factor, spikeMode: 'sync' };
    const simPay = simulateHotLogs(schema, scPay);
    const simSync = simulateHotLogs(schema, scSync);
    return {
      ...p,
      scPay,
      scSync,
      extraGB: simSync.expanded.delta.extraGB,
      extraM: simSync.expanded.delta.extraIndexedM,
      ddPay: simVendor(simPay, 'Datadog'),
      ddSync: simVendor(simSync, 'Datadog'),
      oo: simVendor(simSync, 'OpenObserve'),
      sz: simVendor(simSync, 'SigNoz')
    };
  });

  const p24 = profiles[1];
  const p7d3x = profiles[3];
  const p7d5x = profiles[4];
  const divergence = timesRatio(p7d5x.ddSync.delta, p7d5x.ddPay.delta);

  const faq = [
    {
      name: 'Why does leaving LOG_LEVEL=DEBUG on for 7 days create two wildly different Datadog bills?',
      answer: `If DEBUG mode attaches full JSON bodies or stack traces to existing request logs (payload bloat), Datadog adds only ingestion (${signed(p7d5x.ddPay.delta)} for 168h at 5x on a 300 GB baseline). If DEBUG mode emits 5x as many separate log lines (sync fan-out), Datadog adds ${signed(p7d5x.ddSync.delta)} — ${divergence} as much.`
    },
    {
      name: 'Which vendor is cheapest during a 7-day JSON payload bloat incident?',
      answer: `In payload-only mode on 300 GB (168h at 5x = +${qty(p7d5x.extraGB)} GB, 0 extra events), Datadog adds ${signed(p7d5x.ddPay.delta)}, compared with SigNoz ${signed(p7d5x.sz.delta)} and OpenObserve ${signed(p7d5x.oo.delta)}. However, the full month total still depends on each vendor’s baseline (${usd(p7d5x.ddPay.incident.total)} Datadog vs ${usd(p7d5x.sz.incident.total)} SigNoz).`
    },
    {
      name: 'What does a 7-day 3x DEBUG line fan-out add across all three plans?',
      answer: `A 168-hour 3x fan-out adds ${qty(p7d3x.extraGB)} GB and ${qty(p7d3x.extraM)}M events: Datadog adds ${signed(p7d3x.ddSync.delta)}, OpenObserve adds ${signed(p7d3x.oo.delta)}, and SigNoz adds ${signed(p7d3x.sz.delta)}.`
    }
  ];

  const rows = profiles.map((p) => ({
    cls: p.hours === '168' && p.factor === '5' ? 'is-cross' : '',
    cells: [
      { html: `<a href="${esc(fragmentFor(schema, p.scSync))}">${esc(p.label)}</a>`, cls: 'row-key' },
      { html: escText(`${qty(p.extraGB)} GB`) },
      { html: esc(signed(p.ddPay.delta)) },
      { html: esc(signed(p.ddSync.delta)), cls: 'is-red' },
      { html: esc(signed(p.oo.delta)) },
      { html: esc(signed(p.sz.delta)) }
    ]
  }));

  const maxFig = Number(p7d5x.ddSync.delta.toFixed(2));
  const sections = [
    section({
      id: 'debug-matrix',
      title: 'Forgotten DEBUG flag matrix: 24 hours to 7 full days (168h)',
      meta: '300 GB / 300M baseline · C=300M locked · Q=3,000 GB steady',
      body: `${prose(
        `In microservices architectures, enabling DEBUG logging across a deployment produces one of two telemetry patterns: (1) JSON payload bloat on existing structured request logs, or (2) verbose multi-line DEBUG statements multiplying total event count.`,
        `When a DEBUG flag stays enabled for a full week (168 hours at 5x) on a 300 GB baseline, it adds ${qty(p7d5x.extraGB)} GB. On OpenObserve and SigNoz, both patterns cost the exact same (${signed(p7d5x.oo.delta)} and ${signed(p7d5x.sz.delta)}). On Datadog, payload bloat adds ${signed(p7d5x.ddPay.delta)} while verbose line fan-out adds ${signed(p7d5x.ddSync.delta)} (${divergence}).`
      )}
          ${table(
            'Microservices DEBUG logging overage: payload bloat vs line fan-out',
            [
              { text: 'DEBUG incident duration' },
              { text: 'Extra GB', num: true },
              { text: 'Datadog (payload bloat)', num: true },
              { text: 'Datadog (line fan-out)', num: true },
              { text: 'OpenObserve delta', num: true },
              { text: 'SigNoz delta', num: true }
            ],
            rows
          )}
          ${actions(
            deepLink(fragmentFor(schema, p7d5x.scSync), 'Open 7-day DEBUG fan-out', true),
            deepLink(fragmentFor(schema, p7d5x.scPay), 'Open 7-day JSON payload bloat')
          )}`
    }),
    section({
      id: 'engineering-takeaway',
      title: 'Why structured wide events beat scattered DEBUG lines on event-billed platforms',
      body: prose(
        `Consolidating five separate per-request DEBUG log lines into one structured JSON request event cuts indexed event volume by 5× even if total gigabytes stay identical. On Datadog, shifting a 7-day 5x DEBUG week from line fan-out to payload expansion reduces the incident surcharge from ${usd(p7d5x.ddSync.delta)} down to ${usd(p7d5x.ddPay.delta)} — saving ${usd(p7d5x.ddSync.delta.sub(p7d5x.ddPay.delta))} on a single 300 GB service.`
      )
    }),
    section({
      id: 'cli-verify',
      title: 'Compare payload vs line fan-out from the CLI',
      body: `${prose('Run both 168-hour modes offline and diff deltaUSD directly:')}
          ${code(
            [
              'npx overageindex audit --baseline-gb 300 --baseline-events-m 300 --commit-m 300 --query-gb 3000 --spike-hours 168 --spike-multiplier 5 --spike-mode payload --json',
              'npx overageindex audit --baseline-gb 300 --baseline-events-m 300 --commit-m 300 --query-gb 3000 --spike-hours 168 --spike-multiplier 5 --spike-mode sync --json'
            ].join('\n'),
            'DEBUG logging payload vs sync CLI commands'
          )}`
    }),
    scopeSection([
      'Models 30-day full-index hot logs on US public list prices; DEBUG exclusion filters or dynamic sampling reduce input volume before these formulas run.',
      `OpenObserve holds query scan at 3,000 GB; investigating verbose logs with extra dashboard queries adds ${usd(Rat.from(schema.plans.find((p) => p.id === 'oo.cloud.ondemand').lines.find((l) => l.id === 'query').rate))}/GB scanned.`,
      'Excludes trace spans, custom metrics, and negotiated vendor discounts.'
    ]),
    relatedSection([
      { path: '/datadog-log-indexing-cost/', label: 'Datadog log indexing cost', note: 'line-by-line invoice split for sync vs payload modes' },
      { path: '/kubernetes-crashloop-log-overage-cost/', label: 'Kubernetes CrashLoopBackOff cost', note: 'high-density 500 B/event container restart floods' },
      { path: '/log-event-size-pricing-break-even/', label: 'Log event size break-even', note: 'how wide structured events move Datadog below SigNoz' }
    ]),
    faqSection(faq),
    sourceSection(schema, ['DD_LIST', 'DD_LOG_BILLING', 'OO_PRICING', 'OO_MODELS', 'SZ_PRICING'])
  ];

  return {
    path: '/microservices-debug-logging-overage-cost/',
    title: `Microservices DEBUG logging overage: ${signed(p7d5x.ddPay.delta)} payload bloat vs ${signed(p7d5x.ddSync.delta)} line fan-out (7 days)`,
    description: `Exact 30-day cost of leaving microservices DEBUG logging enabled for 24h, 72h, or 7 days (168h): compare JSON payload bloat (${signed(p7d5x.ddPay.delta)}) against verbose line fan-out (${signed(p7d5x.ddSync.delta)}) on Datadog, OpenObserve, and SigNoz.`,
    summary: `7-day (168h) 5x DEBUG flag on 300 GB (+${qty(p7d5x.extraGB)} GB): Datadog ${signed(p7d5x.ddPay.delta)} payload vs ${signed(p7d5x.ddSync.delta)} sync (${divergence}), OpenObserve ${signed(p7d5x.oo.delta)}, SigNoz ${signed(p7d5x.sz.delta)}; 24h 5x ${signed(p24.ddPay.delta)} vs ${signed(p24.ddSync.delta)}`,
    faq,
    bodyHtml: sheet({
      schema,
      h1: `Microservices DEBUG logging overage: 7-day payload bloat vs verbose line fan-out`,
      deck: `Leaving LOG_LEVEL=DEBUG on for a week (168h at 5x) adds ${qty(p7d5x.extraGB)} GB to a 300 GB service. On Datadog, bigger JSON bodies add ${signed(p7d5x.ddPay.delta)}, while extra DEBUG lines add ${signed(p7d5x.ddSync.delta)} (${divergence} as much).`,
      figure: figure({
        kicker: `7-day (168h) 5x forgotten DEBUG flag (+${qty(p7d5x.extraGB)} GB on 300 GB baseline)`,
        ratio: divergence,
        rows: [
          figureRow({
            label: 'Datadog: verbose DEBUG line fan-out (sync)',
            amount: signed(p7d5x.ddSync.delta),
            red: true,
            barHtml: bar({ ink: Number(p7d5x.ddPay.delta.toFixed(2)), over: Number(p7d5x.ddSync.indexOverageDelta.toFixed(2)), max: maxFig, hatchId: 'hatch-dbg-dd' }),
            foot: `${usd(p7d5x.ddSync.indexOverageDelta)} index overage on +${qty(p7d5x.extraM)}M events`
          }),
          figureRow({
            label: 'OpenObserve On-Demand (steady query scan)',
            amount: signed(p7d5x.oo.delta),
            barHtml: bar({ ink: Number(p7d5x.oo.delta.toFixed(2)), max: maxFig }),
            foot: 'Identical delta for payload bloat or line fan-out'
          }),
          figureRow({
            label: 'SigNoz Teams (30d)',
            amount: signed(p7d5x.sz.delta),
            barHtml: bar({ ink: Number(p7d5x.sz.delta.toFixed(2)), max: maxFig }),
            foot: 'Identical delta for payload bloat or line fan-out'
          }),
          figureRow({
            label: 'Datadog: JSON payload bloat only (0 extra events)',
            amount: signed(p7d5x.ddPay.delta),
            barHtml: bar({ ink: Number(p7d5x.ddPay.delta.toFixed(2)), max: maxFig }),
            foot: 'Ingestion meter only — lowest marginal spike delta of all three'
          })
        ]
      }),
      sections
    })
  };
}

/* ---------- 8) 1 TB to 10 TB Fleet-Scale Log Overage Cost ---------- */

function terabyteScalePage(schema) {
  const fleets = [
    { label: '1 TB/mo (1,000 GB, C=800M · 80%)', gb: '1000', m: '1000', c: '800', q: '10000' },
    { label: '2.4 TB/mo (Scenario 12, C=2,000M · 83.33%)', gb: '2400', m: '2400', c: '2000', q: '24000' },
    { label: '5 TB/mo (5,000 GB, C=4,000M · 80%)', gb: '5000', m: '5000', c: '4000', q: '50000' },
    { label: '10 TB/mo (10,000 GB, C=8,000M · 80%)', gb: '10000', m: '10000', c: '8000', q: '100000' }
  ].map((f) => {
    const sc = {
      ingestedGB: f.gb,
      indexedM: f.m,
      committedM: f.c,
      queryGB: f.q,
      incidentQueryGB: f.q,
      spikeWindowHours: '24',
      spikeFactor: '5',
      spikeMode: 'sync'
    };
    const scMatched = { ...sc, committedM: f.m };
    const sim = simulateHotLogs(schema, sc);
    const simMatched = simulateHotLogs(schema, scMatched);
    const bs = evaluateBetterStackRegional(schema, { ingestedGB: f.gb });
    return {
      ...f,
      sc,
      sim,
      dd: simVendor(sim, 'Datadog'),
      ddMatched: simVendor(simMatched, 'Datadog'),
      oo: simVendor(sim, 'OpenObserve'),
      sz: simVendor(sim, 'SigNoz'),
      bsUs: bs.regions.find((r) => r.code === 'US'),
      bsEu: bs.regions.find((r) => r.code === 'EU'),
      bsSg: bs.regions.find((r) => r.code === 'SG')
    };
  });

  const f1 = fleets[0];
  const f5 = fleets[2];
  const f10 = fleets[3];
  const ratio10 = timesRatio(f10.dd.incident.total, f10.sz.incident.total);
  const underCommitPenalty10 = f10.dd.baseline.total.sub(f10.ddMatched.baseline.total);

  const faq = [
    {
      name: 'How much does 10 TB/month of 30-day hot logs cost at public list prices across Datadog, OpenObserve, and SigNoz?',
      answer: `At 10,000 GB / 10,000M events (1 KB/event, 10x query scan) with an 8,000M Datadog commitment and a 24h 5x retry storm: Datadog totals ${usd(f10.dd.incident.total)} (${usd(f10.dd.baseline.total)} base ${signed(f10.dd.delta)} spike), OpenObserve On-Demand totals ${usd(f10.oo.incident.total)} (${signed(f10.oo.delta)} spike), and SigNoz Teams totals ${usd(f10.sz.incident.total)} (${signed(f10.sz.delta)} spike).`
    },
    {
      name: 'How much extra does chronic 20% under-commitment (80% committed) cost on a 10 TB Datadog fleet before any outage?',
      answer: `Committing to 8,000M events (80% committed, 20% short) when steady monthly indexing is 10,000M leaves 2,000M events in on-demand overage every month, adding ${usd(underCommitPenalty10)}/mo above a matched 10,000M commitment (${usd(f10.ddMatched.baseline.total)} vs ${usd(f10.dd.baseline.total)}).`
    },
    {
      name: 'Do multi-terabyte fleets actually pay public list prices?',
      answer: `Enterprise fleets at 5–10 TB/month typically negotiate custom discounts, which OverageIndex never guesses. Public list curves provide an exact baseline benchmark for evaluating discount percentages and overage clauses before signing.`
    }
  ];

  const fleetRows = fleets.map((f) => ({
    cls: f.gb === '5000' ? 'is-cross' : '',
    cells: [
      { html: `<a href="${esc(fragmentFor(schema, f.sc))}">${esc(f.label)}</a>`, cls: 'row-key' },
      { html: esc(`${usd(f.dd.baseline.total)} (${signed(f.dd.delta)})`), cls: 'is-red' },
      { html: esc(`${usd(f.oo.baseline.total)} (${signed(f.oo.delta)})`) },
      { html: esc(`${usd(f.sz.baseline.total)} (${signed(f.sz.delta)})`) },
      { html: esc(timesRatio(f.dd.incident.total, f.sz.incident.total)) }
    ]
  }));

  const regionalRows = fleets.map((f) => ({
    cells: [
      { html: `<a href="${esc(fragmentFor(schema, WORKLOAD_SCENARIOS[3], { drill: 'betterstack', bsGb: f.gb }))}">${esc(`${Rat.from(f.gb).formatNumber(0)} GB`)}</a>`, cls: 'row-key' },
      { html: esc(usd(f.bsEu.ingestUSD)) },
      { html: esc(usd(f.bsUs.ingestUSD)) },
      { html: esc(usd(f.bsSg.ingestUSD)), cls: 'is-red' },
      { html: esc(usd(f.bsSg.ingestUSD.sub(f.bsEu.ingestUSD))) },
      { html: 'Unverified', cls: 'cell-refused' }
    ]
  }));

  const maxFig = Number(f10.dd.incident.total.toFixed(2));
  const sections = [
    section({
      id: 'fleet-curves',
      title: '1 TB to 10 TB monthly baseline + 24h 5x retry storm (under-committed baselines)',
      meta: '1 KB/event · 10x query scan · 80% committed (83.33% on Scenario 12)',
      body: `${prose(
        `At terabyte scale, small per-unit rate differences turn into five-figure monthly spreads, and lagging behind growth with an 80% Datadog commitment (20% short on the 1 TB, 5 TB, and 10 TB tiers; 83.33% committed / 16.67% short on Scenario 12) puts baseline traffic onto on-demand overage every single month.`,
        `On 5 TB/month (5,000 GB, C=4,000M), a single 24-hour 5x retry storm adds ${signed(f5.dd.delta)} on Datadog, ${signed(f5.oo.delta)} on OpenObserve, and ${signed(f5.sz.delta)} on SigNoz. At 10 TB/month, the same 24-hour loop adds ${signed(f10.dd.delta)} on Datadog, bringing the full incident-month total to ${usd(f10.dd.incident.total)} (${ratio10} SigNoz’s ${usd(f10.sz.incident.total)} total incident month).`
      )}
          ${table(
            '1 TB to 10 TB monthly baseline and 24h 5x spike delta',
            [
              { text: 'Fleet tier' },
              { text: 'Datadog base (24h delta)', num: true },
              { text: 'OpenObserve base (delta)', num: true },
              { text: 'SigNoz base (delta)', num: true },
              { text: 'Datadog / SigNoz', num: true }
            ],
            fleetRows
          )}
          ${actions(
            deepLink(fragmentFor(schema, f5.sc), 'Open 5 TB fleet in simulator', true),
            deepLink(fragmentFor(schema, f10.sc), 'Open 10 TB fleet')
          )}`
    }),
    section({
      id: 'regional-spread-tb',
      title: 'Better Stack regional ingest spread at 1 TB to 10 TB (retention unverified)',
      body: `${prose(
        `At multi-terabyte volumes, region selection alone moves Better Stack’s verified ingestion fee by thousands of dollars per month: at 10,000 GB, Singapore ingestion (${usd(f10.bsSg.ingestUSD)}) exceeds Europe (${usd(f10.bsEu.ingestUSD)}) by ${usd(f10.bsSg.ingestUSD.sub(f10.bsEu.ingestUSD))} before retention.`
      )}
          ${table(
            'Better Stack verified regional ingestion at 1 TB to 10 TB',
            [
              { text: 'Monthly ingest' },
              { text: 'EU ingest', num: true },
              { text: 'US ingest', num: true },
              { text: 'SG ingest', num: true },
              { text: 'SG minus EU', num: true },
              { text: '30d total' }
            ],
            regionalRows
          )}`
    }),
    section({
      id: 'cli-verify',
      title: 'Run multi-TB fleet audits offline',
      body: `${prose('Reproduce the 5 TB and 10 TB fleet runs locally from the CLI:')}
          ${code(
            [
              'npx overageindex audit --baseline-gb 5000 --baseline-events-m 5000 --commit-m 4000 --query-gb 50000 --spike-hours 24 --spike-multiplier 5 --spike-mode sync --json',
              'npx overageindex audit --baseline-gb 10000 --baseline-events-m 10000 --commit-m 8000 --query-gb 100000 --spike-hours 24 --spike-multiplier 5 --spike-mode sync --json',
              'npx overageindex drill better-stack --monthly-gb 10000 --json'
            ].join('\n'),
            'Multi-TB fleet CLI commands'
          )}`
    }),
    scopeSection([
      'Public US/EU/SG direct list prices only; multi-year enterprise volume discounts, committed spend credits, and custom tiers are not modeled.',
      'OpenObserve uses public On-Demand rates (12-month contract rate excluded from totals per schema).',
      'Better Stack retention fees and 30-day totals remain Unverified at all scales.'
    ]),
    relatedSection([
      { path: '/datadog-vs-openobserve-vs-signoz-log-pricing/', label: 'Datadog vs OpenObserve vs SigNoz', note: 'Small, Growth, Scale, and Fleet comparison' },
      { path: '/datadog-log-commitment-overage/', label: 'Datadog commitment overage', note: 'why lagging behind fleet growth triggers chronic overage' },
      { path: '/ondemand-vs-committed-log-pricing/', label: 'On-demand vs committed log pricing', note: 'exact utilization break-even before signing a fleet commit' }
    ]),
    faqSection(faq),
    sourceSection(schema, ['DD_LIST', 'DD_LOG_BILLING', 'OO_PRICING', 'OO_MODELS', 'SZ_PRICING', 'BS_PRICING', 'BS_API'])
  ];

  return {
    path: '/terabyte-scale-log-overage-cost/',
    title: `1 TB to 10 TB log overage cost: ${usd(f1.dd.incident.total)} to ${usd(f10.dd.incident.total)} on Datadog vs ${usd(f10.sz.incident.total)} SigNoz`,
    description: `Multi-terabyte (1 TB, 2.4 TB, 5 TB, 10 TB) 30-day hot log billing curves and 24h 5x incident deltas across Datadog, OpenObserve On-Demand, SigNoz Teams, and Better Stack regional ingest.`,
    summary: `10 TB/mo (C=8,000M, 80% committed / 20% short, 24h 5x sync): Datadog ${usd(f10.dd.incident.total)} (${ratio10} SigNoz ${usd(f10.sz.incident.total)}, ${signed(f10.dd.delta)} spike), OpenObserve ${usd(f10.oo.incident.total)} (${signed(f10.oo.delta)}); 20% shortfall costs ${usd(underCommitPenalty10)}/mo extra on Datadog; Scenario 12 is 83.33% committed`,
    faq,
    bodyHtml: sheet({
      schema,
      h1: `1 TB to 10 TB monthly log overage cost: fleet-scale billing curves`,
      deck: `At 10 TB/month (10,000M events, 80% committed) with a 24-hour 5x retry storm, public list totals reach ${usd(f10.dd.incident.total)} on Datadog (${ratio10} SigNoz’s ${usd(f10.sz.incident.total)}) and ${usd(f10.oo.incident.total)} on OpenObserve On-Demand.`,
      figure: figure({
        kicker: `10 TB/month fleet (10,000 GB, 10x Q, Datadog C=8,000M) + 24h 5x retry storm`,
        ratio: ratio10,
        rows: [
          figureRow({
            label: 'Datadog Standard Logs (30d, C=8,000M)',
            amount: usd(f10.dd.incident.total),
            red: true,
            barHtml: bar({ ink: Number(f10.dd.baseline.total.toFixed(2)), over: Number(f10.dd.delta.toFixed(2)), max: maxFig, hatchId: 'hatch-tb-dd' }),
            foot: `${usd(f10.dd.baseline.total)} base (${usd(underCommitPenalty10)} chronic under-commit) ${signed(f10.dd.delta)} spike`
          }),
          figureRow({
            label: 'OpenObserve Cloud On-Demand (30d, Q=100k GB)',
            amount: usd(f10.oo.incident.total),
            barHtml: bar({ ink: Number(f10.oo.baseline.total.toFixed(2)), over: Number(f10.oo.delta.toFixed(2)), max: maxFig, hatchId: 'hatch-tb-oo' }),
            foot: `${usd(f10.oo.baseline.total)} base ${signed(f10.oo.delta)} spike`
          }),
          figureRow({
            label: 'SigNoz Cloud Teams (30d)',
            amount: usd(f10.sz.incident.total),
            barHtml: bar({ ink: Number(f10.sz.baseline.total.toFixed(2)), over: Number(f10.sz.delta.toFixed(2)), max: maxFig, hatchId: 'hatch-tb-sz' }),
            foot: `${usd(f10.sz.baseline.total)} base ${signed(f10.sz.delta)} spike`
          })
        ]
      }),
      sections
    })
  };
}

export function buildScenarioPages(schema) {
  return [
    k8sCrashLoopPage(schema),
    highCardinalityMetricsPage(schema),
    debugLoggingOveragePage(schema),
    terabyteScalePage(schema)
  ];
}
