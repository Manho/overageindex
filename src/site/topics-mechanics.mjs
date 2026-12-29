// Four deep-dive billing mechanics and mathematical break-even pages.
// Every formula, break-even ratio, +1 unit marginal jump, and deep link is computed from pricing-schemas.json via src/engine/*.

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
const dec = (r) => r.toFixed(6).replace(/(\.\d*?[1-9])0+$/, '$1').replace(/\.0+$/, '');

function planRates(schema) {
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

/* ---------- 13) Log Event Size Pricing Break-Even (250 B to 20 KB) ---------- */

function eventSizeBreakEvenPage(schema) {
  const { ddIngest, ddCommit, ddExcess, ooIngest, ooQuery, szRate } = planRates(schema);
  const gb = Rat.from('300');
  const qGB = Rat.from('3000');

  // Exact break-even events/GB (and bytes/event) for 300 GB committed Datadog vs SigNoz and vs OpenObserve (Q=10x)
  const sz300 = simulateHotLogs(schema, { ingestedGB: '300', indexedM: '30', committedM: '30', queryGB: '3000', spikeMode: 'baseline' });
  const szTotal300 = simVendor(sz300, 'SigNoz').baseline.total;
  const ooTotal300 = simVendor(sz300, 'OpenObserve').baseline.total;
  const ddIngest300 = gb.mul(ddIngest);

  const flipSzEventsM = szTotal300.sub(ddIngest300).div(ddCommit);
  const flipSzBytes = gb.mul(Rat.from('1000')).div(flipSzEventsM);
  const flipOoEventsM = ooTotal300.sub(ddIngest300).div(ddCommit);
  const flipOoBytes = gb.mul(Rat.from('1000')).div(flipOoEventsM);
  const fmtBytes = (r) => (r.sub(Rat.from(r.toFixed(0))).isZero() ? r.formatNumber(0) : `~${r.formatNumber(0)}`);

  const rawEntries = [
    { bytes: Rat.from('250'), tag: '' },
    { bytes: Rat.from('500'), tag: '' },
    { bytes: Rat.from('1000'), tag: '' },
    { bytes: Rat.from('2000'), tag: '' },
    { bytes: flipOoBytes, tag: 'oo' },
    { bytes: Rat.from('5000'), tag: '' },
    { bytes: flipSzBytes, tag: 'sz' },
    { bytes: Rat.from('20000'), tag: '' }
  ];
  const uniqueEntries = [];
  for (const e of rawEntries) {
    const existing = uniqueEntries.find((x) => x.bytes.eq(e.bytes));
    if (existing) {
      if (e.tag) existing.tag = e.tag;
    } else {
      uniqueEntries.push({ ...e });
    }
  }
  uniqueEntries.sort((a, b) => a.bytes.cmp(b.bytes));

  const points = uniqueEntries.map((entry) => {
    const eventsM = gb.mul(Rat.from('1000')).div(entry.bytes);
    const sc = {
      ingestedGB: '300',
      indexedM: dec(eventsM),
      committedM: dec(eventsM),
      queryGB: '3000',
      spikeWindowHours: '0',
      spikeFactor: '1',
      spikeMode: 'baseline'
    };
    const sim = simulateHotLogs(schema, { ...sc, indexedM: eventsM, committedM: eventsM });
    const dd = simVendor(sim, 'Datadog').baseline.total;
    const oo = simVendor(sim, 'OpenObserve').baseline.total;
    const sz = simVendor(sim, 'SigNoz').baseline.total;
    const min = Rat.min(dd, Rat.min(oo, sz));
    const winners = [
      ['Datadog', dd],
      ['OpenObserve', oo],
      ['SigNoz', sz]
    ]
      .filter(([, total]) => total.eq(min))
      .map(([name]) => name);
    const lowest = winners.join(' = ');
    return { ...entry, eventsM, sc, dd, oo, sz, lowest };
  });

  const p250 = points.find((p) => p.bytes.eq(Rat.from('250')));
  const p1k = points.find((p) => p.bytes.eq(Rat.from('1000')));
  const pSz = points.find((p) => p.tag === 'sz');
  const p20k = points.find((p) => p.bytes.eq(Rat.from('20000')));
  const spanRatio = timesRatio(p250.dd, p20k.dd);

  const faq = [
    {
      name: 'Why does the exact same 300 GB of monthly logs cost completely different amounts on Datadog?',
      answer: `Datadog bills ${usd(ddIngest)}/GB for ingestion plus ${usd(ddCommit)}/M committed events for 30-day indexing. Holding gigabytes fixed at 300 GB, 250-byte log lines generate ${qty(p250.eventsM)}M events (${usd(p250.dd)}), 1,000-byte lines generate ${qty(p1k.eventsM)}M events (${usd(p1k.dd)}), and 20,000-byte lines generate ${qty(p20k.eventsM)}M events (${usd(p20k.dd)}) — a ${spanRatio} swing.`
    },
    {
      name: 'At what average log event size does committed Datadog equal SigNoz Teams?',
      answer: `At 300 GB (above SigNoz’s floor), committed Datadog (${usd(ddIngest)}/GB + ${usd(ddCommit)}/M) equals SigNoz (${usd(szRate)}/GB = ${usd(szTotal300)}) at exactly ${qty(flipSzEventsM)}M events, which is ${fmtBytes(flipSzBytes)} bytes per event. Larger average events make Datadog cheaper than SigNoz.`
    },
    {
      name: 'At what average log event size does committed Datadog equal OpenObserve On-Demand (10x query scan)?',
      answer: `At 300 GB and 3,000 GB queried, OpenObserve totals ${usd(ooTotal300)}. Committed Datadog equals ${usd(ooTotal300)} at ${qty(flipOoEventsM)}M events (${fmtBytes(flipOoBytes)} bytes per event), while SigNoz remains lower at ${usd(szTotal300)}.`
    }
  ];

  const rows = points.map((p) => ({
    cls: p.tag ? 'is-cross' : '',
    cells: [
      { html: `<a href="${esc(fragmentFor(schema, p.sc))}">${escText(`${fmtBytes(p.bytes)} bytes`)}</a>`, cls: 'row-key' },
      { html: esc(`${qty(p.eventsM)}M`) },
      { html: esc(usd(p.dd)), cls: p.dd.cmp(p.sz) > 0 ? 'is-red' : '' },
      { html: esc(usd(p.oo)) },
      { html: esc(usd(p.sz)) },
      { html: esc(p.lowest) }
    ]
  }));

  const maxFig = Number(p250.dd.toFixed(2));
  const sections = [
    section({
      id: 'byte-sweep',
      title: 'Event-size sweep from 250 bytes to 20 KB at fixed 300 GB volume',
      meta: `Datadog re-committed (${usd(ddCommit)}/M) · OpenObserve Q=${qty(qGB)} GB · SigNoz ${usd(szRate)}/GB`,
      body: `${prose(
        `Most engineering teams only measure logs in gigabytes per day. On event-indexed platforms like Datadog, gigabytes alone do not determine the bill: average bytes per event decides whether Datadog is the most expensive plan or the cheapest.`,
        `Across the exact same 300 GB monthly volume, shrinking lines from 20 KB to 250 bytes scales committed Datadog by ${spanRatio} (${usd(p20k.dd)} to ${usd(p250.dd)}) while OpenObserve stays at ${usd(ooTotal300)} and SigNoz stays at ${usd(szTotal300)}.`
      )}
          ${table(
            '300 GB monthly log cost across eight average event sizes',
            [
              { text: 'Avg event size' },
              { text: 'Events in 300 GB', num: true },
              { text: 'Datadog (committed)', num: true },
              { text: 'OpenObserve (10x Q)', num: true },
              { text: 'SigNoz Teams', num: true },
              { text: 'Lowest total' }
            ],
            rows
          )}
          ${actions(
            deepLink(fragmentFor(schema, pSz.sc), `Open ${fmtBytes(flipSzBytes)}-byte break-even in simulator`, true),
            deepLink(fragmentFor(schema, p250.sc), 'Open 250-byte high-density case')
          )}`
    }),
    section({
      id: 'formula-derivation',
      title: 'Exact break-even formula for any volume above the SigNoz floor',
      body: prose(
        `For any monthly volume G above the SigNoz floor, Datadog committed total is G × ${usd(ddIngest)} + I × ${usd(ddCommit)}, while SigNoz is G × ${usd(szRate)}. Setting them equal gives I / G = (${usd(szRate)} − ${usd(ddIngest)}) / ${usd(ddCommit)}, or an average event size of ${fmtBytes(flipSzBytes)} bytes per event.`,
        `Using the same algebra against OpenObserve On-Demand (${usd(ooIngest)}/GB + 10 × ${usd(ooQuery)}/GB at 10x scan), Datadog committed ties OpenObserve at ${fmtBytes(flipOoBytes)} bytes per event (${qty(flipOoEventsM)}M events at 300 GB), though SigNoz stays lower at ${usd(szTotal300)}. Note that pure on-demand Datadog (${usd(ddExcess)}/M) shifts both break-even byte sizes upward by ${pct(ddExcess.sub(ddCommit), ddCommit)}.`
      )
    }),
    section({
      id: 'cli-verify',
      title: 'Measure your own event-size break-even offline',
      body: `${prose('Pass your real GB and million-event counts into the CLI to check which side of the break-even your services sit on:')}
          ${code(
            [
              `npx overageindex audit --baseline-gb 300 --baseline-events-m ${qty(flipSzEventsM)} --commit-m ${qty(flipSzEventsM)} --query-gb 3000 --spike-mode baseline --json`,
              'npx overageindex audit --baseline-gb 300 --baseline-events-m 1200 --commit-m 1200 --query-gb 3000 --spike-mode baseline --json',
              'npx overageindex audit --baseline-gb 300 --baseline-events-m 15 --commit-m 15 --query-gb 3000 --spike-mode baseline --json'
            ].join('\n'),
            'Event-size break-even CLI commands'
          )}`
    }),
    scopeSection([
      'Models 30-day retention with 100% of events indexed on US direct public list prices.',
      'OpenObserve assumes 10x monthly query scan (3,000 GB on 300 GB); changing query scan shifts the Datadog-vs-OpenObserve byte threshold.',
      'Real services mix short access logs with wide JSON traces; use your actual monthly GB divided by indexed event count.'
    ]),
    relatedSection([
      { path: '/datadog-vs-signoz-log-pricing/', label: 'Datadog vs SigNoz log pricing', note: 'full spike and floor comparison' },
      { path: '/kubernetes-crashloop-log-overage-cost/', label: 'Kubernetes CrashLoopBackOff cost', note: 'what happens when 500-byte crash lines flood Datadog' },
      { path: '/log-ingestion-vs-indexing-vs-query-pricing/', label: 'Ingest vs indexing vs query', note: 'exact cost share of each log billing meter' }
    ]),
    faqSection(faq),
    sourceSection(schema, ['DD_LIST', 'DD_LOG_BILLING', 'OO_PRICING', 'OO_MODELS', 'SZ_PRICING'])
  ];

  return {
    path: '/log-event-size-pricing-break-even/',
    title: `Log event size pricing break-even: ${usd(p250.dd)} (250 B) vs ${usd(pSz.dd)} (${fmtBytes(flipSzBytes)} B) vs ${usd(p20k.dd)} (20 KB)`,
    description: `How average log line size (250 B to 20 KB) moves a 300 GB Datadog bill by ${spanRatio} (${usd(p250.dd)} to ${usd(p20k.dd)}), with break-evens against SigNoz (${fmtBytes(flipSzBytes)} B) and OpenObserve (${fmtBytes(flipOoBytes)} B).`,
    summary: `Fixed 300 GB sweep: Datadog ranges ${usd(p250.dd)} (250 B) to ${usd(p20k.dd)} (20 KB, ${spanRatio} swing); ties OpenObserve (10x Q) at ${fmtBytes(flipOoBytes)} B (${usd(ooTotal300)}, SigNoz lower at ${usd(szTotal300)}) and ties SigNoz at ${fmtBytes(flipSzBytes)} B (${usd(szTotal300)})`,
    faq,
    bodyHtml: sheet({
      schema,
      h1: `Log event size pricing break-even: why 250-byte and 20 KB lines produce a ${spanRatio} bill swing`,
      deck: `Holding volume fixed at 300 GB, SigNoz stays at ${usd(szTotal300)} and OpenObserve (10x Q) stays at ${usd(ooTotal300)}. Committed Datadog swings from ${usd(p250.dd)} at 250 bytes/event down to ${usd(p20k.dd)} at 20 KB/event, crossing SigNoz at ${fmtBytes(flipSzBytes)} bytes/event.`,
      figure: figure({
        kicker: `Committed Datadog bill for the exact same 300 GB across log line sizes`,
        ratio: spanRatio,
        rows: [
          figureRow({
            label: `250 bytes/event (${qty(p250.eventsM)}M events)`,
            amount: usd(p250.dd),
            red: true,
            barHtml: bar({ ink: Number(ddIngest300.toFixed(2)), over: Number(p250.dd.sub(ddIngest300).toFixed(2)), max: maxFig, hatchId: 'hatch-es-250' }),
            foot: `${usd(ddIngest300)} ingest + ${usd(p250.dd.sub(ddIngest300))} indexing (${pct(p250.dd.sub(ddIngest300), p250.dd)} indexing)`
          }),
          figureRow({
            label: `1,000 bytes/event (${qty(p1k.eventsM)}M events)`,
            amount: usd(p1k.dd),
            red: true,
            barHtml: bar({ ink: Number(ddIngest300.toFixed(2)), over: Number(p1k.dd.sub(ddIngest300).toFixed(2)), max: maxFig, hatchId: 'hatch-es-1k' }),
            foot: `Standard benchmark density (${timesRatio(p1k.dd, szTotal300)} SigNoz)`
          }),
          figureRow({
            label: `${flipSzBytes.formatNumber(0)} bytes/event (${qty(flipSzEventsM)}M — SigNoz tie)`,
            amount: usd(pSz.dd),
            barHtml: bar({ ink: Number(pSz.dd.toFixed(2)), max: maxFig }),
            foot: `Exact tie with SigNoz Teams (${usd(szTotal300)}); 20 KB/event drops to ${usd(p20k.dd)}`
          })
        ]
      }),
      sections
    })
  };
}

/* ---------- 14) Seat-Based vs Usage-Based Observability Cliffs ---------- */

function seatVsUsageCliffsPage(schema) {
  const { ddExcess, szRate, szFloor } = planRates(schema);
  const floorEdge = szFloor.div(szRate);
  const nrCap = schema.drills.newRelicSeats.standard.maxFullUsers;
  const nrOver = nrCap + 1;
  const nrAtCap = evaluateNewRelicSeats(schema, { edition: 'standard', fullUsers: nrCap, coreUsers: 0 });
  const nrAtCapMinus1 = evaluateNewRelicSeats(schema, { edition: 'standard', fullUsers: nrCap - 1, coreUsers: 0 });
  const nrAtCapCore1 = evaluateNewRelicSeats(schema, { edition: 'standard', fullUsers: nrCap, coreUsers: 1 });
  const nrPro = evaluateNewRelicSeats(schema, { edition: 'pro', fullUsers: nrOver, coreUsers: 0 });
  const nrStepBefore = nrAtCap.total.sub(nrAtCapMinus1.total);
  const nrStepCliff = nrPro.proOptions.annualMonthlyEquiv.total.sub(nrAtCap.total);
  const nrCoreStep = nrAtCapCore1.total.sub(nrAtCap.total);
  const nrMarginalMult = timesRatio(nrStepCliff, nrStepBefore);
  const floorEdgeSc = {
    ...WORKLOAD_SCENARIOS[5],
    ingestedGB: dec(floorEdge),
    indexedM: dec(floorEdge),
    committedM: dec(floorEdge)
  };

  // Datadog +1M event at boundary: 300M -> 301M with C=300M
  const dd300 = simVendor(simulateHotLogs(schema, { ingestedGB: '300', indexedM: '300', committedM: '300', queryGB: '0', spikeMode: 'baseline' }), 'Datadog').baseline.total;
  const dd301 = simVendor(simulateHotLogs(schema, { ingestedGB: '300', indexedM: '301', committedM: '300', queryGB: '0', spikeMode: 'baseline' }), 'Datadog').baseline.total;
  const ddStep = dd301.sub(dd300);

  // SigNoz +1 GB before vs after floor edge
  const szBefore = simVendor(simulateHotLogs(schema, { ingestedGB: floorEdge.sub(Rat.ONE).toFixed(6), indexedM: '100', committedM: '100', queryGB: '0', spikeMode: 'baseline' }), 'SigNoz').baseline.total;
  const szAt = simVendor(simulateHotLogs(schema, { ingestedGB: floorEdge.toFixed(6), indexedM: '100', committedM: '100', queryGB: '0', spikeMode: 'baseline' }), 'SigNoz').baseline.total;
  const szAfter = simVendor(simulateHotLogs(schema, { ingestedGB: floorEdge.add(Rat.ONE).toFixed(6), indexedM: '100', committedM: '100', queryGB: '0', spikeMode: 'baseline' }), 'SigNoz').baseline.total;

  // Grafana +1,000 active series at 15s (above 10k included) vs at 60s (under 10k included)
  const gfUnder = evaluateGrafanaDpm(schema, { activeSeries: '8000', scrapeIntervalSec: '60' });
  const gfUnderPlus = evaluateGrafanaDpm(schema, { activeSeries: '9000', scrapeIntervalSec: '60' });
  const gf15 = evaluateGrafanaDpm(schema, { activeSeries: '8000', scrapeIntervalSec: '15' });
  const gf15Plus = evaluateGrafanaDpm(schema, { activeSeries: '9000', scrapeIntervalSec: '15' });
  const gfStep60 = gfUnderPlus.illustrativeFirstTierUSD.sub(gfUnder.illustrativeFirstTierUSD);
  const gfStep15 = gf15Plus.illustrativeFirstTierUSD.sub(gf15.illustrativeFirstTierUSD);
  const gf60Note = gfStep60.isZero()
    ? `within ${gfUnder.includedSeries.formatNumber(0)} included`
    : `above ${gfUnder.includedSeries.formatNumber(0)} included`;

  const faq = [
    {
      name: 'Why is a seat-based cliff like New Relic fundamentally harsher than a piecewise usage cliff?',
      answer: `A piecewise usage meter only charges the higher rate on marginal units above the threshold (e.g., Datadog charges ${usd(ddExcess)}/M only on events above commitment, so unit #301M adds ${usd(ddStep)}). New Relic Standard enforces a hard ${nrCap}-seat ceiling (refusing seat #${nrOver} with over_limit): staying on Full Users requires explicitly moving the entire account to Pro (${usd(nrAtCap.total)} to ${usd(nrPro.proOptions.annualMonthlyEquiv.total)} annual, adding ${usd(nrStepCliff)}/mo — ${nrMarginalMult} the previous seat’s ${usd(nrStepBefore)}), whereas assigning seat #${nrOver} to Core stays on Standard at ${usd(nrAtCapCore1.total)}/mo (+${usd(nrCoreStep)}).`
    },
    {
      name: 'What is the marginal cost of +1 GB right before and right after SigNoz’s floor boundary?',
      answer: `Moving from ${qty(floorEdge.sub(Rat.ONE))} GB to ${qty(floorEdge)} GB adds ${usd(szAt.sub(szBefore))} (absorbed by the ${usd(szFloor)} floor). Moving from ${qty(floorEdge)} GB to ${qty(floorEdge.add(Rat.ONE))} GB adds ${usd(szAfter.sub(szAt))} — a continuous kink, not a retroactive jump.`
    },
    {
      name: 'What does +1,000 active series add on Grafana Cloud at 60s vs 15s scrape?',
      answer: `Moving from 8,000 to 9,000 active series adds ${usd(gfStep60)} at 60s (${gf60Note}), and adds ${usd(gfStep15)}/mo illustrative excess at 15s because each 1,000 active series becomes ${gf15Plus.billableSeries.sub(gf15.billableSeries).formatNumber(0)} billable series.`
    }
  ];

  const rows = [
    {
      cells: [
        { html: '<a href="/new-relic-full-user-pricing/">New Relic Full Users</a>', cls: 'row-key' },
        { html: 'Hard Standard ceiling (refused) → full-account Pro repricing' },
        { html: esc(`${nrCap}th seat on Std: +${usd(nrStepBefore)} (to ${usd(nrAtCap.total)})`) },
        { html: esc(`${ordinal(nrOver)} Full User: Refused on Std; Pro adds +${usd(nrStepCliff)}/mo vs ${nrCap} Std Full`), cls: 'is-red' },
        { html: esc(nrMarginalMult) }
      ]
    },
    {
      cells: [
        { html: '<a href="/datadog-log-commitment-overage/">Datadog Log Commitment</a>', cls: 'row-key' },
        { html: 'Piecewise marginal overage' },
        { html: 'Inside C=300M: +$0.00 marginal' },
        { html: esc(`301st million: +${usd(ddStep)}`), cls: 'is-red' },
        { html: 'Marginal only' }
      ]
    },
    {
      cells: [
        { html: '<a href="/signoz-minimum-spend-pricing/">SigNoz Teams Floor</a>', cls: 'row-key' },
        { html: 'Continuous floor-to-linear kink' },
        { html: esc(`Below ${qty(floorEdge)} GB: +${usd(szAt.sub(szBefore))}/GB`) },
        { html: esc(`Above ${qty(floorEdge)} GB: +${usd(szAfter.sub(szAt))}/GB`) },
        { html: 'No retroactive jump' }
      ]
    },
    {
      cells: [
        { html: '<a href="/grafana-cloud-dpm-pricing/">Grafana Cloud Metrics DPM</a>', cls: 'row-key' },
        { html: esc(`Multiplicative slope kink (${timesRatio(gf15.billableSeries, gfUnder.billableSeries)} at 15s)`) },
        { html: esc(`8k→9k @ 60s: +${usd(gfStep60)}`) },
        { html: esc(`8k→9k @ 15s: +${usd(gfStep15)}/mo`), cls: 'is-red' },
        { html: esc(`${timesRatio(gf15.billableSeries, gfUnder.billableSeries)} slope above cap`) }
      ]
    }
  ];

  const maxFig = Number(nrStepCliff.toFixed(2));
  const sections = [
    section({
      id: 'marginal-table',
      title: 'The "+1 unit" marginal cost test across four billing geometries',
      meta: `Rate card ${schema.revision} · isolated per-meter boundaries`,
      body: `${prose(
        `Not all pricing cliffs behave the same way when you cross a boundary by one unit. Separating retroactive step cliffs from piecewise marginal kinks explains why one extra engineer on New Relic moves a monthly bill far more violently than one extra gigabyte or million log events.`
      )}
          ${table(
            'Marginal "+1 unit" cost before and after each vendor boundary',
            [
              { text: 'Vendor & meter' },
              { text: 'Cliff geometry' },
              { text: 'Marginal unit before boundary' },
              { text: 'Marginal unit past boundary' },
              { text: 'Amplification' }
            ],
            rows,
            'ref-table is-prose'
          )}
          ${actions(
            deepLink(fragmentFor(schema, WORKLOAD_SCENARIOS[0], { drill: 'newrelic', nrEdition: 'standard', nrFull: nrOver, nrCore: 0 }), `Open New Relic ${nrOver}-seat Standard refusal`, true),
            deepLink(fragmentFor(schema, WORKLOAD_SCENARIOS[0], { drill: 'newrelic', nrEdition: 'pro', nrFull: nrOver, nrCore: 0 }), `Open explicit ${nrOver}-seat Pro annual`),
            deepLink(fragmentFor(schema, floorEdgeSc), `Open SigNoz ${qty(floorEdge)} GB kink`)
          )}`
    }),
    section({
      id: 'cli-verify',
      title: 'Reproduce every "+1 unit" boundary offline',
      body: `${prose('Verify each boundary transition from the terminal with exact integer cents:')}
          ${code(
            [
              `npx overageindex drill new-relic --edition standard --full-users ${nrCap} --json`,
              `npx overageindex drill new-relic --edition pro --full-users ${nrOver} --billing annual --json`,
              'npx overageindex audit --baseline-gb 300 --baseline-events-m 301 --commit-m 300 --query-gb 0 --spike-mode baseline --json',
              'npx overageindex drill grafana --active-series 9000 --scrape-interval 15 --json'
            ].join('\n'),
            'Boundary +1 unit CLI commands'
          )}`
    }),
    scopeSection([
      'Each row isolates a single verified meter from pricing-schemas.json; unrelated meters are never combined.',
      `Grafana Cloud uses the starting-tier rate (${usd(gf15.firstTierRatePerThousand)}/1k) and excludes the Pro platform fee and volume discounts.`,
      'Public US direct list prices only; enterprise contracts may waive or alter tier caps.'
    ]),
    relatedSection([
      { path: '/datadog-vs-new-relic-vs-grafana-billing-cliffs/', label: 'Datadog vs New Relic vs Grafana cliffs', note: 'full incident and seat cliff matrix' },
      { path: '/new-relic-vs-grafana-cloud-pricing-cliffs/', label: 'New Relic vs Grafana Cloud cliffs', note: '1v1 deep dive on seats vs DPM' },
      { path: '/ondemand-vs-committed-log-pricing/', label: 'On-demand vs committed log pricing', note: 'how Datadog commitment utilization works' }
    ]),
    faqSection(faq),
    sourceSection(schema, ['NR_PRICING', 'NR_USAGE_PLAN', 'DD_LIST', 'DD_LOG_BILLING', 'SZ_PRICING', 'GF_PRICING', 'GF_METRICS_DOCS'])
  ];

  return {
    path: '/seat-based-vs-usage-based-observability-cliffs/',
    title: `Seat-based vs usage-based observability cliffs: +${usd(nrStepCliff)} retroactive seat jump vs +${usd(ddStep)} marginal overage`,
    description: `Compare retroactive seat-tier cliffs (New Relic ${ordinal(nrOver)} seat adds ${usd(nrStepCliff)}/mo) against piecewise usage boundaries (Datadog +${usd(ddStep)}/M, SigNoz +${usd(szAfter.sub(szAt))}/GB, Grafana +${usd(gfStep15)}/1k at 15s).`,
    summary: `"+1 unit" boundary math: New Relic ${ordinal(nrOver)} Full User adds ${usd(nrStepCliff)}/mo (${nrMarginalMult} prior seat), Grafana +1k series @ 15s adds ${usd(gfStep15)}/mo, Datadog 301st million adds ${usd(ddStep)}, SigNoz post-floor +1 GB adds ${usd(szAfter.sub(szAt))}`,
    faq,
    bodyHtml: sheet({
      schema,
      h1: `Seat-based vs usage-based observability cliffs: the "+1 unit" test`,
      deck: `Crossing a usage boundary bills only the extra unit (+${usd(ddStep)} per excess million events on Datadog, +${usd(szAfter.sub(szAt))} per GB past ${qty(floorEdge)} GB on SigNoz). Crossing New Relic’s ${nrCap}-seat Standard ceiling is refused on Standard and requires moving every Full User to Pro (+${usd(nrStepCliff)}/mo vs ${nrCap} Std Full, or +${usd(nrCoreStep)} for a Core seat).`,
      figure: figure({
        kicker: `Marginal monthly dollar jump of one unit across each vendor’s cliff`,
        ratio: nrMarginalMult,
        rows: [
          figureRow({
            label: `New Relic: ${nrCap} Std Full → ${nrOver} Pro annual (Std refused)`,
            amount: `+${usd(nrStepCliff)}`,
            red: true,
            barHtml: bar({ ink: Number(nrStepBefore.toFixed(2)), over: Number(nrStepCliff.sub(nrStepBefore).toFixed(2)), max: maxFig, hatchId: 'hatch-su-nr' }),
            foot: `${nrMarginalMult} the prior seat’s +${usd(nrStepBefore)} (${usd(nrAtCap.total)} → ${usd(nrPro.proOptions.annualMonthlyEquiv.total)}; ${nrCap} Full + 1 Core = ${usd(nrAtCapCore1.total)})`
          }),
          figureRow({
            label: 'Grafana Cloud: +1,000 active series @ 15s scrape (8k → 9k)',
            amount: `+${usd(gfStep15)}`,
            barHtml: bar({ ink: Number(gfStep15.toFixed(2)), max: maxFig }),
            foot: `${gf15Plus.billableSeries.sub(gf15.billableSeries).formatNumber(0)} billable series added at ${usd(gf15.firstTierRatePerThousand)}/1k (at 60s: +${usd(gfStep60)})`
          }),
          figureRow({
            label: 'Datadog: +1M indexed events past C=300M (300M → 301M)',
            amount: `+${usd(ddStep)}`,
            barHtml: bar({ ink: Number(ddStep.toFixed(2)), max: maxFig }),
            foot: `Piecewise on-demand rate applies only to the 1M excess events`
          })
        ]
      }),
      sections
    })
  };
}

/* ---------- 15) Log Ingestion vs Indexing vs Query Scan Cost Breakdown ---------- */

function threeMetersBreakdownPage(schema) {
  const { ddIngest, ddCommit, ooIngest, ooQuery, szRate } = planRates(schema);
  const crossQ = computeDdOoCrossQ(schema);
  const heavyQ = Rat.from(crossQ.mul(Rat.from('4')).div(Rat.from('3')).toFixed(0));
  const heavyQArg = dec(heavyQ);
  const heavyMult = qty(heavyQ.div(Rat.from('300')));

  const profiles = [
    { name: 'Chatty 1 KB logs, light search (300 GB / 300M, Q=1,500 GB)', sc: { ingestedGB: '300', indexedM: '300', committedM: '300', queryGB: '1500', spikeWindowHours: '0', spikeFactor: '1', spikeMode: 'baseline' } },
    { name: 'Standard benchmark (300 GB / 300M, Q=3,000 GB)', sc: WORKLOAD_SCENARIOS[3] },
    { name: `Wide 5 KB JSON, heavy dashboards (300 GB / 60M, C=0, Q=${qty(heavyQ)} GB)`, sc: { ...WORKLOAD_SCENARIOS[8], queryGB: heavyQArg, incidentQueryGB: heavyQArg } },
    { name: `Outage war-room (300 GB + 24h 5x sync, incident Q=${qty(heavyQ)} GB)`, sc: { ...WORKLOAD_SCENARIOS[0], incidentQueryGB: heavyQArg } }
  ].map((p) => {
    const sim = simulateHotLogs(schema, p.sc);
    const dd = simVendor(sim, 'Datadog').incident;
    const oo = simVendor(sim, 'OpenObserve').incident;
    const sz = simVendor(sim, 'SigNoz').incident;
    return {
      ...p,
      sim,
      ddIng: dd.lines[0].amount,
      ddIdx: dd.lines[1].amount,
      ddTot: dd.total,
      ooIng: oo.lines[0].amount,
      ooQry: oo.lines[1].amount,
      ooTot: oo.total,
      szTot: sz.total
    };
  });

  const pStd = profiles[1];
  const pWide = profiles[2];
  const pWar = profiles[3];
  const ddIdxShare = pct(pStd.ddIdx, pStd.ddTot);
  const ooQryShareWide = pct(pWide.ooQry, pWide.ooTot);
  const bs303 = evaluateBetterStackRegional(schema, { ingestedGB: '303' });

  const faq = [
    {
      name: 'What share of a 300 GB / 300M Datadog log invoice is ingestion vs indexing?',
      answer: `On 1 KB log lines (300 GB / 300M committed), Datadog ingestion is ${usd(pStd.ddIng)} (${pct(pStd.ddIng, pStd.ddTot)}) and 30-day event indexing is ${usd(pStd.ddIdx)} (${ddIdxShare}) out of ${usd(pStd.ddTot)}. Optimizing compression or byte size without cutting event count only touches the ${pct(pStd.ddIng, pStd.ddTot)} ingestion slice.`
    },
    {
      name: 'How big does the query-scan meter get on OpenObserve during heavy dashboarding?',
      answer: `At 300 GB ingested and ${qty(heavyQ)} GB scanned (${heavyMult}x scan ratio), OpenObserve query scan accounts for ${usd(pWide.ooQry)} (${ooQryShareWide}) of the ${usd(pWide.ooTot)} monthly bill, pushing OpenObserve above Datadog on-demand (${usd(pWide.ddTot)} at 5 KB/event).`
    },
    {
      name: 'Why does SigNoz collapse ingestion, indexing, and query into a single per-GB meter?',
      answer: `SigNoz Cloud Teams charges ${usd(szRate)}/GB (with a monthly minimum floor) covering 30-day log ingestion and retention, with no separate per-event indexing line and no per-GB query scan line — totaling ${usd(pStd.szTot)} at 300 GB regardless of query frequency or event count.`
    }
  ];

  const rows = profiles.map((p) => ({
    cls: p === pWar ? 'is-cross' : '',
    cells: [
      { html: `<a href="${esc(fragmentFor(schema, p.sc))}">${esc(p.name)}</a>`, cls: 'row-key' },
      { html: esc(`${usd(p.ddIng)} (${pct(p.ddIng, p.ddTot)})`) },
      { html: esc(`${usd(p.ddIdx)} (${pct(p.ddIdx, p.ddTot)})`), cls: 'is-red' },
      { html: esc(`${usd(p.ooIng)} + ${usd(p.ooQry)} (${pct(p.ooQry, p.ooTot)} Q)`) },
      { html: esc(`${usd(p.szTot)} (100% GB)`) }
    ]
  }));

  const maxFig = Number(pStd.ddTot.toFixed(2));
  const sections = [
    section({
      id: 'meter-decomposition',
      title: 'Line-item meter share across four real operational profiles',
      meta: `DD ${usd(ddIngest)}/GB + ${usd(ddCommit)}/M · OO ${usd(ooIngest)}/GB + ${usd(ooQuery)}/GB Q · SZ ${usd(szRate)}/GB`,
      body: `${prose(
        `Every 30-day hot log vendor splits the invoice differently across three underlying meters: Ingestion ($/GB), Indexing ($/M events), and Query Scan ($/GB scanned). Knowing which meter carries 80%+ of your invoice tells you which engineering optimization actually moves the bill.`,
        `On Datadog (1 KB lines), indexing is ${ddIdxShare} of the month (${usd(pStd.ddIdx)} of ${usd(pStd.ddTot)}). On OpenObserve with ${heavyMult}x dashboard scanning, query scan grows to ${ooQryShareWide} (${usd(pWide.ooQry)} of ${usd(pWide.ooTot)}). Better Stack separately bills regional ingestion (${usd(bs303.regions[1].ingestUSD)} EU / ${usd(bs303.regions[0].ingestUSD)} US / ${usd(bs303.regions[2].ingestUSD)} SG at 303 GB) plus an unverified retention meter.`
      )}
          ${table(
            'Ingestion vs indexing vs query scan share across four profiles',
            [
              { text: 'Operational profile' },
              { text: 'DD Ingest', num: true },
              { text: 'DD Indexing', num: true },
              { text: 'OO Ingest + Query', num: true },
              { text: 'SigNoz All-in', num: true }
            ],
            rows
          )}
          ${actions(
            deepLink(fragmentFor(schema, pWide.sc), 'Open 5 KB heavy-dashboard profile', true),
            deepLink(fragmentFor(schema, pWar.sc), 'Open outage war-room profile')
          )}`
    }),
    section({
      id: 'cli-verify',
      title: 'Inspect exact line-item splits in JSON',
      body: `${prose('Every audit --json call returns per-line amounts under .vendors[].lines so you can verify exact meter shares locally:')}
          ${code(
            [
              'npx overageindex audit --scenario 04 --json',
              `npx overageindex audit --baseline-gb 300 --baseline-events-m 60 --commit-m 0 --query-gb ${heavyQArg} --spike-mode baseline --json`
            ].join('\n'),
            'Line-item meter decomposition CLI commands'
          )}`
    }),
    scopeSection([
      'Decomposes 30-day hot log invoices on US direct public list prices; archives, cold rehydration, and Flex Logs are excluded.',
      'Better Stack retention remains Unverified and is never summed into a synthetic 30-day total.',
      `OpenObserve crossover against Datadog on-demand sits at ${qty(crossQ)} GB queried on 300 GB / 60M events.`
    ]),
    relatedSection([
      { path: '/log-event-size-pricing-break-even/', label: 'Log event size break-even', note: 'when indexing drops below per-GB pricing' },
      { path: '/openobserve-query-scan-pricing/', label: 'OpenObserve query scan pricing', note: '0x to 30x scan multiplier table' },
      { path: '/datadog-log-indexing-cost/', label: 'Datadog log indexing cost', note: 'sync vs payload line-by-line comparison' }
    ]),
    faqSection(faq),
    sourceSection(schema, ['DD_LIST', 'DD_LOG_BILLING', 'OO_PRICING', 'OO_MODELS', 'SZ_PRICING', 'BS_PRICING'])
  ];

  return {
    path: '/log-ingestion-vs-indexing-vs-query-pricing/',
    title: `Log ingestion vs indexing vs query pricing: ${ddIdxShare} Datadog indexing vs ${ooQryShareWide} OpenObserve query`,
    description: `Line-item decomposition of 30-day hot log invoices across Ingestion ($/GB), Indexing ($/M events), and Query Scan ($/GB scanned) for Datadog, OpenObserve, and SigNoz across four operational profiles.`,
    summary: `3-meter share at 300 GB: Datadog ${pct(pStd.ddIng, pStd.ddTot)} ingest / ${ddIdxShare} indexing (${usd(pStd.ddTot)}); OpenObserve ${heavyMult}x scan (${qty(heavyQ)} GB) ${ooQryShareWide} query (${usd(pWide.ooTot)}); SigNoz 100% per-GB (${usd(pStd.szTot)})`,
    faq,
    bodyHtml: sheet({
      schema,
      h1: `Log ingestion vs indexing vs query scan: which meter actually drives your bill`,
      deck: `At 300 GB / 300M events, indexing accounts for ${ddIdxShare} of Datadog’s bill (${usd(pStd.ddIdx)} of ${usd(pStd.ddTot)}), query scanning reaches ${ooQryShareWide} of OpenObserve’s heavy-dashboard bill (${usd(pWide.ooQry)} of ${usd(pWide.ooTot)}), and SigNoz collapses everything into ${usd(szRate)}/GB.`,
      figure: figure({
        kicker: `Meter share on 300 GB baseline (Q=3,000 GB) — indexing vs ingestion vs query`,
        ratio: ddIdxShare,
        rows: [
          figureRow({
            label: 'Datadog Standard Logs (30d)',
            amount: usd(pStd.ddTot),
            red: true,
            barHtml: bar({ ink: Number(pStd.ddIng.toFixed(2)), over: Number(pStd.ddIdx.toFixed(2)), max: maxFig, hatchId: 'hatch-3m-dd' }),
            foot: `${usd(pStd.ddIng)} ingest (${pct(pStd.ddIng, pStd.ddTot)}) + ${usd(pStd.ddIdx)} indexing (${ddIdxShare})`
          }),
          figureRow({
            label: 'OpenObserve On-Demand (Q=3,000 GB)',
            amount: usd(pStd.ooTot),
            barHtml: bar({ ink: Number(pStd.ooIng.toFixed(2)), over: Number(pStd.ooQry.toFixed(2)), max: maxFig, hatchId: 'hatch-3m-oo' }),
            foot: `${usd(pStd.ooIng)} ingest + ${usd(pStd.ooQry)} query (${pct(pStd.ooQry, pStd.ooTot)}; rises to ${ooQryShareWide} at ${qty(heavyQ)} GB Q)`
          }),
          figureRow({
            label: 'SigNoz Cloud Teams (30d)',
            amount: usd(pStd.szTot),
            barHtml: bar({ ink: Number(pStd.szTot.toFixed(2)), max: maxFig }),
            foot: `Single per-GB meter (${usd(szRate)}/GB) with zero event or query-scan fees`
          })
        ]
      }),
      sections
    })
  };
}

/* ---------- 16) On-Demand vs Committed Log Pricing (Utilization Break-Even) ---------- */

function onDemandVsCommittedPage(schema) {
  const { ddIngest, ddCommit, ddExcess, ooIngest, szRate, szFloor } = planRates(schema);
  const utilRatio = ddCommit.div(ddExcess); // 3.00 / 3.75 = 0.80 -> 80.0%
  const utilPct = pct(ddCommit, ddExcess);
  const spreadPct = pct(ddExcess.sub(ddCommit), ddCommit);
  const commitBaseM = Rat.from('300');
  const breakEvenM = commitBaseM.mul(utilRatio);

  const rawUtils = [
    { label: '50% utilization', m: Rat.from('150'), isEven: false },
    { label: '70% utilization', m: Rat.from('210'), isEven: false },
    { label: `${utilPct} exact break-even`, m: breakEvenM, isEven: true },
    { label: '90% utilization', m: Rat.from('270'), isEven: false },
    { label: '100% matched', m: Rat.from('300'), isEven: false },
    { label: '120% spike month', m: Rat.from('360'), isEven: false }
  ];
  const uniqueUtils = [];
  for (const u of rawUtils) {
    const ex = uniqueUtils.find((x) => x.m.eq(u.m));
    if (ex) {
      if (u.isEven) {
        ex.isEven = true;
        ex.label = u.label;
      }
    } else {
      uniqueUtils.push({ ...u });
    }
  }
  uniqueUtils.sort((a, b) => a.m.cmp(b.m));

  const utilPoints = uniqueUtils.map((u) => {
    const scCommit = { ingestedGB: '300', indexedM: dec(u.m), committedM: '300', queryGB: '3000', spikeWindowHours: '0', spikeFactor: '1', spikeMode: 'baseline' };
    const scOd = { ...scCommit, committedM: '0' };
    const ddC = simVendor(simulateHotLogs(schema, { ...scCommit, indexedM: u.m }), 'Datadog').baseline.total;
    const ddOd = simVendor(simulateHotLogs(schema, { ...scOd, indexedM: u.m }), 'Datadog').baseline.total;
    const diff = ddC.sub(ddOd); // negative means commitment saves money
    const better = diff.isZero() ? 'Tie' : diff.isNegative() ? 'Commitment' : 'On-Demand';
    return { ...u, scCommit, scOd, ddC, ddOd, diff, better };
  });

  const u50 = utilPoints.find((u) => u.m.eq(Rat.from('150')));
  const uEven = utilPoints.find((u) => u.isEven);
  const u100 = utilPoints.find((u) => u.m.eq(Rat.from('300')));
  const u120 = utilPoints.find((u) => u.m.eq(Rat.from('360')));
  const maxSavings = u100.ddOd.sub(u100.ddC);
  const ooExcluded = schema.coverageBoundaries.find((b) => b.vendor === 'OpenObserve').excluded;

  const faq = [
    {
      name: 'Above what utilization percentage does a Datadog log commitment beat pure on-demand?',
      answer: `At exactly ${utilPct} (${usd(ddCommit)} ÷ ${usd(ddExcess)}). On a 300M commitment, both committed and pure on-demand (C=0) bill ${usd(uEven.ddC)} when actual indexing is ${qty(breakEvenM)}M events. Below ${utilPct} utilization, pure on-demand is cheaper; above ${utilPct}, committing saves up to ${usd(maxSavings)}/mo at 100% utilization.`
    },
    {
      name: 'What happens if actual traffic drops to 50% of a 300M Datadog commitment?',
      answer: `At 150M actual events (50% utilization), the 300M commitment still bills ${usd(u50.ddC)} while pure on-demand bills ${usd(u50.ddOd)} — meaning the commitment overpays by ${usd(u50.diff)} that month.`
    },
    {
      name: `Do SigNoz or OpenObserve require monthly event commitments to avoid a ${spreadPct} surcharge?`,
      answer: `SigNoz Cloud Teams has zero event commitment and bills linearly at ${usd(szRate)}/GB once above its ${usd(szFloor)} monthly floor. OpenObserve Cloud On-Demand bills ${usd(ooIngest)}/GB with no minimum commitment (a separate 12-month contract is excluded per schema: ${ooExcluded}).`
    }
  ];

  const rows = utilPoints.map((u) => ({
    cls: u.isEven ? 'is-cross' : '',
    cells: [
      { html: `<a href="${esc(fragmentFor(schema, u.scCommit))}">${esc(`${u.label} (${qty(u.m)}M)`)}</a>`, cls: 'row-key' },
      { html: esc(usd(u.ddC)) },
      { html: esc(usd(u.ddOd)) },
      { html: esc(signed(u.diff)), cls: u.diff.cmp(Rat.ZERO) > 0 ? 'is-red' : '' },
      { html: esc(u.better) }
    ]
  }));

  const maxFig = Number(u120.ddOd.toFixed(2));
  const sections = [
    section({
      id: 'utilization-rule',
      title: `The exact ${utilPct} utilization break-even rule (C=300M vs C=0)`,
      meta: `${usd(ddCommit)}/M committed vs ${usd(ddExcess)}/M on-demand (${spreadPct} spread) · 300 GB ingest`,
      body: `${prose(
        `Before signing a month-to-month Datadog log commitment, compute your minimum monthly event floor across seasonal troughs. Because unused commitment is billed at 100% (${usd(ddCommit)}/M) while pure on-demand bills actual usage at ${usd(ddExcess)}/M, a commitment beats on-demand if and only if actual usage exceeds ${usd(ddCommit)} ÷ ${usd(ddExcess)} = ${utilPct} of the committed quantity.`,
        `On a 300M commitment, that break-even sits at ${qty(breakEvenM)}M events (${usd(uEven.ddC)} on both plans). If traffic hits 100% (300M), committing saves ${usd(maxSavings)}/mo; if traffic drops to 50% (150M), committing wastes ${usd(u50.diff)}/mo.`
      )}
          ${table(
            'Datadog 300M commitment vs pure on-demand (C=0) across utilization ratios',
            [
              { text: 'Actual utilization' },
              { text: 'Datadog C=300M', num: true },
              { text: 'Datadog C=0 (On-Demand)', num: true },
              { text: 'Commit minus On-Demand', num: true },
              { text: 'Lower bill' }
            ],
            rows
          )}
          ${actions(
            deepLink(fragmentFor(schema, uEven.scCommit), `Open ${utilPct} break-even (${qty(breakEvenM)}M)`, true),
            deepLink(fragmentFor(schema, u50.scOd), 'Open 50% trough on-demand')
          )}`
    }),
    section({
      id: 'vendor-commit-models',
      title: 'How commitment mechanics differ across all three hot log plans',
      body: `<ul class="topic-list">
            <li><strong>Datadog Standard Logs:</strong> Month-to-month commitment (${usd(ddCommit)}/M) requires >= ${utilPct} utilization to beat pure on-demand (${usd(ddExcess)}/M). Commit to your P20 trough, never to peak spike volume.</li>
            <li><strong>OpenObserve Cloud:</strong> On-Demand (${usd(ooIngest)}/GB + query scan) carries zero minimum spend or unused commitment penalty. Excluded contract note: ${escText(ooExcluded)}</li>
            <li><strong>SigNoz Cloud Teams:</strong> Single ${usd(szFloor)} monthly floor across account usage, then pure pay-as-you-go at ${usd(szRate)}/GB with zero overage surcharge.</li>
          </ul>`
    }),
    section({
      id: 'cli-verify',
      title: 'Test your own trough utilization against pure on-demand',
      body: `${prose('Compare your planned commitment against --commit-m 0 offline:')}
          ${code(
            [
              `npx overageindex audit --baseline-gb 300 --baseline-events-m ${qty(breakEvenM)} --commit-m 300 --query-gb 3000 --spike-mode baseline --json`,
              `npx overageindex audit --baseline-gb 300 --baseline-events-m ${qty(breakEvenM)} --commit-m 0 --query-gb 3000 --spike-mode baseline --json`
            ].join('\n'),
            'On-demand vs committed CLI commands'
          )}`
    }),
    scopeSection([
      `Models Datadog month-to-month list commitment (${usd(ddCommit)}/M) vs on-demand (${usd(ddExcess)}/M). Annual commitments and private discounts shift the break-even ratio.`,
      'OpenObserve 12-month contract pricing is excluded from calculated totals per schema boundaries.',
      'Does not model multi-month committed spend drawdowns or annual true-up clauses.'
    ]),
    relatedSection([
      { path: '/datadog-log-commitment-overage/', label: 'Datadog commitment sizing', note: 'unused waste vs spike overage across C=0 to C=400M' },
      { path: '/terabyte-scale-log-overage-cost/', label: '1 TB to 10 TB log overage cost', note: 'what chronic 20% shortfall (80% committed) costs at fleet scale' },
      { path: '/2027-cloud-observability-cost-checklist/', label: '2027 FinOps cost checklist', note: 'full 7-point renewal defense checklist' }
    ]),
    faqSection(faq),
    sourceSection(schema, ['DD_LIST', 'DD_LOG_BILLING', 'OO_PRICING', 'OO_MODELS', 'SZ_PRICING'])
  ];

  return {
    path: '/ondemand-vs-committed-log-pricing/',
    title: `On-demand vs committed log pricing: the exact ${utilPct} utilization break-even`,
    description: `Exact utilization break-even for Datadog month-to-month log commitments (${usd(ddCommit)}/M) vs pure on-demand (${usd(ddExcess)}/M): ties at ${utilPct} (${qty(breakEvenM)}M on C=300M = ${usd(uEven.ddC)}), saves ${usd(maxSavings)} at 100%, wastes ${usd(u50.diff)} at 50%.`,
    summary: `Datadog commit vs on-demand breaks even at exactly ${utilPct} utilization (${qty(breakEvenM)}M on C=300M = ${usd(uEven.ddC)}); 100% saves ${usd(maxSavings)}/mo, 50% wastes ${usd(u50.diff)}/mo; contrasted with OpenObserve On-Demand and SigNoz ${usd(szFloor)} floor`,
    faq,
    bodyHtml: sheet({
      schema,
      h1: `On-demand vs committed log pricing: the ${utilPct} utilization break-even rule`,
      deck: `Committing to Datadog 30-day log events (${usd(ddCommit)}/M) beats pure on-demand (${usd(ddExcess)}/M) only when actual volume stays above ${utilPct} of commitment. Below ${qty(breakEvenM)}M on a 300M commit, pure on-demand costs less.`,
      figure: figure({
        kicker: `300 GB ingest · C=300M commitment vs C=0 on-demand across utilization levels`,
        ratio: utilPct,
        rows: [
          figureRow({
            label: `120% spike month (360M events) — C=0 On-Demand`,
            amount: usd(u120.ddOd),
            red: true,
            barHtml: bar({ ink: Number(u120.ddC.toFixed(2)), over: Number(u120.ddOd.sub(u120.ddC).toFixed(2)), max: maxFig, hatchId: 'hatch-od-120' }),
            foot: `Commitment saves ${usd(u120.ddOd.sub(u120.ddC))} (${usd(u120.ddC)} committed vs ${usd(u120.ddOd)} on-demand)`
          }),
          figureRow({
            label: `${utilPct} exact break-even (${qty(breakEvenM)}M events)`,
            amount: usd(uEven.ddC),
            barHtml: bar({ ink: Number(uEven.ddC.toFixed(2)), max: maxFig }),
            foot: `Exact tie: both C=300M and C=0 bill ${usd(uEven.ddC)}`
          }),
          figureRow({
            label: '50% trough month (150M events) — C=0 On-Demand',
            amount: usd(u50.ddOd),
            barHtml: bar({ ink: Number(u50.ddOd.toFixed(2)), over: Number(u50.diff.toFixed(2)), max: maxFig, hatchId: 'hatch-od-50' }),
            foot: `C=300M stays stuck at ${usd(u50.ddC)} — overpaying ${usd(u50.diff)} vs on-demand`
          })
        ]
      }),
      sections
    })
  };
}

export function buildMechanicsPages(schema) {
  return [
    eventSizeBreakEvenPage(schema),
    seatVsUsageCliffsPage(schema),
    threeMetersBreakdownPage(schema),
    onDemandVsCommittedPage(schema)
  ];
}
