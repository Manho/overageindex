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

import { checkSources, extractStructuralSnapshot, MAX_BODY_BYTES } from '../scripts/check-pricing-sources.mjs';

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

    // 3. Policy body changed (50% -> 75%) -> price_changed + freezeComparison + ETag NOT overwritten
    const etagBefore = state.MOCK_POLICY.etag;
    stage = 'v2';
    out = await checkSources({ sources, state, allowLocal: true });
    state = out.state;
    assert.equal(out.results[0].status, 'price_changed');
    assert.equal(out.results[0].alert, true);
    assert.equal(out.results[0].freezeComparison, true);
    assert.equal(state.MOCK_POLICY.etag, etagBefore);
  } finally {
    await new Promise((r) => server.close(r));
  }
});
