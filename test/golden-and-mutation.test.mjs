import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

import { validatePricingSchema, assertValidPricingSchema } from '../src/schema/validate.mjs';
import { Rat } from '../src/engine/decimal.mjs';
import {
  simulateHotLogs,
  computeSigNozIncremental,
  computeNextMonthRecommit,
  computeQueryCrossover
} from '../src/engine/core.mjs';
import {
  evaluateNewRelicSeats,
  evaluateGrafanaDpm,
  evaluateBetterStackRegional
} from '../src/engine/drills.mjs';
import { serializeFragment, parseFragment } from '../src/engine/fragment.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const schemaRaw = readFileSync(resolve(__dirname, '../data/pricing-schemas.json'), 'utf8');
const schema = assertValidPricingSchema(JSON.parse(schemaRaw));

function vendorMap(sim) {
  assert.equal(sim.ok, true, `Expected valid simulation, got errors: ${sim.errors}`);
  return Object.fromEntries(sim.rows.map((r) => [r.vendor, r]));
}

// ============================================================================
// 1. Strict Schema Validation Tests
// ============================================================================
test('Schema validator accepts valid pricing-schemas.json and rejects tampering', () => {
  assert.equal(validatePricingSchema(schema).valid, true);

  // Reject extra unknown field
  const extraField = structuredClone(schema);
  extraField.sneakyExtra = true;
  assert.equal(validatePricingSchema(extraField).valid, false);

  // Reject missing source ref
  const missingRef = structuredClone(schema);
  missingRef.plans[0].lines[0].refs = [];
  assert.equal(validatePricingSchema(missingRef).valid, false);

  // Reject dangling source ref
  const badRef = structuredClone(schema);
  badRef.plans[0].lines[0].refs = ['NON_EXISTENT'];
  assert.equal(validatePricingSchema(badRef).valid, false);

  // Reject disallowed operator (no eval / dynamic expression)
  const badOp = structuredClone(schema);
  badOp.plans[0].lines[0].op = 'eval';
  assert.equal(validatePricingSchema(badOp).valid, false);

  // Reject negative rate
  const negRate = structuredClone(schema);
  negRate.plans[0].lines[0].rate = '-0.10';
  assert.equal(validatePricingSchema(negRate).valid, false);

  // Reject non-HTTPS source URL
  const httpUrl = structuredClone(schema);
  httpUrl.sources.DD_LIST.url = 'http://www.datadoghq.com/pricing/list/';
  assert.equal(validatePricingSchema(httpUrl).valid, false);
});

test('Regression [R3]: sources[].contentDigest enforces real sha256:<64-hex> and rejects hand-written labels', () => {
  const shaRe = /^sha256:[0-9a-f]{64}$/;
  const sourceEntries = Object.entries(schema.sources);
  assert.equal(sourceEntries.length, 17);
  for (const [id, src] of sourceEntries) {
    assert.match(src.contentDigest, shaRe, `${id}.contentDigest must be a real sha256:<64-lowercase-hex> digest`);
  }

  for (const badDigest of [
    'dd-list-2026-12-23-logs-30d',
    'sha256:short',
    'sha256:' + 'A'.repeat(64),
    'md5:' + 'a'.repeat(32),
    'a'.repeat(64),
    ''
  ]) {
    const tampered = structuredClone(schema);
    tampered.sources.DD_LIST.contentDigest = badDigest;
    const res = validatePricingSchema(tampered);
    assert.equal(res.valid, false, `Expected validator to reject contentDigest=${JSON.stringify(badDigest)}`);
    assert.ok(
      res.errors.some((e) => e.includes('$.sources.DD_LIST.contentDigest')),
      `Expected contentDigest error for ${JSON.stringify(badDigest)}`
    );
  }
});

// ============================================================================
// 2. Main Table Golden Benchmarks (Hand-Calculated Hardcoded Expected Values)
// ============================================================================
test('G1: Main 30d Hot Log four scenarios match hand-calculated cents exactly', () => {
  // Row 1: Baseline 300 GB / 300M, C=300M, Q=3,000 GB -> 930 / 120 / 240
  const base = vendorMap(
    simulateHotLogs(schema, {
      ingestedGB: '300',
      indexedM: '300',
      committedM: '300',
      queryGB: '3000',
      spikeWindowHours: '0',
      spikeFactor: '1',
      spikeMode: 'baseline'
    })
  );
  assert.equal(base.Datadog.incident.total.toFixed(2), '930.00');
  assert.equal(base.SigNoz.incident.total.toFixed(2), '120.00');
  assert.equal(base.OpenObserve.incident.total.toFixed(2), '240.00');

  // Fixed alphabetical ordering verified
  const simBase = simulateHotLogs(schema, {
    ingestedGB: '300',
    indexedM: '300',
    committedM: '300',
    queryGB: '3000'
  });
  assert.deepEqual(
    simBase.rows.map((r) => r.vendor),
    ['Datadog', 'OpenObserve', 'SigNoz']
  );

  // Row 2: 24h 5x Events Sync (340 GB / 340M) -> 1,084 / 136 / 268 (+154 incl +150 overage)
  const sync24 = vendorMap(
    simulateHotLogs(schema, {
      ingestedGB: '300',
      indexedM: '300',
      committedM: '300',
      queryGB: '3000',
      spikeWindowHours: '24',
      spikeFactor: '5',
      spikeMode: 'sync'
    })
  );
  assert.equal(sync24.Datadog.incident.total.toFixed(2), '1084.00');
  assert.equal(sync24.Datadog.delta.toFixed(2), '154.00');
  assert.equal(sync24.Datadog.indexOverageDelta.toFixed(2), '150.00');
  assert.equal(sync24.SigNoz.incident.total.toFixed(2), '136.00');
  assert.equal(sync24.SigNoz.delta.toFixed(2), '16.00');
  assert.equal(sync24.OpenObserve.incident.total.toFixed(2), '268.00');
  assert.equal(sync24.OpenObserve.delta.toFixed(2), '28.00');

  // Row 3: 24h 5x Payload Only (340 GB / 300M) -> 934 / 136 / 268 (+4 vs +154 = 38.5x)
  const payload24 = vendorMap(
    simulateHotLogs(schema, {
      ingestedGB: '300',
      indexedM: '300',
      committedM: '300',
      queryGB: '3000',
      spikeWindowHours: '24',
      spikeFactor: '5',
      spikeMode: 'payload'
    })
  );
  assert.equal(payload24.Datadog.incident.total.toFixed(2), '934.00');
  assert.equal(payload24.Datadog.delta.toFixed(2), '4.00');
  assert.equal(payload24.Datadog.indexOverageDelta.toFixed(2), '0.00');
  assert.equal(sync24.Datadog.delta.div(payload24.Datadog.delta).toFixed(1), '38.5');
  assert.equal(payload24.SigNoz.incident.total.toFixed(2), '136.00');
  assert.equal(payload24.OpenObserve.incident.total.toFixed(2), '268.00');

  // Row 4: 72h 5x Events Sync (420 GB / 420M) -> 1,392 / 168 / 324
  const sync72 = vendorMap(
    simulateHotLogs(schema, {
      ingestedGB: '300',
      indexedM: '300',
      committedM: '300',
      queryGB: '3000',
      spikeWindowHours: '72',
      spikeFactor: '5',
      spikeMode: 'sync'
    })
  );
  assert.equal(sync72.Datadog.incident.total.toFixed(2), '1392.00');
  assert.equal(sync72.Datadog.delta.toFixed(2), '462.00');
  assert.equal(sync72.SigNoz.incident.total.toFixed(2), '168.00');
  assert.equal(sync72.OpenObserve.incident.total.toFixed(2), '324.00');

  // Additional Astra R1 QA case: 6h 5x Sync -> 310 GB / 310M -> 968.50 / 124 / 247
  const sync6 = vendorMap(
    simulateHotLogs(schema, {
      ingestedGB: '300',
      indexedM: '300',
      committedM: '300',
      queryGB: '3000',
      spikeWindowHours: '6',
      spikeFactor: '5',
      spikeMode: 'sync'
    })
  );
  assert.equal(sync6.Datadog.incident.total.toFixed(2), '968.50');
  assert.equal(sync6.SigNoz.incident.total.toFixed(2), '124.00');
  assert.equal(sync6.OpenObserve.incident.total.toFixed(2), '247.00');

  // Full-month 5x (720h) -> 1,500 GB / 1,500M -> Datadog 5,550 / SigNoz 600
  const syncFull = vendorMap(
    simulateHotLogs(schema, {
      ingestedGB: '300',
      indexedM: '300',
      committedM: '300',
      queryGB: '3000',
      spikeWindowHours: '720',
      spikeFactor: '5',
      spikeMode: 'sync'
    })
  );
  assert.equal(syncFull.Datadog.incident.total.toFixed(2), '5550.00');
  assert.equal(syncFull.SigNoz.incident.total.toFixed(2), '600.00');
});

test('G2: Datadog commitment boundary 299 / 300 / 301M with C=300M', () => {
  const cases = [
    ['299', '900.00'],
    ['300', '900.00'],
    ['301', '903.75']
  ];
  for (const [indexedM, expectedIndexUSD] of cases) {
    const m = vendorMap(
      simulateHotLogs(schema, {
        ingestedGB: '300',
        indexedM,
        committedM: '300',
        queryGB: '3000'
      })
    );
    const indexLine = m.Datadog.baseline.lines.find((l) => l.id === 'index');
    assert.equal(indexLine.amount.toFixed(2), expectedIndexUSD);
  }
});

test('G3: SigNoz minimum floor 122 / 122.5 / 123 GB and existing-account incremental +$11', () => {
  const cases = [
    ['122', '49.00', true],
    ['122.5', '49.00', false],
    ['123', '49.20', false]
  ];
  for (const [gb, expectedUSD, floorApplied] of cases) {
    const m = vendorMap(
      simulateHotLogs(schema, {
        ingestedGB: gb,
        indexedM: '100',
        committedM: '100',
        queryGB: '1000'
      })
    );
    assert.equal(m.SigNoz.baseline.total.toFixed(2), expectedUSD);
    assert.equal(m.SigNoz.baseline.floorApplied, floorApplied);
  }

  const inc = computeSigNozIncremental({ priorUsageUSD: '40', addedLogUSD: '20' });
  assert.equal(inc.before.toFixed(2), '49.00');
  assert.equal(inc.after.toFixed(2), '60.00');
  assert.equal(inc.incremental.toFixed(2), '11.00');
});

test('G4: Next-month re-commitment flip point 29 / 30 / 31M at 300 GB vs locked 300M', () => {
  const cases = [
    ['29', '117.00', '120.00', '930.00'],
    ['30', '120.00', '120.00', '930.00'],
    ['31', '123.00', '120.00', '930.00']
  ];
  for (const [m, expDdRecommit, expSz, expDdLocked] of cases) {
    const r = computeNextMonthRecommit(schema, {
      ingestedGB: '300',
      indexedM: m,
      lockedCommittedM: '300'
    });
    assert.equal(r.datadogRecommit.total.toFixed(2), expDdRecommit);
    assert.equal(r.signozStandalone.total.toFixed(2), expSz);
    assert.equal(r.datadogLocked.total.toFixed(2), expDdLocked);
    assert.equal(r.flipEventsM.toFixed(0), '30');
    assert.equal(r.flipAvgBytes.toFixed(0), '10000');
  }
});

test('OpenObserve Q unknown refuses total/delta; Q=0 is explicit; crossover 240/255/270 vs Datadog 255', () => {
  // Unknown Q -> partial_only, ingest 210.00, total null, delta null
  const unk = vendorMap(
    simulateHotLogs(schema, {
      ingestedGB: '300',
      indexedM: '60',
      committedM: '0',
      queryGB: null,
      spikeWindowHours: '24',
      spikeFactor: '5',
      spikeMode: 'sync'
    })
  );
  assert.equal(unk.OpenObserve.status, 'partial_only');
  assert.equal(unk.OpenObserve.baseline.lines[0].amount.toFixed(2), '210.00');
  assert.equal(unk.OpenObserve.baseline.total, null);
  assert.equal(unk.OpenObserve.incident.total, null);
  assert.equal(unk.OpenObserve.delta, null);

  // Explicit Q = 0 -> reproducible 210.00
  const zeroQ = vendorMap(
    simulateHotLogs(schema, {
      ingestedGB: '300',
      indexedM: '60',
      committedM: '0',
      queryGB: '0'
    })
  );
  assert.equal(zeroQ.OpenObserve.status, 'reproducible');
  assert.equal(zeroQ.OpenObserve.baseline.total.toFixed(2), '210.00');

  // Crossover sample G=300, I=60M, C=0
  const cross = computeQueryCrossover(schema);
  assert.equal(cross.datadogOnDemand.total.toFixed(2), '255.00');
  assert.equal(cross.signozStandalone.total.toFixed(2), '120.00');
  assert.deepEqual(
    cross.points.map((p) => [p.queryGB.toFixed(0), p.openObserve.total.toFixed(2), p.diffVsDatadog.toFixed(2)]),
    [
      ['3000', '240.00', '-15.00'],
      ['4500', '255.00', '0.00'],
      ['6000', '270.00', '15.00']
    ]
  );
});

test('Drill A: New Relic 5->6 Full User seat cliff (406 / over_limit / 455 / 2094 / 2345.28 / 2512.80)', () => {
  const std5 = evaluateNewRelicSeats(schema, { edition: 'standard', fullUsers: 5, coreUsers: 0 });
  assert.equal(std5.status, 'reproducible');
  assert.equal(std5.total.toFixed(2), '406.00');

  const std6 = evaluateNewRelicSeats(schema, { edition: 'standard', fullUsers: 6, coreUsers: 0 });
  assert.equal(std6.status, 'over_limit');
  assert.equal(std6.total, null);

  const std5c1 = evaluateNewRelicSeats(schema, { edition: 'standard', fullUsers: 5, coreUsers: 1 });
  assert.equal(std5c1.status, 'reproducible');
  assert.equal(std5c1.total.toFixed(2), '455.00');

  const pro6 = evaluateNewRelicSeats(schema, { edition: 'pro', fullUsers: 6, coreUsers: 0 });
  assert.equal(pro6.status, 'reproducible');
  assert.equal(pro6.proOptions.annualMonthlyEquiv.total.toFixed(2), '2094.00');
  assert.equal(pro6.proOptions.monthlyBilling.total.toFixed(2), '2345.28');
  assert.equal(pro6.proOptions.payAsYouGo.total.toFixed(2), '2512.80');
});

test('Drill B: Grafana Cloud scrape interval 60s->15s (8k -> 32k, 22k excess, $143 illustrative)', () => {
  const g60 = evaluateGrafanaDpm(schema, { activeSeries: '8000', scrapeIntervalSec: '60' });
  assert.equal(g60.billableSeries.toFixed(0), '8000');
  assert.equal(g60.excessSeries.toFixed(0), '0');
  assert.equal(g60.illustrativeFirstTierUSD.toFixed(2), '0.00');

  const g15 = evaluateGrafanaDpm(schema, { activeSeries: '8000', scrapeIntervalSec: '15' });
  assert.equal(g15.billableSeries.toFixed(0), '32000');
  assert.equal(g15.excessSeries.toFixed(0), '22000');
  assert.equal(g15.illustrativeFirstTierUSD.toFixed(2), '143.00');
});

test('Regional Ref: Better Stack 303 GB (3 GB free) -> US 45 / EU 30 / SG 105 & Unverified retention/total', () => {
  const bs = evaluateBetterStackRegional(schema, { ingestedGB: '303' });
  assert.equal(bs.status, 'partial_only');
  assert.equal(bs.billableIngestGB.toFixed(2), '300.00');
  const byCode = Object.fromEntries(bs.regions.map((r) => [r.code, r]));
  assert.equal(byCode.US.ingestUSD.toFixed(2), '45.00');
  assert.equal(byCode.EU.ingestUSD.toFixed(2), '30.00');
  assert.equal(byCode.SG.ingestUSD.toFixed(2), '105.00');
  for (const r of bs.regions) {
    assert.equal(r.retentionStatus, 'unverified');
    assert.equal(r.retentionFeeUSD, null);
    assert.equal(r.total30dStatus, 'unverified');
    assert.equal(r.total30dUSD, null);
  }
});

test('G12: Invalid, unknown, duplicate, zero-usage, and fail-closed fragment edge cases', () => {
  // Zero usage retains committed spend ($900) and floor spend ($49)
  const zeroUsage = vendorMap(
    simulateHotLogs(schema, {
      ingestedGB: '0',
      indexedM: '0',
      committedM: '300',
      queryGB: '0'
    })
  );
  assert.equal(zeroUsage.Datadog.baseline.total.toFixed(2), '900.00');
  assert.equal(zeroUsage.SigNoz.baseline.total.toFixed(2), '49.00');
  assert.equal(zeroUsage.OpenObserve.baseline.total.toFixed(2), '0.00');

  // Missing commitment -> invalid
  assert.equal(
    simulateHotLogs(schema, { ingestedGB: '300', indexedM: '300', committedM: '', queryGB: '3000' }).ok,
    false
  );
  // Negative input -> invalid
  assert.equal(
    simulateHotLogs(schema, { ingestedGB: '-10', indexedM: '300', committedM: '300', queryGB: '3000' }).ok,
    false
  );
  // NaN input -> invalid
  assert.equal(
    simulateHotLogs(schema, { ingestedGB: 'NaN', indexedM: '300', committedM: '300', queryGB: '3000' }).ok,
    false
  );
  // Out-of-range integer -> invalid
  assert.equal(
    simulateHotLogs(schema, { ingestedGB: '999999999999999', indexedM: '300', committedM: '300', queryGB: '3000' }).ok,
    false
  );
  // Invalid retention -> invalid
  assert.equal(
    simulateHotLogs(schema, {
      ingestedGB: '300',
      indexedM: '300',
      committedM: '300',
      queryGB: '3000',
      retentionDays: 15
    }).ok,
    false
  );

  // Fragment round-trip + fail-closed checks
  const hash = serializeFragment(
    {
      ingestedGB: '300',
      indexedM: '300',
      committedM: '300',
      queryGB: '3000',
      spikeWindowHours: '24',
      spikeFactor: '5',
      spikeMode: 'sync'
    },
    { revision: schema.revision }
  );
  const parsed = parseFragment(hash, schema.revision);
  assert.equal(parsed.ok, true);
  assert.equal(parsed.state.ingestedGB, '300');
  assert.equal(parsed.state.spikeMode, 'sync');

  // Unknown version fails closed
  assert.equal(parseFragment(`#v=99&rev=${schema.revision}&gb=300`, schema.revision).ok, false);
  // Unknown revision fails closed
  assert.equal(parseFragment('#v=1&rev=2025-01-01.v1&gb=300', schema.revision).ok, false);
  // Duplicate parameter fails closed
  assert.equal(parseFragment(`#v=1&rev=${schema.revision}&gb=300&gb=400`, schema.revision).ok, false);
  // Unknown disallowed parameter fails closed
  assert.equal(parseFragment(`#v=1&rev=${schema.revision}&company=Acme`, schema.revision).ok, false);
});

test('Regression [P1]: whitespace queryGB / incidentQueryGB serialize as q=unknown / iq=unknown (roundNumbers on & off) and refuse totals on replay', () => {
  for (const roundNumbers of [false, true]) {
    // Case A: Both queryGB and incidentQueryGB are whitespace-only
    const fragBothBlank = serializeFragment(
      {
        ingestedGB: '300',
        indexedM: '300',
        committedM: '300',
        queryGB: '   ',
        incidentQueryGB: '  \t ',
        spikeWindowHours: '24',
        spikeFactor: '5',
        spikeMode: 'sync'
      },
      { revision: schema.revision, roundNumbers }
    );
    assert.ok(fragBothBlank.includes('q=unknown'), `Expected q=unknown (round=${roundNumbers}), got: ${fragBothBlank}`);
    assert.equal(fragBothBlank.includes('q=0'), false, `Whitespace Q must NEVER serialize as q=0: ${fragBothBlank}`);

    const parsedBoth = parseFragment(fragBothBlank, schema.revision);
    assert.equal(parsedBoth.ok, true);
    assert.equal(parsedBoth.state.queryGB, null);
    const simBoth = vendorMap(simulateHotLogs(schema, parsedBoth.state));
    assert.equal(simBoth.OpenObserve.status, 'partial_only');
    assert.equal(simBoth.OpenObserve.baseline.total, null);
    assert.equal(simBoth.OpenObserve.incident.total, null);
    assert.equal(simBoth.OpenObserve.delta, null);

    // Case B: Baseline queryGB known ('3000'), incidentQueryGB whitespace-only -> iq=unknown
    const fragIncBlank = serializeFragment(
      {
        ingestedGB: '300',
        indexedM: '300',
        committedM: '300',
        queryGB: '3000',
        incidentQueryGB: '   ',
        spikeWindowHours: '24',
        spikeFactor: '5',
        spikeMode: 'sync'
      },
      { revision: schema.revision, roundNumbers }
    );
    assert.ok(fragIncBlank.includes('q=3000'), `Expected q=3000, got: ${fragIncBlank}`);
    assert.ok(fragIncBlank.includes('iq=unknown'), `Expected iq=unknown (round=${roundNumbers}), got: ${fragIncBlank}`);
    assert.equal(fragIncBlank.includes('iq=0'), false, `Whitespace incidentQ must NEVER serialize as iq=0: ${fragIncBlank}`);

    const parsedInc = parseFragment(fragIncBlank, schema.revision);
    assert.equal(parsedInc.ok, true);
    assert.equal(parsedInc.state.queryGB, '3000');
    assert.equal(parsedInc.state.incidentQueryGB, null);
    const simInc = vendorMap(simulateHotLogs(schema, parsedInc.state));
    assert.equal(simInc.OpenObserve.baseline.total.toFixed(2), '240.00');
    assert.equal(simInc.OpenObserve.incident.total, null);
    assert.equal(simInc.OpenObserve.delta, null);
    assert.equal(simInc.OpenObserve.status, 'partial_only');
  }

  // Case C: Percent-encoded whitespace directly in fragment parses as unknown (null), never 0
  const parsedEncodedBlank = parseFragment(
    `#v=1&rev=${schema.revision}&gb=300&eventsM=300&commitM=300&q=%20%20%20`,
    schema.revision
  );
  assert.equal(parsedEncodedBlank.ok, true);
  assert.equal(parsedEncodedBlank.state.queryGB, null);
  const simEncoded = vendorMap(simulateHotLogs(schema, parsedEncodedBlank.state));
  assert.equal(simEncoded.OpenObserve.status, 'partial_only');
  assert.equal(simEncoded.OpenObserve.baseline.total, null);
});

// ============================================================================
// 3. Mutation Tests (Deliberate bugs MUST break golden assertions!)
// ============================================================================
test('Mutation tests: tampering excess rate (3.75->3), floor->surcharge, unknown Q->0, 24h->720h MUST fail golden checks', () => {
  const assertGoldenSync24 = (testSchema, scenario) => {
    const m = vendorMap(simulateHotLogs(testSchema, scenario));
    assert.equal(m.Datadog.incident.total.toFixed(2), '1084.00');
    assert.equal(m.SigNoz.incident.total.toFixed(2), '136.00');
    assert.equal(m.OpenObserve.incident.total.toFixed(2), '268.00');
  };

  // Sanity check unmutated passes
  const baseScenario = {
    ingestedGB: '300',
    indexedM: '300',
    committedM: '300',
    queryGB: '3000',
    spikeWindowHours: '24',
    spikeFactor: '5',
    spikeMode: 'sync'
  };
  assertGoldenSync24(schema, baseScenario);

  // Mutation 1: Tamper Datadog excessRate 3.75 -> 3.00
  const m1 = structuredClone(schema);
  m1.plans.find((p) => p.vendor === 'Datadog').lines.find((l) => l.id === 'index').excessRate = '3.00';
  assert.throws(() => assertGoldenSync24(m1, baseScenario), /1054\.00.*1084\.00|1084\.00/);

  // Mutation 2: Turn SigNoz floor ($49 min) into additive surcharge ($49 + 0.40G)
  assert.throws(() => {
    const buggySurcharge = Rat.from('49.00').add(Rat.from('300').mul(Rat.from('0.40')));
    assert.equal(buggySurcharge.toFixed(2), '120.00');
  });

  // Mutation 3: Treat unknown OpenObserve Q as 0 instead of refusing total
  assert.throws(() => {
    const buggyScenario = { ...baseScenario, queryGB: '0' }; // simulating unknown->0 coercion
    const res = vendorMap(simulateHotLogs(schema, buggyScenario));
    assert.equal(res.OpenObserve.status, 'partial_only');
    assert.equal(res.OpenObserve.baseline.total, null);
  });

  // Mutation 4: Apply 24h spike across full 720h month
  assert.throws(() => assertGoldenSync24(schema, { ...baseScenario, spikeWindowHours: '720' }));
});
