#!/usr/bin/env node
// Deterministic static site generator for OverageIndex v2.0 (Direction B · Archival Print Broadsheet).
// Validates pricing-schemas.json strictly and pre-renders complete no-JS HTML (default 24h 5x Sync state),
// pure geometric SVGs (zero inline style=), JSON-LD, llms.txt, robots.txt, sitemap.xml, _headers,
// 404.html, IndexNow key, and local ES modules.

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
import { WORKLOAD_SCENARIOS, STATUS_LABELS } from '../src/site/scenarios.mjs';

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

function statusLabel(code) {
  return STATUS_LABELS[code] || code;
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

function renderLayout({
  title,
  description,
  canonicalPath,
  activeNav,
  noindex = false,
  jsonLd = null,
  bodyHtml,
  includeAppScript = false
}) {
  const canonicalUrl = `${SITE.origin}${canonicalPath}`;
  const cspMeta =
    "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'none'; font-src 'none'; form-action 'none'; base-uri 'none'";

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#F6F4EE">
  <meta http-equiv="Content-Security-Policy" content="${cspMeta}">
  <meta name="referrer" content="no-referrer">
  <link rel="icon" href="data:,">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  ${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${esc(canonicalUrl)}">`}
  <link rel="stylesheet" href="/assets/styles.css">
  ${jsonLd ? `<script type="application/ld+json">${jsonLd}</script>` : ''}
</head>
<body>
  <header class="masthead">
    <div class="masthead-inner">
      <a class="masthead-brand" href="/">${esc(SITE.brand)}</a>
      <div class="masthead-edition">Synthetic Example · Public List Prices · Verified ${esc(schema.verifiedAt)}</div>
      <nav class="masthead-nav" aria-label="Primary">
        <a class="nav-item${activeNav === 'home' ? ' is-active' : ''}" href="/"${activeNav === 'home' ? ' aria-current="page"' : ''}>Simulator</a>
        <a class="nav-item${activeNav === 'methodology' ? ' is-active' : ''}" href="/methodology/"${activeNav === 'methodology' ? ' aria-current="page"' : ''}>Methodology</a>
      </nav>
    </div>
  </header>
  <main class="sheet-wrap">
    ${bodyHtml}
    <footer class="broadsheet-footer">
      <p><strong>Disclosure:</strong> ${esc(LEGAL_DISCLAIMER)}</p>
      <p><strong>Independence Charter:</strong> OverageIndex operates as an independent public rate-card audit. No affiliate links, no tracking scripts, no external fonts, and no paid rankings. Corrections (public source links and redacted numbers only): ${wrapEmailOff(esc(SITE.contactEmail))}.</p>
      <div class="footer-links">
        <a href="/">Simulator</a>
        <a href="/methodology/">Methodology &amp; Revision Log</a>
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
  // SSR default: 24h 5x · Events Scale 5x (0.5s visual event straight from raw no-JS HTML)
  const defaultScenario = WORKLOAD_SCENARIOS[0];
  const defaultSim = simulateHotLogs(schema, defaultScenario);
  const payloadCmpSim = simulateHotLogs(schema, WORKLOAD_SCENARIOS[1]);

  const ddSyncRow = defaultSim.rows.find((r) => r.vendor === 'Datadog');
  const ddPayloadRow = payloadCmpSim.rows.find((r) => r.vendor === 'Datadog');

  const syncDeltaNum = Number(ddSyncRow.delta.toFixed(2));
  const syncOvgNum = Number(ddSyncRow.indexOverageDelta.toFixed(2));
  const syncIngNum = syncDeltaNum - syncOvgNum;
  const payloadDeltaNum = Number(ddPayloadRow.delta.toFixed(2));
  const divergenceRatio = ddSyncRow.delta.div(ddPayloadRow.delta).toFixed(1);

  const maxVboxBar = Math.max(syncDeltaNum, payloadDeltaNum, 1);
  const vboxSyncIngW = Math.max(5, Math.round((syncIngNum / maxVboxBar) * 248));
  const vboxSyncOvgW = Math.min(248 - vboxSyncIngW, Math.round((syncOvgNum / maxVboxBar) * 248));
  const vboxPayIngW = Math.max(5, Math.round((payloadDeltaNum / maxVboxBar) * 248));

  const maxRowDelta = Math.max(
    ...defaultSim.rows.map((r) => (r.delta ? Math.abs(Number(r.delta.toFixed(2))) : 0)),
    1
  );

  const preRenderedRows = defaultSim.rows
    .map((row) => {
      const lineBreakdowns = row.incident.lines
        .map((l) => `<div>${esc(l.label)}: ${esc(l.formulaText)} = <strong>${esc(l.amount.formatUSD())}</strong></div>`)
        .join('');
      const allRefs = [...new Set([...row.incident.refs, ...row.incident.lines.flatMap((l) => l.refs)])];

      const deltaVal = Number(row.delta.toFixed(2));
      const ovgVal = row.indexOverageDelta ? Number(row.indexOverageDelta.toFixed(2)) : 0;
      const isPenalty = ovgVal > 0.001;
      const barTotal = Math.round((Math.abs(deltaVal) / maxRowDelta) * 180);
      const ingDeltaVal = Math.max(0, deltaVal - ovgVal);
      const barIng = deltaVal > 0 ? Math.max(ingDeltaVal > 0 ? 4 : 0, Math.round((ingDeltaVal / maxRowDelta) * 180)) : 0;
      const barOvg = isPenalty ? Math.max(0, barTotal - barIng) : 0;

      const baseSub =
        row.vendor === 'Datadog'
          ? `${defaultSim.expanded.baseline.ingestedGB.formatNumber(0)} GB / ${defaultSim.expanded.baseline.indexedM.formatNumber(0)}M`
          : row.vendor === 'OpenObserve'
            ? `Q = ${defaultSim.expanded.baseline.queryGB.formatNumber(0)} GB`
            : `${defaultSim.expanded.baseline.ingestedGB.formatNumber(0)} GB × $0.40`;
      const incSub =
        row.vendor === 'Datadog'
          ? `${defaultSim.expanded.incident.ingestedGB.formatNumber(0)} GB / ${defaultSim.expanded.incident.indexedM.formatNumber(0)}M`
          : row.vendor === 'OpenObserve'
            ? `Q = ${defaultSim.expanded.incident.queryGB.formatNumber(0)} GB`
            : `${defaultSim.expanded.incident.ingestedGB.formatNumber(0)} GB × $0.40`;

      const deltaCaption = isPenalty
        ? `+${row.indexOverageDelta.formatUSD()} on-demand index overage`
        : 'linear ingest only · no overage tier';

      const vendorKey = row.vendor === 'Datadog' ? 'dd' : row.vendor === 'OpenObserve' ? 'oo' : 'sz';

      return `<tr data-vendor="${esc(row.vendor)}">
        <td class="col-vendor">
          <div class="v-name">${esc(row.displayName)}</div>
          <div class="v-sub">
            <span class="v-basis-text">${esc(row.contractBasis)}</span>
            <span class="status-mark" data-status="${esc(row.status)}">${esc(statusLabel(row.status))}</span>
          </div>
          <details class="formula-toggle">
            <summary>▸ Formula &amp; verified sources</summary>
            <div class="formula-note">
              ${lineBreakdowns}
              <div>Total: ${esc(row.incident.totalFormulaText)}</div>
              <ul>${renderSourceListHtml(allRefs)}</ul>
            </div>
          </details>
        </td>
        <td class="col-base num">
          <div class="amt-ink">${esc(row.baseline.total.formatUSD())}</div>
          <div class="amt-sub">${esc(baseSub)}</div>
        </td>
        <td class="col-inc num">
          <div class="amt-ink" id="val-${vendorKey}-inc">${esc(row.incident.total.formatUSD())}</div>
          <div class="amt-sub">${esc(incSub)}</div>
        </td>
        <td class="col-delta">
          <div class="delta-stack">
            <div class="delta-line">
              <span class="delta-num${isPenalty ? ' is-vermilion' : ''}" id="val-${vendorKey}-delta">${esc(row.delta.formatUSD({ signed: true }))}</span>
              <svg class="delta-svg" viewBox="0 0 180 12" aria-hidden="true">
                <rect x="0" y="2" width="180" height="8" fill="#EFECE4"></rect>
                <rect x="0" y="2" width="${isPenalty ? barIng : barTotal}" height="8" fill="#1C1917"></rect>
                ${barOvg > 0 ? `<rect x="${barIng}" y="2" width="${barOvg}" height="8" fill="url(#hatch-vermilion)" stroke="#B92B1E" stroke-width="0.75"></rect>` : ''}
              </svg>
            </div>
            <div class="delta-caption${isPenalty ? ' is-red' : ''}">${esc(deltaCaption)}</div>
          </div>
        </td>
      </tr>`;
    })
    .join('');

  const crossover = computeQueryCrossover(schema);
  const crossoverRows = crossover.points
    .map((p) => {
      const isCross = p.diffVsDatadog.isZero();
      const isHigher = !isCross && !p.diffVsDatadog.isNegative();
      return `<tr${isCross ? ' class="is-cross"' : ''}>
        <td class="mono">${esc(p.queryGB.formatNumber(0))} GB</td>
        <td class="num mono">${esc(p.openObserve.total.formatUSD())}</td>
        <td class="num mono">${esc(p.datadogOnDemand.total.formatUSD())}</td>
        <td class="num mono${isHigher ? ' delta-caption is-red' : ''}">${esc(p.diffVsDatadog.formatUSD({ signed: true }))}</td>
        <td class="num mono">${esc(p.signozStandalone.total.formatUSD())}</td>
      </tr>`;
    })
    .join('');

  const recommitPoints = ['29', '30', '31'].map((m) =>
    computeNextMonthRecommit(schema, { ingestedGB: '300', indexedM: m, lockedCommittedM: '300' })
  );
  const recommitRows = recommitPoints
    .map((r) => {
      const avgB = r.ingestedGB.mul(1000).div(r.indexedM);
      return `<tr>
        <td class="num mono">${esc(r.indexedM.formatNumber(0))}M (${esc(avgB.formatNumber(0))} B/evt)</td>
        <td class="num mono">${esc(r.datadogRecommit.total.formatUSD())}</td>
        <td class="num mono">${esc(r.signozStandalone.total.formatUSD())}</td>
        <td class="num mono">${esc(r.datadogLocked.total.formatUSD())}</td>
      </tr>`;
    })
    .join('');

  const nr5 = evaluateNewRelicSeats(schema, { edition: 'standard', fullUsers: 5, coreUsers: 0 });
  const gf60 = evaluateGrafanaDpm(schema, { activeSeries: '8000', scrapeIntervalSec: '60' });
  const gf15 = evaluateGrafanaDpm(schema, { activeSeries: '8000', scrapeIntervalSec: '15' });
  const bs303 = evaluateBetterStackRegional(schema, { ingestedGB: '303' });

  const bsRows = bs303.regions
    .map(
      (r) => `<tr>
      <td>${esc(r.label)} (${esc(r.code)})</td>
      <td class="num mono">${esc(r.ingestRate.formatUSD())} / GB</td>
      <td class="num mono">${esc(r.billableIngestGB.formatNumber(2))} GB</td>
      <td class="num mono"><strong>${esc(r.ingestUSD.formatUSD())}</strong></td>
      <td class="num mono">${esc(r.retentionRate.formatUSD())} / GB-mo</td>
      <td class="num mono amt-refused">Unverified (total refused)</td>
      <td class="num mono amt-refused">Unverified (total refused)</td>
    </tr>`
    )
    .join('');

  const scenarioOptionsHtml = WORKLOAD_SCENARIOS.map(
    (sc, idx) => `<option value="${idx}"${idx === 0 ? ' selected' : ''}>${esc(sc.label)}</option>`
  ).join('');

  const faqHtml = FAQ_ITEMS.map(
    (item) => `<div class="faq-item">
      <h3>${esc(item.name)}</h3>
      <p>${wrapEmailOff(esc(item.answer))}</p>
    </div>`
  ).join('');

  const bodyHtml = `
    <div id="global-error-banner" class="banner-error is-hidden" role="alert"></div>

    <div class="mobile-stack">
      <div class="front-page">
        <div class="front-title">
          <h1>${esc(SITE.h1)}</h1>
          <p class="deck-line">Fixed 30d (720h) · US public list · 100% indexed · $0 · Offline CLI recomputable (<code class="mono">node scripts/recompute.mjs</code>)</p>
        </div>

        <div class="front-controls">
          <p class="madlibs-clause">
            Simulate
            <span class="inline-field"><input id="inp-gb" class="inline-input" type="text" inputmode="decimal" value="300" autocomplete="off" aria-label="Baseline Ingest GB"></span> GB/mo baseline &amp;
            <span class="inline-field"><input id="inp-events" class="inline-input" type="text" inputmode="decimal" value="300" autocomplete="off" aria-label="Indexed Events Millions"></span> M indexed events, with Datadog commit <span class="clause-lock">locked</span> at
            <span class="inline-field"><input id="inp-commit" class="inline-input" type="text" inputmode="decimal" value="300" autocomplete="off" aria-label="Locked Datadog Commitment Millions"></span> M and OpenObserve query scan
            <span class="inline-field"><input id="inp-query" class="inline-input is-wide" type="text" inputmode="decimal" value="3000" placeholder="Unknown" autocomplete="off" aria-label="OpenObserve Query Scan GB"></span> GB
            <button type="button" id="btn-q-unknown" class="inline-unknown-btn" aria-pressed="false">Unknown</button>, under:
          </p>

          <div class="controls-strip-row">
            <div class="tabulator-strip" role="group" aria-label="Incident Spike Presets">
              <button type="button" class="tab-key" id="btn-preset-24-sync" aria-pressed="true">24h 5× · Events 5×</button>
              <button type="button" class="tab-key" id="btn-preset-24-payload" aria-pressed="false">24h 5× · Payload</button>
              <button type="button" class="tab-key" id="btn-preset-72-sync" aria-pressed="false">72h 5× · Events 5×</button>
              <button type="button" class="tab-key" id="btn-preset-base" aria-pressed="false">Baseline (0)</button>
            </div>

            <div class="broadsheet-tools">
              <select id="sel-demo-workload" class="broadsheet-select" aria-label="12 Audited Workload Scenarios">
                ${scenarioOptionsHtml}
              </select>
              <button type="button" id="btn-reset-all" class="ink-link">Reset</button>
            </div>
          </div>
        </div>

        <div class="front-right">
          <div class="vermilion-box" aria-live="polite">
            <div class="vbox-kicker">
              <span class="vbox-label" id="vbox-kicker-text">Same +${esc(defaultSim.expanded.delta.extraGB.formatNumber(0))} GB Spike · Datadog Delta</span>
              <span class="vbox-ratio" id="vbox-ratio">${esc(divergenceRatio)}×</span>
            </div>

            <div class="vbox-pair">
              <button type="button" class="vbox-choice is-vermilion-active" id="pod-sync" aria-pressed="true">
                <span class="vbox-sub">Events Scale 5×</span>
                <span class="vbox-num is-vermilion" id="pod-sync-delta">${esc(ddSyncRow.delta.formatUSD({ signed: true }))}</span>
                <span class="vbox-foot" id="pod-sync-note">+${esc(ddSyncRow.indexOverageDelta.formatUSD())} overage</span>
              </button>
              <button type="button" class="vbox-choice" id="pod-payload" aria-pressed="false">
                <span class="vbox-sub">Payload Only</span>
                <span class="vbox-num" id="pod-payload-delta">${esc(ddPayloadRow.delta.formatUSD({ signed: true }))}</span>
                <span class="vbox-foot">$0.00 overage</span>
              </button>
            </div>

            <svg class="vbox-svg" viewBox="0 0 340 44" role="img" aria-label="Proportional comparison of Datadog Events Scale 5x versus Payload Only delta">
              <defs>
                <pattern id="hatch-vermilion" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                  <rect width="6" height="6" fill="#FCECEB"></rect>
                  <line x1="0" y1="0" x2="0" y2="6" stroke="#B92B1E" stroke-width="2"></line>
                </pattern>
              </defs>
              <rect x="0" y="3" width="248" height="14" fill="#EFECE4"></rect>
              <rect id="vbox-bar-sync-ing" x="0" y="3" width="${vboxSyncIngW}" height="14" fill="#1C1917"></rect>
              <rect id="vbox-bar-sync-ovg" x="${vboxSyncIngW}" y="3" width="${vboxSyncOvgW}" height="14" fill="url(#hatch-vermilion)" stroke="#B92B1E" stroke-width="1"></rect>
              <text x="256" y="14" class="svg-lbl-red" id="vbox-lbl-sync">${esc(ddSyncRow.delta.formatUSD({ signed: true }))}</text>
              <rect x="0" y="25" width="248" height="14" fill="#EFECE4"></rect>
              <rect id="vbox-bar-pay-ing" x="0" y="25" width="${vboxPayIngW}" height="14" fill="#1C1917"></rect>
              <text x="256" y="36" class="svg-lbl-strong" id="vbox-lbl-pay">${esc(ddPayloadRow.delta.formatUSD({ signed: true }))}</text>
            </svg>
          </div>
        </div>
      </div>

      <section class="broadsheet-section mobile-schedule-a" id="schedule-a" aria-label="30-Day Hot Log Reconciliation Ledger">
        <div class="sec-head">
          <h2>Schedule A · 30-Day Full-Index Hot Log Comparison (Fixed Alphabetical Order)</h2>
          <span class="sec-meta" id="ledger-scope-readout">340 GB · 340M evts · rev ${esc(schema.revision)}</span>
        </div>
        <div class="table-wrap" tabindex="0" role="region" aria-label="Schedule A 30-day hot log ledger">
          <table class="print-table">
            <thead>
              <tr>
                <th class="col-vendor">Vendor &amp; Public Rate Basis</th>
                <th class="col-base num">Baseline (30d)</th>
                <th class="col-inc num">Incident (30d)</th>
                <th class="col-delta">Delta (30d) &amp; Penalty Split</th>
              </tr>
            </thead>
            <tbody id="main-ledger-body">
              ${preRenderedRows}
            </tbody>
          </table>
        </div>

        <div class="ledger-toolbar">
          <div class="toolbar-group">
            <button type="button" id="btn-open-share" class="action-btn is-espresso">Share (#fragment)</button>
            <button type="button" id="btn-copy-md" class="action-btn">Copy Markdown</button>
            <span id="md-feedback" class="copy-feedback" aria-live="polite"></span>
          </div>
          <span class="sec-meta" id="avg-bytes-hint">Derived avg: 1,000 B/event · In-memory only · 0 outbound requests</span>
        </div>

        <div id="share-panel" class="export-panel is-hidden">
          <p class="export-panel-note"><strong>Client-Side URL Fragment Preview:</strong> Per RFC 3986, browsers never transmit <code class="mono">#fragment</code> parameters to web servers, though fragments may appear in local browser history, sync, or recipient devices. Do not embed secrets, customer names, or private contract discounts.</p>
          <div class="checkbox-row">
            <label class="checkbox-label"><input type="checkbox" id="chk-share-round"> Round numbers to whole integers</label>
            <label class="checkbox-label"><input type="checkbox" id="chk-share-drills"> Include Drill A/B &amp; Better Stack inputs</label>
          </div>
          <textarea id="share-url-preview" class="code-preview" readonly aria-label="Share URL preview"></textarea>
          <div class="toolbar-group">
            <button type="button" id="btn-copy-share" class="action-btn is-espresso">Copy Share Link</button>
            <button type="button" id="btn-apply-hash" class="action-btn">Apply #fragment to Address Bar</button>
            <span id="share-feedback" class="copy-feedback" aria-live="polite"></span>
          </div>
        </div>

        <div id="markdown-panel" class="export-panel is-hidden">
          <label for="markdown-preview" class="preview-label">Markdown Reconciliation Export (includes sources, exclusions &amp; mandatory legal disclaimer):</label>
          <textarea id="markdown-preview" class="code-preview code-preview-tall" readonly></textarea>
        </div>
      </section>
    </div>

    <details class="editorial-drawer" id="drawer-custom">
      <summary id="custom-spike-summary">
        <span>▸ Custom spike window &amp; incident query scan · Active: 24h × 5.00× (Events Sync) · Incident Q = 3,000 GB</span>
        <span class="mono">Edit</span>
      </summary>
      <div class="drawer-body">
        <div class="drawer-inputs">
          <label class="drawer-field">Window (0–720h)
            <input id="inp-window-h" class="inline-input" type="text" inputmode="decimal" value="24" autocomplete="off">
          </label>
          <label class="drawer-field">Multiplier (&gt;=1×)
            <input id="inp-factor" class="inline-input" type="text" inputmode="decimal" value="5" autocomplete="off">
          </label>
          <label class="drawer-field">Mode
            <select id="inp-mode" class="broadsheet-select" aria-label="Spike Mode">
              <option value="sync" selected>Events scale synchronously</option>
              <option value="payload">Payload bytes only (events fixed)</option>
              <option value="baseline">Baseline (no spike)</option>
            </select>
          </label>
          <label class="drawer-field">Incident OO Query (GB)
            <input id="inp-inc-query" class="inline-input is-wide" type="text" inputmode="decimal" value="3000" placeholder="Unknown" autocomplete="off">
          </label>
        </div>
      </div>
    </details>

    <details class="editorial-drawer" id="drawer-recommit">
      <summary id="recommit-summary">
        <span>▸ Next-Month Re-Commitment Flip Point (does not alter locked contract C) · Parity at 30.00M events (10,000 B/evt)</span>
        <span class="mono">Inspect</span>
      </summary>
      <div class="drawer-body">
        <div id="recommit-output" class="table-wrap" tabindex="0" role="region" aria-label="Next-month re-commitment flip point">
          <table class="ref-table">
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
          <p class="readout-note">Flip point at G = 300 GB occurs at 30M events (10,000 B/event, $120.00) only when re-contracting next month. Under a locked 300M commitment, Datadog stays at $930.00. SigNoz existing-account incremental formula: max($49, prior + added) − max($49, prior) ($40 prior + $20 added logs = +$11.00).</p>
        </div>
      </div>
    </details>

    <section class="broadsheet-section" id="crossover-section" aria-label="Query Scan Crossover">
      <div class="sec-head">
        <h2>Schedule A.2 · Query Scan Crossover (OpenObserve vs Datadog On-Demand)</h2>
        <span class="sec-meta">Fixed G = 300 GB · I = 60M events · C = 0M</span>
      </div>
      <div class="two-col-print">
        <div class="plate-box">
          <div class="plate-title">
            <span>30-Day Bill ($) vs Scanned Query Volume (GB)</span>
            <span>Crossover: 4,500 GB ($255.00)</span>
          </div>
          <svg class="crossover-svg" viewBox="0 0 520 156" role="img" aria-label="OpenObserve vs Datadog On-Demand query scan crossover chart at 4,500 GB and $255">
            <defs>
              <pattern id="hatch-cross" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <rect width="6" height="6" fill="#FCECEB"></rect>
                <line x1="0" y1="0" x2="0" y2="6" stroke="#B92B1E" stroke-width="1.5"></line>
              </pattern>
            </defs>
            <polygon points="316,65.7 496,33.9 496,65.7" fill="url(#hatch-cross)"></polygon>
            <line x1="46" y1="124" x2="496" y2="124" class="svg-axis"></line>
            <line x1="46" y1="18" x2="46" y2="124" class="svg-axis"></line>
            <line x1="46" y1="71" x2="496" y2="71" class="svg-grid"></line>
            <line x1="46" y1="18" x2="496" y2="18" class="svg-grid"></line>
            <line x1="46" y1="65.7" x2="496" y2="65.7" stroke="#234B5E" stroke-width="1.75" stroke-dasharray="5 4"></line>
            <line x1="46" y1="113.4" x2="316" y2="65.7" stroke="#1C1917" stroke-width="2"></line>
            <line x1="316" y1="65.7" x2="496" y2="33.9" stroke="#B92B1E" stroke-width="2.25"></line>
            <line x1="316" y1="65.7" x2="316" y2="124" stroke="#234B5E" stroke-width="1" stroke-dasharray="2 3"></line>
            <circle cx="226" cy="81.6" r="3" fill="#1C1917"></circle>
            <circle cx="316" cy="65.7" r="4.5" fill="#234B5E"></circle>
            <circle cx="406" cy="49.8" r="3.5" fill="#B92B1E"></circle>
            <text x="40" y="127" text-anchor="end" class="svg-lbl">$200</text>
            <text x="40" y="69" text-anchor="end" class="svg-lbl-strong">$255</text>
            <text x="40" y="21" text-anchor="end" class="svg-lbl">$300</text>
            <text x="46" y="143" text-anchor="middle" class="svg-lbl">0</text>
            <text x="226" y="143" text-anchor="middle" class="svg-lbl">3,000 GB</text>
            <text x="316" y="143" text-anchor="middle" class="svg-lbl-strong">4,500 GB</text>
            <text x="406" y="143" text-anchor="middle" class="svg-lbl">6,000 GB</text>
            <text x="492" y="143" text-anchor="end" class="svg-lbl">7,500</text>
            <text x="54" y="59" class="svg-lbl-prussian">Datadog On-Demand $255.00</text>
            <text x="324" y="83" class="svg-lbl-strong">Crossover: 4,500 GB</text>
            <text x="394" y="30" class="svg-lbl-red">+$15 / 1,500 GB</text>
          </svg>
        </div>

        <div>
          <div id="crossover-output" class="table-wrap" tabindex="0" role="region" aria-label="Query scan crossover points">
            <table class="ref-table">
              <thead>
                <tr>
                  <th>Query Scan (Q)</th>
                  <th class="num">OpenObserve</th>
                  <th class="num">Datadog (C=0)</th>
                  <th class="num">OO vs DD</th>
                  <th class="num">SigNoz Ref</th>
                </tr>
              </thead>
              <tbody>${crossoverRows}</tbody>
            </table>
          </div>
          <div class="crossover-actions">
            <div class="tabulator-strip" role="group" aria-label="Load query scan crossover point">
              <button type="button" id="btn-cross-3000" class="tab-key" aria-pressed="false">Load Q = 3,000 GB</button>
              <button type="button" id="btn-cross-4500" class="tab-key" aria-pressed="false">Load Q = 4,500 GB</button>
              <button type="button" id="btn-cross-6000" class="tab-key" aria-pressed="false">Load Q = 6,000 GB</button>
            </div>
          </div>
          <p class="readout-note">Sample: G = 300 GB, I = 60M events, C = 0 (pure on-demand). Every +1,500 GB queried shifts OpenObserve by +$15.00; only Datadog and OpenObserve cross at 4,500 GB ($255.00), while SigNoz remains $120.00.</p>
        </div>
      </div>
    </section>

    <section class="broadsheet-section" id="drills-section" aria-label="Standalone High-Frequency Metering Drills">
      <div class="sec-head">
        <h2>Standalone Metering Cliffs · Seat Cap &amp; Scrape Amplification</h2>
        <span class="sec-meta">Separate vendor rate card drills (excluded from Schedule A log totals)</span>
      </div>

      <div class="broadsheet-columns">
        <article class="b-col" id="drill-newrelic">
          <div class="b-col-head">
            <h3>Drill A · New Relic Seat Cliff (5 &rarr; 6)</h3>
            <div class="b-col-head-meta">
              <span class="status-mark" id="nr-status-label" data-status="reproducible">${esc(statusLabel('reproducible'))}</span>
              <button type="button" id="btn-share-nr" class="ink-link">Share Drill A</button>
            </div>
          </div>
          <span id="nr-share-feedback" class="copy-feedback" aria-live="polite"></span>

          <svg class="drill-plate-svg" viewBox="0 0 540 92" role="img" aria-label="New Relic 5 to 6 seat cliff diagram">
            <defs>
              <pattern id="hatch-nr" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <rect width="6" height="6" fill="#FCECEB"></rect>
                <line x1="0" y1="0" x2="0" y2="6" stroke="#B92B1E" stroke-width="1.75"></line>
              </pattern>
            </defs>
            <line x1="18" y1="68" x2="522" y2="68" class="svg-axis"></line>
            <rect x="24" y="42" width="70" height="26" fill="#1C1917"></rect>
            <text x="24" y="36" class="svg-lbl-strong">5 Std: $406</text>
            <line x1="126" y1="14" x2="126" y2="68" stroke="#B92B1E" stroke-width="2" stroke-dasharray="3 2"></line>
            <text x="132" y="22" class="svg-lbl-red">6th Seat: Standard Cap Refused (Max 5)</text>
            <rect x="132" y="44" width="68" height="24" fill="#1C1917"></rect>
            <rect x="200" y="44" width="268" height="24" fill="url(#hatch-nr)" stroke="#B92B1E" stroke-width="1"></rect>
            <text x="476" y="60" class="svg-lbl-strong">$2,094</text>
            <text x="200" y="38" class="svg-lbl-red">Pro delta: +$1,688 (+416%) min</text>
            <text x="24" y="83" class="svg-lbl">Standard (Seats Only)</text>
            <text x="202" y="83" class="svg-lbl">Pro: $2,094 Annual · $2,345.28 Monthly · $2,512.80 PAYG</text>
          </svg>

          <div class="tabulator-strip" role="group" aria-label="New Relic seat presets">
            <button type="button" class="tab-key" id="btn-nr-5" aria-pressed="true">5 Std ($406)</button>
            <button type="button" class="tab-key" id="btn-nr-6-std" data-tone="cliff" aria-pressed="false">6th Std (Cliff)</button>
            <button type="button" class="tab-key" id="btn-nr-5-core" aria-pressed="false">5+1 Core ($455)</button>
            <button type="button" class="tab-key" id="btn-nr-6-pro" aria-pressed="false">6 Pro ($2,094+)</button>
          </div>

          <div class="stepper-bar">
            <label class="drawer-field">Edition
              <select id="inp-nr-edition" class="broadsheet-select" aria-label="New Relic Edition">
                <option value="standard" selected>Standard (max 5 Full)</option>
                <option value="pro">Pro Edition</option>
              </select>
            </label>
            <div class="stepper-item">
              <span class="mono">Full:</span>
              <button type="button" class="step-key" id="nr-full-dec" aria-label="Decrease Full Users">−</button>
              <input id="inp-nr-full" class="step-input" type="number" min="0" step="1" value="5" aria-label="Full Users">
              <button type="button" class="step-key" id="nr-full-inc" aria-label="Increase Full Users">+</button>
            </div>
            <div class="stepper-item">
              <span class="mono">Core ($49):</span>
              <button type="button" class="step-key" id="nr-core-dec" aria-label="Decrease Core Users">−</button>
              <input id="inp-nr-core" class="step-input" type="number" min="0" step="1" value="0" aria-label="Core Users">
              <button type="button" class="step-key" id="nr-core-inc" aria-label="Increase Core Users">+</button>
            </div>
          </div>

          <div class="drill-readout" id="nr-output">
            <div class="readout-top">
              <span class="readout-big" id="nr-output-main">${esc(nr5.total.formatUSD())} / mo</span>
              <span class="status-mark">Standard · 5 Full, 0 Core</span>
            </div>
            <div class="readout-note">${esc(nr5.formulaText)}. Adding a 6th Full User exceeds the Standard plan cap (refused without silent upgrade); explicit Pro yields $2,094.00 (Annual upfront equiv.) / $2,345.28 (Monthly) / $2,512.80 (Pay-as-you-go). Reference (reduced permissions): 5 Full + 1 Core = <strong>$455.00</strong>.</div>
          </div>

          <details class="formula-toggle">
            <summary>▸ Verified sources (New Relic)</summary>
            <div class="formula-note"><ul>${renderSourceListHtml(schema.drills.newRelicSeats.standard.refs)}</ul></div>
          </details>
        </article>

        <article class="b-col" id="drill-grafana">
          <div class="b-col-head">
            <h3>Drill B · Grafana Scrape Interval (60s &rarr; 15s)</h3>
            <div class="b-col-head-meta">
              <span class="status-mark" data-status="conditional">${esc(statusLabel('conditional'))}</span>
              <button type="button" id="btn-share-gf" class="ink-link">Share Drill B</button>
            </div>
          </div>
          <span id="gf-share-feedback" class="copy-feedback" aria-live="polite"></span>

          <svg class="drill-plate-svg" viewBox="0 0 540 92" role="img" aria-label="Grafana Cloud DPM billable series gauge">
            <defs>
              <pattern id="hatch-gf" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <rect width="6" height="6" fill="#FCECEB"></rect>
                <line x1="0" y1="0" x2="0" y2="6" stroke="#B92B1E" stroke-width="1.75"></line>
              </pattern>
            </defs>
            <line x1="20" y1="68" x2="520" y2="68" class="svg-axis"></line>
            <rect x="20" y="34" width="500" height="24" fill="#EFECE4"></rect>
            <rect id="gf-svg-included" x="20" y="34" width="80" height="24" fill="#1C1917"></rect>
            <rect id="gf-svg-excess" x="120" y="34" width="0" height="24" fill="url(#hatch-gf)" stroke="#B92B1E" stroke-width="1"></rect>
            <line x1="120" y1="14" x2="120" y2="72" stroke="#234B5E" stroke-width="1.75" stroke-dasharray="4 3"></line>
            <text x="128" y="24" class="svg-lbl-prussian">10k Included</text>
            <text x="20" y="24" class="svg-lbl-strong" id="gf-svg-active-lbl">8,000 bill.</text>
            <text x="518" y="24" text-anchor="end" class="svg-lbl-red" id="gf-svg-excess-lbl">15s preview: 32k → $143/mo</text>
            <text x="20" y="83" class="svg-lbl">0</text>
            <text x="120" y="83" text-anchor="middle" class="svg-lbl">10k</text>
            <text x="220" y="83" text-anchor="middle" class="svg-lbl">20k</text>
            <text x="340" y="83" text-anchor="middle" class="svg-lbl">32k</text>
            <text x="518" y="83" text-anchor="end" class="svg-lbl">50k series</text>
          </svg>

          <div class="tabulator-strip" role="group" aria-label="Grafana scrape interval presets">
            <button type="button" class="tab-key" id="btn-gf-60" aria-pressed="true">60s · 1×</button>
            <button type="button" class="tab-key" id="btn-gf-30" aria-pressed="false">30s · 2×</button>
            <button type="button" class="tab-key" id="btn-gf-15" data-tone="cliff" aria-pressed="false">15s · 4× ($143)</button>
            <button type="button" class="tab-key" id="btn-gf-10" data-tone="cliff" aria-pressed="false">10s · 6× ($247)</button>
          </div>

          <div class="stepper-bar">
            <label class="drawer-field">P95 Active Series
              <input id="inp-gf-series" class="inline-input is-wide" type="text" inputmode="decimal" value="8000" autocomplete="off">
            </label>
            <label class="drawer-field">Scrape (sec)
              <input id="inp-gf-interval" class="inline-input" type="text" inputmode="decimal" value="60" autocomplete="off">
            </label>
          </div>

          <div id="gf-output">
            <div class="dpm-grid">
              <div class="dpm-cell">
                <span class="dpm-label">Total DPM</span>
                <span class="dpm-value" id="gf-out-dpm">${esc(gf60.totalDpm.formatNumber(0))}</span>
              </div>
              <div class="dpm-cell">
                <span class="dpm-label">Billable Series</span>
                <span class="dpm-value" id="gf-out-billable">${esc(gf60.billableSeries.formatNumber(0))}</span>
              </div>
              <div class="dpm-cell">
                <span class="dpm-label">Excess (&gt;10k)</span>
                <span class="dpm-value" id="gf-out-excess">${esc(gf60.excessSeries.formatNumber(0))}</span>
              </div>
              <div class="dpm-cell">
                <span class="dpm-label">1st-Tier Overage</span>
                <span class="dpm-value" id="gf-out-cost">${esc(gf60.illustrativeFirstTierUSD.formatUSD())}</span>
              </div>
            </div>
            <div class="readout-note" id="gf-formula-note">
              Formula: ${esc(gf60.formulaText)} × $6.50/1k = ${esc(gf60.illustrativeFirstTierUSD.formatUSD())}. At 15s scrape: ${esc(gf15.billableSeries.formatNumber(0))} billable (${esc(gf15.excessSeries.formatNumber(0))} excess) &rarr; ${esc(gf15.illustrativeFirstTierUSD.formatUSD())}/mo illustrative first-tier. Excludes $19.00 Pro platform fee &amp; volume tiers.
            </div>
          </div>

          <details class="formula-toggle">
            <summary>▸ Verified sources (Grafana Cloud)</summary>
            <div class="formula-note"><ul>${renderSourceListHtml(schema.drills.grafanaDpm.refs)}</ul></div>
          </details>
        </article>
      </div>
    </section>

    <section class="broadsheet-section" id="ref-betterstack" aria-label="Better Stack Regional Reference Table">
      <div class="sec-head">
        <h2>Schedule B · Better Stack Telemetry Regional Ingest Reference</h2>
        <span class="sec-meta" id="bs-scope-meta">303 GB ingest − 3 GB / 3d free = 300.00 GB billable · Retention &amp; 30d total Unverified</span>
      </div>
      <div class="bs-controls">
        <label class="drawer-field">Monthly Ingest Sample (GB)
          <input id="inp-bs-gb" class="inline-input is-wide" type="text" inputmode="decimal" value="303" autocomplete="off">
        </label>
        <span class="sec-meta">3 GB free allowance deducted (303 &rarr; 300 GB billable)</span>
      </div>
      <div id="bs-output" class="table-wrap" tabindex="0" role="region" aria-label="Better Stack Telemetry regional ingest reference">
        <table class="ref-table">
          <thead>
            <tr>
              <th>Region</th>
              <th class="num">Ingest Rate</th>
              <th class="num">Billable GB</th>
              <th class="num">Ingest Fee</th>
              <th class="num">Retention List</th>
              <th class="num">30d Retention Fee</th>
              <th class="num">30d Total</th>
            </tr>
          </thead>
          <tbody>${bsRows}</tbody>
        </table>
        <p class="readout-note">${esc(bs303.unverifiedNote)}</p>
      </div>
      <details class="formula-toggle">
        <summary>▸ Verified sources (Better Stack)</summary>
        <div class="formula-note"><ul>${renderSourceListHtml(schema.regionalReferences.betterStackTelemetry.refs)}</ul></div>
      </details>
    </section>

    <section class="broadsheet-section" id="faq" aria-label="Audit Scope &amp; Frequently Asked Questions">
      <div class="sec-head">
        <h2>Audit Scope &amp; Frequently Asked Questions</h2>
        <span class="sec-meta">Matches JSON-LD FAQPage verbatim</span>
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
      <td><span class="v-name">${esc(c.vendor)}</span></td>
      <td>${esc(c.placement)}</td>
      <td><span class="status-mark" data-status="${esc(c.status)}">${esc(statusLabel(c.status))}</span></td>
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
    <section class="method-hero">
      <h1>Methodology, Coverage Boundaries &amp; Revision Log</h1>
      <p>Deterministic fixed-point calculation rules, eight-vendor coverage boundaries, public rate card revision log, and sponsorship independence charter.</p>
    </section>

    <div class="method-layout">
      <nav class="method-toc" aria-label="Methodology Sections">
        <p class="method-toc-title">On This Sheet</p>
        <ul>
          <li><a href="#calc-basis">1. Calculation Basis</a></li>
          <li><a href="#coverage-table">2. Coverage Boundaries</a></li>
          <li><a href="#revision-log">3. Revision Log</a></li>
          <li><a href="#sources-registry">4. Official Sources</a></li>
          <li><a href="#independence-charter">5. Independence Charter</a></li>
        </ul>
      </nav>

      <div class="method-main">
        <section class="method-section" id="calc-basis">
          <div class="sec-head">
            <h2>1. Deterministic Calculation Basis &amp; Verification Status Key</h2>
            <span class="sec-meta">Engine v${esc(schema.engine)} · rev ${esc(schema.revision)}</span>
          </div>
          <div class="editorial-prose">
            <p>All calculations execute over exact rational BigInt arithmetic with zero intermediate rounding and zero floating-point drift. Currency values are rounded half-up to the cent only at final display formatting. Only four enumerated operators are permitted in the core log billing engine: <code class="mono">linear</code>, <code class="mono">commitOverage</code>, <code class="mono">floorSpend</code>, and <code class="mono">sum</code>.</p>
          </div>
          <table class="status-ledger" aria-label="Verification status key">
            <tbody>
              <tr>
                <td class="status-ledger-k" data-status="reproducible">● Verified List</td>
                <td>All required inputs are explicit, within published plan scope, and verified against official public rate cards.</td>
              </tr>
              <tr>
                <td class="status-ledger-k" data-status="conditional">◐ Assumed Contract</td>
                <td>Formula is deterministic under an explicitly disclosed contract or starting-tier assumption (e.g., Datadog month-to-month commitment + on-demand overage; Grafana first-tier linear rate without volume discounts).</td>
              </tr>
              <tr>
                <td class="status-ledger-k" data-status="partial_only">○ Partial · Refused</td>
                <td>One or more required billing inputs or rules are unverified or unknown (e.g., OpenObserve with unknown query GB; Better Stack retention/30d total). Known line items are shown; totals and cross-vendor deltas are refused.</td>
              </tr>
              <tr>
                <td class="status-ledger-k" data-status="over_limit">▲ Plan Cap Exceeded</td>
                <td>Requested workload exceeds published plan caps (e.g., New Relic Standard &gt; 5 Full Users; Honeycomb Pro &gt; 750M events). Calculation for the exceeded tier is refused without silent auto-upgrade.</td>
              </tr>
              <tr>
                <td class="status-ledger-k" data-status="invalid">▲ Invalid Input</td>
                <td>Negative, non-numeric, out-of-range, missing required commitment, unknown engine version, or unavailable schema revision. Previous valid ledger is retained and marked Stale.</td>
              </tr>
            </tbody>
          </table>
          <div class="editorial-prose">
            <p><strong>Self-Hosted Exclusion:</strong> OverageIndex does not model a zero-labor self-hosted baseline. Equivalent self-hosted comparisons must independently account for compute nodes, NVMe/SSD storage, object storage, cross-AZ transfer, backup/restore drills, and on-call engineering labor.</p>
          </div>
        </section>

        <section class="method-section" id="coverage-table">
          <div class="sec-head">
            <h2>2. Vendor Coverage Boundary Table (8 Vendors + ClickHouse Deferred)</h2>
            <span class="sec-meta">Verified ${esc(schema.verifiedAt)}</span>
          </div>
          <div class="table-wrap" tabindex="0" role="region" aria-label="Vendor coverage boundary table">
            <table class="ref-table">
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

        <section class="method-section" id="revision-log">
          <div class="sec-head">
            <h2>3. Public Rate Card Revision Log</h2>
            <span class="sec-meta">Discovery vs. Verification vs. Vendor Effective dates</span>
          </div>
          <div class="table-wrap" tabindex="0" role="region" aria-label="Public rate card revision log">
            <table class="ref-table">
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

        <section class="method-section" id="sources-registry">
          <div class="sec-head">
            <h2>4. Verified Official Sources Registry</h2>
            <span class="sec-meta">${Object.keys(schema.sources).length} registered public URLs</span>
          </div>
          <div class="table-wrap" tabindex="0" role="region" aria-label="Verified official sources registry">
            <table class="ref-table">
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

        <section class="method-section" id="independence-charter">
          <div class="sec-head">
            <h2>5. Sponsorship Independence Charter &amp; Open-Source Corrections</h2>
            <span class="sec-meta">Strict wall between advertising and arithmetic</span>
          </div>
          <div class="editorial-prose">
            <p><strong>Calculation Independence:</strong> Vendor inclusion, alphabetical ordering, formulas, status grades, and error corrections are strictly insulated from commercial relationships. Any future paid placement is physically separated from calculation tables, labeled <strong>Paid Advertisement</strong>, excluded from Markdown exports, and carries zero tracking pixels or workload forwarding.</p>
            <p><strong>Correction Intake:</strong> Found a published list price revision, metering edge case, or formula discrepancy? Send the official vendor URL, region, contract basis, verification date, and redacted minimal numeric inputs (never send raw invoices, API keys, or customer identifiers) to ${wrapEmailOff(esc(SITE.contactEmail))}.</p>
          </div>
        </section>
      </div>
    </div>
  `;

  return renderLayout({
    title: SITE.methodologyTitle,
    description:
      'Deterministic decimal calculation rules, 8-vendor coverage boundary table, public rate card revision log, and sponsorship independence charter for OverageIndex.',
    canonicalPath: '/methodology/',
    activeNav: 'methodology',
    bodyHtml,
    includeAppScript: false
  });
}

function build404Html() {
  const bodyHtml = `
    <section class="notfound-sheet">
      <p class="notfound-kicker">HTTP 404 · Not Found · noindex</p>
      <h1>404 — Page Not Found</h1>
      <div class="editorial-prose">
        <p>The requested path does not exist on OverageIndex. Return to the 30-Day Hot Log Bill &amp; Incident Spike Simulator or inspect the Methodology &amp; Revision Log.</p>
      </div>
      <div class="notfound-actions">
        <a class="action-btn is-espresso" href="/">Open Simulator</a>
        <a class="action-btn" href="/methodology/">Methodology &amp; Revision Log</a>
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
copyFileSync(resolve(root, 'src/site/scenarios.mjs'), resolve(dist, 'assets/js/scenarios.mjs'));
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
