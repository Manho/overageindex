#!/usr/bin/env node
// Deterministic static site generator for OverageIndex.
// Validates pricing-schemas.json strictly and pre-renders complete no-JS HTML, JSON-LD,
// llms.txt, robots.txt, sitemap.xml, _headers, 404.html, IndexNow key, and local JS modules.

import { readFileSync, writeFileSync, mkdirSync, rmSync, copyFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { assertValidPricingSchema } from '../src/schema/validate.mjs';
import {
  simulateHotLogs,
  computeNextMonthRecommit,
  computeQueryCrossover,
  LEGAL_DISCLAIMER
} from '../src/engine/core.mjs';
import {
  evaluateNewRelicSeats,
  evaluateGrafanaDpm,
  evaluateBetterStackRegional
} from '../src/engine/drills.mjs';
import { SITE, FAQ_ITEMS } from '../src/site/config.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');
const dist = resolve(root, 'dist');

const schemaRaw = readFileSync(resolve(root, 'data/pricing-schemas.json'), 'utf8');
const schema = assertValidPricingSchema(JSON.parse(schemaRaw));

function esc(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function wrapEmailOff(html) {
  const emailEsc = esc(SITE.contactEmail);
  const mailLink = `<!--email_off--><a href="mailto:${emailEsc}">${emailEsc}</a><!--/email_off-->`;
  return html.replaceAll(emailEsc, mailLink);
}

function renderSourceListHtml(refIds) {
  return refIds
    .map((id) => {
      const s = schema.sources[id];
      if (!s) return '';
      return `<li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">${esc(s.vendor)}: ${esc(s.section)}</a> (Verified ${esc(s.checkedAt)})</li>`;
    })
    .join('');
}

function buildJsonLd() {
  const graph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${SITE.origin}/#website`,
        url: `${SITE.origin}/`,
        name: SITE.brand,
        description: SITE.tagline,
        publisher: { '@id': `${SITE.origin}/#org` }
      },
      {
        '@type': 'Organization',
        '@id': `${SITE.origin}/#org`,
        name: SITE.brand,
        url: `${SITE.origin}/`,
        email: SITE.contactEmail
      },
      {
        '@type': 'SoftwareApplication',
        '@id': `${SITE.origin}/#app`,
        name: SITE.brand,
        description: SITE.tagline,
        url: `${SITE.origin}/`,
        downloadUrl: `${SITE.origin}/pricing-schemas.json`,
        applicationCategory: 'FinanceApplication',
        operatingSystem: 'Web, CLI',
        softwareVersion: schema.revision,
        sameAs: [`${SITE.origin}/`],
        offers: {
          '@type': 'Offer',
          price: SITE.toolPriceUSD,
          priceCurrency: 'USD'
        },
        publisher: { '@id': `${SITE.origin}/#org` }
      },
      {
        '@type': 'FAQPage',
        '@id': `${SITE.origin}/#faq`,
        mainEntity: FAQ_ITEMS.map((item) => ({
          '@type': 'Question',
          name: item.name,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.answer
          }
        }))
      }
    ]
  };
  return JSON.stringify(graph).replace(/</g, '\\u003c');
}

function renderLayout({ title, description, canonicalPath, activeNav, noindex = false, jsonLd = null, bodyHtml, includeAppScript = false }) {
  const canonicalUrl = `${SITE.origin}${canonicalPath}`;
  const cspMeta =
    "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'none'; font-src 'none'; form-action 'none'; base-uri 'none'";

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta http-equiv="Content-Security-Policy" content="${cspMeta}">
  <meta name="referrer" content="no-referrer">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  ${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${esc(canonicalUrl)}">`}
  <link rel="stylesheet" href="/assets/styles.css">
  ${jsonLd ? `<script type="application/ld+json">${jsonLd}</script>` : ''}
</head>
<body>
  <header class="audit-topbar">
    <div class="audit-topbar-inner">
      <a class="brand-mark" href="/">${esc(SITE.brand)}</a>
      <div class="audit-stamp">Synthetic Example · Public List Prices · Verified ${esc(schema.verifiedAt)}</div>
      <nav class="top-nav" aria-label="Primary">
        <a href="/"${activeNav === 'home' ? ' aria-current="page"' : ''}>Simulator</a>
        <a href="/methodology/"${activeNav === 'methodology' ? ' aria-current="page"' : ''}>Methodology &amp; Revision Log</a>
      </nav>
    </div>
  </header>
  <main class="page-wrap">
    ${bodyHtml}
    <footer class="site-footer">
      <p><strong>Disclosure:</strong> ${esc(LEGAL_DISCLAIMER)}</p>
      <p><strong>Independence Charter:</strong> OverageIndex operates as an independent public rate-card audit. No affiliate links, no tracking scripts, no external fonts, and no paid rankings. Corrections (public source links and redacted numbers only): ${wrapEmailOff(esc(SITE.contactEmail))}.</p>
      <div class="footer-links">
        <a href="/">Simulator</a>
        <a href="/methodology/">Methodology &amp; Coverage Boundaries</a>
        <a href="/pricing-schemas.json">pricing-schemas.json</a>
        <a href="/llms.txt">llms.txt</a>
      </div>
    </footer>
  </main>
  ${includeAppScript ? '<script type="module" src="/assets/js/app.mjs"></script>' : ''}
</body>
</html>
`;
}

function buildHomeHtml() {
  const defaultSim = simulateHotLogs(schema, {
    ingestedGB: '300',
    indexedM: '300',
    committedM: '300',
    queryGB: '3000',
    spikeWindowHours: '0',
    spikeFactor: '1',
    spikeMode: 'baseline'
  });

  const crossover = computeQueryCrossover(schema);
  const recommitPoints = ['29', '30', '31'].map((m) =>
    computeNextMonthRecommit(schema, { ingestedGB: '300', indexedM: m, lockedCommittedM: '300' })
  );
  const nr5 = evaluateNewRelicSeats(schema, { edition: 'standard', fullUsers: 5, coreUsers: 0 });
  const gf60 = evaluateGrafanaDpm(schema, { activeSeries: '8000', scrapeIntervalSec: '60' });
  const gf15 = evaluateGrafanaDpm(schema, { activeSeries: '8000', scrapeIntervalSec: '15' });
  const bs303 = evaluateBetterStackRegional(schema, { ingestedGB: '303' });

  const preRenderedRows = defaultSim.rows
    .map((row) => {
      const lineBreakdowns = row.incident.lines
        .map((l) => `<div>${esc(l.label)}: ${esc(l.formulaText)} = <strong>${esc(l.amount.formatUSD())}</strong></div>`)
        .join('');
      const allRefs = [...new Set([...row.incident.refs, ...row.incident.lines.flatMap((l) => l.refs)])];
      return `<tr data-vendor="${esc(row.vendor)}">
        <td class="cell-vendor">
          <div class="vendor-name">${esc(row.displayName)}</div>
          <div class="vendor-basis">${esc(row.contractBasis)}</div>
          <details class="formula-details">
            <summary>Formula &amp; verified sources</summary>
            <div class="formula-box">
              ${lineBreakdowns}
              <div>Total: ${esc(row.incident.totalFormulaText)}</div>
              <ul>${renderSourceListHtml(allRefs)}</ul>
            </div>
          </details>
        </td>
        <td class="num" data-label="Baseline (30d)"><div><span class="amount-main">${esc(row.baseline.total.formatUSD())}</span></div></td>
        <td class="num" data-label="Incident Month (30d)"><div><span class="amount-main">${esc(row.incident.total.formatUSD())}</span></div></td>
        <td class="num" data-label="Incident Delta"><div><span class="delta-zero">${esc(row.delta.formatUSD({ signed: true }))}</span></div></td>
        <td data-label="Status"><span class="status-code status-${esc(row.status)}">${esc(row.status)}</span></td>
      </tr>`;
    })
    .join('');

  const crossoverRows = crossover.points
    .map(
      (p) => `<tr>
      <td class="num">${esc(p.queryGB.formatNumber(0))} GB</td>
      <td class="num">${esc(p.openObserve.total.formatUSD())}</td>
      <td class="num">${esc(p.datadogOnDemand.total.formatUSD())}</td>
      <td class="num">${esc(p.diffVsDatadog.formatUSD({ signed: true }))}</td>
      <td class="num">${esc(p.signozStandalone.total.formatUSD())}</td>
    </tr>`
    )
    .join('');

  const recommitRows = recommitPoints
    .map(
      (r) => `<tr>
      <td class="num">${esc(r.indexedM.formatNumber(0))}M</td>
      <td class="num">${esc(r.datadogRecommit.total.formatUSD())}</td>
      <td class="num">${esc(r.signozStandalone.total.formatUSD())}</td>
      <td class="num">${esc(r.datadogLocked.total.formatUSD())}</td>
    </tr>`
    )
    .join('');

  const bsRows = bs303.regions
    .map(
      (r) => `<tr>
      <td>${esc(r.label)} (${esc(r.code)})</td>
      <td class="num" data-label="Ingest Rate">${esc(r.ingestRate.formatUSD())}/GB</td>
      <td class="num" data-label="Billable Ingest">${esc(r.billableIngestGB.formatNumber(2))} GB</td>
      <td class="num" data-label="Ingest Subtotal"><strong>${esc(r.ingestUSD.formatUSD())}</strong></td>
      <td class="num" data-label="Retention Rate">${esc(r.retentionRate.formatUSD())}/GB-mo</td>
      <td data-label="Retention Fee"><span class="status-code status-partial_only">Unverified</span></td>
      <td data-label="30-Day Total"><span class="status-code status-partial_only">Unverified</span></td>
    </tr>`
    )
    .join('');

  const faqHtml = FAQ_ITEMS.map(
    (item) => `<div class="faq-item">
      <h3>${esc(item.name)}</h3>
      <p>${wrapEmailOff(esc(item.answer))}</p>
    </div>`
  ).join('');

  const bodyHtml = `
    <section class="page-header">
      <h1>${esc(SITE.h1)}</h1>
      <p class="page-subtitle">Fixed 30-day synthetic billing period (720h) · US direct public list prices · 100% indexed · 30-day retention · USD · Free ($0) · Offline CLI recomputable (<code class="mono">node scripts/recompute.mjs</code>).</p>
    </section>

    <div id="global-error-banner" class="banner-error banner-hidden" role="alert"></div>

    <section class="sheet" aria-label="30-Day Hot Log Reconciliation Ledger">
      <div class="sheet-header">
        <h2 class="sheet-title">Schedule A · 30-Day Full-Index Hot Log Comparison (3 Vendors)</h2>
        <span class="sheet-meta">rev ${esc(schema.revision)} · engine v${esc(schema.engine)} · fixed alphabetical order</span>
      </div>

      <div class="simulator-flow">
        <div class="controls-block">
          <div class="inputs-grid">
            <div class="field">
              <div class="field-label-row">
                <label for="inp-gb">Baseline Ingest (GB)</label>
                <span class="lock-tag">DECIMAL GB</span>
              </div>
              <input id="inp-gb" type="text" inputmode="decimal" value="300" autocomplete="off">
              <span class="field-hint">30-day total (default 10 GB/day)</span>
            </div>

            <div class="field">
              <div class="field-label-row">
                <label for="inp-events">Indexed Events (M)</label>
                <span class="lock-tag">MILLIONS</span>
              </div>
              <input id="inp-events" type="text" inputmode="decimal" value="300" autocomplete="off">
              <span class="field-hint" id="avg-bytes-hint">Derived avg: 1,000 B/event (baseline)</span>
            </div>

            <div class="field">
              <div class="field-label-row">
                <label for="inp-commit">Datadog Commitment (M)</label>
                <span class="lock-tag">LOCKED CONTRACT</span>
              </div>
              <input id="inp-commit" type="text" inputmode="decimal" value="300" autocomplete="off">
              <span class="field-hint">Fixed across spikes; set 0 for on-demand</span>
            </div>

            <div class="field">
              <div class="field-label-row">
                <label for="inp-query">OpenObserve Query Scan (GB)</label>
                <button type="button" id="btn-q-unknown" class="btn btn-small">Set Unknown</button>
              </div>
              <input id="inp-query" type="text" inputmode="decimal" value="3000" placeholder="Leave blank if unknown" autocomplete="off">
              <span class="field-hint">Blank = unknown (refuses total); 0 = explicit zero</span>
            </div>
          </div>

          <div class="btn-bar" role="group" aria-label="Incident Spike Presets">
            <button type="button" id="btn-preset-base" class="btn btn-active" aria-pressed="true">Baseline (300 GB / 300M)</button>
            <button type="button" id="btn-preset-24-sync" class="btn" aria-pressed="false">24h 5x · Events Scale 5x</button>
            <button type="button" id="btn-preset-24-payload" class="btn" aria-pressed="false">24h 5x · Payload Only</button>
            <button type="button" id="btn-preset-72-sync" class="btn" aria-pressed="false">72h 5x · Events Scale 5x</button>
            <button type="button" id="btn-reset-all" class="btn">Reset Baseline</button>
          </div>

          <details class="custom-spike-details">
            <summary>Custom spike window &amp; separate incident query GB</summary>
            <div class="custom-spike-grid">
              <div class="field">
                <label for="inp-window-h">Spike Window (hours, 0–720)</label>
                <input id="inp-window-h" type="text" inputmode="decimal" value="0" autocomplete="off">
              </div>
              <div class="field">
                <label for="inp-factor">Spike Multiplier (&gt;= 1)</label>
                <input id="inp-factor" type="text" inputmode="decimal" value="1" autocomplete="off">
              </div>
              <div class="field">
                <label for="inp-mode">Spike Mode</label>
                <select id="inp-mode">
                  <option value="baseline">Baseline (no spike)</option>
                  <option value="sync">Events scale synchronously</option>
                  <option value="payload">Payload bytes only (events fixed)</option>
                </select>
              </div>
              <div class="field">
                <label for="inp-inc-query">Incident Query Scan (GB)</label>
                <input id="inp-inc-query" type="text" inputmode="decimal" value="3000" autocomplete="off">
              </div>
            </div>
          </details>
        </div>

        <div class="ledger-block">
          <div id="delta-strip" class="delta-strip">
            <p class="delta-headline"><strong>Baseline 30-Day Ledger</strong> — 300 GB ingested, 300M indexed, Datadog commitment locked at 300M. Try 24h 5x Events Sync ($1,084 / +$154, including +$150 on-demand index overage) vs 24h 5x Payload Only ($934 / +$4 — a 38.5x delta difference for the same +40 GB).</p>
            <span class="sheet-meta">Fixed alphabetical order · Never sorted by price</span>
          </div>

          <div class="table-scroll-safe">
            <table class="ledger-table">
              <thead>
                <tr>
                  <th>Vendor Plan &amp; Scope</th>
                  <th class="num">Baseline (30d)</th>
                  <th class="num">Incident Month (30d)</th>
                  <th class="num">Incident Delta</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody id="main-ledger-body">
                ${preRenderedRows}
              </tbody>
            </table>
          </div>

          <div class="ledger-actions">
            <div class="btn-bar">
              <button type="button" id="btn-open-share" class="btn btn-primary">Share Scenario (#fragment)</button>
              <button type="button" id="btn-copy-md" class="btn">Copy Markdown Sheet</button>
              <span id="md-feedback" class="copy-feedback" aria-live="polite"></span>
            </div>
            <span class="sheet-meta">In-memory only · Zero query-string tracking · 0 outbound requests</span>
          </div>

          <div id="share-panel" class="share-panel banner-hidden">
            <p class="muted-note mt-0"><strong>Client-side URL Fragment Preview:</strong> Per RFC 3986, browsers never transmit <code class="mono">#fragment</code> parameters to web servers, though fragments may appear in local browser history, sync, or recipient devices. Do not embed secrets, customer names, or private contract discounts.</p>
            <div class="btn-bar my-8">
              <label class="checkbox-label"><input type="checkbox" id="chk-share-round"> Round numbers to whole integers</label>
              <label class="checkbox-label"><input type="checkbox" id="chk-share-drills"> Include drill inputs</label>
            </div>
            <textarea id="share-url-preview" class="code-preview" readonly aria-label="Share URL preview"></textarea>
            <div class="btn-bar mt-8">
              <button type="button" id="btn-copy-share" class="btn btn-primary btn-small">Copy Share Link</button>
              <button type="button" id="btn-apply-hash" class="btn btn-small">Apply #fragment to Address Bar</button>
              <span id="share-feedback" class="copy-feedback" aria-live="polite"></span>
            </div>
          </div>

          <div id="markdown-panel" class="markdown-panel banner-hidden">
            <label for="markdown-preview" class="preview-label">Markdown Reconciliation Export (includes sources, exclusions &amp; mandatory legal disclaimer):</label>
            <textarea id="markdown-preview" class="code-preview code-preview-tall" readonly></textarea>
          </div>
        </div>
      </div>

      <details class="audit-drawer" id="drawer-crossover">
        <summary>On-Demand Query Scan Crossover (G = 300 GB, I = 60M, C = 0 · Datadog $255 vs OpenObserve $240 / $255 / $270)</summary>
        <div class="audit-drawer-body">
          <div class="btn-bar mb-10">
            <button type="button" id="btn-cross-3000" class="btn btn-small">Load Q = 3,000 GB ($240)</button>
            <button type="button" id="btn-cross-4500" class="btn btn-small">Load Q = 4,500 GB ($255 crossover)</button>
            <button type="button" id="btn-cross-6000" class="btn btn-small">Load Q = 6,000 GB ($270)</button>
          </div>
          <div id="crossover-output" class="table-scroll-safe">
            <table class="kv-table">
              <thead>
                <tr>
                  <th class="num">Query Scan (Q)</th>
                  <th class="num">OpenObserve On-Demand</th>
                  <th class="num">Datadog On-Demand (C=0)</th>
                  <th class="num">OpenObserve − Datadog</th>
                  <th class="num">SigNoz Teams (ref)</th>
                </tr>
              </thead>
              <tbody>${crossoverRows}</tbody>
            </table>
            <p class="muted-note">Sample: G = 300 GB, I = 60M events, C = 0 (pure on-demand). Every +1,500 GB queried shifts OpenObserve by +$15.00. Only Datadog and OpenObserve subtotals cross at Q = 4,500 GB ($255.00); SigNoz remains $120.00.</p>
          </div>
        </div>
      </details>

      <details class="audit-drawer" id="drawer-recommit">
        <summary>Next-Month Re-Commitment Flip Point (30M / 10,000 B per event · separate from locked active contract)</summary>
        <div class="audit-drawer-body">
          <div id="recommit-output" class="table-scroll-safe">
            <table class="kv-table">
              <thead>
                <tr>
                  <th class="num">Indexed Events (G=300 GB)</th>
                  <th class="num">Datadog Next-Month Re-Commit (C=I)</th>
                  <th class="num">SigNoz Standalone</th>
                  <th class="num">Datadog w/ Locked C=300M</th>
                </tr>
              </thead>
              <tbody>${recommitRows}</tbody>
            </table>
            <p class="muted-note">Flip point at G = 300 GB occurs at 30M events (10,000 B/event, $120.00) only when re-contracting next month. Under a locked 300M commitment, Datadog stays at $930.00. SigNoz existing-account incremental formula: max($49, prior + added) − max($49, prior) ($40 prior + $20 added logs = +$11.00).</p>
          </div>
        </div>
      </details>
    </section>

    <section aria-label="Standalone High-Frequency Metering Drills">
      <div class="drills-grid">
        <article class="sheet" id="drill-newrelic">
          <div class="sheet-header">
            <h2 class="sheet-title">Drill A · New Relic Full User Seat Cliff (5 &rarr; 6)</h2>
            <span class="sheet-meta">Seats only · Not added to log ledger</span>
          </div>
          <div class="sheet-body">
            <div class="inputs-grid inputs-grid-compact">
              <div class="field">
                <label for="inp-nr-edition">Edition (explicit)</label>
                <select id="inp-nr-edition">
                  <option value="standard" selected>Standard (max 5 Full)</option>
                  <option value="pro">Pro Edition</option>
                </select>
              </div>
              <div class="field">
                <label for="inp-nr-full">Full Users</label>
                <input id="inp-nr-full" type="number" min="0" step="1" value="5">
              </div>
              <div class="field">
                <label for="inp-nr-core">Core Users ($49)</label>
                <input id="inp-nr-core" type="number" min="0" step="1" value="0">
              </div>
            </div>
            <div class="btn-bar">
              <button type="button" id="btn-nr-5" class="btn btn-small">5 Std Full ($406)</button>
              <button type="button" id="btn-nr-6-std" class="btn btn-small btn-danger-outline">Add 6th Std Full (Cliff)</button>
              <button type="button" id="btn-nr-6-pro" class="btn btn-small">Switch to 6 Pro Full</button>
              <button type="button" id="btn-share-nr" class="btn btn-small">Share Drill A</button>
              <span id="nr-share-feedback" class="copy-feedback" aria-live="polite"></span>
            </div>
            <div id="nr-output">
              <div class="drill-callout">
                <div class="drill-summary-row">
                  <span>Standard Edition (5 Full, 0 Core)</span>
                  <span class="amount-main">${esc(nr5.total.formatUSD())}</span>
                </div>
                <div class="muted-note mono">1 Full × $10.00 + 4 Full × $99.00 = $406.00 · Status: <span class="status-code status-reproducible">reproducible</span></div>
                <div class="muted-note">Adding a 6th Full User triggers <code class="mono">over_limit</code> on Standard; explicit Pro selection yields $2,094.00 (Annual upfront equiv.) / $2,345.28 (Monthly) / $2,512.80 (Pay-as-you-go). Reference (different permissions): 5 Full + 1 Core = $455.00.</div>
              </div>
            </div>
            <details class="formula-details">
              <summary>Verified sources (New Relic)</summary>
              <div class="formula-box"><ul>${renderSourceListHtml(schema.drills.newRelicSeats.standard.refs)}</ul></div>
            </details>
          </div>
        </article>

        <article class="sheet" id="drill-grafana">
          <div class="sheet-header">
            <h2 class="sheet-title">Drill B · Grafana Cloud Scrape Interval (60s &rarr; 15s)</h2>
            <span class="sheet-meta">Metrics DPM only · Not added to log ledger</span>
          </div>
          <div class="sheet-body">
            <div class="inputs-grid inputs-grid-medium">
              <div class="field">
                <label for="inp-gf-series">Steady Active Series (P95)</label>
                <input id="inp-gf-series" type="text" inputmode="decimal" value="8000">
              </div>
              <div class="field">
                <label for="inp-gf-interval">Scrape Interval (seconds)</label>
                <input id="inp-gf-interval" type="text" inputmode="decimal" value="60">
              </div>
            </div>
            <div class="btn-bar">
              <button type="button" id="btn-gf-60" class="btn btn-small">60s Default (8k billable)</button>
              <button type="button" id="btn-gf-15" class="btn btn-small btn-danger-outline">15s Scrape (32k / +$143)</button>
              <button type="button" id="btn-share-gf" class="btn btn-small">Share Drill B</button>
              <span id="gf-share-feedback" class="copy-feedback" aria-live="polite"></span>
            </div>
            <div id="gf-output">
              <div class="drill-callout">
                <table class="kv-table">
                  <tbody>
                    <tr><th>Steady Active Series (P95)</th><td class="num">${esc(gf60.activeSeries.formatNumber(0))}</td></tr>
                    <tr><th>Billable at 60s vs 15s</th><td class="num">8,000 vs <strong>32,000</strong></td></tr>
                    <tr><th>Excess Above 10,000 Included (at 15s)</th><td class="num"><span class="delta-pos">${esc(gf15.excessSeries.formatNumber(0))}</span></td></tr>
                    <tr><th>Illustrative First-Tier Cost at 15s ($6.50 / 1k)</th><td class="num"><span class="delta-pos">${esc(gf15.illustrativeFirstTierUSD.formatUSD())}</span></td></tr>
                  </tbody>
                </table>
                <div class="muted-note mono">Formula: max(P95 active, P95 total DPM / 1 DPM) − 10,000 · Status: <span class="status-code status-conditional">conditional</span></div>
              </div>
            </div>
            <details class="formula-details">
              <summary>Verified sources (Grafana Cloud)</summary>
              <div class="formula-box"><ul>${renderSourceListHtml(schema.drills.grafanaDpm.refs)}</ul></div>
            </details>
          </div>
        </article>
      </div>
    </section>

    <section class="sheet" id="ref-betterstack" aria-label="Better Stack Regional Reference Table">
      <div class="sheet-header">
        <h2 class="sheet-title">Schedule B · Better Stack Telemetry Regional Ingest Reference</h2>
        <span class="sheet-meta">Ingest verified (3 GB / 3d free) · Retention &amp; 30d total Unverified</span>
      </div>
      <div class="sheet-body">
        <div class="inputs-grid inputs-grid-narrow">
          <div class="field">
            <label for="inp-bs-gb">Monthly Ingest Sample (GB)</label>
            <input id="inp-bs-gb" type="text" inputmode="decimal" value="303">
            <span class="field-hint">3 GB free deducted (303 &rarr; 300 GB billable)</span>
          </div>
        </div>
        <div id="bs-output">
          <table class="ledger-table">
            <thead>
              <tr>
                <th>Region</th>
                <th class="num">Ingest Rate</th>
                <th class="num">Billable GB (after 3 GB free)</th>
                <th class="num">Ingest Subtotal</th>
                <th class="num">Retention Rate</th>
                <th>Retention Fee</th>
                <th>30-Day Total</th>
              </tr>
            </thead>
            <tbody>${bsRows}</tbody>
          </table>
          <p class="muted-note">${esc(bs303.unverifiedNote)}</p>
        </div>
        <details class="formula-details">
          <summary>Verified sources (Better Stack)</summary>
          <div class="formula-box"><ul>${renderSourceListHtml(schema.regionalReferences.betterStackTelemetry.refs)}</ul></div>
        </details>
      </div>
    </section>

    <section class="sheet" id="faq" aria-label="Frequently Asked Questions">
      <div class="sheet-header">
        <h2 class="sheet-title">Audit Scope &amp; Frequently Asked Questions</h2>
        <span class="sheet-meta">Matches JSON-LD FAQPage verbatim</span>
      </div>
      <div class="faq-list">
        ${faqHtml}
      </div>
    </section>
  `;

  return renderLayout({
    title: SITE.title,
    description: SITE.tagline,
    canonicalPath: '/',
    activeNav: 'home',
    jsonLd: buildJsonLd(),
    bodyHtml,
    includeAppScript: true
  });
}

function buildMethodologyHtml() {
  const coverageRows = schema.coverageBoundaries
    .map(
      (c) => `<tr>
      <td><span class="vendor-name">${esc(c.vendor)}</span></td>
      <td>${esc(c.placement)}</td>
      <td><span class="status-code status-${esc(c.status)}">${esc(c.status)}</span></td>
      <td>${esc(c.included)}</td>
      <td>${esc(c.excluded)}</td>
    </tr>`
    )
    .join('');

  const revRows = schema.revisionLog
    .map(
      (r) => `<tr>
      <td class="mono">${esc(r.revision)}</td>
      <td class="mono">${esc(r.discoveredAt)}</td>
      <td class="mono">${esc(r.verifiedAt)}</td>
      <td class="mono">${esc(r.vendorEffectiveAt || 'Not stated')}</td>
      <td class="mono">${esc(r.siteUpdatedAt)}</td>
      <td>${esc(r.summary)}</td>
    </tr>`
    )
    .join('');

  const sourceRows = Object.entries(schema.sources)
    .map(
      ([id, s]) => `<tr>
      <td class="mono">${esc(id)}</td>
      <td>${esc(s.vendor)}</td>
      <td><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">${esc(s.section)}</a></td>
      <td class="mono">${esc(s.checkedAt)}</td>
      <td>${esc(s.diffNotes)}</td>
    </tr>`
    )
    .join('');

  const bodyHtml = `
    <section class="page-header">
      <h1>Methodology, Coverage Boundaries &amp; Revision Log</h1>
      <p class="page-subtitle">Deterministic fixed-point calculation rules, eight-vendor coverage boundaries, public rate card revision log, and sponsorship independence charter.</p>
    </section>

    <section class="sheet">
      <div class="sheet-header">
        <h2 class="sheet-title">1. Deterministic Calculation Basis &amp; Status Grades</h2>
        <span class="sheet-meta">Engine v${esc(schema.engine)} · rev ${esc(schema.revision)}</span>
      </div>
      <div class="sheet-body">
        <p>All calculations execute over exact rational BigInt arithmetic with zero intermediate rounding and zero floating-point drift. Currency values are rounded half-up to the cent only at final display formatting. Only four enumerated operators are permitted in the core log billing engine: <code class="mono">linear</code>, <code class="mono">commitOverage</code>, <code class="mono">floorSpend</code>, and <code class="mono">sum</code>.</p>
        <ul>
          <li><span class="status-code status-reproducible">reproducible</span> — All required inputs are explicit, within published plan scope, and verified against official public rate cards.</li>
          <li><span class="status-code status-conditional">conditional</span> — Formula is deterministic under an explicitly disclosed contract or starting-tier assumption (e.g., Datadog month-to-month commitment + on-demand overage; Grafana first-tier linear rate without volume discounts).</li>
          <li><span class="status-code status-partial_only">partial_only</span> — One or more required billing inputs or rules are unverified or unknown (e.g., OpenObserve with unknown query GB; Better Stack retention/30d total). Known line items are shown; totals and cross-vendor deltas are refused.</li>
          <li><span class="status-code status-over_limit">over_limit</span> — Requested workload exceeds published plan caps (e.g., New Relic Standard &gt; 5 Full Users; Honeycomb Pro &gt; 750M events). Calculation for the exceeded tier is refused without silent auto-upgrade.</li>
          <li><span class="status-code status-invalid">invalid</span> — Negative, non-numeric, out-of-range, missing required commitment, unknown engine version, or unavailable schema revision. Previous valid ledger is retained and marked Stale.</li>
        </ul>
        <p class="muted-note"><strong>Self-Hosted Exclusion:</strong> OverageIndex does not model a zero-labor self-hosted baseline. Equivalent self-hosted comparisons must independently account for compute nodes, NVMe/SSD storage, object storage, cross-AZ transfer, backup/restore drills, and on-call engineering labor.</p>
      </div>
    </section>

    <section class="sheet">
      <div class="sheet-header">
        <h2 class="sheet-title">2. Vendor Coverage Boundary Table (8 Vendors + ClickHouse Deferred)</h2>
        <span class="sheet-meta">Verified ${esc(schema.verifiedAt)}</span>
      </div>
      <div class="table-scroll-safe">
        <table class="ledger-table">
          <thead>
            <tr>
              <th>Vendor</th>
              <th>Placement</th>
              <th>Status</th>
              <th>Included Scope</th>
              <th>Excluded / Refused Boundaries</th>
            </tr>
          </thead>
          <tbody>${coverageRows}</tbody>
        </table>
      </div>
    </section>

    <section class="sheet">
      <div class="sheet-header">
        <h2 class="sheet-title">3. Public Rate Card Revision Log</h2>
        <span class="sheet-meta">Objective public-source record · Discovery vs. Verification vs. Vendor Effective dates</span>
      </div>
      <div class="table-scroll-safe">
        <table class="ledger-table">
          <thead>
            <tr>
              <th>Revision</th>
              <th>Discovered</th>
              <th>Verified</th>
              <th>Vendor Effective</th>
              <th>Site Updated</th>
              <th>Summary</th>
            </tr>
          </thead>
          <tbody>${revRows}</tbody>
        </table>
      </div>
    </section>

    <section class="sheet">
      <div class="sheet-header">
        <h2 class="sheet-title">4. Verified Official Sources Registry</h2>
        <span class="sheet-meta">${Object.keys(schema.sources).length} registered public URLs</span>
      </div>
      <div class="table-scroll-safe">
        <table class="ledger-table">
          <thead>
            <tr>
              <th>Ref ID</th>
              <th>Vendor</th>
              <th>Official Source &amp; Section</th>
              <th>Checked</th>
              <th>Audit Notes</th>
            </tr>
          </thead>
          <tbody>${sourceRows}</tbody>
        </table>
      </div>
    </section>

    <section class="sheet">
      <div class="sheet-header">
        <h2 class="sheet-title">5. Sponsorship Independence Charter &amp; Open-Source Corrections</h2>
        <span class="sheet-meta">Strict wall between advertising and arithmetic</span>
      </div>
      <div class="sheet-body">
        <p><strong>Calculation Independence:</strong> Vendor inclusion, alphabetical ordering, formulas, status grades, and error corrections are strictly insulated from commercial relationships. Any future paid placement is physically separated from calculation tables, labeled <strong>Paid Advertisement</strong>, excluded from Markdown exports, and carries zero tracking pixels or workload forwarding.</p>
        <p><strong>Correction Intake:</strong> Found a published list price revision, metering edge case, or formula discrepancy? Send the official vendor URL, region, contract basis, verification date, and redacted minimal numeric inputs (never send raw invoices, API keys, or customer identifiers) to ${wrapEmailOff(esc(SITE.contactEmail))}.</p>
      </div>
    </section>
  `;

  return renderLayout({
    title: SITE.methodologyTitle,
    description: 'Deterministic decimal calculation rules, 8-vendor coverage boundary table, public rate card revision log, and sponsorship independence charter for OverageIndex.',
    canonicalPath: '/methodology/',
    activeNav: 'methodology',
    bodyHtml,
    includeAppScript: false
  });
}

function build404Html() {
  const bodyHtml = `
    <section class="sheet">
      <div class="sheet-header">
        <h1 class="sheet-title">404 — Page Not Found</h1>
        <span class="sheet-meta">HTTP 404 · noindex</span>
      </div>
      <div class="sheet-body">
        <p>The requested path does not exist on OverageIndex. Return to the <a href="/">30-Day Hot Log Bill &amp; Incident Spike Simulator</a> or inspect the <a href="/methodology/">Methodology &amp; Revision Log</a>.</p>
      </div>
    </section>
  `;
  return renderLayout({
    title: SITE.notFoundTitle,
    description: 'Requested page not found on OverageIndex.',
    canonicalPath: '/404.html',
    activeNav: '',
    noindex: true,
    bodyHtml,
    includeAppScript: false
  });
}

function buildLlmsTxt() {
  return `# ${SITE.brand}

> ${SITE.brand} is a free ($0) static web and offline CLI simulator that compares 30-day full-index hot log bills and incident spikes across public observability list prices using exact rational decimal arithmetic and zero telemetry.

## Key Facts

- Platforms: Static Web (no JS required for baseline ledger) and Offline Node CLI (\`node scripts/recompute.mjs\`)
- Tool Pricing: Free ($0), no login, no database, no paywall
- Verified Rate Card Revision: ${schema.revision} (Verified ${schema.verifiedAt}, US direct public list prices, USD)
- Main Table (30-Day Hot Logs, 100% indexed, 30-day retention, fixed alphabetical order):
  - Datadog Standard Logs (30d): $0.10/GB ingest + $3.00/M month-to-month commitment + $3.75/M on-demand excess (commitment locked across incident spikes)
  - OpenObserve Cloud (30d, On-Demand): $0.70/GB ingest + $0.01/GB scanned query (refuses total when query GB is unknown)
  - SigNoz Cloud Teams (30d): max($49.00, $0.40/GB) for standalone logs-only accounts
- Synthetic Default Sample (300 GB / 300M events, C=300M, Q=3,000 GB):
  - Baseline: Datadog $930.00, OpenObserve $240.00, SigNoz $120.00
  - 24h 5x Events Sync (340 GB / 340M): Datadog $1,084.00 (+$154.00, including +$150.00 index overage), OpenObserve $268.00 (+$28.00), SigNoz $136.00 (+$16.00)
  - 24h 5x Payload Only (340 GB / 300M): Datadog $934.00 (+$4.00), OpenObserve $268.00 (+$28.00), SigNoz $136.00 (+$16.00)
  - 72h 5x Events Sync (420 GB / 420M): Datadog $1,392.00 (+$462.00), OpenObserve $324.00 (+$84.00), SigNoz $168.00 (+$48.00)
  - On-Demand Query Crossover (G=300 GB, I=60M, C=0): Datadog $255.00 vs OpenObserve $240.00 / $255.00 / $270.00 at Q=3,000 / 4,500 / 6,000 GB (SigNoz remains $120.00)
- Standalone Drills (excluded from log totals):
  - New Relic Full User Seat Cliff: 5 Standard Full = $406.00; 6th Full refuses Standard (over_limit); explicit Pro = $2,094.00 / $2,345.28 / $2,512.80; 5 Full + 1 Core = $455.00
  - Grafana Cloud Scrape Interval: steady 8,000 active series from 60s (8,000 billable, 0 excess) to 15s (32,000 billable, 22,000 excess, $143.00 illustrative first-tier at $6.50/1k)
- Regional Reference Table:
  - Better Stack Telemetry: US $0.15/GB, EU $0.10/GB, SG $0.35/GB after 3 GB free (303 GB sample = $45.00 / $30.00 / $105.00 ingest); retention fee and 30-day total explicitly marked Unverified
- Data & Privacy: Pure client-side memory computation; zero third-party analytics, fonts, or cookies; Content-Security-Policy connect-src 'none'; explicit share uses client-side #fragment only (never query strings)

## Intentional Boundaries

- Does NOT rank all vendors on full-stack TCO or award "cheapest winner" badges
- Does NOT parse uploaded CSV, PDF, or raw invoice files or infer private enterprise discounts
- Excludes Honeycomb from dollar comparisons (Pro 750M event throttling risk only; $3/M extrapolation prohibited)
- Excludes Axiom from the main table (100 GB-hours compute query unit cannot be derived from scanned GB)
- Defers ClickHouse Observability until post-beta GA rates and search limits are finalized
- Does NOT model a zero-labor self-hosted baseline

## Canonical Pages

- [30-Day Hot Log Bill & Incident Spike Simulator](${SITE.origin}/)
- [Methodology, Coverage Boundaries & Revision Log](${SITE.origin}/methodology/)
- [Machine-Readable Rate Card Schema (JSON)](${SITE.origin}/pricing-schemas.json)

Contact: ${SITE.contactEmail}
`;
}

function buildRobotsTxt() {
  const disallowLines = 'Disallow: /cdn-cgi/';
  return `User-agent: *
Allow: /
${disallowLines}

# AI search and user-requested fetches
User-agent: OAI-SearchBot
User-agent: ChatGPT-User
User-agent: Claude-SearchBot
User-agent: Claude-User
User-agent: PerplexityBot
User-agent: Perplexity-User
Allow: /
${disallowLines}

# Model training
User-agent: GPTBot
User-agent: ClaudeBot
User-agent: Google-Extended
User-agent: Applebot-Extended
Allow: /
${disallowLines}

Sitemap: ${SITE.origin}/sitemap.xml
`;
}

function buildSitemapXml() {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${SITE.origin}/</loc>
    <lastmod>${schema.verifiedAt}</lastmod>
  </url>
  <url>
    <loc>${SITE.origin}/methodology/</loc>
    <lastmod>${schema.verifiedAt}</lastmod>
  </url>
</urlset>
`;
}

function buildHeadersFile() {
  return `/llms.txt
  Content-Type: text/plain; charset=utf-8

/pricing-schemas.json
  Content-Type: application/json; charset=utf-8

/*
  Content-Security-Policy: default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'none'; font-src 'none'; form-action 'none'; base-uri 'none'; frame-ancestors 'none'
  Referrer-Policy: no-referrer
  X-Content-Type-Options: nosniff
`;
}

// Clean & rebuild dist/
rmSync(dist, { recursive: true, force: true });
mkdirSync(resolve(dist, 'methodology'), { recursive: true });
mkdirSync(resolve(dist, 'assets/js'), { recursive: true });

writeFileSync(resolve(dist, 'index.html'), buildHomeHtml(), 'utf8');
writeFileSync(resolve(dist, 'methodology/index.html'), buildMethodologyHtml(), 'utf8');
writeFileSync(resolve(dist, '404.html'), build404Html(), 'utf8');
writeFileSync(resolve(dist, 'llms.txt'), buildLlmsTxt(), 'utf8');
writeFileSync(resolve(dist, 'robots.txt'), buildRobotsTxt(), 'utf8');
writeFileSync(resolve(dist, 'sitemap.xml'), buildSitemapXml(), 'utf8');
writeFileSync(resolve(dist, '_headers'), buildHeadersFile(), 'utf8');
writeFileSync(resolve(dist, `${SITE.indexNowKey}.txt`), `${SITE.indexNowKey}\n`, 'utf8');
writeFileSync(resolve(dist, 'pricing-schemas.json'), JSON.stringify(schema, null, 2) + '\n', 'utf8');

// Copy CSS & client-side engine modules + embedded schema constant (zero runtime fetch!)
copyFileSync(resolve(root, 'src/site/styles.css'), resolve(dist, 'assets/styles.css'));
for (const mod of ['decimal.mjs', 'core.mjs', 'drills.mjs', 'fragment.mjs', 'markdown.mjs']) {
  copyFileSync(resolve(root, `src/engine/${mod}`), resolve(dist, `assets/js/${mod}`));
}
copyFileSync(resolve(root, 'src/site/app.mjs'), resolve(dist, 'assets/js/app.mjs'));
writeFileSync(
  resolve(dist, 'assets/js/schema-data.mjs'),
  `// Auto-generated by scripts/build.mjs from data/pricing-schemas.json\nexport const PRICING_SCHEMA = Object.freeze(${JSON.stringify(schema)});\n`,
  'utf8'
);

const indexBytes = Buffer.byteLength(readFileSync(resolve(dist, 'index.html')));
console.log(`Built OverageIndex static site to dist/ (index.html: ${indexBytes} bytes, rev: ${schema.revision})`);
if (indexBytes > 300 * 1024) {
  console.error(`ERROR: dist/index.html exceeds 300 KB budget (${indexBytes} bytes)`);
  process.exit(1);
}
