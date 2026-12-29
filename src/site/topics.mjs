// Thirty-five English-only topic pages (4 core + 15 original + 16 Jan-launch SEO/GEO matrix pages).
// Every dollar amount, multiplier, date, revision, deep link and source below is computed from
// the pricing schema and the engine when the site is built.
// Nothing here reads files or the clock: the same inputs always render the same bytes.

import { computeNextMonthRecommit, simulateHotLogs } from '../engine/core.mjs';
import { Rat } from '../engine/decimal.mjs';
import { evaluateNewRelicSeats } from '../engine/drills.mjs';
import { SITE } from './config.mjs';
import { esc, escText, verdictRatio } from './render.mjs';
import { WORKLOAD_SCENARIOS } from './scenarios.mjs';
import {
  actions,
  bar,
  code,
  count,
  deepLink,
  external,
  faqSection,
  figure,
  figureRow,
  fragmentFor,
  listOf,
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
import { buildComparisonPages } from './topics-comparisons.mjs';
import { buildExtraComparisonPages } from './topics-comparisons-extra.mjs';
import { buildCliffPages } from './topics-cliffs.mjs';
import { buildAuditPages } from './topics-audits.mjs';
import { buildScenarioPages } from './topics-scenarios.mjs';
import { buildFinopsPages } from './topics-finops.mjs';
import { buildMechanicsPages } from './topics-mechanics.mjs';

export const TOPIC_GROUPS = Object.freeze([
  Object.freeze({
    heading: 'Vendor comparisons',
    items: Object.freeze([
      { path: '/datadog-vs-signoz-log-pricing/', label: 'Datadog vs SigNoz logs' },
      { path: '/datadog-vs-openobserve-log-pricing/', label: 'Datadog vs OpenObserve logs' },
      { path: '/openobserve-vs-signoz-log-pricing/', label: 'OpenObserve vs SigNoz logs' },
      { path: '/datadog-vs-better-stack-log-pricing/', label: 'Datadog vs Better Stack logs' },
      { path: '/signoz-vs-better-stack-log-pricing/', label: 'SigNoz vs Better Stack logs' },
      { path: '/openobserve-vs-better-stack-log-pricing/', label: 'OpenObserve vs Better Stack logs' },
      { path: '/datadog-vs-openobserve-vs-signoz-log-pricing/', label: 'Datadog vs OpenObserve vs SigNoz' },
      { path: '/datadog-vs-new-relic-vs-grafana-billing-cliffs/', label: 'Datadog vs New Relic vs Grafana cliffs' },
      { path: '/new-relic-vs-grafana-cloud-pricing-cliffs/', label: 'New Relic vs Grafana Cloud cliffs' }
    ])
  }),
  Object.freeze({
    heading: 'Billing cliffs and meters',
    items: Object.freeze([
      { path: '/datadog-log-indexing-cost/', label: 'Datadog log indexing cost' },
      { path: '/datadog-log-commitment-overage/', label: 'Datadog commitment overage' },
      { path: '/new-relic-full-user-pricing/', label: 'New Relic full user pricing' },
      { path: '/grafana-cloud-dpm-pricing/', label: 'Grafana Cloud DPM pricing' },
      { path: '/signoz-minimum-spend-pricing/', label: 'SigNoz minimum spend floor' },
      { path: '/openobserve-query-scan-pricing/', label: 'OpenObserve query scan pricing' },
      { path: '/better-stack-regional-log-pricing/', label: 'Better Stack regional ingest' },
      { path: '/why-honeycomb-axiom-clickhouse-are-excluded/', label: 'Excluded and deferred vendors' }
    ])
  }),
  Object.freeze({
    heading: 'Pricing mechanics',
    items: Object.freeze([
      { path: '/log-event-size-pricing-break-even/', label: 'Log event size break-even' },
      { path: '/seat-based-vs-usage-based-observability-cliffs/', label: 'Seat-based vs usage-based cliffs' },
      { path: '/log-ingestion-vs-indexing-vs-query-pricing/', label: 'Ingest vs indexing vs query scan' },
      { path: '/ondemand-vs-committed-log-pricing/', label: 'On-demand vs committed log pricing' }
    ])
  }),
  Object.freeze({
    heading: 'Incident and scale breakdowns',
    items: Object.freeze([
      { path: '/log-spike-incident-cost/', label: 'Log spike incident cost' },
      { path: '/kubernetes-crashloop-log-overage-cost/', label: 'Kubernetes CrashLoopBackOff cost' },
      { path: '/high-cardinality-prometheus-metrics-cost/', label: 'High-cardinality Prometheus cost' },
      { path: '/microservices-debug-logging-overage-cost/', label: 'Microservices DEBUG logging cost' },
      { path: '/terabyte-scale-log-overage-cost/', label: '1 TB to 10 TB fleet log cost' }
    ])
  }),
  Object.freeze({
    heading: 'CI, Terraform and MCP',
    items: Object.freeze([
      { path: '/ci-observability-cost-gate/', label: 'CI/CD cost regression gate' },
      { path: '/github-actions-observability-budget-gate/', label: 'GitHub Actions budget gate' },
      { path: '/terraform-observability-cost-precheck/', label: 'Terraform cost pre-check' },
      { path: '/observability-cost-mcp-server/', label: 'MCP server and CLI' }
    ])
  }),
  Object.freeze({
    heading: 'Audits, FinOps and revisions',
    items: Object.freeze([
      { path: '/2027-cloud-observability-cost-checklist/', label: '2027 FinOps cost checklist' },
      { path: '/ai-agent-finops-mcp-workflows/', label: 'AI agent FinOps MCP workflows' },
      { path: '/new-relic-seat-audit-checklist/', label: 'New Relic seat audit checklist' },
      { path: '/observability-bill-audit-checklist/', label: '12-scenario bill audit checklist' },
      { path: '/pricing-changes/', label: 'Rate card revisions' }
    ])
  })
]);

export const TOPIC_NAV = Object.freeze(TOPIC_GROUPS.flatMap((g) => g.items));

/* ---------- Engine readings shared by the pages, the OG card and the tests ---------- */

export function logFacts(schema) {
  const [sync, payload, loop] = [0, 1, 2].map((i) => {
    const scenario = WORKLOAD_SCENARIOS[i];
    const sim = simulateHotLogs(schema, scenario);
    const row = (vendor) => sim.rows.find((r) => r.vendor === vendor);
    return { scenario, sim, dd: row('Datadog'), oo: row('OpenObserve'), sz: row('SigNoz') };
  });
  const ddWas = payload.dd.delta;
  const payloadRest = [payload.oo.delta, payload.sz.delta];
  return {
    sync,
    payload,
    loop,
    ratio: verdictRatio(sync.dd, payload.dd),
    extraGB: sync.sim.expanded.delta.extraGB,
    payloadIsLowest: payloadRest.every((d) => ddWas.cmp(d) < 0)
  };
}

/* ---------- a) Datadog log indexing ---------- */

function datadogPage(schema) {
  const { sync, payload, loop, ratio, extraGB, payloadIsLowest } = logFacts(schema);
  const base = sync.sim.expanded.baseline;
  const [ingest, index] = sync.dd.incident.lines;
  const [ingestP, indexP] = payload.dd.incident.lines;
  const gb = `${qty(extraGB)} GB`;
  const plus = signed;
  const committed = `${qty(base.committedM)}M`;

  const link = (f) => fragmentFor(schema, f.scenario);
  const extraEvents = (f) => {
    const m = f.sim.expanded.delta.extraIndexedM;
    return m.isZero() ? 'None' : `${qty(m)}M`;
  };
  const overage = (f) => f.dd.indexOverageDelta;
  const ingestDelta = (f) => f.dd.delta.sub(overage(f));

  // Next month: re-commit to what is indexed, on either side of the point where Datadog and SigNoz meet.
  const recommitAt = (m) =>
    computeNextMonthRecommit(schema, {
      ingestedGB: sync.scenario.ingestedGB,
      indexedM: m,
      lockedCommittedM: sync.scenario.committedM
    });
  const flipM = recommitAt(sync.scenario.indexedM).flipEventsM;
  const points = [flipM.sub(Rat.ONE), flipM, flipM.add(Rat.ONE)].map((m) => ({ m, r: recommitAt(m.toFixed(6)) }));
  const flip = points[1].r;
  const cheaper = (r) => {
    const c = r.datadogRecommit.total.cmp(r.signozStandalone.total);
    return c === 0 ? 'Equal' : c < 0 ? 'Datadog' : 'SigNoz';
  };
  const bytesPerEvent = (m) => base.ingestedGB.mul(Rat.from(1000)).div(m);

  const smallest = payloadIsLowest ? ', the smallest increase of the three plans compared here' : '';
  const h1 = `Why ${gb} of extra Datadog logs costs ${usd(payload.dd.delta)} or ${usd(sync.dd.delta)}`;
  const description = `${gb} of extra 30-day Datadog logs adds ${usd(payload.dd.delta)} when lines get longer and ${usd(sync.dd.delta)} when there are more lines. Worked from public list prices.`;

  const faq = [
    {
      name: 'Does Datadog charge for logs by gigabyte or by event?',
      answer: `Both. On the list prices used here, ingestion is ${usd(ingest.rate)} per GB, and 30-day indexing is ${usd(index.committedRate)} per million committed events plus ${usd(index.excessRate)} per million events above the commitment.`
    },
    {
      name: `Why would ${gb} of extra logs cost only ${usd(payload.dd.delta)}?`,
      answer: `Because the event count did not move. If existing log lines carry larger payloads, only the ingestion meter sees the change: ${qty(extraGB)} × ${usd(ingest.rate)} = ${usd(payload.dd.delta)}. Indexed events stay inside the ${committed} commitment.`
    },
    {
      name: 'Would a retry storm cost the same on OpenObserve or SigNoz?',
      answer: `Those two plans meter gigabytes, not events, so both kinds of spike cost the same. In this example OpenObserve adds ${usd(sync.oo.delta)} and SigNoz adds ${usd(sync.sz.delta)}, whether the ${gb} came from longer lines or from more lines.`
    },
    {
      name: 'Does Datadog raise my commitment after a spike?',
      answer: `This model assumes it does not. The ${committed} commitment stays fixed for the month and every event above it is billed at ${usd(index.excessRate)} per million. Changing the commitment is treated as a separate decision for the next month.`
    },
    {
      name: 'Can I put my own volumes in?',
      answer:
        'Yes. The links on this page open the simulator with these inputs already filled in, and every field can be edited. The numbers stay in your browser.'
    }
  ];

  const spikeRows = [
    { f: payload, name: '24 hours, longer lines' },
    { f: sync, name: '24 hours, more lines' },
    { f: loop, name: `${loop.scenario.spikeWindowHours} hours, more lines` }
  ].map(({ f, name }) => ({
    cells: [
      { html: `<a href="${esc(link(f))}">${esc(name)}</a>`, cls: 'row-key' },
      { html: escText(`${qty(f.sim.expanded.delta.extraGB)} GB`) },
      { html: esc(extraEvents(f)) },
      { html: esc(plus(ingestDelta(f))) },
      { html: esc(plus(overage(f))), cls: overage(f).isZero() ? '' : 'is-red' },
      { html: esc(plus(f.dd.delta)), cls: overage(f).isZero() ? '' : 'is-red' }
    ]
  }));

  const lineRows = [
    ['Ingestion', ingestP, ingest],
    ['Indexing, 30 days', indexP, index]
  ].map(([name, p, s]) => ({
    cells: [
      { html: esc(name), cls: 'row-key' },
      { html: `<div>${esc(usd(p.amount))}<div class="amt-sub">${esc(p.formulaText)}</div></div>` },
      { html: `<div>${esc(usd(s.amount))}<div class="amt-sub">${esc(s.formulaText)}</div></div>` }
    ]
  }));
  lineRows.push({
    cells: [
      { html: 'Month total', cls: 'row-key' },
      { html: esc(usd(payload.dd.incident.total)) },
      { html: esc(usd(sync.dd.incident.total)) }
    ]
  });

  const vendorRows = ['dd', 'oo', 'sz'].map((k) => ({
    cells: [
      { html: esc(sync[k].displayName), cls: 'row-key' },
      { html: esc(usd(sync[k].baseline.total)) },
      { html: esc(plus(payload[k].delta)) },
      { html: esc(plus(sync[k].delta)), cls: sync[k].indexOverageDelta && !sync[k].indexOverageDelta.isZero() ? 'is-red' : '' }
    ]
  }));

  const recommitRows = points.map(({ m, r }) => ({
    cls: m.cmp(flipM) === 0 ? 'is-cross' : '',
    cells: [
      { html: esc(`${qty(m)}M`), cls: 'row-key mono' },
      { html: escText(`${bytesPerEvent(m).formatNumber(0)} bytes`) },
      { html: esc(usd(r.datadogRecommit.total)) },
      { html: esc(usd(r.signozStandalone.total)) },
      { html: esc(cheaper(r)) }
    ]
  }));

  const max = Number(sync.dd.delta.toFixed(2));
  const sections = [
    section({
      id: 'two-meters',
      title: 'Same gigabytes, different event counts',
      meta: `Starting point: ${qty(base.ingestedGB)} GB, ${qty(base.indexedM)}M events, ${committed} committed`,
      body: `${prose(
        `Datadog runs two meters on a log line. Ingestion counts bytes. Indexing counts events. A spike that makes each line bigger moves only the first meter. A spike that repeats lines moves both, and once the month passes the commitment, every extra million events is billed at ${usd(index.excessRate)}.`,
        `The baseline month is ${usd(sync.dd.baseline.total)}. Each row below adds one incident to it: traffic at ${sync.scenario.spikeFactor} times the normal rate for the stated number of hours in a 720-hour month.`
      )}
          ${table(
            'Datadog cost of three incidents',
            [
              { text: 'Incident' },
              { text: 'Extra volume', num: true },
              { text: 'Extra events', num: true },
              { text: 'Ingestion', num: true },
              { text: 'Index overage', num: true },
              { text: 'Added to bill', num: true }
            ],
            spikeRows
          )}
          ${actions(
            deepLink(link(sync), 'Open the retry storm in the simulator', true),
            deepLink(link(payload), 'Open the longer-lines case')
          )}`
    }),
    section({
      id: 'line-items',
      title: 'The two invoices, line by line',
      body: table(
        'Datadog line items for both incidents',
        [
          { text: 'Line item' },
          { text: 'Longer lines', num: true },
          { text: 'More lines', num: true }
        ],
        lineRows
      )
    }),
    section({
      id: 'three-plans',
      title: 'The same spike on three plans',
      meta: `${gb} added in 24 hours`,
      body: `${prose(
        `With longer lines, Datadog adds ${usd(payload.dd.delta)}${smallest}. With more lines it adds ${usd(sync.dd.delta)}. The other two plans bill by volume, so the cause of the spike makes no difference to them.`
      )}
          ${table(
            'Bill increase by vendor',
            [
              { text: 'Plan' },
              { text: 'Baseline month', num: true },
              { text: 'Longer lines', num: true },
              { text: 'More lines', num: true }
            ],
            vendorRows
          )}
          <p class="readout-note">${escText(`OpenObserve also bills queries. Both columns hold scanned data at ${qty(base.queryGB)} GB for the month, so searches made during the incident are not included.`)}</p>`
    }),
    section({
      id: 'weekend-loop',
      title: `A loop that runs for ${loop.scenario.spikeWindowHours} hours`,
      body: `${prose(
        `If the same retry loop starts on a Friday evening and nobody stops it until Monday, it adds ${qty(loop.sim.expanded.delta.extraGB)} GB and ${extraEvents(loop)} events. The Datadog bill rises by ${usd(loop.dd.delta)}, of which ${usd(overage(loop))} is index overage.`,
        `Once the commitment is used up, the cost grows in a straight line with hours: ${loop.dd.delta.div(sync.dd.delta).toFixed(0)} times the increase for ${Rat.from(loop.scenario.spikeWindowHours).div(Rat.from(sync.scenario.spikeWindowHours)).toFixed(0)} times the duration. Alert on indexed event count as well as on gigabytes, because the event meter carries most of this cost.`
      )}
          ${actions(deepLink(link(loop), `Open the ${loop.scenario.spikeWindowHours}-hour loop in the simulator`))}`
    }),
    section({
      id: 'next-month',
      title: 'Choosing next month’s commitment',
      meta: `${qty(base.ingestedGB)} GB ingested, commitment set equal to indexed events`,
      body: `${prose(
        `A commitment is fixed for the month, but it can be reset for the next one. If you commit to exactly the events you index, Datadog and SigNoz Teams cost the same at ${qty(flipM)}M events for ${qty(base.ingestedGB)} GB, which is an average of ${bytesPerEvent(flipM).formatNumber(0)} bytes per event. Fewer, larger events favor Datadog. More, smaller events favor SigNoz.`
      )}
          ${table(
            'Next-month re-commitment around the break-even point',
            [
              { text: 'Indexed events' },
              { text: 'Average event', num: true },
              { text: 'Datadog, re-committed', num: true },
              { text: 'SigNoz Teams', num: true },
              { text: 'Lower total', num: true }
            ],
            recommitRows
          )}
          <p class="readout-note">${esc(`If the old ${committed} commitment stays in place, Datadog costs ${usd(flip.datadogLocked.total)} at that same volume.`)}</p>`
    }),
    scopeSection([
      'Only 30-day retention with every event indexed. Exclusion filters, archives, Flex Logs and shorter retention tiers are not modeled.',
      'Public US list prices only. Negotiated discounts, credits and taxes are left out.',
      'Datadog list pricing is modeled as a month-to-month commitment with on-demand overage. Your order form may combine rates differently.',
      'Vendor rounding and metering intervals can move a real invoice by small amounts.'
    ]),
    relatedSection([
      {
        path: '/datadog-log-commitment-overage/',
        label: 'Datadog commitment sizing',
        note: `why over-committing wastes ${timesRatio(index.committedRate, index.excessRate.sub(index.committedRate))} as much per million events as under-committing`
      },
      { path: '/datadog-vs-signoz-log-pricing/', label: 'Datadog vs SigNoz log pricing', note: 'event-size break-even and incident spike comparison' },
      { path: '/datadog-vs-openobserve-log-pricing/', label: 'Datadog vs OpenObserve log pricing', note: 'query scan crossover and outage search surges' },
      { path: '/log-spike-incident-cost/', label: 'Log spike incident cost', note: '6h, 24h, and 72h spikes across 2x, 5x, and 10x multipliers' }
    ]),
    faqSection(faq),
    sourceSection(schema, sync.sim.rows.flatMap((r) => r.incident.refs).filter((id, i, all) => all.indexOf(id) === i))
  ];

  return {
    path: '/datadog-log-indexing-cost/',
    title: `Datadog log indexing cost: ${plus(payload.dd.delta)} or ${plus(sync.dd.delta)} for ${gb}`,
    description,
    summary: `${gb} of extra 30-day logs adds ${usd(payload.dd.delta)} (longer lines) or ${usd(sync.dd.delta)} (more lines, ${ratio} as much); ${loop.scenario.spikeWindowHours}-hour loop ${plus(loop.dd.delta)}; re-commitment break-even at ${qty(flipM)}M events`,
    faq,
    bodyHtml: sheet({
      schema,
      h1,
      deck: `The amount of data is the same in both cases. What differs is whether the spike made log lines longer or made more of them. Datadog indexes by the event, so the second kind costs ${ratio} as much.`,
      figure: figure({
        kicker: `Datadog cost of ${gb} of extra logs: more lines compared with longer lines`,
        ratio,
        rows: [
          figureRow({
            label: 'More lines (retry storm)',
            amount: plus(sync.dd.delta),
            red: true,
            barHtml: bar({
              ink: Number(ingestDelta(sync).toFixed(2)),
              over: Number(overage(sync).toFixed(2)),
              max,
              hatchId: 'hatch-topic'
            }),
            foot: `${usd(overage(sync))} of this is index overage on ${extraEvents(sync)} events`
          }),
          figureRow({
            label: 'Longer lines (payload bloat)',
            amount: plus(payload.dd.delta),
            barHtml: bar({ ink: Number(payload.dd.delta.toFixed(2)), max }),
            foot: 'No extra events, so ingestion only'
          })
        ]
      }),
      sections
    })
  };
}

/* ---------- b) New Relic full users ---------- */

export function seatFacts(schema) {
  const standard = (fullUsers, coreUsers = 0) =>
    evaluateNewRelicSeats(schema, { edition: 'standard', fullUsers, coreUsers });
  const cap = standard(1).maxFullUsers;
  const atCap = standard(cap);
  const refused = standard(cap + 1);
  const pro = evaluateNewRelicSeats(schema, { edition: 'pro', fullUsers: cap + 1, coreUsers: 0 });
  if (refused.status !== 'over_limit' || refused.total !== null) {
    throw new Error('Topic page expects Standard to refuse a seat above its cap');
  }
  return { standard, cap, atCap, pro, withCore: standard(cap, 1) };
}

const ORDINALS = ['zeroth', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth'];
const ordinal = (n) => ORDINALS[n] || `${n}th`;

function newRelicPage(schema) {
  const { standard, cap, atCap, pro, withCore } = seatFacts(schema);
  const over = cap + 1;
  const { annualMonthlyEquiv: annual, monthlyBilling: monthly, payAsYouGo: payg } = pro.proOptions;
  const step = annual.total.sub(atCap.total);
  const ratio = `${annual.total.div(atCap.total).toFixed(1)}×`;
  const coreSeat = withCore.total.sub(atCap.total);
  const first = standard(1).total;
  const nextSeat = standard(2).total.sub(first);
  const link = (nrEdition, nrFull, nrCore) =>
    fragmentFor(schema, WORKLOAD_SCENARIOS[0], { drill: 'newrelic', nrEdition, nrFull, nrCore });

  const faq = [
    {
      name: `How much do ${cap} full platform users cost on New Relic Standard?`,
      answer: `${usd(atCap.total)} per month at list price: ${usd(first)} for the first full user and ${usd(nextSeat)} for each of the other ${cap - 1}. Data ingest is billed separately.`
    },
    {
      name: `Can I add a ${ordinal(over)} full user on Standard?`,
      answer: `No. Standard allows at most ${cap} full platform users, and an account cannot mix Standard and Pro full users. Adding one means moving every full user to Pro or giving someone a core seat instead.`
    },
    {
      name: `What does Pro cost for ${over} full users?`,
      answer: `The equivalent of ${usd(annual.total)} per month when a year is paid upfront, ${usd(monthly.total)} billed monthly, or ${usd(payg.total)} pay-as-you-go. Those are ${over} seats at ${usd(annual.ratePerFull)}, ${usd(monthly.ratePerFull)} and ${usd(payg.ratePerFull)} each.`
    },
    {
      name: 'If someone is a full user for one day, do I pay for the month?',
      answer:
        'Under the documented rule, yes. Each user is billed once per calendar month, in UTC, at the highest user type they held during that month. Downgrading them the next day does not lower that month’s charge.'
    },
    {
      name: `Is ${cap} full users plus one core user a real alternative?`,
      answer: `It costs ${usd(withCore.total)} per month, which is ${usd(coreSeat)} more than ${cap} full users alone. A core user has fewer permissions, so it works when the extra person mostly reads logs and dashboards and does not need every full platform feature.`
    }
  ];

  const seatRows = [];
  for (let n = 1; n <= cap; n++) {
    const now = standard(n);
    const before = n === 1 ? Rat.ZERO : standard(n - 1).total;
    seatRows.push({
      cells: [
        { html: esc(count(n, 'full user')), cls: 'row-key' },
        { html: 'Standard' },
        { html: esc(signed(now.total.sub(before))) },
        { html: esc(usd(now.total)) }
      ]
    });
  }
  seatRows.push({
    cls: 'is-refused',
    cells: [
      { html: esc(count(over, 'full user')), cls: 'row-key is-red' },
      { html: 'Not sold on Standard' },
      { html: 'Refused' },
      { html: 'Refused' }
    ]
  });
  seatRows.push({
    cells: [
      { html: esc(count(over, 'full user')), cls: 'row-key' },
      { html: 'Pro, year paid upfront' },
      { html: esc(signed(step)), cls: 'is-red' },
      { html: esc(usd(annual.total)), cls: 'is-red' }
    ]
  });

  const optionRows = [
    ['Pro, year paid upfront', annual, link('pro', over, 0)],
    ['Pro, billed monthly', monthly, link('pro', over, 0)],
    ['Pro, pay-as-you-go', payg, link('pro', over, 0)]
  ].map(([name, o]) => ({
    cells: [
      { html: esc(name), cls: 'row-key' },
      { html: esc(usd(o.ratePerFull)) },
      { html: esc(usd(o.total)) },
      { html: esc(signed(o.total.sub(atCap.total))), cls: 'is-red' }
    ]
  }));
  optionRows.push({
    cells: [
      { html: esc(`Standard, ${cap} full + 1 core`), cls: 'row-key' },
      { html: esc(`${usd(coreSeat)} (core seat)`) },
      { html: esc(usd(withCore.total)) },
      { html: esc(signed(coreSeat)) }
    ]
  });

  const max = Number(annual.total.toFixed(2));
  const rule = schema.sources.NR_USER_BILLING;
  const sections = [
    section({
      id: 'seat-by-seat',
      title: 'The bill, seat by seat',
      meta: 'Monthly list price for full platform users, before data ingest',
      body: `${prose(
        `Standard is priced for small teams: ${usd(first)} for the first full user, then ${usd(nextSeat)} each. The edition stops at ${cap}. There is no Standard price for a ${ordinal(over)} full user, so the simulator refuses to show one and asks you to choose Pro explicitly.`
      )}
          ${table(
            `New Relic monthly seat cost from 1 to ${over} full users`,
            [{ text: 'Team' }, { text: 'Edition' }, { text: 'Change', num: true }, { text: 'Monthly total', num: true }],
            seatRows
          )}
          ${actions(
            deepLink(link('standard', over, 0), `Open ${over} full users on Standard`, true),
            deepLink(link('pro', over, 0), `Open ${over} full users on Pro`)
          )}`
    }),
    section({
      id: 'options',
      title: `Ways to add the ${ordinal(over)} person`,
      meta: `Compared with ${cap} full users on Standard at ${usd(atCap.total)}`,
      body: `${prose(
        `Pro charges the same rate for every full user, so the move reprices the ${cap} seats you already had. That is why the step is ${usd(step)} and not the price of one seat.`
      )}
          ${table(
            `Options for a ${ordinal(over)} New Relic user`,
            [
              { text: 'Option' },
              { text: 'Rate per seat', num: true },
              { text: 'Monthly total', num: true },
              { text: 'Change', num: true }
            ],
            optionRows
          )}
          ${actions(deepLink(link('standard', cap, 1), `Open ${cap} full + 1 core`))}`
    }),
    section({
      id: 'monthly-peak',
      title: 'The month is billed at its highest point',
      meta: 'Calendar month in UTC',
      body: prose(
        `New Relic’s billing documentation says a user is charged for the highest user type they held during the calendar month, measured in UTC. Our note on that source, checked ${rule.checkedAt}, reads: “${rule.diffNotes}”`,
        'In practice, giving someone full access for one incident and taking it away the next morning still counts as a full user for that month. An upgrade late on the last day of the month in New York can already fall in the next month in UTC.',
        'If you need temporary access, check who already holds a full seat before you create another one.'
      )
    }),
    scopeSection([
      'Seats only. Data ingest, Data Plus, compute-based pricing and add-ons are billed separately and are not in these totals.',
      'Public list prices only. Enterprise edition, volume discounts and negotiated terms are left out.',
      'The simulator does not decide whether a core seat has enough permissions for your team.',
      'Partial-month changes and mid-term contract upgrades are not prorated here.'
    ]),
    relatedSection([
      { path: '/new-relic-seat-audit-checklist/', label: 'New Relic seat audit checklist', note: '6 to 20 seat scaling table and monthly UTC peak check' },
      { path: '/datadog-vs-new-relic-vs-grafana-billing-cliffs/', label: 'Datadog vs New Relic vs Grafana cliffs', note: 'comparing seat cliffs with log and metric cliffs' },
      { path: '/ci-observability-cost-gate/', label: 'CI/CD observability cost gate', note: 'automated offline check for the 5-seat Standard cap' }
    ]),
    faqSection(faq),
    sourceSection(schema, pro.refs)
  ];

  return {
    path: '/new-relic-full-user-pricing/',
    title: `New Relic full user pricing: ${usd(atCap.total)} for ${cap}, ${usd(annual.total)} for ${over}`,
    description: `New Relic Standard stops at ${cap} full users (${usd(atCap.total)} a month). ${over} full users need Pro, from ${usd(annual.total)}. ${cap} full plus 1 core costs ${usd(withCore.total)}.`,
    summary: `${cap} Standard full users ${usd(atCap.total)}; a ${ordinal(over)} requires Pro at ${usd(annual.total)} annual / ${usd(monthly.total)} monthly / ${usd(payg.total)} pay-as-you-go; ${cap} full + 1 core ${usd(withCore.total)}; users billed at their highest type in the UTC calendar month`,
    faq,
    bodyHtml: sheet({
      schema,
      h1: `New Relic’s ${ordinal(over)} full user moves the bill from ${usd(atCap.total)} to ${usd(annual.total)}`,
      deck: `Standard edition stops at ${cap} full platform users. One more means moving all ${over} to Pro. If the extra person can work with a core seat, the bill is ${usd(withCore.total)} instead.`,
      figure: figure({
        kicker: `${over} full users on Pro annual, compared with ${cap} on Standard`,
        ratio,
        rows: [
          figureRow({
            label: `${over} full users, Pro annual`,
            amount: usd(annual.total),
            red: true,
            barHtml: bar({
              ink: Number(atCap.total.toFixed(2)),
              over: Number(step.toFixed(2)),
              max,
              hatchId: 'hatch-topic'
            }),
            foot: `${usd(step)} a month more than ${cap} full users on Standard`
          }),
          figureRow({
            label: `${cap} full + 1 core, Standard`,
            amount: usd(withCore.total),
            barHtml: bar({ ink: Number(withCore.total.toFixed(2)), max }),
            foot: `${usd(coreSeat)} for the core seat, with fewer permissions`
          }),
          figureRow({
            label: `${cap} full users, Standard`,
            amount: usd(atCap.total),
            barHtml: bar({ ink: Number(atCap.total.toFixed(2)), max }),
            foot: 'The most full users this edition allows'
          })
        ]
      }),
      sections
    })
  };
}

/* ---------- c) MCP server and CLI ---------- */

export function mcpConfigs({ pkg, serverJson }) {
  const dist = serverJson.packages.find((p) => p.registryType === 'npm');
  const args = ['-y', `${dist.identifier}@${pkg.version}`, ...dist.packageArguments.map((a) => a.value)];
  const json = (command, list) => JSON.stringify({ mcpServers: { [pkg.name]: { command, args: list } } }, null, 2);
  const local = [`/absolute/path/to/${pkg.name}/${pkg.bin[pkg.name].replace(/^\.\//, '')}`, 'mcp'];
  return {
    npx: json(dist.runtimeHint, args),
    local: json('node', local),
    codex: `[mcp_servers.${pkg.name}]\ncommand = ${JSON.stringify(dist.runtimeHint)}\nargs = [${args.map((a) => JSON.stringify(a)).join(', ')}]`,
    codexCli: `codex mcp add ${pkg.name} -- ${dist.runtimeHint} ${args.join(' ')}`
  };
}

function mcpPage(schema, { pkg, serverJson, mcp }) {
  const { sync, payload, ratio } = logFacts(schema);
  const cfg = mcpConfigs({ pkg, serverJson });
  const repoUrl = pkg.repository.url.replace(/^git\+/, '').replace(/\.git$/, '');
  const npmUrl = `https://www.npmjs.com/package/${pkg.name}`;
  const deps = Object.keys(pkg.dependencies || {}).length;
  const tools = mcp.tools;
  const readOnly = tools.every((t) => t.annotations?.readOnlyHint === true && t.annotations?.openWorldHint === false);
  if (!readOnly) throw new Error('Topic page states that every MCP tool is read-only and closed-world');
  if (mcp.networkReferences !== 0) throw new Error('Topic page states that shipped source has no network calls');

  const call = {
    name: 'audit_log_overage',
    arguments: {
      baselineGb: Number(sync.scenario.ingestedGB),
      baselineEventsM: Number(sync.scenario.indexedM),
      commitM: Number(sync.scenario.committedM),
      queryGb: Number(sync.scenario.queryGB),
      spikeHours: Number(sync.scenario.spikeWindowHours),
      spikeMultiplier: Number(sync.scenario.spikeFactor),
      spikeMode: sync.scenario.spikeMode
    }
  };
  const full = mcp.call(call.name, call.arguments);
  const excerpt = {
    schemaVersion: full.schemaVersion,
    pricingVerifiedAt: full.pricingVerifiedAt,
    offline: full.offline,
    datadogDivergence: Object.fromEntries(
      ['extraGb', 'syncDeltaUSD', 'syncIndexOverageDeltaUSD', 'payloadDeltaUSD', 'syncVsPayloadRatio'].map((k) => [
        k,
        full.datadogDivergence[k]
      ])
    )
  };

  const faq = [
    {
      name: 'Does the MCP server need an API key or an account?',
      answer: `No. It reads a price file that ships inside the package and does arithmetic on the numbers your assistant passes in. It has no login, no key and no access to your Datadog, New Relic or Grafana account.`
    },
    {
      name: 'Does it send my log volumes anywhere?',
      answer:
        'The server process makes no network calls. It reads requests on standard input and writes answers on standard output. Your AI client may send the conversation to its own model provider, and that is outside this tool’s control.'
    },
    {
      name: 'Does it work with no internet connection?',
      answer:
        'Yes, once the files are on your machine. The npx form may contact the npm registry to fetch or check the package when it starts. To avoid that, run it from a source checkout with node.'
    },
    {
      name: 'How does it know current prices?',
      answer: `It does not look them up. Version ${pkg.version} carries rate card ${schema.revision}, checked against vendor pages on ${schema.verifiedAt}. Every answer includes both values, so an old copy is easy to recognize.`
    },
    {
      name: 'Can it read my invoices or usage exports?',
      answer:
        'No. The tools accept a few numbers, such as gigabytes, events and seats. They do not open files, parse invoices or connect to vendor APIs.'
    }
  ];

  const toolRows = tools.map((t) => ({
    cells: [
      { html: `<code>${esc(t.name).replaceAll('_', '_<wbr>')}</code>`, cls: 'row-key' },
      { html: esc(t.description) },
      {
        html: `<span>${Object.keys(t.inputSchema.properties)
          .map((k) => `<code>${esc(k)}</code>`)
          .join(', ')}</span>`
      }
    ]
  }));

  const sections = [
    section({
      id: 'configure',
      title: 'Add it to your client',
      meta: `${pkg.name} ${pkg.version}, Node ${pkg.engines.node}`,
      body: `<h3 class="topic-h3">Claude Desktop and Cursor</h3>
          ${prose(
            'Both use the same JSON. In Claude Desktop, open Settings, then Developer, then Edit Config. In Cursor, put it in ~/.cursor/mcp.json, or in .cursor/mcp.json inside one project. Merge it with any servers you already have, then restart the client.'
          )}
          ${code(cfg.npx, 'JSON configuration for Claude Desktop and Cursor')}
          <h3 class="topic-h3">Codex</h3>
          ${prose('Codex keeps its settings in TOML, not JSON. Add this to ~/.codex/config.toml:')}
          ${code(cfg.codex, 'TOML configuration for Codex')}
          ${prose('Or let the Codex CLI write it for you:')}
          ${code(cfg.codexCli, 'Codex command')}
          <h3 class="topic-h3">From a source checkout</h3>
          ${prose(
            'This form never contacts the npm registry. Clone the repository and point the client at the file. There is no install step because there is nothing to install.'
          )}
          ${code(cfg.local, 'JSON configuration for a source checkout')}`
    }),
    section({
      id: 'tools',
      title: `${count(tools.length, 'tool')}, all read-only`,
      meta: `Read from the server when this page was built`,
      body: `${table(
        'MCP tools',
        [{ text: 'Tool' }, { text: 'Description sent to the client' }, { text: 'Inputs' }],
        toolRows,
        'ref-table is-prose topic-tools'
      )}
          <p class="readout-note">${esc(`Transport is ${serverJson.packages[0].transport.type}. Supported protocol versions: ${listOf(mcp.protocolVersions)}. Registry name: ${serverJson.name}.`)}</p>`
    }),
    section({
      id: 'example',
      title: 'A question and the answer it returns',
      body: `${prose(
        `Ask your assistant: “We index ${sync.scenario.indexedM} million events a month. What does a ${sync.scenario.spikeWindowHours}-hour, ${sync.scenario.spikeFactor}x retry storm add to the Datadog bill?” The client sends this call:`
      )}
          ${code(JSON.stringify(call, null, 2), 'Example tool call')}
          ${prose('The server returns a longer document. These fields are copied from its real output:')}
          ${code(JSON.stringify(excerpt, null, 2), 'Excerpt of the tool result')}
          ${prose(
            `That is ${usd(sync.dd.delta)} for more lines against ${usd(payload.dd.delta)} for longer lines, or ${ratio} as much.`
          )}
          ${actions(deepLink(fragmentFor(schema, sync.scenario), 'Open the same case in the simulator', true))}`
    }),
    section({
      id: 'cli',
      title: 'The same engine on the command line',
      body: `${prose('The package is also a normal command-line program. Add --json to any of these for structured output.')}
          ${code(
            [
              `npx ${pkg.name} audit --scenario 01`,
              `npx ${pkg.name} drill new-relic --full-users 6`,
              `npx ${pkg.name} drill grafana --active-series 8000 --scrape-interval 15`,
              `npx ${pkg.name} schemas --json`
            ].join('\n'),
            'CLI commands'
          )}`
    }),
    section({
      id: 'verify-offline',
      title: 'Check the offline claim yourself',
      body: `${prose(
        `The package has ${count(deps, 'runtime dependency', 'runtime dependencies')}, so the code to read is the code in the repository. When this page was built, a scan of the ${mcp.scannedFiles} JavaScript files that ship in the package found ${mcp.networkReferences} uses of fetch, WebSocket, XMLHttpRequest or Node’s network modules. From a checkout, this search should print nothing:`
      )}
          ${code(`grep -rnE "${NETWORK_PATTERN_SOURCE}" ${mcp.scannedRoots.join(' ')}`, 'Search for network calls')}
          ${prose('Then turn off your network and ask the server for its tool list:')}
          ${code(
            `printf '%s\\n' '{"jsonrpc":"2.0","id":1,"method":"tools/list"}' | node ${pkg.bin[pkg.name].replace(/^\.\//, '')} mcp`,
            'Offline check'
          )}
          <ul class="topic-list"><li>${external(repoUrl, 'Source code on GitHub')}</li><li>${external(npmUrl, 'Package page on npm')}</li></ul>`
    }),
    scopeSection([
      'Estimates come from public list prices. The server cannot see your contract, discounts or real usage.',
      'It compares three 30-day log plans and has separate drills for New Relic seats and Grafana Cloud metrics. Other vendors are listed as references or excluded.',
      'The price file changes only when you update the package. The server does not warn you that a newer version exists.',
      'It speaks MCP over standard input and output only. There is no hosted endpoint.'
    ]),
    relatedSection([
      { path: '/ci-observability-cost-gate/', label: 'CI/CD observability cost gate', note: 'offline PR checks using integer cents and exit codes 0/2' },
      { path: '/observability-bill-audit-checklist/', label: '12-scenario bill audit checklist', note: 'all 12 built-in CLI scenarios in one ledger' },
      { path: '/pricing-changes/', label: 'Rate card revisions', note: 'schema revision and SHA-256 digests bundled inside the package' }
    ]),
    faqSection(faq)
  ];

  return {
    path: '/observability-cost-mcp-server/',
    title: 'Observability cost MCP server: local, offline, no API key',
    description: `A local MCP server and CLI that price log spikes, New Relic seats and Grafana metrics from public list prices. ${count(tools.length, 'read-only tool')}, no API key, no telemetry.`,
    summary: `local stdio server ${pkg.name} ${pkg.version} with ${count(tools.length, 'read-only tool')}; configuration for Claude Desktop, Cursor and Codex; how to verify that it makes no network calls`,
    faq,
    bodyHtml: sheet({
      schema,
      h1: 'An observability cost MCP server that runs on your own machine',
      deck: `It lets an AI assistant work out log, seat and metric costs with exact arithmetic instead of guessing. It has ${count(tools.length, 'read-only tool')}, needs no API key, and sends no telemetry.`,
      sections
    })
  };
}

// Shared by the build-time scan and by the command printed on the page.
export const NETWORK_PATTERN_SOURCE =
  'fetch\\(|WebSocket|XMLHttpRequest|node:(http|https|http2|net|tls|dgram|dns)';

/* ---------- d) Rate card revisions ---------- */

// Unknown change types count as price changes, so the page can overstate but never hide one.
const isPriceChange = (entry) => !/verification|source|digest|evidence/i.test(entry.changeType);

function changesPage(schema) {
  const log = schema.revisionLog;
  const baseline = log.find((r) => r.changeType === 'initial_verification') || log[0];
  const changes = log.filter((r) => r !== baseline && isPriceChange(r)).length;
  const sources = Object.values(schema.sources);
  const vendors = new Set(sources.map((s) => s.vendor)).size;
  const hashed = sources.filter((s) => /^sha256:[0-9a-f]{64}$/.test(s.contentDigest)).length;
  const changeText = count(changes, 'vendor price change');
  const headline = `Checked ${schema.verifiedAt} · ${changeText} since baseline`;

  const digestNote =
    hashed === sources.length
      ? 'Each digest is the SHA-256 recorded for that source when it was checked. A different digest on a later check means the page has to be read again.'
      : hashed === 0
        ? 'The digest column currently holds a label that names the capture we checked. It is not a cryptographic hash, so it identifies the evidence but does not prove its contents.'
        : `${hashed} of ${sources.length} digests are SHA-256 values recorded when the source was checked. The others are labels that name the capture and are not cryptographic hashes.`;

  const faq = [
    {
      name: 'Have any of these vendors changed prices since the baseline?',
      answer:
        changes === 0
          ? `None that we have recorded. The baseline was taken on ${baseline.verifiedAt} and the rate card was last checked on ${schema.verifiedAt}. A change made after that date would not appear here yet.`
          : `Yes. The log records ${changeText} since the baseline of ${baseline.verifiedAt}. The rate card was last checked on ${schema.verifiedAt}.`
    },
    {
      name: 'How often are the prices checked?',
      answer:
        'There is no fixed schedule that we promise. Each source in the table shows the date it was last checked, and that date is the one to rely on.'
    },
    {
      name: 'What happens when a vendor changes a price?',
      answer:
        'The rate card gets a new revision and a new row in the log. Links made with an older revision are rejected with a message instead of silently using different prices.'
    },
    {
      name: 'How do I report a price that looks wrong?',
      answer: `Email ${SITE.contactEmail} with the official page and the rate you expected. Please do not send invoices or account identifiers.`
    }
  ];

  const logRows = log.map((r) => ({
    cells: [
      { html: esc(r.revision), cls: 'row-key mono' },
      { html: esc(r.verifiedAt), cls: 'mono' },
      { html: esc(r.vendorEffectiveAt || 'Not stated by vendor') },
      { html: esc(r === baseline ? 'Baseline' : isPriceChange(r) ? 'Price change' : 'Source check') },
      { html: esc(r.summary) }
    ]
  }));
  const sourceRows = sources.map((s) => ({
    cells: [
      { html: esc(s.vendor), cls: 'row-key' },
      { html: `${esc(s.section)}<br>${external(s.url, s.url)}`, cls: 'topic-url' },
      { html: esc(s.checkedAt), cls: 'mono' },
      { html: `<code class="topic-digest">${esc(s.contentDigest)}</code>` }
    ]
  }));

  const sections = [
    section({
      id: 'log',
      title: 'Revision log',
      meta: `Current revision ${schema.revision}`,
      body: `${table(
        'Rate card revision log',
        [{ text: 'Revision' }, { text: 'Checked' }, { text: 'Vendor effective date' }, { text: 'Type' }, { text: 'What was recorded' }],
        logRows,
        'ref-table is-prose'
      )}`
    }),
    section({
      id: 'audit-table',
      title: `${count(sources.length, 'official source')} from ${count(vendors, 'vendor')}`,
      meta: 'The page behind each rate, when it was last checked, and its recorded digest',
      body: `${prose(digestNote)}
          ${table(
            'Official sources and recorded digests',
            [{ text: 'Vendor' }, { text: 'Source' }, { text: 'Checked' }, { text: 'Recorded digest' }],
            sourceRows,
            'ref-table is-prose topic-audit'
          )}
          ${actions(deepLink('/pricing-schemas.json', 'Open the rate card as JSON'), deepLink('/methodology/', 'Read the methodology'))}`
    }),
    scopeSection([
      'This log covers only the sources in the table. A vendor can change other prices without an entry here.',
      'It records changes to public list prices. It cannot see changes to private contracts.',
      `Dates are when we checked a page. When a vendor does not state an effective date, we say so and do not estimate one.`,
      'Some sources are listed because we decided not to compare that vendor in dollars. The methodology page gives the reason for each.'
    ]),
    relatedSection([
      { path: '/why-honeycomb-axiom-clickhouse-are-excluded/', label: 'Excluded and deferred vendors', note: 'why Honeycomb, Axiom, ClickHouse, and Better Stack retention have no 30d total' },
      { path: '/observability-bill-audit-checklist/', label: '12-scenario bill audit checklist', note: 'all 12 benchmarks generated from this rate card' },
      { path: '/observability-cost-mcp-server/', label: 'MCP server and CLI', note: 'offline tools carrying this exact rate card revision' }
    ]),
    faqSection(faq)
  ];

  return {
    path: '/pricing-changes/',
    title: 'Observability pricing changes: dated rate card revision log',
    description: `${headline}. Dated log of the public list prices behind this simulator, with all ${sources.length} official sources and the date each was checked.`,
    summary: `${headline}; revision ${schema.revision}; ${sources.length} official sources with check dates and recorded digests`,
    faq,
    bodyHtml: sheet({
      schema,
      h1: 'Public rate card revision log',
      deck: 'Every price in the simulator comes from a public vendor page. This is the record of when each page was checked and what changed.',
      figure: `<p class="topic-status">${esc(headline)}</p>`,
      sections
    })
  };
}

/* ---------- Assembly ---------- */

function topicJsonLd(schema, page, baseGraph) {
  const url = `${SITE.origin}${page.path}`;
  const graph = {
    '@context': 'https://schema.org',
    '@graph': [
      ...baseGraph,
      {
        '@type': 'WebPage',
        '@id': `${url}#page`,
        url,
        name: page.title,
        description: page.description,
        inLanguage: 'en',
        dateModified: schema.verifiedAt,
        isPartOf: { '@id': `${SITE.origin}/#website` },
        publisher: { '@id': `${SITE.origin}/#org` }
      },
      {
        '@type': 'FAQPage',
        '@id': `${url}#faq`,
        inLanguage: 'en',
        mainEntity: page.faq.map((f) => ({
          '@type': 'Question',
          name: f.name,
          acceptedAnswer: { '@type': 'Answer', text: f.answer }
        }))
      }
    ]
  };
  return JSON.stringify(graph).replace(/</g, '\\u003c');
}

export function buildTopicPages({ schema, pkg, serverJson, mcp, baseGraph }) {
  if (pkg.version !== serverJson.version) throw new Error('package.json and server.json versions differ');
  const pages = [
    datadogPage(schema),
    newRelicPage(schema),
    mcpPage(schema, { pkg, serverJson, mcp }),
    changesPage(schema),
    ...buildComparisonPages(schema),
    ...buildExtraComparisonPages(schema),
    ...buildCliffPages(schema),
    ...buildAuditPages(schema, { pkg }),
    ...buildScenarioPages(schema),
    ...buildFinopsPages(schema, { pkg, mcp }),
    ...buildMechanicsPages(schema)
  ];
  return pages.map((page) => ({ ...page, jsonLd: topicJsonLd(schema, page, baseGraph) }));
}
