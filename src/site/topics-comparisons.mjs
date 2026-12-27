// Five head-to-head vendor overage comparison pages.
// Every figure, ratio, threshold, and deep link is computed directly from pricing-schemas.json via src/engine/*.

import {
  computeNextMonthRecommit,
  computeQueryCrossover,
  computeSigNozIncremental,
  simulateHotLogs
} from '../engine/core.mjs';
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
  computeDdOoCrossQ,
  deepLink,
  faqSection,
  figure,
  figureRow,
  fragmentFor,
  ordinal,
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

/* ---------- 1) Datadog vs SigNoz ---------- */

function datadogVsSignozPage(schema) {
  const scSync = WORKLOAD_SCENARIOS[0];
  const scPayload = WORKLOAD_SCENARIOS[1];
  const scLoop = WORKLOAD_SCENARIOS[2];
  const scEarly = WORKLOAD_SCENARIOS[4];
  const scFloor = WORKLOAD_SCENARIOS[5];
  const scFleet = WORKLOAD_SCENARIOS[11];

  const syncSim = simulateHotLogs(schema, scSync);
  const paySim = simulateHotLogs(schema, scPayload);
  const loopSim = simulateHotLogs(schema, scLoop);
  const earlySim = simulateHotLogs(schema, scEarly);
  const floorSim = simulateHotLogs(schema, scFloor);
  const fleetSim = simulateHotLogs(schema, scFleet);

  const ddSync = simVendor(syncSim, 'Datadog');
  const szSync = simVendor(syncSim, 'SigNoz');
  const ddPay = simVendor(paySim, 'Datadog');
  const szPay = simVendor(paySim, 'SigNoz');
  const ddLoop = simVendor(loopSim, 'Datadog');
  const szLoop = simVendor(loopSim, 'SigNoz');
  const ddEarly = simVendor(earlySim, 'Datadog');
  const szEarly = simVendor(earlySim, 'SigNoz');
  const ddFloor = simVendor(floorSim, 'Datadog');
  const szFloor = simVendor(floorSim, 'SigNoz');
  const ddFleet = simVendor(fleetSim, 'Datadog');
  const szFleet = simVendor(fleetSim, 'SigNoz');

  const ddPlan = schema.plans.find((p) => p.id === 'dd.logs.standard.monthly');
  const szPlan = schema.plans.find((p) => p.id === 'signoz.teams.monthly.logsOnly');
  const ddIngestRate = Rat.from(ddPlan.lines.find((l) => l.id === 'ingest').rate);
  const ddCommitRate = Rat.from(ddPlan.lines.find((l) => l.id === 'index').committedRate);
  const ddExcessRate = Rat.from(ddPlan.lines.find((l) => l.id === 'index').excessRate);
  const szRate = Rat.from(szPlan.lines[0].rate);
  const szFloorUSD = Rat.from(szPlan.total.minimumUSD);
  const floorEdgeGB = szFloorUSD.div(szRate);

  const recommitBase = computeNextMonthRecommit(schema, {
    ingestedGB: scSync.ingestedGB,
    indexedM: scSync.indexedM,
    lockedCommittedM: scSync.committedM
  });
  const flipM = recommitBase.flipEventsM;
  const flipBytes = recommitBase.flipAvgBytes;

  const densityPoints = ['300', '60', flipM.toFixed(6), '15'].map((mStr) => {
    const m = Rat.from(mStr);
    const bytes = Rat.from(scSync.ingestedGB).mul(Rat.from(1000)).div(m);
    const rec = computeNextMonthRecommit(schema, {
      ingestedGB: scSync.ingestedGB,
      indexedM: mStr,
      lockedCommittedM: '0'
    });
    const lower =
      rec.datadogRecommit.total.cmp(rec.signozStandalone.total) === 0
        ? 'Equal'
        : rec.datadogRecommit.total.cmp(rec.signozStandalone.total) < 0
          ? 'Datadog'
          : 'SigNoz';
    return { m, bytes, rec, lower };
  });

  const baseRatio = timesRatio(ddSync.baseline.total, szSync.baseline.total);
  const spikeRatio = timesRatio(ddSync.delta, szSync.delta);
  const incSample = computeSigNozIncremental({
    priorUsageUSD: '30',
    addedLogUSD: '30',
    minimumUSD: szPlan.total.minimumUSD
  });

  const faq = [
    {
      name: 'Why is Datadog more expensive than SigNoz on the 300 GB / 300M baseline?',
      answer: `At 300 GB and 300M events (1,000 bytes per event), Datadog bills ${usd(ddIngestRate)}/GB ingest plus ${usd(ddCommitRate)}/M committed indexing, totaling ${usd(ddSync.baseline.total)}. SigNoz Teams bills max(${usd(szFloorUSD)}, ${usd(szRate)}/GB), totaling ${usd(szSync.baseline.total)} regardless of event count.`
    },
    {
      name: 'When can Datadog Standard Logs cost less than SigNoz Teams?',
      answer: `When log lines are large enough that event count stays low for the same gigabytes. At ${qty(syncSim.expanded.baseline.ingestedGB)} GB, re-committed Datadog equals SigNoz (${usd(szSync.baseline.total)}) at ${qty(flipM)}M events (${flipBytes.formatNumber(0)} bytes per event). With fewer events than ${qty(flipM)}M, Datadog is lower.`
    },
    {
      name: 'Why does a 24-hour 5x payload-bloat spike add less on Datadog than on SigNoz?',
      answer: `Payload bloat adds ${qty(paySim.expanded.delta.extraGB)} GB without adding events. Datadog adds only ingestion (${usd(ddPay.delta)}), while SigNoz meters the extra gigabytes at ${usd(szRate)}/GB (${usd(szPay.delta)}). A retry storm with extra events reverses that: Datadog adds ${usd(ddSync.delta)} versus SigNoz ${usd(szSync.delta)}.`
    },
    {
      name: `Does SigNoz charge ${usd(szFloorUSD)} on top of per-GB log fees?`,
      answer: `No. The ${usd(szFloorUSD)} figure is a monthly minimum spend floor across the account, not an additive platform fee. Usage below ${qty(floorEdgeGB)} GB bills ${usd(szFloorUSD)}; above ${qty(floorEdgeGB)} GB it bills ${usd(szRate)}/GB.`
    }
  ];

  const densityRows = densityPoints.map((pt) => ({
    cls: pt.m.cmp(flipM) === 0 ? 'is-cross' : '',
    cells: [
      { html: esc(`${qty(pt.m)}M`), cls: 'row-key mono' },
      { html: escText(`${pt.bytes.formatNumber(0)} bytes`) },
      { html: esc(usd(pt.rec.datadogRecommit.total)) },
      { html: esc(usd(pt.rec.datadogLocked.total)) },
      { html: esc(usd(pt.rec.signozStandalone.total)) },
      { html: esc(pt.lower) }
    ]
  }));

  const spikeRows = [
    { label: '24h 5x retry storm (sync)', sc: scSync, dd: ddSync, sz: szSync, sim: syncSim },
    { label: '24h 5x payload bloat', sc: scPayload, dd: ddPay, sz: szPay, sim: paySim },
    { label: '72h 5x weekend loop', sc: scLoop, dd: ddLoop, sz: szLoop, sim: loopSim },
    { label: 'Early team 80 GB, 24h 5x sync', sc: scEarly, dd: ddEarly, sz: szEarly, sim: earlySim },
    { label: 'High-volume 2,400 GB, 24h 5x sync', sc: scFleet, dd: ddFleet, sz: szFleet, sim: fleetSim }
  ].map((row) => ({
    cells: [
      { html: `<a href="${esc(fragmentFor(schema, row.sc))}">${esc(row.label)}</a>`, cls: 'row-key' },
      { html: escText(`${qty(row.sim.expanded.delta.extraGB)} GB`) },
      { html: esc(usd(row.dd.baseline.total)) },
      { html: esc(signed(row.dd.delta)), cls: row.dd.indexOverageDelta.isZero() ? '' : 'is-red' },
      { html: esc(usd(row.sz.baseline.total)) },
      { html: esc(signed(row.sz.delta)) }
    ]
  }));

  const maxFig = Number(ddSync.incident.total.toFixed(2));
  const sections = [
    section({
      id: 'meter-split',
      title: 'Two billing axes: events vs gigabytes',
      meta: `${qty(syncSim.expanded.baseline.ingestedGB)} GB ingested, 30-day retention`,
      body: `${prose(
        `Datadog Standard Logs splits the bill into ${usd(ddIngestRate)}/GB for ingestion and ${usd(ddCommitRate)}/M committed (${usd(ddExcessRate)}/M on-demand) for 30-day indexed events. SigNoz Cloud Teams charges one volume meter with a floor: max(${usd(szFloorUSD)}, ${usd(szRate)}/GB).`,
        `Because event count drives most of the Datadog total, average log line size decides which bill is lower. Holding volume fixed at ${qty(syncSim.expanded.baseline.ingestedGB)} GB, the break-even point is exactly ${qty(flipM)}M events (${flipBytes.formatNumber(0)} bytes per event) when Datadog is committed to match actual usage.`
      )}
          ${table(
            'Datadog vs SigNoz across event densities at 300 GB',
            [
              { text: 'Indexed events' },
              { text: 'Avg event size', num: true },
              { text: 'Datadog (re-committed)', num: true },
              { text: 'Datadog (on-demand C=0)', num: true },
              { text: 'SigNoz Teams', num: true },
              { text: 'Lower total' }
            ],
            densityRows
          )}
          ${actions(
            deepLink(fragmentFor(schema, WORKLOAD_SCENARIOS[10]), `Open ${qty(flipM)}M break-even in simulator`, true),
            deepLink(fragmentFor(schema, scSync), 'Open 300 GB / 300M baseline')
          )}`
    }),
    section({
      id: 'incident-spikes',
      title: 'How incident spikes diverge across five workloads',
      meta: 'Datadog commitment stays locked during spikes',
      body: `${prose(
        `During a 24-hour 5x retry storm on the 300 GB / 300M baseline, Datadog adds ${usd(ddSync.delta)} (${usd(ddSync.indexOverageDelta)} in index overage), which is ${spikeRatio} SigNoz’s ${usd(szSync.delta)} increase. On the same extra gigabytes caused by longer JSON payloads, Datadog adds ${usd(ddPay.delta)} while SigNoz still adds ${usd(szPay.delta)}.`,
        `On the 80 GB early-team workload, SigNoz absorbs the entire 24-hour 5x spike inside its ${usd(szFloorUSD)} minimum spend floor (${signed(szEarly.delta)}), whereas Datadog still incurs ${signed(ddEarly.delta)} on the added events.`
      )}
          ${table(
            'Datadog vs SigNoz incident spike comparison',
            [
              { text: 'Scenario' },
              { text: 'Extra volume', num: true },
              { text: 'Datadog base', num: true },
              { text: 'Datadog delta', num: true },
              { text: 'SigNoz base', num: true },
              { text: 'SigNoz delta', num: true }
            ],
            spikeRows
          )}`
    }),
    section({
      id: 'floor-and-scale',
      title: 'Small-account floor and existing-account incremental math',
      meta: `Floor boundary at ${qty(floorEdgeGB)} GB`,
      body: `${prose(
        `At ${qty(floorEdgeGB)} GB (Scenario 06), SigNoz reaches exact floor parity at ${usd(szFloor.baseline.total)} while Datadog at 1 KB/event bills ${usd(ddFloor.baseline.total)}. Below ${qty(floorEdgeGB)} GB, a standalone SigNoz logs-only account always bills ${usd(szFloorUSD)}.`,
        `If an account already spends $30.00/mo on SigNoz traces or metrics and adds $30.00 of logs, the incremental cost is ${usd(incSample.incremental)} (${usd(incSample.before)} to ${usd(incSample.after)}), not $30.00, because the ${usd(szFloorUSD)} minimum applies across the account.`
      )}
          ${actions(
            deepLink(fragmentFor(schema, scFloor), `Open ${qty(floorEdgeGB)} GB floor edge`),
            deepLink(fragmentFor(schema, scFleet), 'Open 2,400 GB high-volume fleet')
          )}`
    }),
    scopeSection([
      'Models 30-day retention with 100% of ingested events indexed. Datadog exclusion filters, Flex Logs, and shorter retention tiers are excluded.',
      'SigNoz Cloud Teams is modeled as a standalone logs-only account in the main table; shared multi-signal floor math is shown separately.',
      'Public US list prices only. Negotiated Datadog commitments, volume discounts, credits, and migration labor are excluded.',
      'Metrics, traces, and APM seats are outside this 30-day log comparison.'
    ]),
    relatedSection([
      { path: '/datadog-log-indexing-cost/', label: 'Datadog log indexing cost', note: 'deep dive into sync vs payload spikes and next-month recommitment' },
      { path: '/signoz-minimum-spend-pricing/', label: `SigNoz ${usd(szFloorUSD)} minimum spend floor`, note: 'floor boundary math and existing-account incremental formula' },
      { path: '/datadog-vs-openobserve-log-pricing/', label: 'Datadog vs OpenObserve log pricing', note: 'query scan crossover and unknown-query refusal' },
      { path: '/openobserve-vs-signoz-log-pricing/', label: 'OpenObserve vs SigNoz log pricing', note: 'comparing two per-GB log plans across volume and query load' }
    ]),
    faqSection(faq),
    sourceSection(schema, ['DD_LIST', 'DD_LOG_BILLING', 'SZ_PRICING'])
  ];

  return {
    path: '/datadog-vs-signoz-log-pricing/',
    title: `Datadog vs SigNoz log pricing: ${usd(ddSync.baseline.total)} vs ${usd(szSync.baseline.total)} baseline and ${qty(flipM)}M break-even`,
    description: `Side-by-side 30-day log cost comparison of Datadog Standard Logs and SigNoz Cloud Teams: baseline bills (${usd(ddSync.baseline.total)} vs ${usd(szSync.baseline.total)}), 24h 5x spike deltas (${signed(ddSync.delta)} vs ${signed(szSync.delta)}), and the ${qty(flipM)}M event break-even.`,
    summary: `Datadog ${usd(ddSync.baseline.total)} vs SigNoz ${usd(szSync.baseline.total)} at 300 GB / 300M (${baseRatio}); 24h 5x sync spike ${signed(ddSync.delta)} vs ${signed(szSync.delta)}; re-committed parity at ${qty(flipM)}M events (${flipBytes.formatNumber(0)} bytes/event)`,
    faq,
    bodyHtml: sheet({
      schema,
      h1: `Datadog vs SigNoz 30-day log cost: ${usd(ddSync.baseline.total)} vs ${usd(szSync.baseline.total)} at 300 GB`,
      deck: `Datadog bills bytes plus indexed events; SigNoz bills bytes with a ${usd(szFloorUSD)} minimum floor. On 1 KB log lines, Datadog costs ${baseRatio} as much at baseline and adds ${spikeRatio} as much during a retry storm — unless payloads are larger than ${flipBytes.formatNumber(0)} bytes per event.`,
      figure: figure({
        kicker: '300 GB / 300M baseline plus 24h 5x retry storm (Datadog vs SigNoz)',
        ratio: baseRatio,
        rows: [
          figureRow({
            label: 'Datadog Standard Logs (30d)',
            amount: usd(ddSync.incident.total),
            red: true,
            barHtml: bar({
              ink: Number(ddSync.baseline.total.toFixed(2)),
              over: Number(ddSync.delta.toFixed(2)),
              max: maxFig,
              hatchId: 'hatch-dd-sz-1'
            }),
            foot: `${usd(ddSync.baseline.total)} baseline ${signed(ddSync.delta)} spike (${usd(ddSync.indexOverageDelta)} index overage)`
          }),
          figureRow({
            label: 'SigNoz Cloud Teams (30d)',
            amount: usd(szSync.incident.total),
            barHtml: bar({
              ink: Number(szSync.baseline.total.toFixed(2)),
              over: Number(szSync.delta.toFixed(2)),
              max: maxFig,
              hatchId: 'hatch-dd-sz-2'
            }),
            foot: `${usd(szSync.baseline.total)} baseline ${signed(szSync.delta)} spike at ${usd(szRate)}/GB`
          })
        ]
      }),
      sections
    })
  };
}

/* ---------- 2) Datadog vs OpenObserve ---------- */

function datadogVsOpenObservePage(schema) {
  const scSync = WORKLOAD_SCENARIOS[0];
  const scPayload = WORKLOAD_SCENARIOS[1];
  const scLoop = WORKLOAD_SCENARIOS[2];
  const scUnknown = WORKLOAD_SCENARIOS[9];

  const syncSim = simulateHotLogs(schema, scSync);
  const paySim = simulateHotLogs(schema, scPayload);
  const loopSim = simulateHotLogs(schema, scLoop);
  const surgeSim = simulateHotLogs(schema, { ...scSync, incidentQueryGB: '6000' });
  const unknownSim = simulateHotLogs(schema, scUnknown);

  const ddSync = simVendor(syncSim, 'Datadog');
  const ooSync = simVendor(syncSim, 'OpenObserve');
  const ddPay = simVendor(paySim, 'Datadog');
  const ooPay = simVendor(paySim, 'OpenObserve');
  const ddLoop = simVendor(loopSim, 'Datadog');
  const ooLoop = simVendor(loopSim, 'OpenObserve');
  const ooSurge = simVendor(surgeSim, 'OpenObserve');
  const ooUnknown = simVendor(unknownSim, 'OpenObserve');

  const ooPlan = schema.plans.find((p) => p.id === 'oo.cloud.ondemand');
  const ooIngestRate = Rat.from(ooPlan.lines.find((l) => l.id === 'ingest').rate);
  const ooQueryRate = Rat.from(ooPlan.lines.find((l) => l.id === 'query').rate);
  const szPlan = schema.plans.find((p) => p.id === 'signoz.teams.monthly.logsOnly');
  const szFloorUSD = Rat.from(szPlan.total.minimumUSD);
  const ooExcluded = schema.coverageBoundaries.find((b) => b.vendor === 'OpenObserve').excluded;

  const crossQ = computeDdOoCrossQ(schema);
  const lowQ = crossQ.mul(Rat.from(2)).div(Rat.from(3));
  const highQ = crossQ.mul(Rat.from(4)).div(Rat.from(3));
  const topQ = crossQ.mul(Rat.from(5)).div(Rat.from(3));
  const cross = computeQueryCrossover(schema, {
    ingestedGB: '300',
    indexedM: '60',
    queryPoints: ['0', lowQ.toFixed(6), crossQ.toFixed(6), highQ.toFixed(6), topQ.toFixed(6)]
  });
  const ptLow = cross.points[1];
  const ptCross = cross.points[2];
  const ptHigh = cross.points[3];
  const scCross = { ...WORKLOAD_SCENARIOS[7], queryGB: crossQ.toFixed(0), incidentQueryGB: crossQ.toFixed(0) };
  const scHigh = { ...WORKLOAD_SCENARIOS[8], queryGB: highQ.toFixed(0), incidentQueryGB: highQ.toFixed(0) };

  const baseRatio = timesRatio(ddSync.baseline.total, ooSync.baseline.total);
  const spikeRatio = timesRatio(ddSync.delta, ooSync.delta);

  const faq = [
    {
      name: 'When does OpenObserve Cloud cost more than Datadog on-demand logs?',
      answer: `On a 300 GB, 60M-event workload (5,000 bytes per event) with zero Datadog commitment, Datadog bills ${usd(cross.datadogOnDemand.total)}. OpenObserve Cloud On-Demand bills ${usd(ptLow.openObserve.total)} at ${qty(lowQ)} GB queried, ties Datadog at ${usd(ptCross.openObserve.total)} at ${qty(crossQ)} GB queried, and reaches ${usd(ptHigh.openObserve.total)} at ${qty(highQ)} GB queried.`
    },
    {
      name: 'Why does OpenObserve refuse to show a total when query scan GB is blank?',
      answer: `OpenObserve bills ${usd(ooQueryRate)} per GB scanned on top of ${usd(ooIngestRate)}/GB on-demand ingestion. Treating unknown query volume as zero hides the crossover point above ${qty(crossQ)} GB queried, so the engine outputs ingestion only (${usd(ooUnknown.baseline.lines[0].amount)} baseline) and refuses the total.`
    },
    {
      name: 'How do Datadog and OpenObserve compare during a 24-hour 5x retry storm?',
      answer: `On the 300 GB / 300M baseline with steady 3,000 GB monthly query scan, Datadog adds ${usd(ddSync.delta)} while OpenObserve adds ${usd(ooSync.delta)}. If incident troubleshooting doubles query scans to 6,000 GB, OpenObserve adds ${usd(ooSurge.delta)} total.`
    },
    {
      name: 'Does this comparison use OpenObserve’s 12-month contract rate?',
      answer: `No. All calculations use the public On-Demand list rate of ${usd(ooIngestRate)}/GB plus ${usd(ooQueryRate)}/GB scanned. Excluded scope per schema: ${ooExcluded}`
    }
  ];

  const crossRows = cross.points.map((p) => {
    const isExact = p.diffVsDatadog.isZero();
    const higher = !isExact && !p.diffVsDatadog.isNegative();
    return {
      cls: isExact ? 'is-cross' : '',
      cells: [
        { html: escText(`${qty(p.queryGB)} GB`), cls: 'row-key' },
        { html: esc(usd(p.openObserve.total)) },
        { html: esc(usd(p.datadogOnDemand.total)) },
        { html: esc(signed(p.diffVsDatadog)), cls: higher ? 'is-red' : '' },
        { html: esc(usd(p.signozStandalone.total)) }
      ]
    };
  });

  const spikeRows = [
    { label: '24h 5x retry storm (steady Q=3,000 GB)', sc: scSync, dd: ddSync, oo: ooSync, sim: syncSim },
    { label: '24h 5x retry storm (debug Q=6,000 GB)', sc: { ...scSync, incidentQueryGB: '6000' }, dd: ddSync, oo: ooSurge, sim: surgeSim },
    { label: '24h 5x payload bloat (steady Q=3,000 GB)', sc: scPayload, dd: ddPay, oo: ooPay, sim: paySim },
    { label: '72h 5x weekend loop (steady Q=3,000 GB)', sc: scLoop, dd: ddLoop, oo: ooLoop, sim: loopSim }
  ].map((row) => ({
    cells: [
      { html: `<a href="${esc(fragmentFor(schema, row.sc))}">${esc(row.label)}</a>`, cls: 'row-key' },
      { html: escText(`${qty(row.sim.expanded.delta.extraGB)} GB`) },
      { html: esc(usd(row.dd.incident.total)) },
      { html: esc(signed(row.dd.delta)), cls: row.dd.indexOverageDelta.isZero() ? '' : 'is-red' },
      { html: esc(usd(row.oo.incident.total)) },
      { html: esc(signed(row.oo.delta)) }
    ]
  }));

  const maxFig = Number(ddSync.incident.total.toFixed(2));
  const sections = [
    section({
      id: 'crossover',
      title: 'The query-scan crossover on 5 KB log lines',
      meta: '300 GB ingested, 60M events, Datadog on-demand (C=0)',
      body: `${prose(
        `OpenObserve Cloud On-Demand charges ${usd(ooIngestRate)}/GB for ingestion (with 30-day default retention) and ${usd(ooQueryRate)}/GB for every gigabyte scanned by dashboards, alerts, and ad-hoc searches. Datadog has no separate per-GB query scan fee in this model.`,
        `When log lines average 5,000 bytes (60M events in 300 GB) and Datadog runs pure on-demand, Datadog stays flat at ${usd(cross.datadogOnDemand.total)}. OpenObserve climbs ${usd(ooQueryRate)} per scanned GB, meeting Datadog at exactly ${qty(crossQ)} GB queried (${usd(ptCross.openObserve.total)}) and passing it at ${qty(highQ)} GB (${usd(ptHigh.openObserve.total)}).`
      )}
          ${table(
            'OpenObserve vs Datadog on-demand query scan crossover',
            [
              { text: 'Monthly query scan' },
              { text: 'OpenObserve On-Demand', num: true },
              { text: 'Datadog On-Demand', num: true },
              { text: 'OpenObserve minus Datadog', num: true },
              { text: 'SigNoz reference', num: true }
            ],
            crossRows
          )}
          ${actions(
            deepLink(fragmentFor(schema, scCross), `Open ${qty(crossQ)} GB crossover in simulator`, true),
            deepLink(fragmentFor(schema, scHigh), `Open ${qty(highQ)} GB heavy-query case`)
          )}`
    }),
    section({
      id: 'incident-divergence',
      title: 'Incident spikes and outage query surges',
      meta: 'Baseline 300 GB / 300M events, C=300M',
      body: `${prose(
        `On dense 1 KB log lines (300 GB / 300M events), Datadog’s baseline (${usd(ddSync.baseline.total)}) is ${baseRatio} OpenObserve’s (${usd(ooSync.baseline.total)} at 3,000 GB queried). A 24-hour 5x retry storm adds ${usd(ddSync.delta)} on Datadog versus ${usd(ooSync.delta)} on OpenObserve (${spikeRatio} difference) if query volume holds steady.`,
        `During real outages, engineers run more searches. Doubling incident-month query scan from 3,000 GB to 6,000 GB adds ${usd(ooSurge.delta.sub(ooSync.delta))} to OpenObserve, bringing its total increase to ${usd(ooSurge.delta)} — still below Datadog’s ${usd(ddSync.delta)}, while payload bloat flips the advantage back to Datadog (${signed(ddPay.delta)} vs ${signed(ooPay.delta)}).`
      )}
          ${table(
            'Datadog vs OpenObserve incident spike scenarios',
            [
              { text: 'Incident scenario' },
              { text: 'Extra GB', num: true },
              { text: 'Datadog total', num: true },
              { text: 'Datadog delta', num: true },
              { text: 'OpenObserve total', num: true },
              { text: 'OpenObserve delta', num: true }
            ],
            spikeRows
          )}`
    }),
    section({
      id: 'unknown-query',
      title: 'What happens when query volume is unknown',
      body: `${prose(
        `Most teams know their daily gigabytes from an invoice, but do not know monthly query scan GB until dashboards run in production. When query scan is left unknown (Scenario 10), OverageIndex shows OpenObserve ingestion only (${usd(ooUnknown.baseline.lines[0].amount)} baseline, ${usd(ooUnknown.incident.lines[0].amount)} incident) and refuses to print a total or delta.`
      )}
          ${actions(deepLink(fragmentFor(schema, scUnknown), 'Open the unknown-query refusal scenario'))}`
    }),
    scopeSection([
      `Uses OpenObserve Cloud On-Demand public list rates (${usd(ooIngestRate)}/GB ingest + ${usd(ooQueryRate)}/GB scanned). Excluded per schema: ${ooExcluded}`,
      'Datadog Standard Logs models 30-day full indexing only; archives, Flex Logs, and exclusion filters are omitted.',
      'Real dashboard query scan depends on partitioning, partition pruning, and alert frequency, which this calculator takes as an explicit user input rather than estimating.'
    ]),
    relatedSection([
      { path: '/openobserve-query-scan-pricing/', label: 'OpenObserve query scan pricing', note: 'query multiplier sensitivity and unknown-query refusal rules' },
      { path: '/datadog-vs-signoz-log-pricing/', label: 'Datadog vs SigNoz log pricing', note: `event-size break-even and ${usd(szFloorUSD)} floor mechanics` },
      { path: '/openobserve-vs-signoz-log-pricing/', label: 'OpenObserve vs SigNoz log pricing', note: 'head-to-head per-GB comparison from 20 GB to 2,400 GB' },
      { path: '/datadog-log-indexing-cost/', label: 'Datadog log indexing cost', note: 'sync vs payload divergence and 72-hour weekend loop math' }
    ]),
    faqSection(faq),
    sourceSection(schema, ['DD_LIST', 'DD_LOG_BILLING', 'OO_PRICING', 'OO_MODELS', 'SZ_PRICING'])
  ];

  return {
    path: '/datadog-vs-openobserve-log-pricing/',
    title: `Datadog vs OpenObserve log pricing: ${usd(ddSync.baseline.total)} vs ${usd(ooSync.baseline.total)} and the ${qty(crossQ)} GB query crossover`,
    description: `Compare 30-day Datadog Standard Logs against OpenObserve Cloud On-Demand: exact ${qty(crossQ)} GB query crossover (${usd(ptCross.openObserve.total)} vs ${usd(cross.datadogOnDemand.total)}), retry storm spikes, and unknown-query refusal.`,
    summary: `Datadog ${usd(ddSync.baseline.total)} vs OpenObserve ${usd(ooSync.baseline.total)} at 300 GB / 300M / Q=3,000 GB; on-demand crossover at ${qty(crossQ)} GB queried (${usd(ptCross.openObserve.total)}); 24h 5x spike ${signed(ddSync.delta)} vs ${signed(ooSync.delta)}`,
    faq,
    bodyHtml: sheet({
      schema,
      h1: `Datadog vs OpenObserve 30-day log cost: event indexing vs query scanning`,
      deck: `On 1 KB log lines at 300 GB, Datadog costs ${usd(ddSync.baseline.total)} and OpenObserve On-Demand costs ${usd(ooSync.baseline.total)} at 3,000 GB scanned. On larger 5 KB lines with heavy dashboards, OpenObserve crosses Datadog on-demand at ${qty(crossQ)} GB scanned (${usd(ptCross.openObserve.total)}).`,
      figure: figure({
        kicker: '300 GB / 300M baseline plus 24h 5x retry storm (steady Q=3,000 GB)',
        ratio: baseRatio,
        rows: [
          figureRow({
            label: 'Datadog Standard Logs (30d)',
            amount: usd(ddSync.incident.total),
            red: true,
            barHtml: bar({
              ink: Number(ddSync.baseline.total.toFixed(2)),
              over: Number(ddSync.delta.toFixed(2)),
              max: maxFig,
              hatchId: 'hatch-dd-oo-1'
            }),
            foot: `${usd(ddSync.baseline.total)} baseline ${signed(ddSync.delta)} spike (${usd(ddSync.indexOverageDelta)} index overage)`
          }),
          figureRow({
            label: 'OpenObserve Cloud On-Demand (30d)',
            amount: usd(ooSync.incident.total),
            barHtml: bar({
              ink: Number(ooSync.baseline.total.toFixed(2)),
              over: Number(ooSync.delta.toFixed(2)),
              max: maxFig,
              hatchId: 'hatch-dd-oo-2'
            }),
            foot: `${usd(ooSync.baseline.total)} baseline ${signed(ooSync.delta)} spike (at ${qty(syncSim.expanded.baseline.queryGB)} GB queried)`
          })
        ]
      }),
      sections
    })
  };
}

/* ---------- 3) OpenObserve vs SigNoz ---------- */

function openObserveVsSignozPage(schema) {
  const ooPlan = schema.plans.find((p) => p.id === 'oo.cloud.ondemand');
  const szPlan = schema.plans.find((p) => p.id === 'signoz.teams.monthly.logsOnly');
  const ooIngestRate = Rat.from(ooPlan.lines.find((l) => l.id === 'ingest').rate);
  const ooQueryRate = Rat.from(ooPlan.lines.find((l) => l.id === 'query').rate);
  const szRate = Rat.from(szPlan.lines[0].rate);
  const szFloorUSD = Rat.from(szPlan.total.minimumUSD);

  const zeroQueryCrossGB = szFloorUSD.div(ooIngestRate);
  const floorEdgeGB = szFloorUSD.div(szRate);
  const ddOoCrossQ = computeDdOoCrossQ(schema);
  const ooExcluded = schema.coverageBoundaries.find((b) => b.vendor === 'OpenObserve').excluded;

  const ladderVolumes = ['20', '50', zeroQueryCrossGB.toFixed(6), '80', floorEdgeGB.toFixed(6), '300', '1000', '2400'];
  const ladder = ladderVolumes.map((gbStr) => {
    const gb = Rat.from(gbStr);
    const q10 = gb.mul(Rat.from(10));
    const sim0 = simulateHotLogs(schema, {
      ingestedGB: gbStr,
      indexedM: gbStr,
      committedM: gbStr,
      queryGB: '0',
      spikeMode: 'baseline'
    });
    const sim10 = simulateHotLogs(schema, {
      ingestedGB: gbStr,
      indexedM: gbStr,
      committedM: gbStr,
      queryGB: q10.toFixed(2),
      spikeMode: 'baseline'
    });
    const oo0 = simVendor(sim0, 'OpenObserve').baseline.total;
    const oo10 = simVendor(sim10, 'OpenObserve').baseline.total;
    const sz = simVendor(sim0, 'SigNoz').baseline.total;
    const lowerQ10 = oo10.cmp(sz) === 0 ? 'Equal' : oo10.cmp(sz) < 0 ? 'OpenObserve' : 'SigNoz';
    return { gb, q10, oo0, oo10, sz, lowerQ10, sc: { ingestedGB: gbStr, indexedM: gbStr, committedM: gbStr, queryGB: q10.toFixed(0), spikeWindowHours: '0', spikeFactor: '1', spikeMode: 'baseline' } };
  });

  const at300 = ladder.find((r) => r.gb.toFixed(0) === '300');
  const at80 = ladder.find((r) => r.gb.toFixed(0) === '80');
  const scSync = WORKLOAD_SCENARIOS[0];
  const scEarly = WORKLOAD_SCENARIOS[4];
  const syncSim = simulateHotLogs(schema, scSync);
  const earlySim = simulateHotLogs(schema, scEarly);
  const ooSync = simVendor(syncSim, 'OpenObserve');
  const szSync = simVendor(syncSim, 'SigNoz');
  const ooEarly = simVendor(earlySim, 'OpenObserve');
  const szEarly = simVendor(earlySim, 'SigNoz');

  const ratio300 = timesRatio(at300.oo10, at300.sz);
  const rateRatio = timesRatio(ooIngestRate, szRate);

  const faq = [
    {
      name: 'Below what monthly log volume is OpenObserve cheaper than SigNoz Teams?',
      answer: `With zero query scan (Q=0), OpenObserve On-Demand (${usd(ooIngestRate)}/GB) ties SigNoz’s ${usd(szFloorUSD)} minimum floor at exactly ${qty(zeroQueryCrossGB)} GB. With 10x query scan (${usd(ooQueryRate)}/GB), OpenObserve costs ${usd(at80.oo10)} at 80 GB versus SigNoz ${usd(at80.sz)}, so the crossover sits below ${qty(zeroQueryCrossGB)} GB.`
    },
    {
      name: `Why is OpenObserve exactly ${ratio300} SigNoz at 300 GB with 3,000 GB queried?`,
      answer: `At 300 GB, OpenObserve On-Demand bills 300 × ${usd(ooIngestRate)} + 3,000 × ${usd(ooQueryRate)} = ${usd(at300.oo10)}. SigNoz Teams bills 300 × ${usd(szRate)} = ${usd(at300.sz)} with no separate query scan charge.`
    },
    {
      name: 'Do retry storms trigger event-count overages on OpenObserve or SigNoz?',
      answer: `Neither plan charges per log event. On a 24-hour 5x spike adding ${qty(syncSim.expanded.delta.extraGB)} GB, OpenObserve adds ${usd(ooSync.delta)} and SigNoz adds ${usd(szSync.delta)} regardless of whether lines became longer or more numerous.`
    },
    {
      name: 'What if a team is already on SigNoz for traces or metrics?',
      answer: `SigNoz’s ${usd(szFloorUSD)} minimum spend applies across the whole account. If existing non-log usage already clears ${usd(szFloorUSD)}, every log gigabyte starts at ${usd(szRate)}/GB with zero floor overhead.`
    }
  ];

  const ladderRows = ladder.map((r) => ({
    cls: r.gb.cmp(zeroQueryCrossGB) === 0 || r.gb.cmp(floorEdgeGB) === 0 ? 'is-cross' : '',
    cells: [
      { html: `<a href="${esc(fragmentFor(schema, r.sc))}">${escText(`${qty(r.gb)} GB`)}</a>`, cls: 'row-key' },
      { html: esc(usd(r.oo0)) },
      { html: esc(usd(r.oo10)) },
      { html: esc(usd(r.sz)) },
      { html: esc(signed(r.oo10.sub(r.sz))), cls: r.oo10.cmp(r.sz) > 0 ? 'is-red' : '' },
      { html: esc(r.lowerQ10) }
    ]
  }));

  const maxFig = Number(ooSync.incident.total.toFixed(2));
  const sections = [
    section({
      id: 'volume-ladder',
      title: 'Volume ladder from 20 GB to 2,400 GB',
      meta: `OpenObserve On-Demand (${usd(ooIngestRate)}/GB + ${usd(ooQueryRate)}/GB scan) vs SigNoz (${usd(szRate)}/GB, ${usd(szFloorUSD)} floor)`,
      body: `${prose(
        `Neither OpenObserve Cloud nor SigNoz Cloud Teams charges per log event, so both avoid Datadog’s event-count spike cliff. Their difference comes from three numbers: OpenObserve’s higher on-demand ingest rate (${usd(ooIngestRate)}/GB vs ${usd(szRate)}/GB, or ${rateRatio}), OpenObserve’s ${usd(ooQueryRate)}/GB query scan meter, and SigNoz’s ${usd(szFloorUSD)} monthly minimum floor.`,
        `For very small standalone log accounts under ${qty(zeroQueryCrossGB)} GB, OpenObserve has no minimum spend and can come in below ${usd(szFloorUSD)}. Above ${qty(floorEdgeGB)} GB, SigNoz leaves its floor behind and stays linearly below OpenObserve On-Demand at every volume.`
      )}
          ${table(
            'OpenObserve On-Demand vs SigNoz Teams across monthly volumes',
            [
              { text: 'Monthly ingest' },
              { text: 'OpenObserve (Q=0)', num: true },
              { text: 'OpenObserve (Q=10x)', num: true },
              { text: 'SigNoz Teams', num: true },
              { text: 'OO (10x) minus SigNoz', num: true },
              { text: 'Lower at Q=10x' }
            ],
            ladderRows
          )}
          ${actions(
            deepLink(fragmentFor(schema, scEarly), 'Open 80 GB early-team case', true),
            deepLink(fragmentFor(schema, scSync), 'Open 300 GB comparison')
          )}`
    }),
    section({
      id: 'spike-behavior',
      title: 'Spike behavior: floor absorption vs linear ingest',
      body: `${prose(
        `On the 80 GB early-team workload (Scenario 05), a 24-hour 5x spike adds ${qty(earlySim.expanded.delta.extraGB)} GB. SigNoz stays at ${usd(szEarly.incident.total)} (${signed(szEarly.delta)}) because the total remains under ${qty(floorEdgeGB)} GB, while OpenObserve adds ${usd(ooEarly.delta)} (${usd(ooEarly.baseline.total)} to ${usd(ooEarly.incident.total)}).`,
        `Once above the floor at 300 GB (Scenario 01), a 24-hour 5x spike adds ${usd(ooSync.delta)} on OpenObserve and ${usd(szSync.delta)} on SigNoz — an exact ${rateRatio} ingest-rate ratio if query scans do not increase during the incident.`
      )}`
    }),
    scopeSection([
      `Compares OpenObserve Cloud On-Demand (${usd(ooIngestRate)}/GB) against SigNoz Cloud Teams standalone logs (${usd(szRate)}/GB, ${usd(szFloorUSD)} floor) for 30-day retention.`,
      `Excluded OpenObserve scope per schema: ${ooExcluded}`,
      'Self-hosted OpenObserve and self-hosted SigNoz infrastructure, object storage, and engineering labor are excluded.'
    ]),
    relatedSection([
      { path: '/signoz-minimum-spend-pricing/', label: `SigNoz ${usd(szFloorUSD)} minimum spend floor`, note: `exact ${qty(floorEdgeGB)} GB boundary and multi-signal incremental formula` },
      { path: '/openobserve-query-scan-pricing/', label: 'OpenObserve query scan pricing', note: 'how dashboard scan volume changes the monthly bill' },
      { path: '/datadog-vs-signoz-log-pricing/', label: 'Datadog vs SigNoz log pricing', note: 'comparing event-indexed vs per-GB pricing' },
      { path: '/datadog-vs-openobserve-log-pricing/', label: 'Datadog vs OpenObserve log pricing', note: `the ${qty(ddOoCrossQ)} GB query scan crossover` }
    ]),
    faqSection(faq),
    sourceSection(schema, ['OO_PRICING', 'OO_MODELS', 'SZ_PRICING'])
  ];

  return {
    path: '/openobserve-vs-signoz-log-pricing/',
    title: `OpenObserve vs SigNoz log pricing: ${usd(at300.oo10)} vs ${usd(at300.sz)} at 300 GB and the ${qty(zeroQueryCrossGB)} GB floor split`,
    description: `Compare 30-day log costs between OpenObserve Cloud On-Demand (${usd(ooIngestRate)}/GB + ${usd(ooQueryRate)}/GB query) and SigNoz Cloud Teams (${usd(szRate)}/GB, ${usd(szFloorUSD)} minimum floor) from 20 GB to 2,400 GB.`,
    summary: `OpenObserve On-Demand ${usd(at300.oo10)} vs SigNoz ${usd(at300.sz)} at 300 GB / Q=3,000 GB (${ratio300}); Q=0 parity with SigNoz floor at ${qty(zeroQueryCrossGB)} GB; spike deltas ${signed(ooSync.delta)} vs ${signed(szSync.delta)}`,
    faq,
    bodyHtml: sheet({
      schema,
      h1: `OpenObserve vs SigNoz 30-day log cost: ${usd(at300.oo10)} vs ${usd(at300.sz)} at 300 GB`,
      deck: `Both plans bill by gigabyte with no per-event indexing fee. OpenObserve On-Demand avoids SigNoz’s ${usd(szFloorUSD)} monthly floor below ${qty(zeroQueryCrossGB)} GB, while SigNoz’s ${usd(szRate)}/GB rate with no query-scan charge pulls ahead at scale.`,
      figure: figure({
        kicker: '300 GB baseline plus 24h 5x spike (OpenObserve at Q=3,000 GB vs SigNoz)',
        ratio: ratio300,
        rows: [
          figureRow({
            label: 'OpenObserve Cloud On-Demand (30d)',
            amount: usd(ooSync.incident.total),
            red: true,
            barHtml: bar({
              ink: Number(ooSync.baseline.total.toFixed(2)),
              over: Number(ooSync.delta.toFixed(2)),
              max: maxFig,
              hatchId: 'hatch-oo-sz-1'
            }),
            foot: `${usd(ooSync.baseline.total)} baseline ${signed(ooSync.delta)} spike (includes ${usd(ooSync.baseline.lines[1].amount)} query scan)`
          }),
          figureRow({
            label: 'SigNoz Cloud Teams (30d)',
            amount: usd(szSync.incident.total),
            barHtml: bar({
              ink: Number(szSync.baseline.total.toFixed(2)),
              over: Number(szSync.delta.toFixed(2)),
              max: maxFig,
              hatchId: 'hatch-oo-sz-2'
            }),
            foot: `${usd(szSync.baseline.total)} baseline ${signed(szSync.delta)} spike at ${usd(szRate)}/GB`
          })
        ]
      }),
      sections
    })
  };
}

/* ---------- 4) Datadog vs Better Stack ---------- */

function datadogVsBetterStackPage(schema) {
  const bs303 = evaluateBetterStackRegional(schema, { ingestedGB: '303' });
  const us = bs303.regions.find((r) => r.code === 'US');
  const eu = bs303.regions.find((r) => r.code === 'EU');
  const sg = bs303.regions.find((r) => r.code === 'SG');

  const ddPlan = schema.plans.find((p) => p.id === 'dd.logs.standard.monthly');
  const ddIngestRate = Rat.from(ddPlan.lines.find((l) => l.id === 'ingest').rate);
  const ddCommitRate = Rat.from(ddPlan.lines.find((l) => l.id === 'index').committedRate);

  const volumes = ['103', '303', '1003', '2403'].map((gbStr) => {
    const bs = evaluateBetterStackRegional(schema, { ingestedGB: gbStr });
    const sim = simulateHotLogs(schema, {
      ingestedGB: gbStr,
      indexedM: gbStr,
      committedM: gbStr,
      queryGB: '0',
      spikeMode: 'baseline'
    });
    const dd = simVendor(sim, 'Datadog').baseline;
    const ddIngest = dd.lines.find((l) => l.id === 'ingest').amount;
    return {
      gbStr,
      bs,
      us: bs.regions.find((r) => r.code === 'US'),
      eu: bs.regions.find((r) => r.code === 'EU'),
      sg: bs.regions.find((r) => r.code === 'SG'),
      ddIngest,
      ddTotal: dd.total
    };
  });

  const v303 = volumes.find((v) => v.gbStr === '303');
  const sgVsEu = timesRatio(sg.ingestRate, eu.ingestRate);
  const usVsDdIngest = timesRatio(us.ingestUSD, v303.ddIngest);

  const faq = [
    {
      name: 'Why does OverageIndex refuse to show a 30-day total for Better Stack?',
      answer: `Public docs and Better Stack’s pricing API verify regional ingest rates (US ${usd(us.ingestRate)}/GB, EU ${usd(eu.ingestRate)}/GB, SG ${usd(sg.ingestRate)}/GB after ${qty(bs303.freeIngestGB)} GB free), but do not provide invoice-verified rules for cross-month retention rollover or first-month ramp billing. Retention fees and 30-day totals stay marked Unverified.`
    },
    {
      name: 'How do Datadog and Better Stack compare on ingestion alone at 303 GB?',
      answer: `At 303 GB ingested, Datadog ingestion alone is ${usd(v303.ddIngest)} (${usd(ddIngestRate)}/GB). Better Stack deducts ${qty(bs303.freeIngestGB)} GB free (${qty(bs303.billableIngestGB)} GB billable), charging ${usd(us.ingestUSD)} in US, ${usd(eu.ingestUSD)} in EU, and ${usd(sg.ingestUSD)} in Singapore — before retention.`
    },
    {
      name: 'Why is Datadog’s full 30-day total so much higher than ingestion alone?',
      answer: `Because Datadog’s 30-day indexed log event charge (${usd(ddCommitRate)}/M committed) is billed separately from ingestion. At 303 GB / 303M events (1 KB/event), Datadog ingestion is ${usd(v303.ddIngest)} while the combined 30-day total is ${usd(v303.ddTotal)}.`
    },
    {
      name: 'Can I compare Better Stack Singapore against Better Stack EU?',
      answer: `Yes. On verified ingestion alone, Singapore (${usd(sg.ingestRate)}/GB) is ${sgVsEu} Europe (${usd(eu.ingestRate)}/GB): ${usd(sg.ingestUSD)} vs ${usd(eu.ingestUSD)} for ${qty(bs303.billableIngestGB)} billable GB.`
    }
  ];

  const rows = volumes.map((v) => ({
    cells: [
      { html: `<a href="${esc(fragmentFor(schema, WORKLOAD_SCENARIOS[3], { drill: 'betterstack', bsGb: v.gbStr }))}">${escText(`${v.gbStr} GB`)}</a>`, cls: 'row-key' },
      { html: esc(usd(v.ddIngest)) },
      { html: esc(usd(v.ddTotal)) },
      { html: esc(usd(v.eu.ingestUSD)) },
      { html: esc(usd(v.us.ingestUSD)) },
      { html: esc(usd(v.sg.ingestUSD)), cls: 'is-red' },
      { html: 'Unverified · Refused', cls: 'cell-refused' }
    ]
  }));

  const maxFig = Number(sg.ingestUSD.toFixed(2));
  const sections = [
    section({
      id: 'ingest-vs-total',
      title: 'Verified ingestion side by side — and where comparison stops',
      meta: `Better Stack deducts ${qty(bs303.freeIngestGB)} GB free; Datadog includes 30d indexing`,
      body: `${prose(
        `Comparing Datadog Standard Logs directly to Better Stack Telemetry requires separating what is invoice-verified from what is not. Datadog’s 30-day total combines ${usd(ddIngestRate)}/GB ingestion with ${usd(ddCommitRate)}/M committed indexing. Better Stack’s public pricing page and JSON API verify regional pay-as-you-go ingest (${usd(eu.ingestRate)} EU, ${usd(us.ingestRate)} US, ${usd(sg.ingestRate)} SG per GB after ${qty(bs303.freeIngestGB)} GB free), plus list retention rates (${usd(eu.retentionRate)}/${usd(us.retentionRate)}/${usd(sg.retentionRate)} per GB-month).`,
        `However, Better Stack’s public docs do not prove how cross-month retention rollover or first-month storage ramp are metered on real invoices. Rather than invent a 30-day multiplier, OverageIndex publishes verified ingestion totals and marks Better Stack retention and 30-day totals Unverified.`
      )}
          ${table(
            'Datadog ingest and 30d total vs Better Stack regional ingest',
            [
              { text: 'Monthly ingest' },
              { text: 'Datadog ingest only', num: true },
              { text: 'Datadog 30d (1 KB/evt)', num: true },
              { text: 'Better Stack EU ingest', num: true },
              { text: 'Better Stack US ingest', num: true },
              { text: 'Better Stack SG ingest', num: true },
              { text: 'Better Stack 30d total' }
            ],
            rows
          )}
          ${actions(
            deepLink(fragmentFor(schema, WORKLOAD_SCENARIOS[0], { drill: 'betterstack', bsGb: '303' }), 'Open 303 GB regional table', true),
            deepLink('/better-stack-regional-log-pricing/', 'Read full Better Stack regional guide')
          )}`
    }),
    section({
      id: 'region-spread',
      title: `Why region choice moves Better Stack ingest by ${sgVsEu}`,
      body: prose(
        `At 303 GB ingested (${qty(bs303.billableIngestGB)} GB billable after the ${qty(bs303.freeIngestGB)} GB free tier), Better Stack ingestion alone runs ${usd(eu.ingestUSD)} in EU, ${usd(us.ingestUSD)} in US (${usVsDdIngest} Datadog’s ${usd(v303.ddIngest)} ingestion line), and ${usd(sg.ingestUSD)} in Singapore (${sgVsEu} EU).`,
        `Never compare a Better Stack ingestion-only figure directly to a Datadog 30-day indexed total without adding your own invoice-verified Better Stack retention charge and any bundle/platform minimums.`
      )
    }),
    scopeSection([
      'Better Stack retention fees and 30-day totals are intentionally refused as Unverified pending invoice proof of cross-month rollover and ramp behavior.',
      'Datadog 30-day column assumes 1,000 bytes per event with 100% of events indexed and commitment matched to volume.',
      'Better Stack uptime monitors, seats, and bundles are excluded from this telemetry ingest comparison.'
    ]),
    relatedSection([
      { path: '/better-stack-regional-log-pricing/', label: 'Better Stack regional log pricing', note: 'US, EU, and Singapore ingest ladder from 3 GB to 2,403 GB' },
      { path: '/why-honeycomb-axiom-clickhouse-are-excluded/', label: 'Excluded and deferred vendors', note: 'why OverageIndex refuses unverified totals instead of guessing' },
      { path: '/datadog-log-indexing-cost/', label: 'Datadog log indexing cost', note: 'why event indexing dominates Datadog’s 30-day total' }
    ]),
    faqSection(faq),
    sourceSection(schema, ['DD_LIST', 'DD_LOG_BILLING', 'BS_PRICING', 'BS_API', 'BS_API_DOCS'])
  ];

  return {
    path: '/datadog-vs-better-stack-log-pricing/',
    title: `Datadog vs Better Stack log pricing: ${usd(v303.ddIngest)} vs ${usd(us.ingestUSD)} US ingest at 303 GB (retention unverified)`,
    description: `Verified ingestion comparison for Datadog Standard Logs vs Better Stack Telemetry across EU (${usd(eu.ingestUSD)}), US (${usd(us.ingestUSD)}), and SG (${usd(sg.ingestUSD)}) at 303 GB, with explicit refusal of unverified Better Stack 30-day totals.`,
    summary: `303 GB ingestion only: Datadog ${usd(v303.ddIngest)} (30d total ${usd(v303.ddTotal)} at 1 KB/evt) vs Better Stack EU ${usd(eu.ingestUSD)}, US ${usd(us.ingestUSD)}, SG ${usd(sg.ingestUSD)}; Better Stack retention & 30d total marked Unverified`,
    faq,
    bodyHtml: sheet({
      schema,
      h1: `Datadog vs Better Stack log pricing: verified ingest vs unverified retention`,
      deck: `At 303 GB ingested, Better Stack’s verified pay-as-you-go ingestion spans ${usd(eu.ingestUSD)} (EU) to ${usd(sg.ingestUSD)} (SG), compared with Datadog’s ${usd(v303.ddIngest)} ingest line (${usd(v303.ddTotal)} with 30-day indexing). Better Stack’s 30-day total stays refused until retention rollover is invoice-verified.`,
      figure: figure({
        kicker: `Verified ingestion fee only at 303 GB (Better Stack SG vs EU ratio)`,
        ratio: sgVsEu,
        rows: [
          figureRow({
            label: `Better Stack Singapore ingest (${qty(bs303.billableIngestGB)} GB billable)`,
            amount: usd(sg.ingestUSD),
            red: true,
            barHtml: bar({ ink: Number(eu.ingestUSD.toFixed(2)), over: Number(sg.ingestUSD.sub(eu.ingestUSD).toFixed(2)), max: maxFig, hatchId: 'hatch-dd-bs-1' }),
            foot: `${usd(sg.ingestRate)}/GB after ${qty(bs303.freeIngestGB)} GB free; retention fee unverified`
          }),
          figureRow({
            label: `Better Stack US ingest (${qty(bs303.billableIngestGB)} GB billable)`,
            amount: usd(us.ingestUSD),
            barHtml: bar({ ink: Number(us.ingestUSD.toFixed(2)), max: maxFig }),
            foot: `${usd(us.ingestRate)}/GB; retention fee unverified`
          }),
          figureRow({
            label: 'Datadog ingestion only (303 GB, excludes indexing)',
            amount: usd(v303.ddIngest),
            barHtml: bar({ ink: Number(v303.ddIngest.toFixed(2)), max: maxFig }),
            foot: `${usd(ddIngestRate)}/GB ingest; adding 303M indexed events brings 30d total to ${usd(v303.ddTotal)}`
          })
        ]
      }),
      sections
    })
  };
}

/* ---------- 5) Datadog vs New Relic vs Grafana Cloud Billing Cliffs ---------- */

function threeVendorCliffsPage(schema) {
  const scSync = WORKLOAD_SCENARIOS[0];
  const scPay = WORKLOAD_SCENARIOS[1];
  const syncSim = simulateHotLogs(schema, scSync);
  const paySim = simulateHotLogs(schema, scPay);
  const ddSync = simVendor(syncSim, 'Datadog');
  const ddPay = simVendor(paySim, 'Datadog');

  const nrCap = schema.drills.newRelicSeats.standard.maxFullUsers;
  const nrOver = nrCap + 1;
  const nrAtCap = evaluateNewRelicSeats(schema, { edition: 'standard', fullUsers: nrCap, coreUsers: 0 });
  const nrAtCapCore = evaluateNewRelicSeats(schema, { edition: 'standard', fullUsers: nrCap, coreUsers: 1 });
  const nrOverPro = evaluateNewRelicSeats(schema, { edition: 'pro', fullUsers: nrOver, coreUsers: 0 });
  const nrAnnual = nrOverPro.proOptions.annualMonthlyEquiv.total;
  const nrJump = nrAnnual.sub(nrAtCap.total);

  const gf60 = evaluateGrafanaDpm(schema, { activeSeries: '8000', scrapeIntervalSec: '60' });
  const gf15 = evaluateGrafanaDpm(schema, { activeSeries: '8000', scrapeIntervalSec: '15' });

  const ddRatio = timesRatio(ddSync.delta, ddPay.delta);
  const nrRatio = timesRatio(nrAnnual, nrAtCap.total);
  const gfRatio = timesRatio(gf15.billableSeries, gf60.billableSeries);

  const faq = [
    {
      name: 'Why are Datadog, New Relic, and Grafana Cloud NOT summed into one total bill here?',
      answer: `Each modeled drill covers a different telemetry meter: Datadog models 30-day hot logs, New Relic models Full User seats only (excluding data ingest), and Grafana Cloud models Prometheus metrics DPM amplification (excluding logs, traces, and the ${usd(gf15.proPlatformFeeUSD)} Pro platform fee). Summing unlike meters would fabricate a false TCO.`
    },
    {
      name: 'What single change triggers each vendor’s sharpest modeled billing cliff?',
      answer: `Datadog jumps ${signed(ddSync.delta)} vs ${signed(ddPay.delta)} (${ddRatio}) when a 24h 5x spike multiplies log events past commitment; New Relic jumps from ${usd(nrAtCap.total)} to ${usd(nrAnnual)} (${nrRatio}) when adding a ${ordinal(nrOver)} Full User forces Pro; Grafana Cloud jumps from ${usd(gf60.illustrativeFirstTierUSD)} to ${usd(gf15.illustrativeFirstTierUSD)} illustrative excess when scrape_interval tightens from 60s to 15s on 8,000 series.`
    },
    {
      name: 'Can a team hit more than one of these cliffs in the same quarter?',
      answer: `Yes, if it runs separate tools across logs, APM seats, and Prometheus metrics — for example, Datadog for logs, New Relic for APM seats, or Grafana Cloud for metrics. Each cliff can be tested independently in OverageIndex or via npx overageindex.`
    }
  ];

  const matrixRows = [
    {
      cells: [
        { html: '<a href="/datadog-log-indexing-cost/">Datadog Standard Logs</a>', cls: 'row-key' },
        { html: 'Indexed log events (30d)' },
        { html: '24h 5x retry storm above 300M commit' },
        { html: esc(`${usd(ddSync.baseline.total)} (${signed(ddPay.delta)} payload)`) },
        { html: esc(`${usd(ddSync.incident.total)} (${signed(ddSync.delta)} sync)`), cls: 'is-red' },
        { html: esc(`${ddRatio} delta`) }
      ]
    },
    {
      cells: [
        { html: '<a href="/new-relic-full-user-pricing/">New Relic Seats</a>', cls: 'row-key' },
        { html: 'Full platform user seats' },
        { html: esc(`Adding a ${ordinal(nrOver)} Full User (Standard cap = ${nrCap})`) },
        { html: esc(`${usd(nrAtCap.total)} / mo (${nrCap} Std)`) },
        { html: esc(`${usd(nrAnnual)} / mo (${nrOver} Pro annual)`), cls: 'is-red' },
        { html: esc(`${nrRatio} bill`) }
      ]
    },
    {
      cells: [
        { html: '<a href="/grafana-cloud-dpm-pricing/">Grafana Cloud Metrics</a>', cls: 'row-key' },
        { html: 'DPM-adjusted billable series' },
        { html: 'Prometheus scrape_interval 60s → 15s (8k series)' },
        { html: esc(`${usd(gf60.illustrativeFirstTierUSD)} excess (${gf60.billableSeries.formatNumber(0)} billable)`) },
        { html: esc(`${usd(gf15.illustrativeFirstTierUSD)} excess (${gf15.billableSeries.formatNumber(0)} billable)`), cls: 'is-red' },
        { html: esc(`${gfRatio} series`) }
      ]
    }
  ];

  const maxFig = Number(nrJump.toFixed(2));
  const sections = [
    section({
      id: 'cliff-matrix',
      title: 'Three vendors, three non-linear overage meters',
      meta: 'Separate meters — never summed into one TCO',
      body: `${prose(
        `Observability bills rarely jump because traffic grew smoothly by 10%. They jump when one operational change crosses a hidden step function in the vendor’s metering formula: event counts past a locked log commitment, a ${ordinal(nrOver)} seat past a plan ceiling, or a faster scrape interval past an included data-points-per-minute allowance.`,
        `The table below puts all three modeled cliffs side by side from the same locked rate card (${schema.revision}), keeping each meter strictly isolated so no cross-signal total is fabricated.`
      )}
          ${table(
            'Datadog vs New Relic vs Grafana Cloud billing cliffs',
            [
              { text: 'Vendor & guide' },
              { text: 'Metered unit' },
              { text: 'Trigger' },
              { text: 'Before cliff', num: true },
              { text: 'After cliff', num: true },
              { text: 'Jump', num: true }
            ],
            matrixRows
          )}
          ${actions(
            deepLink(fragmentFor(schema, scSync), 'Open Datadog spike', true),
            deepLink(fragmentFor(schema, scSync, { drill: 'newrelic', nrEdition: 'pro', nrFull: nrOver, nrCore: 0 }), `Open New Relic ${nrOver}-seat cliff`),
            deepLink(fragmentFor(schema, scSync, { drill: 'grafana', gfSeries: '8000', gfInterval: '15' }), 'Open Grafana 15s drill')
          )}`
    }),
    section({
      id: 'guards',
      title: 'The concrete engineering check for each cliff',
      body: `<ul class="topic-list">
            <li><strong>Datadog logs:</strong> Alert on indexed event count alongside gigabytes. A 40 GB burst adds ${usd(ddPay.delta)} if lines are longer, or ${usd(ddSync.delta)} if retry loops emit ${qty(syncSim.expanded.delta.extraIndexedM)}M extra events.</li>
            <li><strong>New Relic seats:</strong> Audit Full User grants before the UTC month rolls over. Moving from ${nrCap} Standard seats (${usd(nrAtCap.total)}) to ${nrOver} Pro seats adds at least ${usd(nrJump)}/mo, whereas ${nrCap} Full + 1 Core stays on Standard at ${usd(nrAtCapCore.total)}/mo.</li>
            <li><strong>Grafana Cloud metrics:</strong> Gate Prometheus <code class="mono">scrape_interval</code> edits in PR review. Tightening 8,000 series from 60s to 15s adds zero new time series yet scales billable series by ${gfRatio} to ${gf15.billableSeries.formatNumber(0)} (${gf15.excessSeries.formatNumber(0)} excess = ${usd(gf15.illustrativeFirstTierUSD)} illustrative first-tier overage).</li>
          </ul>`
    }),
    scopeSection([
      `Each row models only the specific SKU verified in pricing-schemas.json: Datadog 30d hot logs, New Relic seats (excluding data ingest), and Grafana Cloud metrics DPM (excluding ${usd(gf15.proPlatformFeeUSD)} Pro base fee, volume tiers, logs, and traces).`,
      'This page does not produce a combined full-stack observability TCO or rank any vendor as cheapest overall.',
      'Public US direct list prices only; enterprise order forms and custom discounts are excluded.'
    ]),
    relatedSection([
      { path: '/datadog-log-indexing-cost/', label: 'Datadog log indexing cost', note: 'worked log spike invoices and commitment math' },
      { path: '/new-relic-full-user-pricing/', label: 'New Relic full user pricing', note: 'seat-by-seat Standard cap and Pro billing cadences' },
      { path: '/grafana-cloud-dpm-pricing/', label: 'Grafana Cloud DPM pricing', note: 'scrape interval ladder from 60s down to 5s' },
      { path: '/ci-observability-cost-gate/', label: 'CI/CD cost regression gate', note: 'automate all three cliff checks offline with npx overageindex' }
    ]),
    faqSection(faq),
    sourceSection(schema, [
      'DD_LIST',
      'DD_LOG_BILLING',
      'NR_PRICING',
      'NR_USAGE_PLAN',
      'NR_USER_BILLING',
      'GF_PRICING',
      'GF_METRICS_DOCS'
    ])
  ];

  return {
    path: '/datadog-vs-new-relic-vs-grafana-billing-cliffs/',
    title: `Datadog vs New Relic vs Grafana Cloud billing cliffs: ${signed(ddSync.delta)}, ${signed(nrJump)}, and ${signed(gf15.illustrativeFirstTierUSD)}`,
    description: `Compare the three sharpest modeled observability overage cliffs: Datadog log indexing (${signed(ddSync.delta)}), New Relic ${ordinal(nrOver)} Full User (${signed(nrJump)}/mo), and Grafana Cloud 15s DPM (${signed(gf15.illustrativeFirstTierUSD)}/mo illustrative).`,
    summary: `Three isolated billing cliffs: Datadog 24h 5x log sync ${signed(ddSync.delta)} (${ddRatio} vs payload), New Relic ${nrCap}→${nrOver} Full Users ${signed(nrJump)}/mo (${nrRatio}), Grafana 60s→15s on 8k series ${signed(gf15.illustrativeFirstTierUSD)}/mo (${gfRatio} billable series)`,
    faq,
    bodyHtml: sheet({
      schema,
      h1: `Datadog vs New Relic vs Grafana Cloud: three different overage cliffs`,
      deck: `Each vendor hides its steepest bill jump on a different meter: indexed log events on Datadog, the ${ordinal(nrOver)} full user on New Relic, and Prometheus scrape interval DPM on Grafana Cloud.`,
      figure: figure({
        kicker: 'Monthly dollar jump added by each modeled cliff (isolated meters)',
        ratio: '3 cliffs',
        rows: [
          figureRow({
            label: `New Relic: ${ordinal(nrOver)} Full User (${nrCap} Std → ${nrOver} Pro annual)`,
            amount: signed(nrJump),
            red: true,
            barHtml: bar({ ink: 0, over: Number(nrJump.toFixed(2)), max: maxFig, hatchId: 'hatch-3c-nr' }),
            foot: `${usd(nrAtCap.total)} → ${usd(nrAnnual)}/mo (seats only; excludes data ingest)`
          }),
          figureRow({
            label: 'Datadog: 24h 5x retry storm (300M commit)',
            amount: signed(ddSync.delta),
            red: true,
            barHtml: bar({ ink: Number(ddPay.delta.toFixed(2)), over: Number(ddSync.indexOverageDelta.toFixed(2)), max: maxFig, hatchId: 'hatch-3c-dd' }),
            foot: `${usd(ddSync.indexOverageDelta)} index overage + ${usd(ddPay.delta)} ingest (30d logs)`
          }),
          figureRow({
            label: 'Grafana Cloud: 60s → 15s scrape (8,000 series)',
            amount: signed(gf15.illustrativeFirstTierUSD),
            red: true,
            barHtml: bar({ ink: 0, over: Number(gf15.illustrativeFirstTierUSD.toFixed(2)), max: maxFig, hatchId: 'hatch-3c-gf' }),
            foot: `${gf15.excessSeries.formatNumber(0)} excess billable series at ${usd(gf15.firstTierRatePerThousand)}/1k (excludes ${usd(gf15.proPlatformFeeUSD)} Pro fee)`
          })
        ]
      }),
      sections
    })
  };
}

export function buildComparisonPages(schema) {
  return [
    datadogVsSignozPage(schema),
    datadogVsOpenObservePage(schema),
    openObserveVsSignozPage(schema),
    datadogVsBetterStackPage(schema),
    threeVendorCliffsPage(schema)
  ];
}
