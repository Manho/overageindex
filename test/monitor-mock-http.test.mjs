// Local HTTP Mock end-to-end verification of scripts/check-pricing-sources.mjs.
// Covers: 200, 304, nav-only silent change, missing-unit quarantine, challenge quarantine,
// footnote pending_review, price_changed + deduplication, 429 Retry-After backoff,
// 403 manual pause + resume recovery, and immutability of live pricing-schemas.json.

import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  checkSources,
  extractStructuralSnapshot,
  stripChromeHtml,
  MAX_BODY_BYTES,
  DEFAULT_STATE_PATH,
  POLICY_DOC_CONFIGS
} from '../scripts/check-pricing-sources.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const liveSchemaPath = resolve(__dirname, '../data/pricing-schemas.json');

function sha256File(p) {
  return createHash('sha256').update(readFileSync(p)).digest('hex');
}

test('Pricing monitor handles all HTTP mock paths without touching live pricing-schemas.json', async () => {
  const beforeHash = sha256File(liveSchemaPath);

  let mode = 'baseline';
  let seenConditionalHeaders = [];

  const server = createServer((req, res) => {
    seenConditionalHeaders.push({
      url: req.url,
      ifNoneMatch: req.headers['if-none-match'] || null,
      ifModifiedSince: req.headers['if-modified-since'] || null,
      ua: req.headers['user-agent'] || ''
    });

    if (mode === 'baseline') {
      res.writeHead(200, {
        'Content-Type': 'text/html; charset=utf-8',
        ETag: '"v1"',
        'Last-Modified': 'Wed, 23 Dec 2026 00:00:00 GMT'
      });
      res.end(`<html><body>
        <nav>Nav v1</nav>
        <main><table><tr><td>Logs Ingestion</td><td>$0.10 / GB</td></tr><tr><td>Indexed 30d</td><td>$3.75 / million events</td></tr></table>
        <p class="footnote">Standard list pricing applies.</p></main>
        <footer>Footer v1</footer>
      </body></html>`);
      return;
    }

    if (mode === 'not_modified') {
      if (req.headers['if-none-match'] === '"v1"') {
        res.writeHead(304);
        res.end();
        return;
      }
      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.end('unexpected 200');
      return;
    }

    if (mode === 'nav_only_change') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', ETag: '"v1-nav"' });
      res.end(`<html><body>
        <nav>Completely Different Nav Banner 2027</nav>
        <main><table><tr><td>Logs Ingestion</td><td>$0.10 / GB</td></tr><tr><td>Indexed 30d</td><td>$3.75 / million events</td></tr></table>
        <p class="footnote">Standard list pricing applies.</p></main>
        <footer>Updated Copyright Footer</footer>
      </body></html>`);
      return;
    }

    if (mode === 'missing_unit') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', ETag: '"v-broken"' });
      res.end(`<html><body><main><table><tr><td>Logs</td><td>Contact sales</td></tr></table></main></body></html>`);
      return;
    }

    if (mode === 'challenge') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(`<html><body><h1>Just a moment...</h1><p>Please verify you are human.</p></body></html>`);
      return;
    }

    if (mode === 'footnote_change') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', ETag: '"v1-fn"' });
      res.end(`<html><body>
        <main><table><tr><td>Logs Ingestion</td><td>$0.10 / GB</td></tr><tr><td>Indexed 30d</td><td>$3.75 / million events</td></tr></table>
        <p class="footnote">New footnote: 50% overage clause updated.</p></main>
      </body></html>`);
      return;
    }

    if (mode === 'price_hike') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', ETag: '"v2-hike"' });
      res.end(`<html><body>
        <main><table><tr><td>Logs Ingestion</td><td>$0.12 / GB</td></tr><tr><td>Indexed 30d</td><td><del>$3.75 / million events</del> $4.25 / million events</td></tr></table>
        <p class="footnote">Standard list pricing applies.</p></main>
      </body></html>`);
      return;
    }

    if (mode === 'force_304') {
      res.writeHead(304);
      res.end();
      return;
    }

    if (mode === 'rate_limit_429') {
      res.writeHead(429, { 'Retry-After': '120' });
      res.end('Too Many Requests');
      return;
    }

    if (mode === 'forbidden_403') {
      res.writeHead(403);
      res.end('Forbidden');
      return;
    }
  });

  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const { port } = server.address();
  const sources = [{ id: 'MOCK_DD', vendor: 'Datadog', url: `http://127.0.0.1:${port}/pricing` }];

  try {
    const t0 = Date.parse('2026-12-23T08:10:00Z');
    let state = {};

    // 1. Initial 200 baseline capture
    mode = 'baseline';
    let out = await checkSources({ sources, state, nowMs: t0, allowLocal: true });
    state = out.state;
    assert.equal(out.results[0].status, 'baseline_captured');
    assert.equal(out.results[0].liveRatesPreserved, true);
    assert.ok(seenConditionalHeaders[0].ua.includes('OverageIndex-RateCheck/1.0'));

    // 2. Conditional GET -> 304 Not Modified
    mode = 'not_modified';
    out = await checkSources({ sources, state, nowMs: t0 + 60_000, allowLocal: true });
    state = out.state;
    assert.equal(out.results[0].httpStatus, 304);
    assert.equal(out.results[0].status, 'not_modified');
    assert.equal(out.results[0].alert, false);
    assert.equal(seenConditionalHeaders[1].ifNoneMatch, '"v1"');
    assert.equal(seenConditionalHeaders[1].ifModifiedSince, 'Wed, 23 Dec 2026 00:00:00 GMT');

    // 3. Nav/footer-only HTML change -> silent no_change
    mode = 'nav_only_change';
    out = await checkSources({ sources, state, nowMs: t0 + 120_000, allowLocal: true });
    state = out.state;
    assert.equal(out.results[0].status, 'no_change');
    assert.equal(out.results[0].alert, false);

    // 4. Missing units -> quarantined (never $0)
    mode = 'missing_unit';
    out = await checkSources({ sources, state, nowMs: t0 + 180_000, allowLocal: true });
    state = out.state;
    assert.equal(out.results[0].status, 'quarantined');
    assert.equal(out.results[0].reason, 'missing_rates_or_units');
    assert.equal(out.results[0].freezeComparison, true);
    assert.equal(out.results[0].liveRatesPreserved, true);

    // 5. Challenge page -> quarantined
    mode = 'challenge';
    out = await checkSources({ sources, state, nowMs: t0 + 240_000, allowLocal: true });
    state = out.state;
    assert.equal(out.results[0].status, 'quarantined');
    assert.equal(out.results[0].reason, 'challenge_or_login_wall');

    // Recovery after quarantine -> clean 200 matches baseline -> recovered
    mode = 'baseline';
    out = await checkSources({ sources, state, nowMs: t0 + 300_000, allowLocal: true });
    state = out.state;
    assert.equal(out.results[0].status, 'recovered');

    // 6. Footnote changed while rates identical -> pending_review
    mode = 'footnote_change';
    out = await checkSources({ sources, state, nowMs: t0 + 360_000, allowLocal: true });
    state = out.state;
    assert.equal(out.results[0].status, 'pending_review');
    assert.equal(out.results[0].reason, 'footnote_text_changed');
    assert.equal(out.results[0].alert, true);

    // 7. Price hike -> price_changed (first time alert: true, freezeComparison: true)
    //    ETag MUST NOT advance to unapproved "v2-hike"
    const etagBeforeHike = state.MOCK_DD.etag;
    mode = 'price_hike';
    out = await checkSources({ sources, state, nowMs: t0 + 420_000, allowLocal: true });
    state = out.state;
    assert.equal(out.results[0].status, 'price_changed');
    assert.equal(out.results[0].alert, true);
    assert.equal(out.results[0].freezeComparison, true);
    assert.equal(out.results[0].pendingApproval, true);
    assert.equal(out.results[0].liveRatesPreserved, true);
    assert.equal(state.MOCK_DD.etag, etagBeforeHike, 'Unapproved price_changed must NOT overwrite cached ETag');

    // 8. Same price hike repeated -> duplicate_suppressed (alert: false, freezeComparison stays true)
    out = await checkSources({ sources, state, nowMs: t0 + 480_000, allowLocal: true });
    state = out.state;
    assert.equal(out.results[0].status, 'duplicate_suppressed');
    assert.equal(out.results[0].alert, false);
    assert.equal(out.results[0].freezeComparison, true);

    // 8b. Regression [P1]: Day 2 receives HTTP 304 Not Modified while price hike is still unapproved ->
    //     MUST preserve freezeComparison: true and pendingApproval: true!
    mode = 'force_304';
    out = await checkSources({ sources, state, nowMs: t0 + 510_000, allowLocal: true });
    state = out.state;
    assert.equal(out.results[0].httpStatus, 304);
    assert.equal(out.results[0].status, 'not_modified');
    assert.equal(out.results[0].freezeComparison, true, '304 must NEVER clear freezeComparison before human approval');
    assert.equal(out.results[0].pendingApproval, true);
    assert.equal(state.MOCK_DD.freezeComparison, true);

    // 9. 429 Too Many Requests -> backoff, skipped during window, recovered after window
    mode = 'rate_limit_429';
    const t429 = t0 + 540_000;
    out = await checkSources({ sources, state, nowMs: t429, allowLocal: true });
    state = out.state;
    assert.equal(out.results[0].status, 'backoff');
    assert.equal(out.results[0].retryAfterMs, 120_000);

    // Inside backoff window -> skipped_backoff
    out = await checkSources({ sources, state, nowMs: t429 + 30_000, allowLocal: true });
    state = out.state;
    assert.equal(out.results[0].status, 'skipped_backoff');

    // After backoff window -> baseline 200 -> recovered
    mode = 'baseline';
    out = await checkSources({ sources, state, nowMs: t429 + 130_000, allowLocal: true });
    state = out.state;
    assert.equal(out.results[0].status, 'recovered');

    // 10. 403 Forbidden -> paused_manual, skipped until explicit resume, then recovered
    mode = 'forbidden_403';
    out = await checkSources({ sources, state, nowMs: t429 + 200_000, allowLocal: true });
    state = out.state;
    assert.equal(out.results[0].status, 'paused_manual');
    assert.equal(out.results[0].freezeComparison, true);

    // Next check without resume -> skipped_paused
    out = await checkSources({ sources, state, nowMs: t429 + 260_000, allowLocal: true });
    state = out.state;
    assert.equal(out.results[0].status, 'skipped_paused');

    // Explicit resume + clean 200 -> recovered
    mode = 'baseline';
    out = await checkSources({
      sources,
      state,
      nowMs: t429 + 320_000,
      allowLocal: true,
      resumeIds: ['MOCK_DD']
    });
    state = out.state;
    assert.equal(out.results[0].status, 'recovered');

    // 11. Live pricing-schemas.json was NEVER mutated
    assert.equal(sha256File(liveSchemaPath), beforeHash);
  } finally {
    await new Promise((r) => server.close(r));
  }
});

test('Regression [R2-a]: benign reCAPTCHA scripts/attrs are NOT quarantined while real challenge interstitials ARE', () => {
  const benignRecaptchaHtml = `<!doctype html><html><head>
    <title>Vendor Pricing</title>
    <script src="https://www.google.com/recaptcha/api.js" async defer></script>
    <script type="importmap">{"imports":{"recaptcha":"common/recaptchaSubmit"}}</script>
  </head><body>
    <main>
      <p>Cloud logs ingestion: $0.50 / GB</p>
      <form data-recaptcha-site-key="6LcqMUUaTestKey"><input type="email" name="email" /></form>
    </main>
  </body></html>`;

  const okSnap = extractStructuralSnapshot(benignRecaptchaHtml, 'text/html; charset=utf-8');
  assert.equal(okSnap.ok, true, 'Benign reCAPTCHA script/attribute/importmap must NOT be quarantined');
  assert.ok(okSnap.rates.some((r) => r.unit === 'gb' && r.value === '0.50'));

  const realCloudflareWall = `<!doctype html><html><head><title>Just a moment...</title></head>
    <body><main><h1>Checking your browser</h1><p>Please complete the CAPTCHA to continue.</p></main></body></html>`;
  const cfSnap = extractStructuralSnapshot(realCloudflareWall, 'text/html');
  assert.equal(cfSnap.ok, false);
  assert.equal(cfSnap.reason, 'challenge_or_login_wall');

  const shortCaptchaInterstitial = `<!doctype html><html><head><title>Security Check</title></head>
    <body><main><p>CAPTCHA verification required before viewing this page.</p></main></body></html>`;
  const capSnap = extractStructuralSnapshot(shortCaptchaInterstitial, 'text/html');
  assert.equal(capSnap.ok, false);
  assert.equal(capSnap.reason, 'challenge_or_login_wall');
});

test('Regression [R2-b]: body size limit accepts 3 MiB HTML and rejects >5 MiB HTML', async () => {
  assert.equal(MAX_BODY_BYTES, 5 * 1024 * 1024);

  const pad3MiB = 'a'.repeat(3 * 1024 * 1024);
  const padOver5MiB = 'b'.repeat(5 * 1024 * 1024 + 4096);

  const server = createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    if (req.url === '/3mb') {
      res.end(`<html><body><main><p>$6.50 / 1k series</p><div>${pad3MiB}</div></main></body></html>`);
    } else {
      res.end(`<html><body><main><p>$6.50 / 1k series</p><div>${padOver5MiB}</div></main></body></html>`);
    }
  });

  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const { port } = server.address();
  try {
    const out = await checkSources({
      sources: [
        { id: 'BIG_3MB', vendor: 'Grafana Cloud', url: `http://127.0.0.1:${port}/3mb` },
        { id: 'TOO_BIG_5MB', vendor: 'Grafana Cloud', url: `http://127.0.0.1:${port}/over5mb` }
      ],
      state: {},
      allowLocal: true
    });
    assert.equal(out.results[0].status, 'baseline_captured');
    assert.equal(out.results[1].status, 'quarantined');
    assert.equal(out.results[1].reason, 'response_too_large');
  } finally {
    await new Promise((r) => server.close(r));
  }
});

test('Regression [R2-c]: generic HTML <table> row extractor parses Datadog <tr>/<td> price columns', () => {
  const ddTableHtml = `<!doctype html><html><body><main>
    <table>
      <thead><tr>
        <th>Product</th><th>Billing Unit</th>
        <th data-col-name="annual">Billed Annually</th>
        <th data-col-name="month-to-month">Billed Month-to-month</th>
        <th data-col-name="on-demand">Billed On-demand</th>
      </tr></thead>
      <tbody>
        <tr>
          <td>Logs - Ingestion <span><br>Per ingested logs (1GB), per month</span></td>
          <td>Per ingested logs (1GB), per month</td>
          <td data-col-name="billed annually">$<span>0.10</span></td>
          <td data-col-name="billed month-to-month">$<span>0.10</span></td>
          <td data-col-name="billed on-demand">$<span>0.10</span></td>
        </tr>
        <tr>
          <td>Logs - Indexed Log Events <span><br>Per 1M indexed logs (30-day retention), per month</span></td>
          <td>Per 1M indexed logs (30-day retention), per month</td>
          <td data-col-name="billed annually">$<span>2.50</span></td>
          <td data-col-name="billed month-to-month">$<span>3</span></td>
          <td data-col-name="billed on-demand">$<span>3.75</span></td>
        </tr>
      </tbody>
    </table>
  </main></body></html>`;

  const snap = extractStructuralSnapshot(ddTableHtml, 'text/html');
  assert.equal(snap.ok, true);
  const values = snap.rates.map((r) => r.value);
  assert.ok(values.includes('0.10'), 'Expected $0.10 log ingestion rate');
  assert.ok(values.includes('2.50'), 'Expected $2.50 annual 30d indexed rate');
  assert.ok(values.includes('3'), 'Expected $3 month-to-month 30d indexed rate');
  assert.ok(values.includes('3.75'), 'Expected $3.75 on-demand 30d indexed rate');
  assert.ok(
    snap.rates.some((r) => r.value === '3.75' && r.unit.includes('30-day retention') && r.unit.includes('billed on-demand')),
    'Expected on-demand column context paired with 30-day retention unit'
  );
});

test('Regression [R2-d]: rateUnitRe parses $49/month as month (not m) and captures qualified units', () => {
  const html = `<html><body><main>
    <p>Teams plan: $49/month minimum spend and $0.10/mn samples.</p>
    <p>New Relic: $10/first user and $99/additional user.</p>
    <p>Honeycomb Pro: $150 / 50M events.</p>
    <p>ClickHouse GA: $0.20 per uncompressed GB and $0.05 / 1M data points.</p>
  </main></body></html>`;

  const snap = extractStructuralSnapshot(html, 'text/html');
  assert.equal(snap.ok, true);
  assert.ok(!snap.units.includes('m'), `Unexpected truncated unit "m" in ${JSON.stringify(snap.units)}`);
  assert.ok(snap.rates.some((r) => r.value === '49' && r.unit === 'month'));
  assert.ok(snap.rates.some((r) => r.value === '0.10' && r.unit === 'mn samples'));
  assert.ok(snap.rates.some((r) => r.value === '10' && r.unit === 'first user'));
  assert.ok(snap.rates.some((r) => r.value === '99' && r.unit === 'additional user'));
  assert.ok(snap.rates.some((r) => r.value === '150' && r.unit === '50m events'));
  assert.ok(snap.rates.some((r) => r.value === '0.20' && r.unit === 'uncompressed gb'));
  assert.ok(snap.rates.some((r) => r.value === '0.05' && r.unit === '1m data points'));
});

test('Regression [R2-d2]: OpenObserve Astro island pricingOptions extracts $0.70/GB PAYG alongside $0.50/GB annual', () => {
  const propsJson = JSON.stringify({
    data: [
      1,
      [
        [
          0,
          {
            pricingOptions: [
              1,
              [
                [0, { label: [0, 'Pay as you go'], price: [0, '$0.70'], period: [0, '/GB ingested'] }],
                [0, { label: [0, 'Annual contract'], price: [0, '$0.50'], period: [0, '/GB ingested'] }]
              ]
            ]
          }
        ]
      ]
    ]
  }).replace(/"/g, '&quot;');

  const ooHtml = `<!doctype html><html><body>
    <astro-island component-url="/pricing.js" props="${propsJson}">
      <main><p>$0.50/GB ingested* + $0.01/GB queried</p></main>
    </astro-island>
  </body></html>`;

  const snap = extractStructuralSnapshot(ooHtml, 'text/html');
  assert.equal(snap.ok, true);
  assert.ok(
    snap.rates.some((r) => r.value === '0.70' && r.unit.includes('pay as you go')),
    `Expected $0.70 PAYG rate from Astro props, got ${JSON.stringify(snap.rates)}`
  );
  assert.ok(
    snap.rates.some((r) => r.value === '0.50' && r.unit.includes('annual contract')),
    `Expected $0.50 annual rate from Astro props, got ${JSON.stringify(snap.rates)}`
  );
});

test('Regression [R2-e]: policy_doc mode captures baseline, ignores chrome changes, and detects policy edits', async () => {
  let stage = 'v1';
  const server = createServer((req, res) => {
    if (stage === 'v1') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', ETag: '"doc-v1"' });
      res.end(`<html><body>
        <nav>Header v1</nav>
        <main><h1>Log Management Billing</h1><p>If you are below commitment, your bill stays the same. If you over-consume, on-demand usage is charged with a 50% premium over your committed monthly rate.</p></main>
        <footer>Footer v1</footer>
      </body></html>`);
      return;
    }
    if (stage === 'v1_nav_only') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', ETag: '"doc-v1b"' });
      res.end(`<html><body>
        <nav>Completely New Header Banner</nav>
        <main><h1>Log Management Billing</h1><p>If you are below commitment, your bill stays the same. If you over-consume, on-demand usage is charged with a 50% premium over your committed monthly rate.</p></main>
        <footer>Footer v2</footer>
      </body></html>`);
      return;
    }
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', ETag: '"doc-v2"' });
    res.end(`<html><body>
      <main><h1>Log Management Billing</h1><p>If you are below commitment, your bill stays the same. If you over-consume, on-demand usage is charged with a 75% premium over your committed monthly rate.</p></main>
    </body></html>`);
  });

  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const { port } = server.address();
  const sources = [
    {
      id: 'MOCK_POLICY',
      vendor: 'Datadog',
      url: `http://127.0.0.1:${port}/docs`,
      mode: 'policy_doc',
      anchors: ['commitment', 'on-demand']
    }
  ];

  try {
    let state = {};
    // 1. Baseline capture with zero dollar signs
    let out = await checkSources({ sources, state, allowLocal: true });
    state = out.state;
    assert.equal(out.results[0].status, 'baseline_captured');
    assert.equal(state.MOCK_POLICY.etag, '"doc-v1"');

    // 2. Chrome-only change -> silent no_change
    stage = 'v1_nav_only';
    out = await checkSources({ sources, state, allowLocal: true });
    state = out.state;
    assert.equal(out.results[0].status, 'no_change');
    assert.equal(out.results[0].alert, false);

    // 3. Policy body changed (50% -> 75%) -> pending_review (alert: true, freezeComparison stays false, ETag NOT overwritten)
    const etagBefore = state.MOCK_POLICY.etag;
    stage = 'v2';
    out = await checkSources({ sources, state, allowLocal: true });
    state = out.state;
    assert.equal(out.results[0].status, 'pending_review');
    assert.equal(out.results[0].reason, 'policy_doc_changed');
    assert.equal(out.results[0].alert, true);
    assert.equal(out.results[0].freezeComparison, false);
    assert.equal(state.MOCK_POLICY.etag, etagBefore);

    // 4. Repeated identical policy diff -> duplicate_suppressed (alert: false)
    out = await checkSources({ sources, state, allowLocal: true });
    state = out.state;
    assert.equal(out.results[0].status, 'duplicate_suppressed');
    assert.equal(out.results[0].alert, false);
  } finally {
    await new Promise((r) => server.close(r));
  }
});

test('Regression [P1-1]: policy_doc strips HC_THROTTLE timestamps, DD_LOG_BILLING sidebar, and BS_API_DOCS <main> sidebar while detecting real billing-rule edits', async () => {
  let variant = 'v1';
  const server = createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    if (req.url === '/hc') {
      const updatedAgo = variant === 'noise' ? 'Last updated 10 months ago' : 'Last updated 9 months ago';
      const related = variant === 'noise' ? 'Brand New Related Article Link' : 'How do I delete a team?';
      const rule =
        variant === 'rule_change'
          ? 'exceeded its events per month (EPM) limit for one month (throttling after 30 days).'
          : 'exceeded its events per month (EPM) limit for two months in a row.';
      res.end(`<html><body>
        <div class="top-nav">Platform Solutions Pricing ${variant === 'noise' ? 'NEW BANNER' : ''}</div>
        <div class="kb-article">
          <h1>I got a message saying my events are being "throttled." What gives?</h1>
          <div class="kb-article-meta">${updatedAgo}</div>
          <p>For Honeycomb Free and Honeycomb Pro plans, Honeycomb engages event throttling as a last resort when an account has ${rule} Throttling is automatically removed after 72 consecutive hours under the daily target.</p>
        </div>
        <div class="related"><h3>Related Articles</h3><p>${related}</p></div>
      </body></html>`);
      return;
    }

    if (req.url === '/dd') {
      const sidebar = variant === 'noise' ? 'Renamed Sidebar Section New Product Link' : 'Original Sidebar Docs Tree';
      const aiFooter = variant === 'noise' ? 'Ask AI Updated Prompt v2' : 'Ask AI Original Prompt v1';
      const premium = variant === 'rule_change' ? '75% premium' : '50% premium';
      res.end(`<html><body>
        <div class="docs-sidebar">${sidebar}</div>
        <div id="mainContent">
          <h1 id="pagetitle">Log Management Billing</h1>
          <p>If you are below commitment, your bill stays the same. If you over-consume, the committed amount is subtracted and on demand usage is charged with a ${premium}. Commitments are monthly across indexed log events.</p>
        </div>
        <div class="demo-modal">Request a personalized demo</div>
        <div class="ai-widget">${aiFooter}</div>
      </body></html>`);
      return;
    }

    if (req.url === '/bs') {
      const sidebar = variant === 'noise' ? 'Search docs New Sidebar Menu Item 2027' : 'Search docs Original Sidebar Menu';
      const endpointBody =
        variant === 'rule_change'
          ? 'GET https://betterstack.com/api/v2/pricing now requires paid auth token for pay-as-you-go rates and included quotas.'
          : 'A request without a token returns the public prices of the pay-as-you-go plan for GET https://betterstack.com/api/v2/pricing with included usage units.';
      res.end(`<html><body><main>
        <div class="sidebar-inside-main">${sidebar}</div>
        <article class="outer-doc">
          <h1>Get pricing</h1>
          <article data-api="endpoint"><p>${endpointBody}</p></article>
          <article data-api="responses"><p>200 OK returns list of regional pricing items for logs ingestion and retention.</p></article>
        </article>
      </main></body></html>`);
      return;
    }
  });

  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const { port } = server.address();
  const sources = [
    { id: 'HC_THROTTLE', vendor: 'Honeycomb', url: `http://127.0.0.1:${port}/hc`, ...POLICY_DOC_CONFIGS.HC_THROTTLE },
    { id: 'DD_LOG_BILLING', vendor: 'Datadog', url: `http://127.0.0.1:${port}/dd`, ...POLICY_DOC_CONFIGS.DD_LOG_BILLING },
    { id: 'BS_API_DOCS', vendor: 'Better Stack', url: `http://127.0.0.1:${port}/bs`, ...POLICY_DOC_CONFIGS.BS_API_DOCS }
  ];

  try {
    variant = 'v1';
    let out = await checkSources({ sources, state: {}, allowLocal: true });
    let state = out.state;
    assert.deepEqual(
      out.results.map((r) => r.status),
      ['baseline_captured', 'baseline_captured', 'baseline_captured']
    );

    // Relative timestamp tick + sidebar/footer churn -> ALL 3 must be silent no_change!
    variant = 'noise';
    out = await checkSources({ sources, state, allowLocal: true });
    state = out.state;
    assert.deepEqual(
      out.results.map((r) => r.status),
      ['no_change', 'no_change', 'no_change']
    );
    assert.deepEqual(
      out.results.map((r) => r.alert),
      [false, false, false]
    );

    // Real billing-rule edits -> detected with alert: true (anchor-breaking edits on an established
    // vendor doc emit pending_review + missingAnchors + alert: true; never silent!)
    variant = 'rule_change';
    out = await checkSources({ sources, state, allowLocal: true });
    // HC_THROTTLE changed "two months in a row" while other vendor anchors remain -> pending_review + alert: true + missingAnchors
    assert.equal(out.results[0].id, 'HC_THROTTLE');
    assert.equal(out.results[0].status, 'pending_review');
    assert.equal(out.results[0].reason, 'policy_anchor_changed');
    assert.equal(out.results[0].alert, true);
    assert.deepEqual(out.results[0].missingAnchors, ['two months in a row']);
    assert.equal(out.results[0].freezeComparison, false);
    // DD_LOG_BILLING changed "50% premium" -> pending_review + alert: true + missingAnchors
    assert.equal(out.results[1].id, 'DD_LOG_BILLING');
    assert.equal(out.results[1].status, 'pending_review');
    assert.equal(out.results[1].reason, 'policy_anchor_changed');
    assert.equal(out.results[1].alert, true);
    assert.deepEqual(out.results[1].missingAnchors, ['50% premium']);
    assert.equal(out.results[1].freezeComparison, false);
    // BS_API_DOCS kept anchors but changed auth requirement -> pending_review (alert: true, freezeComparison: false)
    assert.equal(out.results[2].id, 'BS_API_DOCS');
    assert.equal(out.results[2].status, 'pending_review');
    assert.equal(out.results[2].reason, 'policy_doc_changed');
    assert.equal(out.results[2].alert, true);
    assert.equal(out.results[2].freezeComparison, false);

    // Also verify "Last updated a year ago" / "Last updated an hour ago" are stripped cleanly
    const aYearSnap = extractStructuralSnapshot(
      '<html><body><h1>I got a message saying my events are being "throttled." What gives?</h1><div>Last updated a year ago</div><p>Honeycomb engages event throttling when an account exceeds EPM for two months in a row; removed after 72 consecutive hours.</p></body></html>',
      'text/html',
      POLICY_DOC_CONFIGS.HC_THROTTLE
    );
    const anHourSnap = extractStructuralSnapshot(
      '<html><body><h1>I got a message saying my events are being "throttled." What gives?</h1><div>Last updated an hour ago</div><p>Honeycomb engages event throttling when an account exceeds EPM for two months in a row; removed after 72 consecutive hours.</p></body></html>',
      'text/html',
      POLICY_DOC_CONFIGS.HC_THROTTLE
    );
    assert.equal(aYearSnap.ok, true);
    assert.equal(anHourSnap.ok, true);
    assert.equal(aYearSnap.structuralDigest, anHourSnap.structuralDigest);
  } finally {
    await new Promise((r) => server.close(r));
  }
});

test('Regression [P1-2]: mid-body TCP reset records network_error for failing source and completes remaining sources', async () => {
  const server = createServer((req, res) => {
    if (req.url === '/reset-mid-body') {
      res.writeHead(200, {
        'Content-Type': 'text/html; charset=utf-8',
        'Content-Length': '50000'
      });
      res.write('<html><body><main><p>Partial pricing...');
      setTimeout(() => req.socket.destroy(), 15);
      return;
    }
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', ETag: '"ok-v1"' });
    res.end('<html><body><main><p>Logs: $0.40 / GB</p></main></body></html>');
  });

  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const { port } = server.address();
  try {
    const out = await checkSources({
      sources: [
        { id: 'FLAKY_1', vendor: 'Flaky', url: `http://127.0.0.1:${port}/reset-mid-body` },
        { id: 'HEALTHY_2', vendor: 'Healthy', url: `http://127.0.0.1:${port}/healthy` }
      ],
      state: {},
      allowLocal: true
    });
    assert.equal(out.results.length, 2);
    assert.equal(out.results[0].id, 'FLAKY_1');
    assert.equal(out.results[0].status, 'network_error');
    assert.equal(out.results[0].liveRatesPreserved, true);
    assert.equal(out.results[1].id, 'HEALTHY_2');
    assert.equal(out.results[1].status, 'baseline_captured');
    assert.equal(out.state.HEALTHY_2.etag, '"ok-v1"');
  } finally {
    await new Promise((r) => server.close(r));
  }
});

test('Regression [P2-3]: stream-bounded body cap aborts chunked >5 MiB stream without buffering entire response', async () => {
  const chunk = Buffer.alloc(256 * 1024, 'x'); // 256 KiB
  const totalChunksToAttempt = 80; // 20 MiB if uncancelled
  let chunksWritten = 0;

  const server = createServer((req, res) => {
    // Chunked transfer (no Content-Length) to force streaming reader enforcement
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    let closed = false;
    res.on('close', () => {
      closed = true;
    });
    const sendNext = () => {
      if (closed || chunksWritten >= totalChunksToAttempt) {
        if (!res.writableEnded) res.end();
        return;
      }
      chunksWritten++;
      res.write(chunk, () => {
        setImmediate(sendNext);
      });
    };
    sendNext();
  });

  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const { port } = server.address();
  try {
    const out = await checkSources({
      sources: [{ id: 'STREAM_BIG', vendor: 'BigVendor', url: `http://127.0.0.1:${port}/stream` }],
      state: {},
      allowLocal: true
    });
    assert.equal(out.results[0].status, 'quarantined');
    assert.equal(out.results[0].reason, 'response_too_large');
    assert.ok(
      chunksWritten < totalChunksToAttempt,
      `Expected streaming abort before all ${totalChunksToAttempt} chunks (wrote ${chunksWritten})`
    );
  } finally {
    await new Promise((r) => server.close(r));
  }
});

test('Regression [P2-4]: JSON pricing endpoints quarantine error/challenge/empty payloads and accept valid data arrays', () => {
  const denied = extractStructuralSnapshot('{"error":"Access denied"}', 'application/json');
  assert.equal(denied.ok, false);
  assert.equal(denied.reason, 'challenge_or_login_wall');

  const apiErr = extractStructuralSnapshot('{"error":"Service unavailable"}', 'application/json');
  assert.equal(apiErr.ok, false);
  assert.equal(apiErr.reason, 'json_error_response');

  const emptyData = extractStructuralSnapshot('{"data":[]}', 'application/json');
  assert.equal(emptyData.ok, false);
  assert.equal(emptyData.reason, 'empty_json_payload');

  const successFalse = extractStructuralSnapshot('{"success":false}', 'application/json');
  assert.equal(successFalse.ok, false);
  assert.equal(successFalse.reason, 'json_error_response');

  const code500 = extractStructuralSnapshot('{"code":500,"msg":"internal error"}', 'application/json');
  assert.equal(code500.ok, false);
  assert.equal(code500.reason, 'json_error_response');

  const arrayErr = extractStructuralSnapshot('[{"error":"unauthorized"}]', 'application/json');
  assert.equal(arrayErr.ok, false);
  assert.equal(arrayErr.reason, 'challenge_or_login_wall');

  const dataErrItem = extractStructuralSnapshot('{"data":[{"error":"x"}]}', 'application/json');
  assert.equal(dataErrItem.ok, false);
  assert.equal(dataErrItem.reason, 'json_error_response');

  const dataNonPricing = extractStructuralSnapshot('{"data":[{"id":"note","text":"maintenance"}]}', 'application/json');
  assert.equal(dataNonPricing.ok, false);
  assert.equal(dataNonPricing.reason, 'invalid_json_pricing_payload');

  const validBsApi = extractStructuralSnapshot(
    JSON.stringify({
      data: [{ id: 'logs:ingestion:us', type: 'price', attributes: { price: 0.15, unit: 'GB' } }]
    }),
    'application/json; charset=utf-8'
  );
  assert.equal(validBsApi.ok, true);
  assert.equal(validBsApi.kind, 'json');
});

test('Regression [P2-5]: all 5 policy_doc configs define anchors and quarantine Imperva/PerimeterX/login/soft-404 pages', () => {
  for (const id of ['DD_LOG_BILLING', 'NR_USER_BILLING', 'GF_METRICS_DOCS', 'BS_API_DOCS', 'HC_THROTTLE']) {
    const cfg = POLICY_DOC_CONFIGS[id];
    assert.ok(cfg && cfg.mode === 'policy_doc', `Expected policy_doc config for ${id}`);
    assert.ok(Array.isArray(cfg.anchors) && cfg.anchors.length >= 3, `Expected >=3 required anchors for ${id}`);
  }

  const walls = [
    '<html><head><title>Blocked</title></head><body><main><p>Request unsuccessful. Incapsula incident ID: 1234567890.</p></main></body></html>',
    '<html><head><title>Human Verification</title></head><body><main><p>Press &amp; Hold to confirm you are a human (PerimeterX).</p></main></body></html>',
    '<html><head><title>Security</title></head><body><main><p>Verifying you are human. This may take a few seconds.</p></main></body></html>',
    '<html><head><title>Sign in</title></head><body><main><p>Please sign in to continue viewing documentation.</p></main></body></html>'
  ];
  for (const html of walls) {
    const snap = extractStructuralSnapshot(html, 'text/html', POLICY_DOC_CONFIGS.DD_LOG_BILLING);
    assert.equal(snap.ok, false);
    assert.equal(snap.reason, 'challenge_or_login_wall');
  }

  // Soft-404 / marketing landing page without challenge keywords -> quarantined by missing_policy_anchors
  const soft404 =
    '<html><head><title>Page Not Found</title></head><body><main><h1>We moved this page</h1><p>Explore our observability platform documentation and customer stories to learn more about monitoring modern cloud infrastructure at scale.</p></main></body></html>';
  const softSnap = extractStructuralSnapshot(soft404, 'text/html', POLICY_DOC_CONFIGS.GF_METRICS_DOCS);
  assert.equal(softSnap.ok, false);
  assert.equal(softSnap.reason, 'missing_policy_anchors');
});

test('Regression [P2-6]: default state path stays repo-local gitignored .monitor-state.json (not OS tmpdir)', () => {
  const expectedPath = resolve(__dirname, '../.monitor-state.json');
  assert.equal(DEFAULT_STATE_PATH, expectedPath);
});

test('Regression [P2-7]: malformed 400KB+ unclosed HTML completes in linear time (<200ms)', () => {
  const malformed = '<table><tr><td><title><div class="footnote"><article><main>'.repeat(8000);
  assert.ok(malformed.length > 400_000);

  const t0 = performance.now();
  const snap = extractStructuralSnapshot(malformed, 'text/html');
  const elapsedMs = performance.now() - t0;

  assert.equal(snap.ok, false);
  assert.equal(snap.reason, 'missing_rates_or_units');
  assert.ok(elapsedMs < 200, `Expected linear-time parsing <200ms on malformed HTML, took ${elapsedMs.toFixed(1)}ms`);
});

test('Regression [R2-P1]: literal "<script" inside a <script> block does NOT leave subsequent <script> tags unstripped', () => {
  const htmlV1 = `<!doctype html><html><head>
    <script>const snippet = "<script src=\\"https://example.com/a.js\\">"; console.log(snippet);</script>
    <script>/* analytics v1 */</script>
  </head><body><main><p>Logs: $0.15 / GB</p></main></body></html>`;

  const htmlV2 = `<!doctype html><html><head>
    <script>const snippet = "<script src=\\"https://example.com/a.js\\">"; console.log(snippet);</script>
    <script>/* promo note: $99 / month inside JS comment */ const fake = "$99 / month";</script>
  </head><body><main><p>Logs: $0.15 / GB</p></main></body></html>`;

  const stripped1 = stripChromeHtml(htmlV1);
  const stripped2 = stripChromeHtml(htmlV2);
  assert.equal(/<script\b/i.test(stripped1), false, 'All <script> blocks must be stripped from v1');
  assert.equal(/<script\b/i.test(stripped2), false, 'All <script> blocks must be stripped from v2');
  assert.equal(stripped2.includes('$99 / month'), false, 'JS comment/string inside subsequent <script> must be stripped');

  const snap1 = extractStructuralSnapshot(htmlV1, 'text/html');
  const snap2 = extractStructuralSnapshot(htmlV2, 'text/html');
  assert.equal(snap1.ok, true);
  assert.equal(snap2.ok, true);
  assert.equal(snap1.structuralDigest, snap2.structuralDigest);
  assert.equal(
    snap2.rates.some((r) => r.value === '99'),
    false,
    'Rates inside <script> must NEVER leak into extracted pricing rates'
  );
});

test('Regression [R2-P2]: soft-404 with 0 matching anchors on policy_doc is quarantined WITH alert: true and missingAnchors', async () => {
  const server = createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(
      '<html><head><title>Page Not Found</title></head><body><main><h1>We moved this page</h1><p>Explore our observability platform documentation and customer stories to learn more about monitoring modern cloud infrastructure at scale.</p></main></body></html>'
    );
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const { port } = server.address();
  try {
    const out = await checkSources({
      sources: [
        {
          id: 'GF_METRICS_DOCS',
          vendor: 'Grafana Cloud',
          url: `http://127.0.0.1:${port}/moved`,
          ...POLICY_DOC_CONFIGS.GF_METRICS_DOCS
        }
      ],
      state: { GF_METRICS_DOCS: { structuralDigest: 'prior-digest' } },
      allowLocal: true
    });
    assert.equal(out.results[0].status, 'quarantined');
    assert.equal(out.results[0].reason, 'missing_policy_anchors');
    assert.equal(out.results[0].alert, true);
    assert.deepEqual(out.results[0].missingAnchors, POLICY_DOC_CONFIGS.GF_METRICS_DOCS.anchors);
  } finally {
    await new Promise((r) => server.close(r));
  }
});
