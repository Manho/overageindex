// Four operational incident-spike, seat-audit, 12-scenario renewal checklist, and CI/CD cost gate pages.
// Every number, JSON excerpt, and CLI threshold is computed directly from pricing-schemas.json via src/engine/* & src/cli/shared.mjs.

import { simulateHotLogs } from '../engine/core.mjs';
import { Rat } from '../engine/decimal.mjs';
import {
  evaluateBetterStackRegional,
  evaluateGrafanaDpm,
  evaluateNewRelicSeats
} from '../engine/drills.mjs';
import {
  runAudit,
  runDrillGrafana,
  runDrillNewRelic
} from '../cli/shared.mjs';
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

/* ---------- 12) Log Spike Incident Cost ---------- */

function logSpikeIncidentPage(schema) {
  const base = WORKLOAD_SCENARIOS[3]; // 300 GB / 300M / C=300M / Q=3000

  const matrixSpecs = [
    { label: '6h × 5x brief burst', hours: '6', factor: '5' },
    { label: '24h × 2x elevated traffic', hours: '24', factor: '2' },
    { label: '24h × 5x retry storm (Scenario 01/02)', hours: '24', factor: '5' },
    { label: '24h × 10x severe outage loop', hours: '24', factor: '10' },
    { label: '72h × 5x weekend loop (Scenario 03)', hours: '72', factor: '5' }
  ].map((sp) => {
    const scSync = { ...base, spikeWindowHours: sp.hours, spikeFactor: sp.factor, spikeMode: 'sync' };
    const scPay = { ...base, spikeWindowHours: sp.hours, spikeFactor: sp.factor, spikeMode: 'payload' };
    const sSync = simulateHotLogs(schema, scSync);
    const sPay = simulateHotLogs(schema, scPay);
    return {
      ...sp,
      scSync,
      scPay,
      extraGB: sSync.expanded.delta.extraGB,
      extraM: sSync.expanded.delta.extraIndexedM,
      ddSync: simVendor(sSync, 'Datadog'),
      ddPay: simVendor(sPay, 'Datadog'),
      oo: simVendor(sSync, 'OpenObserve'),
      sz: simVendor(sSync, 'SigNoz')
    };
  });

  const fleetCases = [
    { label: 'Early team (80 GB / 80M, C=80M)', sc: WORKLOAD_SCENARIOS[4] },
    { label: 'Mid-size service (300 GB / 300M, C=300M)', sc: WORKLOAD_SCENARIOS[0] },
    { label: 'High-volume fleet (2,400 GB / 2,400M, C=2,000M)', sc: WORKLOAD_SCENARIOS[11] }
  ].map((c) => {
    const sim = simulateHotLogs(schema, c.sc);
    return {
      ...c,
      sim,
      dd: simVendor(sim, 'Datadog'),
      oo: simVendor(sim, 'OpenObserve'),
      sz: simVendor(sim, 'SigNoz')
    };
  });

  const s24 = matrixSpecs[2];
  const s72 = matrixSpecs[4];
  const s10x = matrixSpecs[3];
  const ratio = timesRatio(s24.ddSync.delta, s24.ddPay.delta);

  const faq = [
    {
      name: 'How is an incident log spike translated into monthly extra gigabytes?',
      answer: `In a 30-day (720-hour) billing period, a spike of multiplier M lasting H hours adds baseline × (M − 1) × H / 720. For 300 GB at 5x for 24 hours, that adds exactly ${qty(s24.extraGB)} GB (300 × 4 × 24 / 720).`
    },
    {
      name: 'Why does a 24-hour 10x outage add more than double a 24-hour 5x outage?',
      answer: `Because the excess multiplier above normal traffic is (M − 1). A 5x spike adds 4x baseline traffic (${qty(s24.extraGB)} GB, ${signed(s24.ddSync.delta)} on Datadog sync), while a 10x spike adds 9x baseline traffic (${qty(s10x.extraGB)} GB, ${signed(s10x.ddSync.delta)} on Datadog sync) — 2.25x as much extra volume.`
    },
    {
      name: 'What is the difference between a sync spike and a payload spike?',
      answer: `A sync spike emits more log lines (such as a retry storm or crash loop), increasing both GB and indexed events. A payload spike makes existing lines longer (such as logging full JSON request bodies), increasing GB while leaving event count unchanged. On Datadog, 24h 5x adds ${usd(s24.ddSync.delta)} in sync mode vs ${usd(s24.ddPay.delta)} in payload mode (${ratio}).`
    },
    {
      name: 'How much does a 72-hour weekend retry loop add across all three plans?',
      answer: `On the 300 GB / 300M baseline, a 72-hour 5x loop adds ${qty(s72.extraGB)} GB and ${qty(s72.extraM)}M events: Datadog adds ${usd(s72.ddSync.delta)} (${usd(s72.ddSync.indexOverageDelta)} index overage), OpenObserve adds ${usd(s72.oo.delta)}, and SigNoz adds ${usd(s72.sz.delta)}.`
    }
  ];

  const matrixRows = matrixSpecs.map((m) => ({
    cls: m.hours === '24' && m.factor === '5' ? 'is-cross' : '',
    cells: [
      { html: `<a href="${esc(fragmentFor(schema, m.scSync))}">${esc(m.label)}</a>`, cls: 'row-key' },
      { html: escText(`${qty(m.extraGB)} GB`) },
      { html: esc(signed(m.ddPay.delta)) },
      { html: esc(signed(m.ddSync.delta)), cls: 'is-red' },
      { html: esc(signed(m.oo.delta)) },
      { html: esc(signed(m.sz.delta)) }
    ]
  }));

  const scaleRows = fleetCases.map((c) => ({
    cells: [
      { html: `<a href="${esc(fragmentFor(schema, c.sc))}">${esc(c.label)}</a>`, cls: 'row-key' },
      { html: escText(`${qty(c.sim.expanded.delta.extraGB)} GB`) },
      { html: esc(signed(c.dd.delta)), cls: 'is-red' },
      { html: esc(signed(c.oo.delta)) },
      { html: esc(signed(c.sz.delta)) }
    ]
  }));

  const maxFig = Number(s72.ddSync.delta.toFixed(2));
  const sections = [
    section({
      id: 'spike-matrix',
      title: 'Duration and multiplier matrix on a 300 GB / 300M baseline',
      meta: '30-day (720-hour) month · Datadog C=300M · OpenObserve steady Q=3,000 GB',
      body: `${prose(
        `Every incident adds baseline × (factor − 1) × (hours / 720) to the monthly bill. On volume-only plans (OpenObserve and SigNoz), sync and payload spikes cost the exact same amount. On Datadog, sync spikes trigger on-demand index overage above the locked commitment, multiplying the increase by ${ratio}.`
      )}
          ${table(
            'Log spike cost matrix across durations and multipliers',
            [
              { text: 'Incident profile' },
              { text: 'Extra volume', num: true },
              { text: 'Datadog (payload)', num: true },
              { text: 'Datadog (sync)', num: true },
              { text: 'OpenObserve', num: true },
              { text: 'SigNoz Teams', num: true }
            ],
            matrixRows
          )}
          ${actions(
            deepLink(fragmentFor(schema, WORKLOAD_SCENARIOS[2]), 'Open 72h weekend loop in simulator', true),
            deepLink(fragmentFor(schema, s10x.scSync), 'Open 24h 10x severe outage')
          )}`
    }),
    section({
      id: 'fleet-scale',
      title: 'Same 24-hour 5x retry storm across three company sizes',
      body: `${prose(
        `A 24-hour 5x retry storm adds 13.33% to monthly volume. At 80 GB, SigNoz absorbs the spike completely under its minimum spend floor (${signed(fleetCases[0].sz.delta)}). At 2,400 GB, the same 24-hour loop adds ${usd(fleetCases[2].dd.delta)} on Datadog, ${usd(fleetCases[2].oo.delta)} on OpenObserve, and ${usd(fleetCases[2].sz.delta)} on SigNoz.`
      )}
          ${table(
            '24h 5x retry storm impact across three fleet sizes',
            [
              { text: 'Workload scale' },
              { text: 'Extra volume', num: true },
              { text: 'Datadog delta', num: true },
              { text: 'OpenObserve delta', num: true },
              { text: 'SigNoz delta', num: true }
            ],
            scaleRows
          )}`
    }),
    scopeSection([
      'Models 30-day (720-hour) hot logs with 100% of events indexed; sampling, log-pipeline drop filters, and rate-limiting circuit breakers are modeled only via reduced input volume.',
      'OpenObserve columns hold query scan constant across the incident unless incidentQueryGB is explicitly overridden.',
      'Public US direct list prices only; negotiated vendor overage forgiveness or one-time billing credits are excluded.'
    ]),
    relatedSection([
      { path: '/datadog-log-indexing-cost/', label: 'Datadog log indexing cost', note: 'line-by-line invoice split for sync vs payload spikes' },
      { path: '/datadog-log-commitment-overage/', label: 'Datadog commitment sizing', note: 'why over-committing to absorb spikes backfires' },
      { path: '/openobserve-query-scan-pricing/', label: 'OpenObserve query scan pricing', note: 'what happens when outage debugging multiplies query scans' },
      { path: '/observability-bill-audit-checklist/', label: '12-scenario bill audit checklist', note: 'full ledger of all 12 built-in benchmark scenarios' }
    ]),
    faqSection(faq),
    sourceSection(schema, ['DD_LIST', 'DD_LOG_BILLING', 'OO_PRICING', 'OO_MODELS', 'SZ_PRICING'])
  ];

  return {
    path: '/log-spike-incident-cost/',
    title: `Log spike incident cost: ${signed(s24.ddPay.delta)} payload vs ${signed(s24.ddSync.delta)} retry storm vs ${signed(s72.ddSync.delta)} weekend loop`,
    description: `Exact 30-day bill impact of 6h, 24h, and 72h log spikes (2x, 5x, 10x) across Datadog Standard Logs, OpenObserve Cloud, and SigNoz Teams — comparing retry storms against payload bloat.`,
    summary: `300 GB baseline spike deltas: 24h 5x Datadog ${signed(s24.ddPay.delta)} payload vs ${signed(s24.ddSync.delta)} sync (${ratio}), OpenObserve ${signed(s24.oo.delta)}, SigNoz ${signed(s24.sz.delta)}; 72h 5x Datadog ${signed(s72.ddSync.delta)}; 24h 10x Datadog ${signed(s10x.ddSync.delta)}`,
    faq,
    bodyHtml: sheet({
      schema,
      h1: `Log spike incident cost: retry storms, payload bloat, and 72-hour weekend loops`,
      deck: `A 24-hour 5x burst adds ${qty(s24.extraGB)} GB on a 300 GB baseline. That costs ${usd(s24.ddPay.delta)} on Datadog if lines grew longer, ${usd(s24.ddSync.delta)} if a retry storm multiplied events, and ${usd(s72.ddSync.delta)} if the loop ran all weekend.`,
      figure: figure({
        kicker: `Datadog bill increase on 300 GB / 300M baseline across incident shapes`,
        ratio: timesRatio(s72.ddSync.delta, s24.ddSync.delta),
        rows: [
          figureRow({
            label: '72h × 5x weekend loop (sync, +120 GB)',
            amount: signed(s72.ddSync.delta),
            red: true,
            barHtml: bar({ ink: Number(s72.ddSync.delta.sub(s72.ddSync.indexOverageDelta).toFixed(2)), over: Number(s72.ddSync.indexOverageDelta.toFixed(2)), max: maxFig, hatchId: 'hatch-sp-72' }),
            foot: `${usd(s72.ddSync.indexOverageDelta)} index overage on +${qty(s72.extraM)}M events`
          }),
          figureRow({
            label: '24h × 10x severe outage (sync, +90 GB)',
            amount: signed(s10x.ddSync.delta),
            red: true,
            barHtml: bar({ ink: Number(s10x.ddSync.delta.sub(s10x.ddSync.indexOverageDelta).toFixed(2)), over: Number(s10x.ddSync.indexOverageDelta.toFixed(2)), max: maxFig, hatchId: 'hatch-sp-10x' }),
            foot: `${usd(s10x.ddSync.indexOverageDelta)} index overage on +${qty(s10x.extraM)}M events`
          }),
          figureRow({
            label: '24h × 5x retry storm (sync, +40 GB)',
            amount: signed(s24.ddSync.delta),
            red: true,
            barHtml: bar({ ink: Number(s24.ddPay.delta.toFixed(2)), over: Number(s24.ddSync.indexOverageDelta.toFixed(2)), max: maxFig, hatchId: 'hatch-sp-24' }),
            foot: `${usd(s24.ddSync.indexOverageDelta)} index overage vs ${usd(s24.ddPay.delta)} for payload bloat`
          })
        ]
      }),
      sections
    })
  };
}

/* ---------- 13) New Relic Seat Audit Checklist ---------- */

function newRelicSeatAuditPage(schema) {
  const cap = schema.drills.newRelicSeats.standard.maxFullUsers;
  const over = cap + 1;
  const stdAtCap = evaluateNewRelicSeats(schema, { edition: 'standard', fullUsers: cap, coreUsers: 0 });
  const coreRate = Rat.from(schema.drills.newRelicSeats.standard.coreUserUSD);
  const nrExcluded = schema.coverageBoundaries.find((b) => b.vendor === 'New Relic').excluded;

  const teamSizes = [over, cap + 3, cap + 5, cap + 10, cap + 15].map((totalUsers) => {
    const coreUsers = totalUsers - cap;
    const stdHybrid = evaluateNewRelicSeats(schema, { edition: 'standard', fullUsers: cap, coreUsers });
    const proAll = evaluateNewRelicSeats(schema, { edition: 'pro', fullUsers: totalUsers, coreUsers: 0 });
    const proAnn = proAll.proOptions.annualMonthlyEquiv.total;
    const proMo = proAll.proOptions.monthlyBilling.total;
    const proPayg = proAll.proOptions.payAsYouGo.total;
    const monthlySaved = proAnn.sub(stdHybrid.total);
    const annualSaved = monthlySaved.mul(Rat.from(12));
    return { totalUsers, coreUsers, stdHybrid, proAnn, proMo, proPayg, monthlySaved, annualSaved };
  });

  const tFirst = teamSizes[0];
  const tMid = teamSizes[2];
  const tLast = teamSizes[4];
  const ratioMid = timesRatio(tMid.proAnn, tMid.stdHybrid.total);
  const link = (nrEdition, nrFull, nrCore) =>
    fragmentFor(schema, WORKLOAD_SCENARIOS[0], { drill: 'newrelic', nrEdition, nrFull, nrCore });

  const faq = [
    {
      name: `How much does a ${tMid.totalUsers}-engineer team save on New Relic by using ${cap} Full + ${tMid.coreUsers} Core on Standard instead of ${tMid.totalUsers} Pro Full Users?`,
      answer: `On public list prices, ${cap} Full + ${tMid.coreUsers} Core seats on Standard total ${usd(tMid.stdHybrid.total)}/mo, whereas ${tMid.totalUsers} Full Users on Pro total ${usd(tMid.proAnn)}/mo (annual upfront), ${usd(tMid.proMo)}/mo (monthly), or ${usd(tMid.proPayg)}/mo (pay-as-you-go). Even against Pro annual, keeping ${tMid.coreUsers} Core seats saves ${usd(tMid.monthlySaved)}/mo (${usd(tMid.annualSaved)}/yr) before data ingest.`
    },
    {
      name: 'Why must a New Relic seat audit run before UTC midnight on the last day of the month?',
      answer: `New Relic bills each user once per UTC calendar month at the highest privilege level they held during that month. Granting a ${ordinal(over)} Full User even temporarily — or downgrading a user after 00:00 UTC on the 1st — counts toward that month’s peak.`
    },
    {
      name: `Can I mix ${cap} Standard Full Users and 1 Pro Full User on the same New Relic account?`,
      answer: `No. New Relic enforces a single edition per account. Exceeding ${cap} Full Users requires moving every Full User on the account to Pro.`
    },
    {
      name: 'What command checks our planned seat count offline before renewal?',
      answer: `Run npx overageindex drill new-relic --edition pro --full-users ${tMid.totalUsers} --json and npx overageindex drill new-relic --edition standard --full-users ${cap} --core-users ${tMid.coreUsers} --json.`
    }
  ];

  const rows = teamSizes.map((t) => ({
    cls: t.totalUsers === tMid.totalUsers ? 'is-cross' : '',
    cells: [
      { html: `<a href="${esc(link('standard', cap, t.coreUsers))}">${esc(`${t.totalUsers} engineers`)}</a>`, cls: 'row-key' },
      { html: esc(usd(t.stdHybrid.total)) },
      { html: esc(usd(t.proAnn)), cls: 'is-red' },
      { html: esc(usd(t.proMo)) },
      { html: esc(usd(t.proPayg)) },
      { html: esc(`${usd(t.monthlySaved)}/mo (${usd(t.annualSaved)}/yr)`) }
    ]
  }));

  const maxFig = Number(tMid.proPayg.toFixed(2));
  const sections = [
    section({
      id: 'scaling-table',
      title: `Team-size audit table: ${cap} Full + Core vs all-Full Pro (${tFirst.totalUsers} to ${tLast.totalUsers} seats)`,
      meta: `Standard caps at ${cap} Full Users (${usd(stdAtCap.total)}) · Core seat ${usd(coreRate)}/mo`,
      body: `${prose(
        `Before renewing or adding engineers to New Relic, separate users who actively configure APM alerts and full-platform capabilities from users who only view dashboards and query logs. Because Standard cannot mix with Pro, a single un-audited Full User above ${cap} reprices every seat on the account.`,
        `For a ${tMid.totalUsers}-engineer team, ${cap} Full + ${tMid.coreUsers} Core on Standard totals ${usd(tMid.stdHybrid.total)}/mo compared with ${usd(tMid.proAnn)}/mo on Pro annual (${ratioMid}) — a gap of ${usd(tMid.monthlySaved)}/mo (${usd(tMid.annualSaved)}/yr). At ${tLast.totalUsers} engineers, the gap widens to ${usd(tLast.monthlySaved)}/mo (${usd(tLast.annualSaved)}/yr).`
      )}
          ${table(
            'New Relic Standard hybrid vs Pro all-Full monthly seat totals',
            [
              { text: 'Team size' },
              { text: `Standard (${cap} Full + Core)`, num: true },
              { text: 'Pro annual (all Full)', num: true },
              { text: 'Pro monthly', num: true },
              { text: 'Pro pay-as-you-go', num: true },
              { text: 'Pro annual minus hybrid', num: true }
            ],
            rows
          )}
          ${actions(
            deepLink(link('standard', cap, tMid.coreUsers), `Open ${cap} Full + ${tMid.coreUsers} Core in simulator`, true),
            deepLink(link('pro', tMid.totalUsers, 0), `Open ${tMid.totalUsers} Pro Full Users`)
          )}`
    }),
    section({
      id: 'audit-steps',
      title: 'Four-step monthly UTC peak seat audit',
      body: `<ul class="topic-list">
            <li><strong>1. Inventory Full vs Core roles before month-end UTC:</strong> Export active user tiers at least 48 hours before 00:00 UTC on the 1st of the month so late-day timezone changes do not spill into next month’s UTC peak.</li>
            <li><strong>2. Check SSO / SCIM default role mapping:</strong> Make sure new hires provision as Basic ($0) or Core (${usd(coreRate)}/mo) by default, never Full User, so an onboarding batch cannot silently breach the ${cap}-seat Standard ceiling.</li>
            <li><strong>3. Compare Pro billing cadences explicitly:</strong> At ${over} Full Users, Pro varies from ${usd(tFirst.proAnn)}/mo (annual upfront) to ${usd(tFirst.proMo)}/mo (monthly) and ${usd(tFirst.proPayg)}/mo (pay-as-you-go) — a ${usd(tFirst.proPayg.sub(tFirst.proAnn))}/mo cadence spread.</li>
            <li><strong>4. Verify with the offline CLI before signing:</strong> Run the exact seat commands below and attach the JSON output to the renewal ticket.</li>
          </ul>
          ${code(
            [
              `npx overageindex drill new-relic --edition standard --full-users ${cap} --core-users ${tMid.coreUsers} --json`,
              `npx overageindex drill new-relic --edition pro --full-users ${tMid.totalUsers} --billing annual --json`
            ].join('\n'),
            'New Relic seat audit CLI commands'
          )}`
    }),
    scopeSection([
      `Models seat list prices only. Excluded per schema: ${nrExcluded}`,
      'Whether a Core seat covers a given engineer’s workflow depends on your permission requirements and is not evaluated here.',
      'Public US direct list prices only; Enterprise contracts and negotiated seat discounts are excluded.'
    ]),
    relatedSection([
      { path: '/new-relic-full-user-pricing/', label: 'New Relic full user pricing', note: `seat-by-seat progression from 1 to ${over} Full Users` },
      { path: '/datadog-vs-new-relic-vs-grafana-billing-cliffs/', label: 'Datadog vs New Relic vs Grafana cliffs', note: 'comparing seat cliffs against log and metric cliffs' },
      { path: '/ci-observability-cost-gate/', label: 'CI/CD observability cost gate', note: 'gate Terraform/SCIM seat count changes in CI' }
    ]),
    faqSection(faq),
    sourceSection(schema, stdAtCap.refs)
  ];

  return {
    path: '/new-relic-seat-audit-checklist/',
    title: `New Relic seat audit checklist: ${tMid.totalUsers} seats cost ${usd(tMid.stdHybrid.total)} hybrid vs ${usd(tMid.proAnn)} Pro`,
    description: `Pre-renewal New Relic seat audit guide for ${tFirst.totalUsers} to ${tLast.totalUsers} engineers: compare Standard (${cap} Full + Core) against Pro annual/monthly/PAYG and enforce UTC calendar-month peak billing checks.`,
    summary: `${tMid.totalUsers} engineers: ${cap} Full + ${tMid.coreUsers} Core Standard ${usd(tMid.stdHybrid.total)}/mo vs ${tMid.totalUsers} Pro Full ${usd(tMid.proAnn)} annual / ${usd(tMid.proMo)} monthly / ${usd(tMid.proPayg)} PAYG (${usd(tMid.annualSaved)}/yr spread); UTC monthly peak audit checklist`,
    faq,
    bodyHtml: sheet({
      schema,
      h1: `New Relic seat audit checklist: ${usd(tMid.stdHybrid.total)} hybrid vs ${usd(tMid.proAnn)} Pro for ${tMid.totalUsers} engineers`,
      deck: `One un-audited Full User above ${cap} moves every full seat on the account to Pro. For a ${tMid.totalUsers}-engineer team, separating ${cap} Full and ${tMid.coreUsers} Core seats saves ${usd(tMid.monthlySaved)}/mo (${usd(tMid.annualSaved)}/yr) compared with ${tMid.totalUsers} Pro annual seats.`,
      figure: figure({
        kicker: `${tMid.totalUsers} engineers on New Relic: Pro annual vs Standard ${cap} Full + ${tMid.coreUsers} Core`,
        ratio: ratioMid,
        rows: [
          figureRow({
            label: `${tMid.totalUsers} Full Users — Pro pay-as-you-go`,
            amount: `${usd(tMid.proPayg)}/mo`,
            red: true,
            barHtml: bar({ ink: Number(tMid.stdHybrid.total.toFixed(2)), over: Number(tMid.proPayg.sub(tMid.stdHybrid.total).toFixed(2)), max: maxFig, hatchId: 'hatch-nr-audit-payg' }),
            foot: `${usd(tMid.proPayg.sub(tMid.stdHybrid.total))}/mo above Standard hybrid`
          }),
          figureRow({
            label: `${tMid.totalUsers} Full Users — Pro annual upfront`,
            amount: `${usd(tMid.proAnn)}/mo`,
            red: true,
            barHtml: bar({ ink: Number(tMid.stdHybrid.total.toFixed(2)), over: Number(tMid.monthlySaved.toFixed(2)), max: maxFig, hatchId: 'hatch-nr-audit-ann' }),
            foot: `${usd(tMid.monthlySaved)}/mo (${usd(tMid.annualSaved)}/yr) above Standard hybrid`
          }),
          figureRow({
            label: `${cap} Full + ${tMid.coreUsers} Core — Standard edition`,
            amount: `${usd(tMid.stdHybrid.total)}/mo`,
            barHtml: bar({ ink: Number(tMid.stdHybrid.total.toFixed(2)), max: maxFig }),
            foot: `${usd(stdAtCap.total)} for ${cap} Full + ${usd(tMid.stdHybrid.coreTotal)} for ${tMid.coreUsers} Core`
          })
        ]
      }),
      sections
    })
  };
}

/* ---------- 14) Observability Renewal & Monthly Bill Audit Checklist (All 12 Scenarios) ---------- */

function billAuditChecklistPage(schema) {
  const scenarioRows = WORKLOAD_SCENARIOS.map((sc, idx) => {
    const num = String(idx + 1).padStart(2, '0');
    const sim = simulateHotLogs(schema, sc);
    const dd = simVendor(sim, 'Datadog');
    const oo = simVendor(sim, 'OpenObserve');
    const sz = simVendor(sim, 'SigNoz');
    return {
      num,
      sc,
      sim,
      dd,
      oo,
      sz,
      href: fragmentFor(schema, sc)
    };
  });

  const nrCap = schema.drills.newRelicSeats.standard.maxFullUsers;
  const nrOver = nrCap + 1;
  const nrAtCap = evaluateNewRelicSeats(schema, { edition: 'standard', fullUsers: nrCap, coreUsers: 0 });
  const nrAtCapCore = evaluateNewRelicSeats(schema, { edition: 'standard', fullUsers: nrCap, coreUsers: 1 });
  const nrOverPro = evaluateNewRelicSeats(schema, { edition: 'pro', fullUsers: nrOver, coreUsers: 0 });
  const gf15 = evaluateGrafanaDpm(schema, { activeSeries: '8000', scrapeIntervalSec: '15' });
  const bs303 = evaluateBetterStackRegional(schema, { ingestedGB: '303' });
  const bsUs = bs303.regions.find((r) => r.code === 'US');
  const bsEu = bs303.regions.find((r) => r.code === 'EU');
  const bsSg = bs303.regions.find((r) => r.code === 'SG');

  const s01 = scenarioRows[0];
  const s12 = scenarioRows[11];

  const faq = [
    {
      name: 'How are the 12 audit scenarios on this checklist computed?',
      answer: `Every row is calculated at build time from data/pricing-schemas.json (${schema.revision}, verified ${schema.verifiedAt}) using exact BigInt rational arithmetic. Clicking any row opens the browser simulator with identical inputs; running npx overageindex audit --scenario 01 (through 12) reproduces the exact same cents offline.`
    },
    {
      name: 'Why does Scenario 10 show Refused for OpenObserve?',
      answer: `Scenario 10 leaves query scan GB blank (unknown). Because OpenObserve bills query scans per GB, OverageIndex prints ingestion only and refuses the total rather than fabricating a zero-query bill.`
    },
    {
      name: 'What should a FinOps team verify before signing an annual observability renewal?',
      answer: `Verify four concrete inputs: (1) average bytes per log event and whether commitment matches steady indexed events without over-committing, (2) incident spike exposure over 24h and 72h loops, (3) monthly query scan GB if evaluating query-metered platforms, and (4) isolated seat caps (New Relic ${nrCap}-seat limit) and Prometheus scrape intervals (Grafana DPM).`
    }
  ];

  const ledgerRows = scenarioRows.map((r) => ({
    cells: [
      { html: `<a href="${esc(r.href)}">${esc(r.sc.label)}</a>`, cls: 'row-key' },
      { html: esc(`${usd(r.dd.incident.total)} (${signed(r.dd.delta)})`), cls: r.dd.indexOverageDelta.isZero() ? '' : 'is-red' },
      {
        html: r.oo.incident.total
          ? esc(`${usd(r.oo.incident.total)} (${signed(r.oo.delta)})`)
          : 'Refused (Q unknown)',
        cls: r.oo.incident.total ? '' : 'cell-refused'
      },
      { html: esc(`${usd(r.sz.incident.total)} (${signed(r.sz.delta)})`) }
    ]
  }));

  const drillRows = [
    {
      cells: [
        { html: '<a href="/new-relic-seat-audit-checklist/">New Relic Full User cap</a>', cls: 'row-key' },
        { html: esc(`${nrCap} Std → ${nrOver} Pro annual / ${nrCap} Full + 1 Core`) },
        { html: esc(`${usd(nrAtCap.total)} → ${usd(nrOverPro.proOptions.annualMonthlyEquiv.total)} (or ${usd(nrAtCapCore.total)} hybrid)`), cls: 'is-red' }
      ]
    },
    {
      cells: [
        { html: '<a href="/grafana-cloud-dpm-pricing/">Grafana Cloud scrape interval</a>', cls: 'row-key' },
        { html: '8,000 active series, 60s → 15s' },
        { html: esc(`${gf15.billableSeries.formatNumber(0)} billable (${usd(gf15.illustrativeFirstTierUSD)} illustrative excess)`), cls: 'is-red' }
      ]
    },
    {
      cells: [
        { html: '<a href="/better-stack-regional-log-pricing/">Better Stack regional ingest</a>', cls: 'row-key' },
        { html: esc(`303 GB (${qty(bs303.freeIngestGB)} GB free), EU / US / SG`) },
        { html: esc(`${usd(bsEu.ingestUSD)} / ${usd(bsUs.ingestUSD)} / ${usd(bsSg.ingestUSD)} (retention unverified)`) }
      ]
    }
  ];

  const sections = [
    section({
      id: 'twelve-scenarios',
      title: 'All 12 audited 30-day hot log scenarios',
      meta: `Rate card ${schema.revision} · incident month total (delta vs baseline)`,
      body: `${prose(
        `Before renewing a log contract or approving a migration estimate, benchmark your workload against all 12 audited scenarios below. They span retry storms, payload bloat, 72-hour weekend loops, small-account floors, query crossovers, unknown-query refusals, re-commitment flip points, and a 2,400 GB fleet.`
      )}
          ${table(
            'All 12 audited OverageIndex workload scenarios',
            [
              { text: 'Audited scenario' },
              { text: 'Datadog (30d)', num: true },
              { text: 'OpenObserve (30d)', num: true },
              { text: 'SigNoz Teams (30d)', num: true }
            ],
            ledgerRows
          )}
          ${actions(
            deepLink(s01.href, 'Open Scenario 01 in simulator', true),
            deepLink(s12.href, 'Open Scenario 12 (2,400 GB fleet)')
          )}`
    }),
    section({
      id: 'standalone-drills',
      title: 'Three standalone pre-renewal checks (outside log totals)',
      body: `${prose(
        `Run these three isolated checks separately from your 30-day log ledger so seat caps, metrics DPM, and regional residency fees do not surprise you after renewal.`
      )}
          ${table(
            'Standalone pre-renewal billing cliff checks',
            [{ text: 'Check' }, { text: 'Benchmark input' }, { text: 'Verified output', num: true }],
            drillRows,
            'ref-table is-prose'
          )}`
    }),
    section({
      id: 'offline-reproduce',
      title: 'Reproduce the entire audit sheet offline',
      body: `${prose(
        'Export a Markdown reconciliation table with full source links and verification metadata using the published CLI package:',
        'From a full repository clone, you can also run node scripts/recompute.mjs to print the full ledger verification table.'
      )}
          ${code(
            [
              'npx overageindex audit --scenario 01 --markdown',
              'npx overageindex audit --scenario 12 --json',
              'npx overageindex schemas --json',
              '# From a repository clone (not bundled in the npm package):',
              'node scripts/recompute.mjs'
            ].join('\n'),
            'Offline audit reproduction commands'
          )}`
    }),
    scopeSection([
      'Covers public US direct list prices verified on the date shown above; private enterprise discounts, committed spend credits, and taxes are excluded.',
      'Does not upload, parse, or ingest private vendor invoices or billing CSV exports.',
      'Honeycomb, Axiom, and ClickHouse Observability remain excluded from dollar totals per the documented coverage boundaries.'
    ]),
    relatedSection([
      { path: '/ci-observability-cost-gate/', label: 'CI/CD observability cost gate', note: 'turn these checks into automated pull-request assertions' },
      { path: '/log-spike-incident-cost/', label: 'Log spike incident cost', note: 'expanded duration and multiplier matrix' },
      { path: '/new-relic-seat-audit-checklist/', label: 'New Relic seat audit checklist', note: '6 to 20 seat scaling and UTC peak check' },
      { path: '/why-honeycomb-axiom-clickhouse-are-excluded/', label: 'Excluded and deferred vendors', note: 'documented boundaries for non-modeled vendors' }
    ]),
    faqSection(faq),
    sourceSection(schema, [
      'DD_LIST',
      'DD_LOG_BILLING',
      'OO_PRICING',
      'OO_MODELS',
      'SZ_PRICING',
      'NR_PRICING',
      'NR_USAGE_PLAN',
      'NR_USER_BILLING',
      'GF_PRICING',
      'GF_METRICS_DOCS',
      'BS_PRICING',
      'BS_API'
    ])
  ];

  return {
    path: '/observability-bill-audit-checklist/',
    title: `Observability bill audit checklist: all 12 verified scenarios (${schema.revision})`,
    description: `Complete pre-renewal observability bill audit checklist covering all 12 deterministic 30-day log scenarios plus New Relic seats, Grafana Cloud DPM, and Better Stack regional checks.`,
    summary: `All 12 audited 30d log scenarios (${s01.dd.incident.total.formatUSD()} to ${s12.dd.incident.total.formatUSD()} Datadog) plus New Relic ${nrCap}→${nrOver}, Grafana 60s→15s, and Better Stack regional checks; reproducible offline`,
    faq,
    bodyHtml: sheet({
      schema,
      h1: 'Observability bill audit checklist: 12 verified scenarios before renewal',
      deck: 'Every built-in benchmark in OverageIndex — from 80 GB floor absorption to 2,400 GB fleet retry storms, query crossovers, seat ceilings, and scrape-interval amplification — computed from one locked rate card.',
      figure: `<p class="topic-status">Rate card ${esc(schema.revision)} · 12 audited log scenarios · 3 standalone cliff drills · 100% offline reproducible</p>`,
      sections
    })
  };
}

/* ---------- 15) CI/CD Observability Cost Regression Gate ---------- */

function ciCostGatePage(schema, { pkg }) {
  const nrCap = schema.drills.newRelicSeats.standard.maxFullUsers;
  const nrOver = nrCap + 1;
  const audit01 = runAudit(schema, { scenario: '01' }).data;
  const auditUnknown = runAudit(schema, { scenario: '10' }).data;
  const nrOverStd = runDrillNewRelic(schema, { edition: 'standard', fullUsers: nrOver, coreUsers: 0 }).data;
  const gf15 = runDrillGrafana(schema, { activeSeries: '8000', scrapeIntervalSec: '15' }).data;

  const ddVendor = audit01.vendors.find((v) => v.vendor === 'Datadog');
  const ooUnknown = auditUnknown.vendors.find((v) => v.vendor === 'OpenObserve');

  const gateScript = [
    'set -euo pipefail',
    '',
    '# 1. Fail if Prometheus scrape_interval creates excess Grafana billable series',
    `npx ${pkg.name} drill grafana --active-series 8000 --scrape-interval 15 --json | node -e '`,
    '  const d = JSON.parse(require("fs").readFileSync(0, "utf8"));',
    '  if (Number(d.excessSeries) > 0) {',
    '    console.error(`Grafana DPM overage: ${d.excessSeries} excess (${d.illustrativeFirstTierUSD}/mo)`);',
    '    process.exit(1);',
    '  }',
    "'",
    '',
    `# 2. Fail if planned New Relic Standard seats breach the ${nrCap} Full User ceiling`,
    `npx ${pkg.name} drill new-relic --edition standard --full-users ${nrOver} --json | node -e '`,
    '  const d = JSON.parse(require("fs").readFileSync(0, "utf8"));',
    '  if (d.refused) {',
    '    console.error(`New Relic cap hit (${d.status}): ${d.message}`);',
    '    process.exit(1);',
    '  }',
    "'",
    '',
    '# 3. Fail if a 24h 5x log spike exceeds $100.00 (10000 cents) Datadog overage delta',
    `npx ${pkg.name} audit --baseline-gb 300 --baseline-events-m 300 --commit-m 300 --query-gb 3000 --spike-hours 24 --spike-multiplier 5 --spike-mode sync --json | node -e '`,
    '  const d = JSON.parse(require("fs").readFileSync(0, "utf8"));',
    '  const dd = d.vendors.find((v) => v.vendor === "Datadog");',
    '  if (dd.deltaCents > 10000) {',
    '    console.error(`Datadog spike delta ${dd.deltaUSD} exceeds $100.00 budget`);',
    '    process.exit(1);',
    '  }',
    "'"
  ].join('\n');

  const sampleJson = JSON.stringify(
    {
      schemaVersion: audit01.schemaVersion,
      pricingVerifiedAt: audit01.pricingVerifiedAt,
      offline: audit01.offline,
      datadogDeltaCents: ddVendor.deltaCents,
      datadogDeltaUSD: ddVendor.deltaUSD,
      newRelicOverCapRefused: nrOverStd.refused,
      grafana15sExcessSeries: gf15.excessSeries,
      grafana15sIllustrativeCents: gf15.illustrativeFirstTierCents
    },
    null,
    2
  );

  const faq = [
    {
      name: 'Does running npx overageindex in CI require vendor API keys or outbound network access?',
      answer: `No. Every calculation reads the bundled data/pricing-schemas.json (${schema.revision}) locally with zero runtime dependencies and zero network calls. If you vendor or install ${pkg.name}@${pkg.version} in CI, it runs completely offline.`
    },
    {
      name: 'Why does the JSON output include integer cents fields alongside formatted USD strings?',
      answer: `Integer fields such as deltaCents (${ddVendor.deltaCents}) and illustrativeFirstTierCents (${gf15.illustrativeFirstTierCents}) let CI assertions compare exact thresholds without floating-point drift or currency-string parsing.`
    },
    {
      name: 'What exit codes does the overageindex CLI return for automation?',
      answer: `Exit code 0 indicates a valid deterministic evaluation (including documented refusal states like refused: true on unknown query scan or Standard seat cap). Exit code 2 indicates invalid flags or bad input arguments, writing clean structured JSON to stderr and zero bytes to stdout.`
    },
    {
      name: 'How do I detect stale list prices in a CI cost gate?',
      answer: `Every --json payload embeds schemaVersion (${schema.revision}) and pricingVerifiedAt (${schema.verifiedAt}), so a CI step can alert when the installed package’s rate card is older than your FinOps review window.`
    }
  ];

  const contractRows = [
    {
      cells: [
        { html: '<code>audit --scenario 01 --json</code>', cls: 'row-key' },
        { html: '<code>0</code>' },
        { html: esc(`Datadog deltaCents = ${ddVendor.deltaCents} (${ddVendor.deltaUSD})`) }
      ]
    },
    {
      cells: [
        { html: '<code>audit --query-unknown --json</code>', cls: 'row-key' },
        { html: '<code>0</code>' },
        { html: esc(`OpenObserve refused = ${String(ooUnknown.refused)} (totalCents = null)`) }
      ]
    },
    {
      cells: [
        { html: `<code>drill new-relic --full-users ${nrOver} --json</code>`, cls: 'row-key' },
        { html: '<code>0</code>' },
        { html: esc(`refused = ${String(nrOverStd.refused)} (maxFullUsers = ${nrOverStd.maxFullUsers})`) }
      ]
    },
    {
      cells: [
        { html: '<code>drill grafana --active-series 8000 --scrape-interval 15 --json</code>', cls: 'row-key' },
        { html: '<code>0</code>' },
        { html: esc(`excessSeries = ${gf15.excessSeries}, illustrativeFirstTierCents = ${gf15.illustrativeFirstTierCents} (${gf15.illustrativeFirstTierUSD})`) }
      ]
    },
    {
      cells: [
        { html: 'Invalid flag or negative input with <code>--json</code>', cls: 'row-key' },
        { html: '<code>2</code>' },
        { html: 'Structured error JSON on stderr; 0 bytes on stdout' }
      ]
    }
  ];

  const sections = [
    section({
      id: 'ci-contract',
      title: 'Deterministic JSON and exit-code contract',
      meta: `${pkg.name} ${pkg.version} · Node ${pkg.engines.node} · 0 runtime deps`,
      body: `${prose(
        `Because observability cost surprises usually start as config diffs — a tighter Prometheus scrape_interval, a noisy retry loop, or an extra full-platform seat in Terraform — the cheapest place to catch them is a pull-request check before merge.`,
        `Every CLI subcommand outputs exact integer cents and explicit refusal booleans in --json mode, with zero floating-point rounding drift and zero outbound telemetry.`
      )}
          ${table(
            'overageindex CLI automation contract',
            [{ text: 'Command' }, { text: 'Exit code' }, { text: 'Verified JSON assertion fields' }],
            contractRows,
            'ref-table is-prose'
          )}`
    }),
    section({
      id: 'gate-script',
      title: 'Three offline CI gate assertions you can drop into any pipeline',
      body: `${prose('All three checks run under set -euo pipefail and pipe --json directly into Node with no jq or external packages required:')}
          ${code(gateScript, 'Offline CI cost regression gate script')}
          ${prose('Live engine values produced from the current rate card when this page was built:')}
          ${code(sampleJson, 'Verified build-time JSON snapshot')}
          ${actions(
            deepLink('/observability-cost-mcp-server/', 'Pair with the local MCP server', true),
            deepLink('/observability-bill-audit-checklist/', 'See all 12 audit scenarios')
          )}`
    }),
    scopeSection([
      'Evaluates modeled list-price impacts from explicit config or workload parameters; it does not scrape live Prometheus servers or query vendor billing APIs.',
      'Requires pinning or installing the package ahead of time if your CI runner blocks registry fetches during offline execution.',
      'Thresholds should reflect your own contracted rates and budget tolerances; list prices are used as a deterministic baseline.'
    ]),
    relatedSection([
      { path: '/observability-cost-mcp-server/', label: 'MCP server and CLI', note: 'client configs for Claude Desktop, Cursor, and Codex plus offline verification' },
      { path: '/grafana-cloud-dpm-pricing/', label: 'Grafana Cloud DPM pricing', note: 'why a 60s to 15s scrape_interval diff triggers overage' },
      { path: '/new-relic-seat-audit-checklist/', label: 'New Relic seat audit checklist', note: `preventing accidental ${ordinal(nrOver)} Full User upgrades` },
      { path: '/pricing-changes/', label: 'Rate card revisions', note: 'track schemaVersion and verified source SHA-256 digests' }
    ]),
    faqSection(faq),
    sourceSection(schema, ['DD_LIST', 'DD_LOG_BILLING', 'OO_PRICING', 'SZ_PRICING', 'NR_USAGE_PLAN', 'GF_METRICS_DOCS'])
  ];

  return {
    path: '/ci-observability-cost-gate/',
    title: `CI/CD observability cost gate: offline ${pkg.name} CLI checks for pull requests`,
    description: `Run offline CI/CD observability cost regression gates with npx ${pkg.name} --json: deterministic cent-exact assertions for Datadog log spikes (${ddVendor.deltaUSD}), New Relic seat caps, and Grafana Cloud DPM (${gf15.illustrativeFirstTierUSD}).`,
    summary: `Offline CI gate using ${pkg.name} ${pkg.version} --json integer cents (Datadog ${ddVendor.deltaCents}, Grafana ${gf15.illustrativeFirstTierCents}), exit codes 0/2, zero API keys and zero telemetry`,
    faq,
    bodyHtml: sheet({
      schema,
      h1: `CI/CD observability cost regression gate with npx ${pkg.name}`,
      deck: `Catch Prometheus scrape_interval jumps (${gf15.illustrativeFirstTierUSD}/mo), New Relic ${nrOver}-seat cap violations, and Datadog retry-storm regressions (${ddVendor.deltaUSD}) inside pull requests — offline, with zero API keys.`,
      figure: `<p class="topic-status">${esc(pkg.name)} ${esc(pkg.version)} · schema ${esc(schema.revision)} · exit 0 valid / exit 2 invalid · 0 network calls</p>`,
      sections
    })
  };
}

export function buildAuditPages(schema, { pkg }) {
  return [
    logSpikeIncidentPage(schema),
    newRelicSeatAuditPage(schema),
    billAuditChecklistPage(schema),
    ciCostGatePage(schema, { pkg })
  ];
}
