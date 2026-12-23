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

import { checkSources } from '../scripts/check-pricing-sources.mjs';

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
