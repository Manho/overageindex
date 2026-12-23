// Real-process end-to-end CLI tests for `bin/overageindex.mjs`.
// Spawns actual child processes and asserts exit codes, stdout/stderr cleanliness,
// byte-exact parity with scripts/recompute.mjs, #fragment roundtrip, and banned-word guardrails.

import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

import { parseFragment } from '../src/engine/fragment.mjs';
import { simulateHotLogs, LEGAL_DISCLAIMER } from '../src/engine/core.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');
const binPath = resolve(root, 'bin/overageindex.mjs');
const recomputePath = resolve(root, 'scripts/recompute.mjs');
const schema = JSON.parse(readFileSync(resolve(root, 'data/pricing-schemas.json'), 'utf8'));

function runBin(args, env = {}) {
  return spawnSync(process.execPath, [binPath, ...args], {
    cwd: root,
    encoding: 'utf8',
    env: { ...process.env, NO_COLOR: '1', ...env }
  });
}

function assertFreshness(obj) {
  assert.equal(obj.schemaVersion, schema.revision);
  assert.equal(obj.pricingVerifiedAt, schema.verifiedAt);
  assert.equal(obj.verifyUrl, 'https://overageindex.com/methodology/');
  assert.equal(obj.offline, true);
}

test('CLI: --help and --version report exact schemaVersion, pricingVerifiedAt, verifyUrl, and offline: true', () => {
  const helpRes = runBin(['--help']);
  assert.equal(helpRes.status, 0);
  assert.equal(helpRes.stderr, '');
  assert.ok(helpRes.stdout.includes('Core Simulation:'));
  assert.ok(helpRes.stdout.includes('Standalone Drills:'));
  assert.ok(helpRes.stdout.includes('Reference & Integration:'));
  assert.ok(helpRes.stdout.includes(schema.revision));
  assert.ok(helpRes.stdout.includes(schema.verifiedAt));
  assert.ok(helpRes.stdout.includes('https://overageindex.com/methodology/'));
  assert.ok(helpRes.stdout.includes('offline: true'));

  const verText = runBin(['--version']);
  assert.equal(verText.status, 0);
  assert.ok(verText.stdout.includes(schema.revision));
  assert.ok(verText.stdout.includes(schema.verifiedAt));
  assert.ok(verText.stdout.includes('offline: true'));

  const verJson = runBin(['--version', '--json']);
  assert.equal(verJson.status, 0);
  assert.equal(verJson.stderr, '');
  const parsedVer = JSON.parse(verJson.stdout);
  assert.equal(parsedVer.name, 'overageindex');
  assertFreshness(parsedVer);
});

test('CLI: audit default 24h 5x matches scripts/recompute.mjs byte-exactly and reports 38.5x divergence', () => {
  const cliRes = runBin(['audit', '--json']);
  assert.equal(cliRes.status, 0);
  assert.equal(cliRes.stderr, '');
  const data = JSON.parse(cliRes.stdout);
  assertFreshness(data);

  const byVendor = Object.fromEntries(data.vendors.map((v) => [v.vendor, v]));
  assert.deepEqual(
    data.vendors.map((v) => v.vendor),
    ['Datadog', 'OpenObserve', 'SigNoz']
  );

  // Hand-calculated golden figures
  assert.equal(byVendor.Datadog.baselineUSD, '$930.00');
  assert.equal(byVendor.Datadog.incidentUSD, '$1,084.00');
  assert.equal(byVendor.Datadog.incidentCents, 108400);
  assert.equal(byVendor.Datadog.deltaUSD, '+$154.00');
  assert.equal(byVendor.Datadog.deltaCents, 15400);
  assert.equal(byVendor.Datadog.indexOverageDeltaUSD, '+$150.00');

  assert.equal(byVendor.OpenObserve.baselineUSD, '$240.00');
  assert.equal(byVendor.OpenObserve.incidentUSD, '$268.00');
  assert.equal(byVendor.OpenObserve.deltaUSD, '+$28.00');

  assert.equal(byVendor.SigNoz.baselineUSD, '$120.00');
  assert.equal(byVendor.SigNoz.incidentUSD, '$136.00');
  assert.equal(byVendor.SigNoz.deltaUSD, '+$16.00');

  // 38.5x sync vs payload contrast
  assert.equal(data.datadogDivergence.syncIncidentUSD, '$1,084.00');
  assert.equal(data.datadogDivergence.syncDeltaUSD, '+$154.00');
  assert.equal(data.datadogDivergence.payloadIncidentUSD, '$934.00');
  assert.equal(data.datadogDivergence.payloadDeltaUSD, '+$4.00');
  assert.equal(data.datadogDivergence.syncVsPayloadRatio, '38.5x');

  // Cross-check byte-exact numeric parity against scripts/recompute.mjs
  const recRes = spawnSync(
    process.execPath,
    [recomputePath, '--gb', '300', '--eventsM', '300', '--commitM', '300', '--q', '3000', '--windowH', '24', '--factor', '5', '--mode', 'sync', '--json'],
    { cwd: root, encoding: 'utf8' }
  );
  assert.equal(recRes.status, 0);
  const rec = JSON.parse(recRes.stdout);
  for (const row of rec.rows) {
    const cliRow = byVendor[row.vendor];
    assert.equal(cliRow.baselineFixed, row.baselineUSD);
    assert.equal(cliRow.incidentFixed, row.incidentUSD);
    assert.equal(cliRow.deltaFixed, row.deltaUSD);
    assert.equal(cliRow.status, row.status);
  }
});

test('CLI: audit --query-unknown explicitly refuses OpenObserve total and delta', () => {
  const res = runBin(['audit', '--query-unknown', '--json']);
  assert.equal(res.status, 0);
  assert.equal(res.stderr, '');
  const data = JSON.parse(res.stdout);
  assertFreshness(data);

  const oo = data.vendors.find((v) => v.vendor === 'OpenObserve');
  assert.equal(oo.status, 'partial_only');
  assert.equal(oo.refused, true);
  assert.equal(oo.baselineUSD, null);
  assert.equal(oo.incidentUSD, null);
  assert.equal(oo.deltaUSD, null);
  assert.ok(oo.refusalReason.includes('queryGB'));
  assert.equal(oo.lines.baseline[0].amountUSD, '$210.00');
  assert.equal(oo.lines.incident[0].amountUSD, '$238.00');
});

test('CLI: audit --scenario 01..12 all execute cleanly and match golden invariants', () => {
  for (let i = 1; i <= 12; i++) {
    const code = String(i).padStart(2, '0');
    const res = runBin(['audit', '--scenario', code, '--json']);
    assert.equal(res.status, 0, `Scenario ${code} failed: ${res.stderr}`);
    const data = JSON.parse(res.stdout);
    assertFreshness(data);
    assert.equal(data.vendors.length, 3);
  }

  // Spot check Scenario 03 (72h 5x) and Scenario 10 (OO unknown)
  const sc03 = JSON.parse(runBin(['audit', '--scenario', '03', '--json']).stdout);
  assert.equal(sc03.vendors.find((v) => v.vendor === 'Datadog').incidentUSD, '$1,392.00');
  assert.equal(sc03.vendors.find((v) => v.vendor === 'OpenObserve').incidentUSD, '$324.00');
  assert.equal(sc03.vendors.find((v) => v.vendor === 'SigNoz').incidentUSD, '$168.00');

  const sc10 = JSON.parse(runBin(['audit', '--scenario', '10', '--json']).stdout);
  assert.equal(sc10.vendors.find((v) => v.vendor === 'OpenObserve').status, 'partial_only');
  assert.equal(sc10.vendors.find((v) => v.vendor === 'OpenObserve').incidentUSD, null);
});

test('CLI: audit --markdown contains legal disclaimer, sources, and freshness metadata; --share-url roundtrips via #fragment', () => {
  const mdRes = runBin(['audit', '--markdown']);
  assert.equal(mdRes.status, 0);
  assert.equal(mdRes.stderr, '');
  assert.ok(mdRes.stdout.includes(LEGAL_DISCLAIMER));
  assert.ok(mdRes.stdout.includes('$1,084.00'));
  assert.ok(mdRes.stdout.includes('+$154.00'));
  assert.ok(mdRes.stdout.includes('https://www.datadoghq.com/pricing/list/'));
  assert.ok(mdRes.stdout.includes(schema.revision));
  assert.ok(mdRes.stdout.includes(schema.verifiedAt));
  assert.ok(mdRes.stdout.includes('https://overageindex.com/methodology/'));
  assert.ok(mdRes.stdout.includes('offline'));

  const textShare = runBin(['audit', '--scenario', '03', '--text', '--share-url']);
  assert.equal(textShare.status, 0);
  const urlMatch = textShare.stdout.match(/https:\/\/overageindex\.com\/(#[^\s]+)/);
  assert.ok(urlMatch, `Expected canonical #fragment URL in output:\n${textShare.stdout}`);
  const parsed = parseFragment(urlMatch[1], schema.revision);
  assert.equal(parsed.ok, true);
  const sim = simulateHotLogs(schema, parsed.state);
  assert.equal(sim.ok, true);
  assert.equal(sim.rows.find((r) => r.vendor === 'Datadog').incident.total.toFixed(2), '1392.00');
});

test('CLI: drill new-relic (5->6 cliff), drill grafana (60s->15s), drill better-stack (303 GB), and schemas --json', () => {
  // New Relic 5 Standard
  const nr5 = JSON.parse(runBin(['drill', 'new-relic', '--edition', 'standard', '--full-users', '5', '--json']).stdout);
  assertFreshness(nr5);
  assert.equal(nr5.status, 'reproducible');
  assert.equal(nr5.totalUSD, '$406.00');
  assert.equal(nr5.totalCents, 40600);

  // New Relic 6 Standard -> over_limit refusal
  const nr6Std = JSON.parse(runBin(['drill', 'new-relic', '--edition', 'standard', '--full-users', '6', '--json']).stdout);
  assertFreshness(nr6Std);
  assert.equal(nr6Std.status, 'over_limit');
  assert.equal(nr6Std.refused, true);
  assert.equal(nr6Std.totalUSD, null);
  assert.equal(nr6Std.comparison5Full1CoreUSD, '$455.00');

  // New Relic 6 Pro with --billing annual
  const nr6Pro = JSON.parse(
    runBin(['drill', 'new-relic', '--edition', 'pro', '--full-users', '6', '--billing', 'annual', '--json']).stdout
  );
  assertFreshness(nr6Pro);
  assert.equal(nr6Pro.selectedBilling, 'annual');
  assert.equal(nr6Pro.selectedTotalUSD, '$2,094.00');
  assert.equal(nr6Pro.proOptions.annual.totalUSD, '$2,094.00');
  assert.equal(nr6Pro.proOptions.monthly.totalUSD, '$2,345.28');
  assert.equal(nr6Pro.proOptions.payg.totalUSD, '$2,512.80');

  // Grafana 60s -> 15s (32k / $143)
  const gf60 = JSON.parse(runBin(['drill', 'grafana', '--active-series', '8000', '--scrape-interval', '60', '--json']).stdout);
  assertFreshness(gf60);
  assert.equal(gf60.billableSeries, '8000');
  assert.equal(gf60.excessSeries, '0');
  assert.equal(gf60.illustrativeFirstTierUSD, '$0.00');

  const gf15 = JSON.parse(runBin(['drill', 'grafana', '--active-series', '8000', '--scrape-interval', '15', '--json']).stdout);
  assertFreshness(gf15);
  assert.equal(gf15.billableSeries, '32000');
  assert.equal(gf15.excessSeries, '22000');
  assert.equal(gf15.illustrativeFirstTierUSD, '$143.00');
  assert.equal(gf15.illustrativeFirstTierCents, 14300);

  // Better Stack 303 GB -> $45 / $30 / $105 + Unverified
  const bs = JSON.parse(runBin(['drill', 'better-stack', '--monthly-gb', '303', '--json']).stdout);
  assertFreshness(bs);
  assert.equal(bs.status, 'partial_only');
  const byReg = Object.fromEntries(bs.regions.map((r) => [r.code, r]));
  assert.equal(byReg.US.ingestUSD, '$45.00');
  assert.equal(byReg.EU.ingestUSD, '$30.00');
  assert.equal(byReg.SG.ingestUSD, '$105.00');
  for (const r of bs.regions) {
    assert.equal(r.retentionStatus, 'Unverified');
    assert.equal(r.retentionFeeUSD, null);
    assert.equal(r.total30dStatus, 'Unverified');
    assert.equal(r.total30dUSD, null);
  }

  // schemas --json
  const scRes = runBin(['schemas', '--json']);
  assert.equal(scRes.status, 0);
  assert.equal(scRes.stderr, '');
  const scData = JSON.parse(scRes.stdout);
  assertFreshness(scData);
  assert.equal(Object.keys(scData.sources).length, 17);
  assert.ok(scData.unverifiedBoundaries.some((b) => b.vendor === 'Better Stack' && b.status === 'Unverified'));
});

test('CLI: invalid flags and validation errors exit with code 2, clean JSON on stderr, and zero stdout bytes', () => {
  const badCases = [
    ['--unknown-flag', '--json'],
    ['audit', '--bogus', '--json'],
    ['audit', '--baseline-gb', '-10', '--json'],
    ['audit', '--query-gb', '3000', '--query-unknown', '--json'],
    ['audit', '--json', '--markdown'],
    ['audit', '--scenario', '99', '--json'],
    ['drill', 'new-relic', '--billing', 'weekly', '--json'],
    ['drill', 'grafana', '--scrape-interval', '0', '--json'],
    ['drill', 'unknown-target', '--json']
  ];

  for (const args of badCases) {
    const res = runBin(args);
    assert.equal(res.status, 2, `Expected exit code 2 for ${args.join(' ')}, got ${res.status}`);
    assert.equal(res.stdout, '', `Expected zero stdout contamination for ${args.join(' ')}, got: ${res.stdout}`);
    assert.equal(res.stderr.includes('at file://'), false, `Raw stack trace leaked on stderr for ${args.join(' ')}`);
    const errObj = JSON.parse(res.stderr);
    assertFreshness(errObj);
    assert.equal(errObj.code, 'INVALID_ARGUMENT');
    assert.equal(typeof errObj.error, 'string');
    assert.ok(errObj.error.length > 0);
  }
});

test('CLI/MCP/README hygiene: zero banned words and zero outbound network APIs in CLI/MCP sources', () => {
  const files = [
    'bin/overageindex.mjs',
    'src/cli/shared.mjs',
    'src/cli/index.mjs',
    'src/mcp/server.mjs',
    'README.md',
    'package.json'
  ];
  const banned = ['stripe', 'panelize', 'contact sheet', 'contactsheet', 'cuelock', 'rivetcards'];
  for (const rel of files) {
    const content = readFileSync(resolve(root, rel), 'utf8');
    for (const word of banned) {
      assert.equal(
        content.toLowerCase().includes(word),
        false,
        `Banned word "${word}" found in ${rel}`
      );
    }
  }

  // Verify zero network imports/calls in CLI and MCP runtime files
  for (const rel of ['bin/overageindex.mjs', 'src/cli/shared.mjs', 'src/cli/index.mjs', 'src/mcp/server.mjs']) {
    const src = readFileSync(resolve(root, rel), 'utf8');
    assert.equal(/\bfetch\s*\(/.test(src), false, `Forbidden fetch() call in ${rel}`);
    assert.equal(/node:(?:http|https|net|tls|dns|dgram)/.test(src), false, `Forbidden network module in ${rel}`);
  }
});

test('CLI regressions (P1-3, P2-5, P2-7): blank/whitespace spike args exit 2, >4-decimal divergence parity, and fractional scrapeIntervalSec', () => {
  // P1-3: blank and whitespace-only spike arguments must be rejected with exit code 2 (never coerced to 0h / 1x / baseline)
  const blankCases = [
    ['audit', '--spike-hours', '', '--json'],
    ['audit', '--spike-hours', '   ', '--json'],
    ['audit', '--spike-multiplier', '', '--json'],
    ['audit', '--spike-multiplier', '   ', '--json'],
    ['audit', '--spike-mode', '', '--json'],
    ['audit', '--spike-mode', '   ', '--json']
  ];
  for (const args of blankCases) {
    const res = runBin(args);
    assert.equal(res.status, 2, `Expected exit 2 for ${JSON.stringify(args)}, got ${res.status} (stdout=${res.stdout})`);
    assert.equal(res.stdout, '', `Expected empty stdout for ${JSON.stringify(args)}`);
    const errObj = JSON.parse(res.stderr);
    assertFreshness(errObj);
    assert.equal(errObj.code, 'INVALID_ARGUMENT');
  }

  // P2-5: >4-decimal spikeHours and spikeMultiplier keep exact cent-for-cent parity between vendors and datadogDivergence
  const hiPrecRes = runBin([
    'audit',
    '--baseline-gb', '100000',
    '--baseline-events-m', '100000',
    '--commit-m', '100000',
    '--query-gb', '3000',
    '--spike-hours', '24.00004',
    '--spike-multiplier', '5.00004',
    '--spike-mode', 'sync',
    '--json'
  ]);
  assert.equal(hiPrecRes.status, 0, hiPrecRes.stderr);
  const hiPrec = JSON.parse(hiPrecRes.stdout);
  const dd = hiPrec.vendors.find((v) => v.vendor === 'Datadog');
  assert.equal(hiPrec.datadogDivergence.spikeHours, '24.00004');
  assert.equal(hiPrec.datadogDivergence.spikeMultiplier, '5.00004');
  assert.equal(hiPrec.datadogDivergence.syncIncidentCents, dd.incidentCents);
  assert.equal(hiPrec.datadogDivergence.syncIncidentUSD, dd.incidentUSD);
  assert.equal(hiPrec.datadogDivergence.syncDeltaCents, dd.deltaCents);
  assert.equal(hiPrec.datadogDivergence.syncDeltaUSD, dd.deltaUSD);

  // P2-7: positive sub-0.01 scrapeIntervalSec (e.g. 0.001) is preserved verbatim, never formatted as "0"
  const gfSub = runBin(['drill', 'grafana', '--active-series', '8000', '--scrape-interval', '0.001', '--json']);
  assert.equal(gfSub.status, 0, gfSub.stderr);
  const gfData = JSON.parse(gfSub.stdout);
  assertFreshness(gfData);
  assert.equal(gfData.scrapeIntervalSec, '0.001');
  assert.equal(gfData.dpmPerSeries, '60000');
  assert.equal(gfData.billableSeries, '480000000');
});
