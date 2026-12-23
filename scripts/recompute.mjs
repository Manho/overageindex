#!/usr/bin/env node
// Offline deterministic recomputation CLI for OverageIndex.
// Zero network access, zero floating-point drift; matches browser and hand calculations to the exact cent.

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { assertValidPricingSchema } from '../src/schema/validate.mjs';
import {
  simulateHotLogs,
  computeNextMonthRecommit,
  computeQueryCrossover,
  computeSigNozIncremental
} from '../src/engine/core.mjs';
import {
  evaluateNewRelicSeats,
  evaluateGrafanaDpm,
  evaluateBetterStackRegional
} from '../src/engine/drills.mjs';
import { buildMarkdownReconciliation } from '../src/engine/markdown.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const schemaPath = resolve(__dirname, '../data/pricing-schemas.json');
const schema = assertValidPricingSchema(JSON.parse(readFileSync(schemaPath, 'utf8')));

function parseArgs(argv) {
  const opts = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--json') opts.json = true;
    else if (a === '--markdown') opts.markdown = true;
    else if (a === '--all') opts.all = true;
    else if (a.startsWith('--')) {
      opts[a.slice(2)] = argv[++i];
    }
  }
  return opts;
}

const args = parseArgs(process.argv.slice(2));

if (args.gb !== undefined || args.eventsM !== undefined || args.markdown) {
  const scenario = {
    ingestedGB: args.gb ?? '300',
    indexedM: args.eventsM ?? '300',
    committedM: args.commitM ?? '300',
    queryGB: args.q === 'unknown' ? null : (args.q ?? '3000'),
    spikeWindowHours: args.windowH ?? '0',
    spikeFactor: args.factor ?? '1',
    spikeMode: args.mode ?? 'baseline'
  };
  const sim = simulateHotLogs(schema, scenario);
  if (!sim.ok) {
    console.error('Invalid scenario:', sim.errors.join('; '));
    process.exit(1);
  }
  if (args.markdown) {
    console.log(buildMarkdownReconciliation(sim, schema));
    process.exit(0);
  }
  if (args.json) {
    console.log(
      JSON.stringify(
        {
          revision: sim.revision,
          engine: sim.engine,
          verifiedAt: sim.verifiedAt,
          rows: sim.rows.map((r) => ({
            vendor: r.vendor,
            status: r.status,
            baselineUSD: r.baseline.total ? r.baseline.total.toFixed(2) : null,
            incidentUSD: r.incident.total ? r.incident.total.toFixed(2) : null,
            deltaUSD: r.delta ? r.delta.toFixed(2) : null
          }))
        },
        null,
        2
      )
    );
    process.exit(0);
  }
  console.log(`OverageIndex Offline Recompute · rev=${sim.revision} · verified=${sim.verifiedAt}`);
  for (const r of sim.rows) {
    const b = r.baseline.total ? r.baseline.total.formatUSD() : 'REFUSED (partial_only)';
    const i = r.incident.total ? r.incident.total.formatUSD() : 'REFUSED (partial_only)';
    const d = r.delta ? r.delta.formatUSD({ signed: true }) : 'REFUSED';
    console.log(`  ${r.displayName.padEnd(36)} | base=${b.padStart(10)} | inc=${i.padStart(10)} | delta=${d.padStart(10)} | ${r.status}`);
  }
  process.exit(0);
}

// Default: run full golden verification bundle and print exact audit ledger
const scenarios = [
  { label: 'Baseline (300 GB / 300M, C=300M, Q=3,000 GB)', ingestedGB: '300', indexedM: '300', committedM: '300', queryGB: '3000', spikeWindowHours: '0', spikeFactor: '1', spikeMode: 'baseline' },
  { label: '24h 5x Sync (340 GB / 340M, C=300M, Q=3,000 GB)', ingestedGB: '300', indexedM: '300', committedM: '300', queryGB: '3000', spikeWindowHours: '24', spikeFactor: '5', spikeMode: 'sync' },
  { label: '24h 5x Payload Only (340 GB / 300M, C=300M, Q=3,000 GB)', ingestedGB: '300', indexedM: '300', committedM: '300', queryGB: '3000', spikeWindowHours: '24', spikeFactor: '5', spikeMode: 'payload' },
  { label: '72h 5x Sync (420 GB / 420M, C=300M, Q=3,000 GB)', ingestedGB: '300', indexedM: '300', committedM: '300', queryGB: '3000', spikeWindowHours: '72', spikeFactor: '5', spikeMode: 'sync' },
  { label: '6h 5x Sync (310 GB / 310M, C=300M, Q=3,000 GB)', ingestedGB: '300', indexedM: '300', committedM: '300', queryGB: '3000', spikeWindowHours: '6', spikeFactor: '5', spikeMode: 'sync' }
];

const report = {
  revision: schema.revision,
  engine: schema.engine,
  verifiedAt: schema.verifiedAt,
  mainScenarios: scenarios.map((sc) => {
    const sim = simulateHotLogs(schema, sc);
    const byVendor = Object.fromEntries(
      sim.rows.map((r) => [
        r.vendor,
        {
          baseline: r.baseline.total ? r.baseline.total.toFixed(2) : null,
          incident: r.incident.total ? r.incident.total.toFixed(2) : null,
          delta: r.delta ? r.delta.toFixed(2) : null,
          status: r.status
        }
      ])
    );
    return { label: sc.label, results: byVendor };
  }),
  queryCrossover: (() => {
    const c = computeQueryCrossover(schema);
    return {
      datadogOnDemand: c.datadogOnDemand.total.toFixed(2),
      signozStandalone: c.signozStandalone.total.toFixed(2),
      openObserve: c.points.map((p) => ({
        queryGB: p.queryGB.toFixed(0),
        total: p.openObserve.total.toFixed(2),
        diffVsDatadog: p.diffVsDatadog.toFixed(2)
      }))
    };
  })(),
  recommitFlip: ['29', '30', '31'].map((m) => {
    const r = computeNextMonthRecommit(schema, { ingestedGB: '300', indexedM: m, lockedCommittedM: '300' });
    return {
      indexedM: m,
      datadogRecommit: r.datadogRecommit.total.toFixed(2),
      signozStandalone: r.signozStandalone.total.toFixed(2),
      datadogLocked300M: r.datadogLocked.total.toFixed(2)
    };
  }),
  signozIncremental: computeSigNozIncremental({ priorUsageUSD: '40', addedLogUSD: '20' }).incremental.toFixed(2),
  drills: {
    newRelic: {
      standard5Full: evaluateNewRelicSeats(schema, { edition: 'standard', fullUsers: 5 }).total.toFixed(2),
      standard6FullStatus: evaluateNewRelicSeats(schema, { edition: 'standard', fullUsers: 6 }).status,
      standard5Full1Core: evaluateNewRelicSeats(schema, { edition: 'standard', fullUsers: 5, coreUsers: 1 }).total.toFixed(2),
      pro6Full: (() => {
        const p = evaluateNewRelicSeats(schema, { edition: 'pro', fullUsers: 6 }).proOptions;
        return {
          annual: p.annualMonthlyEquiv.total.toFixed(2),
          monthly: p.monthlyBilling.total.toFixed(2),
          payg: p.payAsYouGo.total.toFixed(2)
        };
      })()
    },
    grafana: {
      at60s: (() => {
        const g = evaluateGrafanaDpm(schema, { activeSeries: '8000', scrapeIntervalSec: '60' });
        return { billable: g.billableSeries.toFixed(0), excess: g.excessSeries.toFixed(0), firstTierUSD: g.illustrativeFirstTierUSD.toFixed(2) };
      })(),
      at15s: (() => {
        const g = evaluateGrafanaDpm(schema, { activeSeries: '8000', scrapeIntervalSec: '15' });
        return { billable: g.billableSeries.toFixed(0), excess: g.excessSeries.toFixed(0), firstTierUSD: g.illustrativeFirstTierUSD.toFixed(2) };
      })()
    },
    betterStack303GB: (() => {
      const b = evaluateBetterStackRegional(schema, { ingestedGB: '303' });
      return {
        status: b.status,
        regions: Object.fromEntries(b.regions.map((r) => [r.code, { ingestUSD: r.ingestUSD.toFixed(2), retention: r.retentionStatus, total30d: r.total30dStatus }]))
      };
    })()
  }
};

if (args.json) {
  console.log(JSON.stringify(report, null, 2));
  process.exit(0);
}

console.log(`OverageIndex Offline Deterministic Recompute · rev=${report.revision} · engine=v${report.engine} · verified=${report.verifiedAt}`);
console.log('-----------------------------------------------------------------------------------------------');
console.log('MAIN 30-DAY HOT LOG LEDGER (Datadog | OpenObserve | SigNoz)');
for (const s of report.mainScenarios) {
  const d = s.results.Datadog;
  const o = s.results.OpenObserve;
  const z = s.results.SigNoz;
  console.log(`  ${s.label}`);
  console.log(`    Datadog=$${d.incident} (${Number(d.delta) >= 0 ? '+' : ''}$${d.delta}) | OpenObserve=$${o.incident} (${Number(o.delta) >= 0 ? '+' : ''}$${o.delta}) | SigNoz=$${z.incident} (${Number(z.delta) >= 0 ? '+' : ''}$${z.delta})`);
}
console.log('-----------------------------------------------------------------------------------------------');
console.log(`ON-DEMAND QUERY CROSSOVER (G=300 GB, I=60M, C=0): Datadog=$${report.queryCrossover.datadogOnDemand} | SigNoz=$${report.queryCrossover.signozStandalone}`);
for (const p of report.queryCrossover.openObserve) {
  console.log(`  Q=${p.queryGB} GB -> OpenObserve=$${p.total} (vs Datadog: ${Number(p.diffVsDatadog) >= 0 ? '+' : ''}$${p.diffVsDatadog})`);
}
console.log('-----------------------------------------------------------------------------------------------');
console.log('NEXT-MONTH RE-COMMITMENT FLIP (G=300 GB):');
for (const r of report.recommitFlip) {
  console.log(`  I=${r.indexedM}M -> Datadog(recommit)=$${r.datadogRecommit} | SigNoz=$${r.signozStandalone} | Datadog(locked 300M)=$${r.datadogLocked300M}`);
}
console.log(`  SigNoz incremental ($40 prior + $20 added) = $${report.signozIncremental}`);
console.log('-----------------------------------------------------------------------------------------------');
console.log(`DRILL A (New Relic Seats): 5 Std Full=$${report.drills.newRelic.standard5Full} | 6 Std Full=${report.drills.newRelic.standard6FullStatus} | 5 Full+1 Core=$${report.drills.newRelic.standard5Full1Core} | 6 Pro=$${report.drills.newRelic.pro6Full.annual} / $${report.drills.newRelic.pro6Full.monthly} / $${report.drills.newRelic.pro6Full.payg}`);
console.log(`DRILL B (Grafana DPM, 8k series): 60s -> billable=${report.drills.grafana.at60s.billable}, excess=${report.drills.grafana.at60s.excess}, est=$${report.drills.grafana.at60s.firstTierUSD} | 15s -> billable=${report.drills.grafana.at15s.billable}, excess=${report.drills.grafana.at15s.excess}, est=$${report.drills.grafana.at15s.firstTierUSD}`);
console.log(`REGIONAL REF (Better Stack 303 GB, 3 GB free): US=$${report.drills.betterStack303GB.regions.US.ingestUSD} | EU=$${report.drills.betterStack303GB.regions.EU.ingestUSD} | SG=$${report.drills.betterStack303GB.regions.SG.ingestUSD} (retention & 30d total: Unverified)`);
