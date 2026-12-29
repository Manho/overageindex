// Regression guardrails for Concept A ("The Cliff") brand SVGs, favicons, social cards, and masthead wiring.

import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expectedStamp, readPngFacts } from '../scripts/render-og-card.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');
const dist = resolve(root, 'dist');
const schema = JSON.parse(readFileSync(resolve(root, 'data/pricing-schemas.json'), 'utf8'));

const LOCALE_PREFIXES = ['', 'zh-cn/', 'zh-tw/', 'ja/', 'ko/', 'de/', 'es/', 'fr/'];
const TOPIC_PATHS = [
  'datadog-log-indexing-cost/index.html',
  'new-relic-full-user-pricing/index.html',
  'observability-cost-mcp-server/index.html',
  'pricing-changes/index.html',
  'datadog-vs-signoz-log-pricing/index.html',
  'datadog-vs-openobserve-log-pricing/index.html',
  'openobserve-vs-signoz-log-pricing/index.html',
  'datadog-vs-better-stack-log-pricing/index.html',
  'datadog-vs-new-relic-vs-grafana-billing-cliffs/index.html',
  'grafana-cloud-dpm-pricing/index.html',
  'signoz-minimum-spend-pricing/index.html',
  'openobserve-query-scan-pricing/index.html',
  'better-stack-regional-log-pricing/index.html',
  'datadog-log-commitment-overage/index.html',
  'why-honeycomb-axiom-clickhouse-are-excluded/index.html',
  'log-spike-incident-cost/index.html',
  'new-relic-seat-audit-checklist/index.html',
  'observability-bill-audit-checklist/index.html',
  'ci-observability-cost-gate/index.html',
  'signoz-vs-better-stack-log-pricing/index.html',
  'openobserve-vs-better-stack-log-pricing/index.html',
  'datadog-vs-openobserve-vs-signoz-log-pricing/index.html',
  'new-relic-vs-grafana-cloud-pricing-cliffs/index.html',
  'kubernetes-crashloop-log-overage-cost/index.html',
  'high-cardinality-prometheus-metrics-cost/index.html',
  'microservices-debug-logging-overage-cost/index.html',
  'terabyte-scale-log-overage-cost/index.html',
  'github-actions-observability-budget-gate/index.html',
  'terraform-observability-cost-precheck/index.html',
  '2027-cloud-observability-cost-checklist/index.html',
  'ai-agent-finops-mcp-workflows/index.html',
  'log-event-size-pricing-break-even/index.html',
  'seat-based-vs-usage-based-observability-cliffs/index.html',
  'log-ingestion-vs-indexing-vs-query-pricing/index.html',
  'ondemand-vs-committed-log-pricing/index.html'
];
const ALL_HTML_FILES = [
  ...LOCALE_PREFIXES.flatMap((p) => [`${p}index.html`, `${p}methodology/index.html`]),
  ...TOPIC_PATHS,
  '404.html'
];

test('Brand SVGs exist with exact Concept A geometry and canonical light/dark/mono palettes', () => {
  const lightMark = readFileSync(resolve(root, 'assets/brand/logo-mark.svg'), 'utf8');
  assert.ok(lightMark.includes('viewBox="0 0 64 64"'));
  assert.ok(lightMark.includes('fill="#1C1917" d="M4 44h32L20 60H4z"'));
  assert.ok(lightMark.includes('fill="#B92B1E" d="M44 44V20L60 4v56H28z"'));

  const darkMark = readFileSync(resolve(root, 'assets/brand/logo-mark-dark.svg'), 'utf8');
  assert.ok(darkMark.includes('viewBox="0 0 64 64"'));
  assert.ok(darkMark.includes('fill="#F2EEE5" d="M4 44h32L20 60H4z"'));
  assert.ok(darkMark.includes('fill="#E5503C" d="M44 44V20L60 4v56H28z"'));

  const monoMark = readFileSync(resolve(root, 'assets/brand/logo-mark-mono.svg'), 'utf8');
  assert.ok(monoMark.includes('fill="currentColor"'));
  assert.ok(monoMark.includes('M4 44h32L20 60H4zM44 44V20L60 4v56H28z'));

  const lightLockup = readFileSync(resolve(root, 'assets/brand/logo-lockup.svg'), 'utf8');
  assert.ok(lightLockup.includes('viewBox="0 0 346 60"'));
  assert.ok(lightLockup.includes('fill="#1C1917"'));
  assert.ok(lightLockup.includes('fill="#B92B1E"'));

  const darkLockup = readFileSync(resolve(root, 'assets/brand/logo-lockup-dark.svg'), 'utf8');
  assert.ok(darkLockup.includes('viewBox="0 0 346 60"'));
  assert.ok(darkLockup.includes('fill="#F2EEE5"'));
  assert.ok(darkLockup.includes('fill="#E5503C"'));

  const faviconSvg = readFileSync(resolve(root, 'assets/favicon.svg'), 'utf8');
  assert.ok(faviconSvg.includes('prefers-color-scheme:dark'));
  assert.ok(faviconSvg.includes('#1C1917') && faviconSvg.includes('#B92B1E'));
  assert.ok(faviconSvg.includes('#F2EEE5') && faviconSvg.includes('#E5503C'));
});

test('PNG icons and social preview cards have exact dimensions and current figure stamps', () => {
  const expected = expectedStamp(schema);

  const fav32 = readPngFacts(readFileSync(resolve(root, 'assets/favicon-32x32.png')));
  assert.deepEqual([fav32.width, fav32.height], [32, 32]);

  const apple = readPngFacts(readFileSync(resolve(root, 'assets/apple-touch-icon.png')));
  assert.deepEqual([apple.width, apple.height], [180, 180]);

  const avatar = readPngFacts(readFileSync(resolve(root, 'assets/brand/github-avatar-512.png')));
  assert.deepEqual([avatar.width, avatar.height], [512, 512]);

  const og = readPngFacts(readFileSync(resolve(root, 'assets/og-card.png')));
  assert.deepEqual([og.width, og.height], [1200, 630]);
  assert.equal(og.figures, expected);

  const social = readPngFacts(readFileSync(resolve(root, 'assets/brand/github-social-preview.png')));
  assert.deepEqual([social.width, social.height], [1280, 640]);
  assert.equal(social.figures, expected);
});

test('All 51 canonical pages + 404.html wire Concept A masthead mark and favicon links cleanly', () => {
  assert.equal(ALL_HTML_FILES.length, 52);

  for (const icon of ['favicon.svg', 'favicon-32x32.png', 'apple-touch-icon.png']) {
    assert.ok(existsSync(resolve(dist, icon)), `Missing dist/${icon}`);
  }

  for (const rel of ALL_HTML_FILES) {
    const html = readFileSync(resolve(dist, rel), 'utf8');
    assert.equal(html.includes('href="data:,"'), false, `Placeholder data:, favicon still present in ${rel}`);
    assert.ok(html.includes('<link rel="icon" type="image/svg+xml" href="/favicon.svg">'), `Missing SVG favicon in ${rel}`);
    assert.ok(html.includes('<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">'), `Missing 32x32 PNG favicon in ${rel}`);
    assert.ok(html.includes('<link rel="apple-touch-icon" href="/apple-touch-icon.png">'), `Missing apple-touch-icon in ${rel}`);
    assert.ok(html.includes('class="masthead-mark"'), `Missing Concept A masthead mark in ${rel}`);
    assert.ok(html.includes('d="M4 44h32L20 60H4z"') && html.includes('d="M44 44V20L60 4v56H28z"'), `Missing Concept A paths in ${rel}`);
    assert.equal(/\sstyle\s*=/i.test(html), false, `Forbidden inline style= in ${rel}`);
  }

  const headers = readFileSync(resolve(dist, '_headers'), 'utf8');
  assert.ok(headers.includes('/favicon.svg\n  ! Content-Security-Policy\n'));
  assert.match(headers, /style-src 'sha256-[A-Za-z0-9+/=]+'; connect-src 'none'/);
  assert.equal(headers.includes('unsafe-inline'), false, 'CSP must never allow unsafe-inline');
});
