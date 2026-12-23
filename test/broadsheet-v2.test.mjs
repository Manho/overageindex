// OverageIndex v2.0 Direction B (Archival Print Broadsheet) regression & craft guardrails.
// Protects all 12 Demo Mode scenarios, strict zero inline style= CSP, zero bare snake_case labels,
// SSR 24h 5x default visual event, and coaxial warm archival paper system across all 3 routes.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

import { assertValidPricingSchema } from '../src/schema/validate.mjs';
import { simulateHotLogs } from '../src/engine/core.mjs';
import { WORKLOAD_SCENARIOS } from '../src/site/scenarios.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');
const dist = resolve(root, 'dist');
const schema = assertValidPricingSchema(JSON.parse(readFileSync(resolve(root, 'data/pricing-schemas.json'), 'utf8')));

function stripToVisibleText(html) {
  return html
    .replace(/<(script|style|svg|title)\b[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

test('v2.0: All 12 Demo Mode workload scenarios execute cleanly and match exact deterministic totals', () => {
  assert.equal(WORKLOAD_SCENARIOS.length, 12);

  const byId = {};
  for (const sc of WORKLOAD_SCENARIOS) {
    const sim = simulateHotLogs(schema, sc);
    assert.equal(sim.ok, true, `Scenario ${sc.id} failed validation: ${sim.errors}`);
    byId[sc.id] = Object.fromEntries(sim.rows.map((r) => [r.vendor, r]));
  }

  // 01: 24h 5x Retry Storm (Sync) -> 1084 / 268 / 136 (+154 incl +150 overage)
  assert.equal(byId['retry-storm-24h-sync'].Datadog.incident.total.toFixed(2), '1084.00');
  assert.equal(byId['retry-storm-24h-sync'].Datadog.delta.toFixed(2), '154.00');
  assert.equal(byId['retry-storm-24h-sync'].Datadog.indexOverageDelta.toFixed(2), '150.00');
  assert.equal(byId['retry-storm-24h-sync'].OpenObserve.incident.total.toFixed(2), '268.00');
  assert.equal(byId['retry-storm-24h-sync'].SigNoz.incident.total.toFixed(2), '136.00');

  // 02: 24h 5x JSON Bloat (Payload) -> 934 (+4.00), 38.5x contrast
  assert.equal(byId['json-bloat-24h-payload'].Datadog.incident.total.toFixed(2), '934.00');
  assert.equal(byId['json-bloat-24h-payload'].Datadog.delta.toFixed(2), '4.00');

  // 03: 72h 5x Weekend Loop -> 1392 / 324 / 168
  assert.equal(byId['weekend-loop-72h-sync'].Datadog.incident.total.toFixed(2), '1392.00');
  assert.equal(byId['weekend-loop-72h-sync'].OpenObserve.incident.total.toFixed(2), '324.00');
  assert.equal(byId['weekend-loop-72h-sync'].SigNoz.incident.total.toFixed(2), '168.00');

  // 04: Steady Baseline -> 930 / 240 / 120
  assert.equal(byId['steady-baseline-300'].Datadog.incident.total.toFixed(2), '930.00');
  assert.equal(byId['steady-baseline-300'].OpenObserve.incident.total.toFixed(2), '240.00');
  assert.equal(byId['steady-baseline-300'].SigNoz.incident.total.toFixed(2), '120.00');

  // 05: Early Team 80 GB -> SigNoz floor $49.00
  assert.equal(byId['early-team-80gb-floor'].SigNoz.baseline.total.toFixed(2), '49.00');
  assert.equal(byId['early-team-80gb-floor'].SigNoz.incident.total.toFixed(2), '49.00');

  // 06: SigNoz Floor Edge 122.5 GB -> $49.00 exact
  assert.equal(byId['signoz-floor-edge-122-5'].SigNoz.baseline.total.toFixed(2), '49.00');

  // 07-09: Query Scan Crossover 3k / 4.5k / 6k -> OO 240 / 255 / 270 vs DD 255
  assert.equal(byId['ondemand-low-scan-3k'].OpenObserve.baseline.total.toFixed(2), '240.00');
  assert.equal(byId['exact-crossover-4-5k'].OpenObserve.baseline.total.toFixed(2), '255.00');
  assert.equal(byId['exact-crossover-4-5k'].Datadog.baseline.total.toFixed(2), '255.00');
  assert.equal(byId['heavy-dashboard-scan-6k'].OpenObserve.baseline.total.toFixed(2), '270.00');

  // 10: OO Query Unknown -> partial_only refused
  assert.equal(byId['oo-query-unknown-refused'].OpenObserve.status, 'partial_only');
  assert.equal(byId['oo-query-unknown-refused'].OpenObserve.incident.total, null);

  // 11: Re-Commit Flip 30M -> DD $120.00 == SigNoz $120.00
  assert.equal(byId['recommit-flip-30m-10kb'].Datadog.baseline.total.toFixed(2), '120.00');
  assert.equal(byId['recommit-flip-30m-10kb'].SigNoz.baseline.total.toFixed(2), '120.00');

  // 12: High-Volume Fleet 2,400 GB
  assert.equal(byId['high-volume-fleet-2400'].SigNoz.baseline.total.toFixed(2), '960.00');
  assert.equal(byId['high-volume-fleet-2400'].SigNoz.incident.total.toFixed(2), '1088.00');
});

test('v2.0: SSR raw no-JS HTML renders 24h 5x visual event, 38.5x verdict, and all 4 geometric SVGs with zero inline style=', () => {
  const indexHtml = readFileSync(resolve(dist, 'index.html'), 'utf8');
  for (const expected of [
    '$930.00',
    '$1,084.00',
    '+$154.00',
    '+$150.00',
    '+$4.00',
    '38.5×',
    '$240.00',
    '$268.00',
    '+$28.00',
    '$120.00',
    '$136.00',
    '+$16.00',
    'hatch-vermilion',
    'hatch-cross',
    'hatch-nr',
    'hatch-gf'
  ]) {
    assert.ok(indexHtml.includes(expected), `Missing SSR Direction B content: ${expected}`);
  }

  // Strict zero inline style= in all built HTML files & zero .style. mutations in app.mjs
  for (const rel of ['index.html', 'methodology/index.html', '404.html']) {
    const html = readFileSync(resolve(dist, rel), 'utf8');
    assert.equal(/\sstyle\s*=/i.test(html), false, `Forbidden inline style= found in dist/${rel}`);
    assert.ok(html.includes('name="theme-color" content="#F6F4EE"'), `Missing warm archival theme-color in dist/${rel}`);
  }

  const appJs = readFileSync(resolve(root, 'src/site/app.mjs'), 'utf8');
  assert.equal(/\.style\./.test(appJs), false, 'app.mjs must not mutate .style.* under strict style-src self CSP');
});

test('v2.0: Zero bare snake_case status machine labels rendered visibly across /, /methodology/, and /404.html', () => {
  for (const rel of ['index.html', 'methodology/index.html', '404.html']) {
    const html = readFileSync(resolve(dist, rel), 'utf8');
    const visible = stripToVisibleText(html);
    assert.equal(visible.includes('partial_only'), false, `Bare snake_case "partial_only" leaked in visible text of ${rel}`);
    assert.equal(visible.includes('over_limit'), false, `Bare snake_case "over_limit" leaked in visible text of ${rel}`);
  }
});

test('v2.0: Coaxial Direction B Archival Print CSS tokens & zero border-radius / zero drop shadow rules', () => {
  const css = readFileSync(resolve(dist, 'assets/styles.css'), 'utf8');
  for (const token of ['#F6F4EE', '#FCFBF8', '#EFECE4', '#D8D2C5', '#231F1B', '#1C1917', '#57534E', '#3A332C', '#234B5E', '#B92B1E', 'border-radius: 0']) {
    assert.ok(css.includes(token), `Missing Direction B CSS token: ${token}`);
  }
  // Ensure no non-none box-shadow exists
  const shadows = [...css.matchAll(/box-shadow\s*:\s*([^;]+);/gi)].map((m) => m[1].trim());
  for (const s of shadows) {
    assert.equal(s, 'none', `Non-zero box-shadow forbidden in Direction B: ${s}`);
  }
});
