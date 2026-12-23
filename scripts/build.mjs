#!/usr/bin/env node
// Deterministic static site generator for OverageIndex v2.0 (Direction B · Archival Print Broadsheet).
// Generates all 8 mainstream Cloud/SRE/FinOps locales (16 canonical pages + /404.html),
// pre-rendered no-JS SSR HTML (default 24h 5x Sync state), pure geometric SVGs (zero inline style=),
// reciprocal hreflang + x-default, per-locale JSON-LD @graph, sitemap.xml with xhtml:link,
// llms.txt, robots.txt, _headers, IndexNow key, and zero-fetch local ES modules.

import { readFileSync, writeFileSync, mkdirSync, rmSync, copyFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { assertValidPricingSchema } from '../src/schema/validate.mjs';
import {
  simulateHotLogs,
  computeNextMonthRecommit,
  computeQueryCrossover
} from '../src/engine/core.mjs';
import {
  evaluateNewRelicSeats,
  evaluateGrafanaDpm,
  evaluateBetterStackRegional
} from '../src/engine/drills.mjs';
import { SITE } from '../src/site/config.mjs';
import { WORKLOAD_SCENARIOS } from '../src/site/scenarios.mjs';
import { LOCALE_META } from '../src/i18n/locales.mjs';
import { fmt } from '../src/i18n/format.mjs';

import enDict from '../src/i18n/en.mjs';
import zhCnDict from '../src/i18n/zh-cn.mjs';
import zhTwDict from '../src/i18n/zh-tw.mjs';
import jaDict from '../src/i18n/ja.mjs';
import koDict from '../src/i18n/ko.mjs';
import deDict from '../src/i18n/de.mjs';
import esDict from '../src/i18n/es.mjs';
import frDict from '../src/i18n/fr.mjs';

const DICTS = Object.freeze({
  en: enDict,
  'zh-cn': zhCnDict,
  'zh-tw': zhTwDict,
  ja: jaDict,
  ko: koDict,
  de: deDict,
  es: esDict,
  fr: frDict
});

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

function statusLabel(dict, code) {
  return (dict.statusLabels && dict.statusLabels[code]) || code;
}

function renderSourceListHtml(dict, refIds) {
  return refIds
    .map((id) => {
      const s = schema.sources[id];
      if (!s) return '';
      return `<li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">${esc(s.vendor)}: ${esc(s.section)}</a> (${esc(dict.ledger.verifiedPrefix)} ${esc(s.checkedAt)})</li>`;
    })
    .join('');
}

function buildJsonLd(dict) {
  const pageUrl = `${SITE.origin}${dict.meta.homePath}`;
  const graph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${pageUrl}#website`,
        url: pageUrl,
        inLanguage: dict.meta.htmlLang,
        name: SITE.brand,
        description: dict.meta.tagline,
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
        '@id': `${pageUrl}#app`,
        inLanguage: dict.meta.htmlLang,
        name: SITE.brand,
        description: dict.meta.tagline,
        url: pageUrl,
        downloadUrl: `${SITE.origin}/pricing-schemas.json`,
        applicationCategory: 'FinanceApplication',
        operatingSystem: 'Web, CLI',
        softwareVersion: schema.revision,
        sameAs: [pageUrl],
        offers: {
          '@type': 'Offer',
          price: SITE.toolPriceUSD,
          priceCurrency: 'USD'
        },
        publisher: { '@id': `${SITE.origin}/#org` }
      },
      {
        '@type': 'FAQPage',
        '@id': `${pageUrl}#faq`,
        inLanguage: dict.meta.htmlLang,
        mainEntity: dict.faq.items.map((item) => ({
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

function renderHreflangHead(pageKind) {
  if (pageKind !== 'home' && pageKind !== 'methodology') return '';
  const pathKey = pageKind === 'home' ? 'homePath' : 'methodologyPath';
  const defaultPath = pageKind === 'home' ? '/' : '/methodology/';
  const links = LOCALE_META.map(
    (loc) => `  <link rel="alternate" hreflang="${esc(loc.hreflang)}" href="${esc(SITE.origin + loc[pathKey])}">`
  );
  links.push(`  <link rel="alternate" hreflang="x-default" href="${esc(SITE.origin + defaultPath)}">`);
  return links.join('\n');
}

function renderLangSwitcher(dict, pageKind) {
  const pathKey = pageKind === 'methodology' ? 'methodologyPath' : 'homePath';
  const items = LOCALE_META.map((loc) => {
    const isCurrent = loc.slug === dict.meta.slug;
    const href = loc[pathKey];
    return `<li><a class="lang-link" href="${esc(href)}" hreflang="${esc(loc.hreflang)}" lang="${esc(loc.htmlLang)}"${isCurrent ? ' aria-current="true"' : ''}><span>${esc(loc.nativeName)}</span><span class="lang-code">${esc(loc.hreflang)}</span></a></li>`;
  }).join('');

  return `<details class="lang-switcher">
          <summary class="lang-trigger" aria-label="${esc(dict.nav.langAria)}"><span>${esc(dict.meta.shortLabel)}</span><span class="lang-caret" aria-hidden="true">▾</span></summary>
          <ul class="lang-menu" aria-label="${esc(dict.nav.langAria)}">${items}</ul>
        </details>`;
}

function renderLayout({
  dict,
  title,
  description,
  canonicalPath,
  pageKind,
  activeNav,
  noindex = false,
  jsonLd = null,
  bodyHtml,
  scriptSrc = ''
}) {
  const canonicalUrl = `${SITE.origin}${canonicalPath}`;
  const cspMeta =
    "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'none'; font-src 'none'; form-action 'none'; base-uri 'none'";
  const hreflangHtml = noindex ? '' : renderHreflangHead(pageKind);
  const editionHtml = esc(dict.nav.edition).replace(
    '{verifiedAt}',
    `<span class="nowrap">${esc(schema.verifiedAt)}</span>`
  );
  const charterHtml = wrapEmailOff(esc(fmt(dict.footer.charterText, { email: SITE.contactEmail })));
  const offlineScopeHtml = esc(dict.footer.offlineScope).replace(
    '{cli}',
    '<code class="mono">node scripts/recompute.mjs</code>'
  );

  return `<!doctype html>
<html lang="${esc(dict.meta.htmlLang)}">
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
${hreflangHtml ? `${hreflangHtml}\n` : ''}  <link rel="stylesheet" href="/assets/styles.css">
  ${jsonLd ? `<script type="application/ld+json">${jsonLd}</script>` : ''}
</head>
<body>
  <header class="masthead">
    <div class="masthead-inner">
      <a class="masthead-brand" href="${esc(dict.meta.homePath)}">${esc(SITE.brand)}</a>
      <div class="masthead-edition">${editionHtml}</div>
      <nav class="masthead-nav" aria-label="${esc(dict.nav.primaryAria)}">
        <a class="nav-item${activeNav === 'home' ? ' is-active' : ''}" href="${esc(dict.meta.homePath)}"${activeNav === 'home' ? ' aria-current="page"' : ''}>${esc(dict.nav.simulator)}</a>
        <a class="nav-item${activeNav === 'methodology' ? ' is-active' : ''}" href="${esc(dict.meta.methodologyPath)}"${activeNav === 'methodology' ? ' aria-current="page"' : ''}>${esc(dict.nav.methodology)}</a>
        ${renderLangSwitcher(dict, pageKind)}
      </nav>
    </div>
  </header>
  <main class="sheet-wrap">
    ${bodyHtml}
    <footer class="broadsheet-footer">
      <p class="footer-scope"><strong>${esc(dict.footer.scopeLabel)}</strong> ${offlineScopeHtml}</p>
      <p><strong>${esc(dict.footer.disclosureLabel)}</strong> ${esc(dict.footer.legalDisclaimer)}</p>
      <p><strong>${esc(dict.footer.charterLabel)}</strong> ${charterHtml}</p>
      <div class="footer-links">
        <a href="${esc(dict.meta.homePath)}">${esc(dict.footer.linkSimulator)}</a>
        <a href="${esc(dict.meta.methodologyPath)}">${esc(dict.footer.linkMethodology)}</a>
        <a href="/pricing-schemas.json">pricing-schemas.json</a>
        <a href="/llms.txt">llms.txt</a>
      </div>
    </footer>
  </main>
  ${scriptSrc ? `<script type="module" src="${esc(scriptSrc)}"></script>` : ''}
</body>
</html>
`;
}

function buildHomeHtml(dict) {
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

  const L = dict.ledger;
  const H = dict.hero;
  const V = dict.verdict;
  const D = dict.drawers;
  const C = dict.crossover;
  const N = dict.drills.nr;
  const G = dict.drills.gf;
  const B = dict.betterStack;

  const preRenderedRows = defaultSim.rows
    .map((row) => {
      const lineBreakdowns = row.incident.lines
        .map((l) => {
          const lineLabel = (L.lineLabels && L.lineLabels[`${row.planId}:${l.id}`]) || l.label;
          return `<div>${esc(lineLabel)}: ${esc(l.formulaText)} = <strong>${esc(l.amount.formatUSD())}</strong></div>`;
        })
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
        ? fmt(L.captionOverage, { amount: row.indexOverageDelta.formatUSD() })
        : L.captionLinearIngest;

      const vendorKey = row.vendor === 'Datadog' ? 'dd' : row.vendor === 'OpenObserve' ? 'oo' : 'sz';
      const basisText = (L.planContractBasis && L.planContractBasis[row.planId]) || row.contractBasis;

      return `<tr data-vendor="${esc(row.vendor)}">
        <td class="col-vendor">
          <div class="v-head">
            <span class="v-name">${esc(row.displayName)}</span>
            <span class="status-mark" data-status="${esc(row.status)}">${esc(statusLabel(dict, row.status))}</span>
          </div>
          <div class="v-sub">
            <span class="v-basis-text">${esc(basisText)}</span>
          </div>
          <details class="formula-toggle">
            <summary>${esc(L.formulaToggle)}</summary>
            <div class="formula-note">
              ${lineBreakdowns}
              <div>${esc(L.totalLabel)}: ${esc(row.incident.totalFormulaText)}</div>
              <ul>${renderSourceListHtml(dict, allRefs)}</ul>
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
        <td class="num mono">${esc(r.indexedM.formatNumber(0))}M (${esc(fmt(D.bPerEvt, { bytes: avgB.formatNumber(0) }))})</td>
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
    .map((r) => {
      const regionName = (B.regions && B.regions[r.code]) || r.label;
      return `<tr>
      <td>${esc(regionName)} (${esc(r.code)})</td>
      <td class="num mono">${esc(r.ingestRate.formatUSD())} / GB</td>
      <td class="num mono">${esc(r.billableIngestGB.formatNumber(2))} GB</td>
      <td class="num mono"><strong>${esc(r.ingestUSD.formatUSD())}</strong></td>
      <td class="num mono">${esc(r.retentionRate.formatUSD())} ${esc(B.gbMoUnit)}</td>
      <td class="num mono amt-refused">${esc(B.unverifiedRefused)}</td>
      <td class="num mono amt-refused">${esc(B.unverifiedRefused)}</td>
    </tr>`;
    })
    .join('');

  const scenarioOptionsHtml = WORKLOAD_SCENARIOS.map((sc, idx) => {
    const label = (H.scenarios && H.scenarios[sc.id]) || sc.label;
    return `<option value="${idx}"${idx === 0 ? ' selected' : ''}>${esc(label)}</option>`;
  }).join('');

  const faqHtml = dict.faq.items
    .map(
      (item) => `<div class="faq-item">
      <h3>${esc(item.name)}</h3>
      <p>${wrapEmailOff(esc(item.answer))}</p>
    </div>`
    )
    .join('');

  const scopeReadoutText = fmt(L.scopeReadout, {
    gb: defaultSim.expanded.incident.ingestedGB.formatNumber(0),
    events: defaultSim.expanded.incident.indexedM.formatNumber(0),
    rev: schema.revision,
    stale: ''
  });
  const avgHintText = `${fmt(L.avgBytesDerived, { base: '1,000', inc: '' })} · ${L.inMemoryNote}`;
  const customActiveDesc = fmt(D.modeActiveDesc, { hours: '24', factor: '5.00', mode: D.modeSyncShort });
  const customSummaryText = fmt(D.customSummary, { active: customActiveDesc, q: '3,000 GB' });
  const recommitSummaryText = fmt(D.recommitSummary, {
    events: '30.00',
    bytes: fmt(D.bPerEvt, { bytes: '10,000' })
  });
  const bsMetaText = fmt(B.meta, {
    ingested: '303',
    free: '3',
    days: '3',
    billable: '300.00'
  });

  const bodyHtml = `
    <div id="global-error-banner" class="banner-error is-hidden" role="alert"></div>

    <div class="mobile-stack">
      <div class="front-page">
        <div class="front-title">
          <h1>${esc(dict.meta.h1)}</h1>
          <p class="deck-line">${esc(dict.nav.deck)}</p>
        </div>

        <div class="front-controls">
          <div class="inputs-grid">
            <div class="input-block">
              <div class="input-top">
                <label class="input-label" for="inp-gb">${esc(H.inputs.gbLabel)}</label>
                <span class="inline-field">
                  <input id="inp-gb" class="inline-input" type="text" inputmode="decimal" value="300" autocomplete="off" aria-label="${esc(H.gbAria)}">
                  <span class="input-unit">${esc(H.inputs.gbUnit)}</span>
                </span>
              </div>
              <p class="input-hint">${esc(H.inputs.gbHint)}</p>
            </div>

            <div class="input-block">
              <div class="input-top">
                <label class="input-label" for="inp-events">${esc(H.inputs.eventsLabel)}</label>
                <span class="inline-field">
                  <input id="inp-events" class="inline-input" type="text" inputmode="decimal" value="300" autocomplete="off" aria-label="${esc(H.eventsAria)}">
                  <span class="input-unit">${esc(H.inputs.eventsUnit)}</span>
                </span>
              </div>
              <p class="input-hint">${esc(H.inputs.eventsHint)}</p>
            </div>

            <div class="input-block">
              <div class="input-top">
                <label class="input-label" for="inp-commit">${esc(H.inputs.commitLabel)}</label>
                <span class="inline-field">
                  <input id="inp-commit" class="inline-input" type="text" inputmode="decimal" value="300" autocomplete="off" aria-label="${esc(H.commitAria)}">
                  <span class="input-unit">${esc(H.inputs.commitUnit)}</span>
                </span>
              </div>
              <p class="input-hint">${esc(H.inputs.commitHint)}</p>
            </div>

            <div class="input-block">
              <div class="input-top">
                <label class="input-label" for="inp-query">${esc(H.inputs.queryLabel)}</label>
                <span class="inline-field">
                  <input id="inp-query" class="inline-input is-wide" type="text" inputmode="decimal" value="3000" placeholder="${esc(H.unknownPlaceholder)}" autocomplete="off" aria-label="${esc(H.queryAria)}">
                  <span class="input-unit">${esc(H.inputs.queryUnit)}</span>
                  <button type="button" id="btn-q-unknown" class="inline-unknown-btn" aria-pressed="false">${esc(H.unknownBtn)}</button>
                </span>
              </div>
              <p class="input-hint">${esc(H.inputs.queryHint)}</p>
            </div>
          </div>

          <div class="controls-strip-row">
            <div class="tabulator-strip" role="group" aria-label="${esc(H.presetsAria)}">
              <button type="button" class="tab-key" id="btn-preset-24-sync" aria-pressed="true">${esc(H.preset24Sync)}</button>
              <button type="button" class="tab-key" id="btn-preset-24-payload" aria-pressed="false">${esc(H.preset24Payload)}</button>
              <button type="button" class="tab-key" id="btn-preset-72-sync" aria-pressed="false">${esc(H.preset72Sync)}</button>
              <button type="button" class="tab-key" id="btn-preset-base" aria-pressed="false">${esc(H.presetBase)}</button>
            </div>

            <div class="broadsheet-tools">
              <select id="sel-demo-workload" class="broadsheet-select" aria-label="${esc(H.scenariosAria)}">
                ${scenarioOptionsHtml}
              </select>
              <button type="button" id="btn-reset-all" class="ink-link">${esc(H.resetBtn)}</button>
            </div>
          </div>
        </div>

        <div class="front-right">
          <div class="vermilion-box" aria-live="polite">
            <div class="vbox-kicker">
              <span class="vbox-label" id="vbox-kicker-text">${esc(fmt(V.kicker, { extraGB: defaultSim.expanded.delta.extraGB.formatNumber(0) }))}</span>
              <span class="vbox-ratio" id="vbox-ratio">${esc(divergenceRatio)}×</span>
            </div>

            <div class="vbox-pair">
              <button type="button" class="vbox-choice is-vermilion-active" id="pod-sync" aria-pressed="true">
                <span class="vbox-sub">${esc(V.syncLabel)}</span>
                <span class="vbox-num is-vermilion" id="pod-sync-delta">${esc(ddSyncRow.delta.formatUSD({ signed: true }))}</span>
                <span class="vbox-foot" id="pod-sync-note">${esc(fmt(V.overageNote, { amount: ddSyncRow.indexOverageDelta.formatUSD() }))}</span>
              </button>
              <button type="button" class="vbox-choice" id="pod-payload" aria-pressed="false">
                <span class="vbox-sub">${esc(V.payloadLabel)}</span>
                <span class="vbox-num" id="pod-payload-delta">${esc(ddPayloadRow.delta.formatUSD({ signed: true }))}</span>
                <span class="vbox-foot">${esc(V.zeroOverageNote)}</span>
              </button>
            </div>

            <svg class="vbox-svg" viewBox="0 0 340 44" role="img" aria-label="${esc(V.svgAria)}">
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
            <p class="vbox-explain">${esc(V.plainExplain)}</p>
          </div>
        </div>
      </div>

      <details class="editorial-drawer glossary-drawer" id="drawer-glossary">
        <summary>
          <span class="glossary-title"><span class="glossary-marker" aria-hidden="true"></span>${esc(dict.glossary.summary)}</span>
          <span class="mono glossary-closed-label">${esc(dict.glossary.toggleLabel)}</span>
          <span class="mono glossary-open-label">${esc(dict.glossary.closeLabel)}</span>
        </summary>
        <div class="drawer-body">
          <dl class="glossary-grid">
            ${dict.glossary.items
              .map(
                (g) => `<div class="glossary-item">
              <dt>${esc(g.term)}</dt>
              <dd>${esc(g.body)}</dd>
            </div>`
              )
              .join('')}
          </dl>
        </div>
      </details>

      <section class="broadsheet-section mobile-schedule-a" id="schedule-a" aria-label="${esc(L.sectionAria)}">
        <div class="sec-head">
          <h2>${esc(L.heading)}</h2>
          <span class="sec-meta" id="ledger-scope-readout">${esc(scopeReadoutText)}</span>
        </div>
        <div class="table-wrap" tabindex="0" role="region" aria-label="${esc(L.tableAria)}">
          <table class="print-table">
            <thead>
              <tr>
                <th class="col-vendor">${esc(L.colVendor)}</th>
                <th class="col-base num">${esc(L.colBase)}</th>
                <th class="col-inc num">${esc(L.colInc)}</th>
                <th class="col-delta">${esc(L.colDelta)}</th>
              </tr>
            </thead>
            <tbody id="main-ledger-body">
              ${preRenderedRows}
            </tbody>
          </table>
        </div>

        <div class="ledger-toolbar">
          <div class="toolbar-group">
            <button type="button" id="btn-open-share" class="action-btn is-espresso">${esc(L.shareBtn)}</button>
            <button type="button" id="btn-copy-md" class="action-btn">${esc(L.copyMdBtn)}</button>
            <span id="md-feedback" class="copy-feedback" aria-live="polite"></span>
          </div>
          <span class="sec-meta" id="avg-bytes-hint">${esc(avgHintText)}</span>
        </div>

        <div id="share-panel" class="export-panel is-hidden">
          <p class="export-panel-note"><strong>${esc(L.sharePanelTitle)}</strong> ${esc(L.sharePanelNoteBefore)}<code class="mono">#fragment</code>${esc(L.sharePanelNoteAfter)}</p>
          <div class="checkbox-row">
            <label class="checkbox-label"><input type="checkbox" id="chk-share-round"> ${esc(L.shareRoundLabel)}</label>
            <label class="checkbox-label"><input type="checkbox" id="chk-share-drills"> ${esc(L.shareDrillsLabel)}</label>
          </div>
          <textarea id="share-url-preview" class="code-preview" readonly aria-label="${esc(L.sharePreviewAria)}"></textarea>
          <div class="toolbar-group">
            <button type="button" id="btn-copy-share" class="action-btn is-espresso">${esc(L.copyShareBtn)}</button>
            <button type="button" id="btn-apply-hash" class="action-btn">${esc(L.applyHashBtn)}</button>
            <span id="share-feedback" class="copy-feedback" aria-live="polite"></span>
          </div>
        </div>

        <div id="markdown-panel" class="export-panel is-hidden">
          <label for="markdown-preview" class="preview-label">${esc(L.mdPreviewLabel)}</label>
          <textarea id="markdown-preview" class="code-preview code-preview-tall" readonly></textarea>
        </div>
      </section>
    </div>

    <details class="editorial-drawer" id="drawer-custom">
      <summary id="custom-spike-summary">
        <span>${esc(customSummaryText)}</span>
        <span class="mono">${esc(D.editLabel)}</span>
      </summary>
      <div class="drawer-body">
        <div class="drawer-inputs">
          <label class="drawer-field">${esc(D.windowLabel)}
            <input id="inp-window-h" class="inline-input" type="text" inputmode="decimal" value="24" autocomplete="off">
          </label>
          <label class="drawer-field">${esc(D.factorLabel)}
            <input id="inp-factor" class="inline-input" type="text" inputmode="decimal" value="5" autocomplete="off">
          </label>
          <label class="drawer-field">${esc(D.modeLabel)}
            <select id="inp-mode" class="broadsheet-select" aria-label="${esc(D.modeAria)}">
              <option value="sync" selected>${esc(D.modeSync)}</option>
              <option value="payload">${esc(D.modePayload)}</option>
              <option value="baseline">${esc(D.modeBaseline)}</option>
            </select>
          </label>
          <label class="drawer-field">${esc(D.incQueryLabel)}
            <input id="inp-inc-query" class="inline-input is-wide" type="text" inputmode="decimal" value="3000" placeholder="${esc(D.unknownText)}" autocomplete="off">
          </label>
        </div>
      </div>
    </details>

    <details class="editorial-drawer" id="drawer-recommit">
      <summary id="recommit-summary">
        <span>${esc(recommitSummaryText)}</span>
        <span class="mono">${esc(D.inspectLabel)}</span>
      </summary>
      <div class="drawer-body">
        <div id="recommit-output" class="table-wrap" tabindex="0" role="region" aria-label="${esc(D.recommitTableAria)}">
          <table class="ref-table">
            <thead>
              <tr>
                <th class="num">${esc(D.colIndexedEvents)}</th>
                <th class="num">${esc(D.colDdRecommit)}</th>
                <th class="num">${esc(D.colSzStandalone)}</th>
                <th class="num">${esc(fmt(D.colDdLocked, { commit: '300' }))}</th>
              </tr>
            </thead>
            <tbody>${recommitRows}</tbody>
          </table>
          <p class="readout-note">${esc(D.recommitNoteSSR)}</p>
        </div>
      </div>
    </details>

    <section class="broadsheet-section" id="crossover-section" aria-label="${esc(C.sectionAria)}">
      <div class="sec-head">
        <h2>${esc(C.heading)}</h2>
        <span class="sec-meta">${esc(C.meta)}</span>
      </div>
      <p class="sec-intro">${esc(C.intro)}</p>
      <div class="crossover-stack">
        <div class="plate-box">
          <div class="plate-title">
            <span>${esc(C.plateTitle)}</span>
            <span>${esc(C.plateRight)}</span>
          </div>
          <svg class="crossover-svg" viewBox="0 0 1080 240" role="img" aria-label="${esc(C.svgAria)}">
            <defs>
              <pattern id="hatch-cross" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <rect width="6" height="6" fill="#FCECEB"></rect>
                <line x1="0" y1="0" x2="0" y2="6" stroke="#B92B1E" stroke-width="1.5"></line>
              </pattern>
            </defs>
            <polygon points="650,104.5 1030,53.5 1030,104.5" fill="url(#hatch-cross)"></polygon>
            <line x1="80" y1="198" x2="1030" y2="198" class="svg-axis"></line>
            <line x1="80" y1="28" x2="80" y2="198" class="svg-axis"></line>
            <line x1="80" y1="155.5" x2="1030" y2="155.5" class="svg-grid"></line>
            <line x1="80" y1="70.5" x2="1030" y2="70.5" class="svg-grid"></line>
            <line x1="80" y1="28" x2="1030" y2="28" class="svg-grid"></line>
            <line x1="80" y1="104.5" x2="1030" y2="104.5" stroke="#234B5E" stroke-width="1.75" stroke-dasharray="6 4"></line>
            <line x1="80" y1="181" x2="650" y2="104.5" stroke="#1C1917" stroke-width="2.25"></line>
            <line x1="650" y1="104.5" x2="1030" y2="53.5" stroke="#B92B1E" stroke-width="2.5"></line>
            <line x1="650" y1="104.5" x2="650" y2="198" stroke="#234B5E" stroke-width="1.25" stroke-dasharray="3 3"></line>
            <circle cx="460" cy="130" r="3.5" fill="#1C1917"></circle>
            <circle cx="650" cy="104.5" r="5" fill="#234B5E"></circle>
            <circle cx="840" cy="79" r="4" fill="#B92B1E"></circle>
            <text x="68" y="202" text-anchor="end" class="svg-lbl">$200</text>
            <text x="68" y="109" text-anchor="end" class="svg-lbl-strong">$255</text>
            <text x="68" y="32" text-anchor="end" class="svg-lbl">$300</text>
            <text x="80" y="224" text-anchor="middle" class="svg-lbl">0</text>
            <text x="270" y="224" text-anchor="middle" class="svg-lbl">1,500 GB</text>
            <text x="460" y="224" text-anchor="middle" class="svg-lbl">3,000 GB</text>
            <text x="650" y="224" text-anchor="middle" class="svg-lbl-strong">4,500 GB</text>
            <text x="840" y="224" text-anchor="middle" class="svg-lbl">6,000 GB</text>
            <text x="1030" y="224" text-anchor="end" class="svg-lbl">7,500 GB</text>
            <text x="96" y="92" class="svg-lbl-prussian">${esc(C.svgDdLabel)}</text>
            <text x="666" y="132" class="svg-lbl-strong">${esc(C.svgCrossLabel)}</text>
            <text x="830" y="54" text-anchor="end" class="svg-lbl-red">${esc(C.svgSlopeLabel)}</text>
          </svg>
        </div>

        <div class="crossover-band">
          <div id="crossover-output" class="table-wrap" tabindex="0" role="region" aria-label="${esc(C.tableAria)}">
            <table class="ref-table">
              <thead>
                <tr>
                  <th>${esc(C.colQueryScan)}</th>
                  <th class="num">${esc(C.colOO)}</th>
                  <th class="num">${esc(C.colDd)}</th>
                  <th class="num">${esc(C.colDiff)}</th>
                  <th class="num">${esc(C.colSzRef)}</th>
                </tr>
              </thead>
              <tbody>${crossoverRows}</tbody>
            </table>
          </div>
          <div class="crossover-actions">
            <div class="crossover-presets" role="group" aria-label="${esc(C.loadAria)}">
              <button type="button" id="btn-cross-3000" class="action-btn" aria-pressed="false">${esc(fmt(C.loadBtn, { q: '3,000' }))}</button>
              <button type="button" id="btn-cross-4500" class="action-btn" aria-pressed="false">${esc(fmt(C.loadBtn, { q: '4,500' }))}</button>
              <button type="button" id="btn-cross-6000" class="action-btn" aria-pressed="false">${esc(fmt(C.loadBtn, { q: '6,000' }))}</button>
            </div>
          </div>
          <p class="readout-note">${esc(C.note)}</p>
        </div>
      </div>
    </section>

    <section class="broadsheet-section" id="drills-section" aria-label="${esc(dict.drills.sectionAria)}">
      <div class="sec-head">
        <h2>${esc(dict.drills.heading)}</h2>
        <span class="sec-meta">${esc(dict.drills.meta)}</span>
      </div>

      <div class="broadsheet-columns">
        <article class="b-col" id="drill-newrelic">
          <div class="b-col-head">
            <h3>${esc(N.title)}</h3>
            <div class="b-col-head-meta">
              <span class="status-mark" id="nr-status-label" data-status="reproducible">${esc(statusLabel(dict, 'reproducible'))}</span>
              <button type="button" id="btn-share-nr" class="ink-link">${esc(N.shareBtn)}</button>
            </div>
          </div>
          <span id="nr-share-feedback" class="copy-feedback" aria-live="polite"></span>
          <p class="drill-intro">${esc(N.intro)}</p>

          <svg class="drill-plate-svg" viewBox="0 0 600 96" role="img" aria-label="${esc(N.svgAria)}">
            <defs>
              <pattern id="hatch-nr" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <rect width="6" height="6" fill="#FCECEB"></rect>
                <line x1="0" y1="0" x2="0" y2="6" stroke="#B92B1E" stroke-width="1.75"></line>
              </pattern>
            </defs>
            <line x1="18" y1="68" x2="582" y2="68" class="svg-axis"></line>
            <rect x="18" y="42" width="84" height="26" fill="#1C1917"></rect>
            <text x="18" y="36" id="nr-svg-5std" class="svg-lbl-strong">${esc(N.svg5Std)}</text>
            <line x1="160" y1="14" x2="160" y2="68" id="nr-svg-cap-line" stroke="#B92B1E" stroke-width="2" stroke-dasharray="3 2"></line>
            <text x="168" y="22" id="nr-svg-6cap" class="svg-lbl-red">${esc(N.svg6Cap)}</text>
            <rect x="168" y="44" width="66" height="24" fill="#1C1917"></rect>
            <rect x="234" y="44" width="278" height="24" fill="url(#hatch-nr)" stroke="#B92B1E" stroke-width="1"></rect>
            <text x="520" y="60" class="svg-lbl-strong">$2,094</text>
            <text x="234" y="38" id="nr-svg-prodelta" class="svg-lbl-red">${esc(N.svgProDelta)}</text>
            <text x="18" y="85" id="nr-svg-stdfoot" class="svg-lbl">${esc(N.svgStdFoot)}</text>
            <text x="582" y="85" text-anchor="end" id="nr-svg-profoot" class="svg-lbl">${esc(N.svgProFoot)}</text>
          </svg>

          <div class="tabulator-strip" role="group" aria-label="${esc(N.presetsAria)}">
            <button type="button" class="tab-key" id="btn-nr-5" aria-pressed="true">${esc(N.p5)}</button>
            <button type="button" class="tab-key" id="btn-nr-6-std" data-tone="cliff" aria-pressed="false">${esc(N.p6Std)}</button>
            <button type="button" class="tab-key" id="btn-nr-5-core" aria-pressed="false">${esc(N.p5Core)}</button>
            <button type="button" class="tab-key" id="btn-nr-6-pro" aria-pressed="false">${esc(N.p6Pro)}</button>
          </div>

          <div class="stepper-bar">
            <label class="drawer-field">${esc(N.editionLabel)}
              <select id="inp-nr-edition" class="broadsheet-select" aria-label="${esc(N.editionAria)}">
                <option value="standard" selected>${esc(N.optStd)}</option>
                <option value="pro">${esc(N.optPro)}</option>
              </select>
            </label>
            <div class="stepper-item">
              <span class="mono">${esc(N.fullLabel)}</span>
              <button type="button" class="step-key" id="nr-full-dec" aria-label="${esc(N.decFullAria)}">−</button>
              <input id="inp-nr-full" class="step-input" type="number" min="0" step="1" value="5" aria-label="${esc(N.fullAria)}">
              <button type="button" class="step-key" id="nr-full-inc" aria-label="${esc(N.incFullAria)}">+</button>
            </div>
            <div class="stepper-item">
              <span class="mono">${esc(N.coreLabel)}</span>
              <button type="button" class="step-key" id="nr-core-dec" aria-label="${esc(N.decCoreAria)}">−</button>
              <input id="inp-nr-core" class="step-input" type="number" min="0" step="1" value="0" aria-label="${esc(N.coreAria)}">
              <button type="button" class="step-key" id="nr-core-inc" aria-label="${esc(N.incCoreAria)}">+</button>
            </div>
          </div>

          <div class="drill-readout" id="nr-output">
            <div class="readout-top">
              <span class="readout-big" id="nr-output-main">${esc(nr5.total.formatUSD())} ${esc(N.perMo)}</span>
              <span class="status-mark">${esc(fmt(N.stdTag, { full: 5, core: 0 }))}</span>
            </div>
            <div class="readout-note">${esc(fmt(N.stdNoteSSR, { formula: nr5.formulaText }))}<strong>$455.00</strong>.</div>
          </div>

          <details class="formula-toggle">
            <summary>${esc(N.sourcesToggle)}</summary>
            <div class="formula-note"><ul>${renderSourceListHtml(dict, schema.drills.newRelicSeats.standard.refs)}</ul></div>
          </details>
        </article>

        <article class="b-col" id="drill-grafana">
          <div class="b-col-head">
            <h3>${esc(G.title)}</h3>
            <div class="b-col-head-meta">
              <span class="status-mark" data-status="conditional">${esc(statusLabel(dict, 'conditional'))}</span>
              <button type="button" id="btn-share-gf" class="ink-link">${esc(G.shareBtn)}</button>
            </div>
          </div>
          <span id="gf-share-feedback" class="copy-feedback" aria-live="polite"></span>
          <p class="drill-intro">${esc(G.intro)}</p>

          <svg class="drill-plate-svg" viewBox="0 0 540 92" role="img" aria-label="${esc(G.svgAria)}">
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
            <text x="128" y="24" class="svg-lbl-prussian">${esc(G.svgIncluded)}</text>
            <text x="20" y="24" class="svg-lbl-strong" id="gf-svg-active-lbl">${esc(fmt(G.svgBillable, { n: '8,000' }))}</text>
            <text x="518" y="24" text-anchor="end" class="svg-lbl-secondary" id="gf-svg-excess-lbl">${esc(G.svgPreview15s)}</text>
            <text x="20" y="83" class="svg-lbl">0</text>
            <text x="120" y="83" text-anchor="middle" class="svg-lbl">10k</text>
            <text x="220" y="83" text-anchor="middle" class="svg-lbl">20k</text>
            <text x="340" y="83" text-anchor="middle" class="svg-lbl">32k</text>
            <text x="518" y="83" text-anchor="end" class="svg-lbl">${esc(G.svgSeriesAxis)}</text>
          </svg>

          <div class="tabulator-strip" role="group" aria-label="${esc(G.presetsAria)}">
            <button type="button" class="tab-key" id="btn-gf-60" aria-pressed="true">${esc(G.p60)}</button>
            <button type="button" class="tab-key" id="btn-gf-30" aria-pressed="false">${esc(G.p30)}</button>
            <button type="button" class="tab-key" id="btn-gf-15" data-tone="cliff" aria-pressed="false">${esc(G.p15)}</button>
            <button type="button" class="tab-key" id="btn-gf-10" data-tone="cliff" aria-pressed="false">${esc(G.p10)}</button>
          </div>

          <div class="stepper-bar">
            <label class="drawer-field">${esc(G.seriesLabel)}
              <input id="inp-gf-series" class="inline-input is-wide" type="text" inputmode="decimal" value="8000" autocomplete="off">
            </label>
            <label class="drawer-field">${esc(G.intervalLabel)}
              <input id="inp-gf-interval" class="inline-input" type="text" inputmode="decimal" value="60" autocomplete="off">
            </label>
          </div>

          <div id="gf-output">
            <div class="dpm-grid">
              <div class="dpm-cell">
                <span class="dpm-label">${esc(G.lblDpm)}</span>
                <span class="dpm-value" id="gf-out-dpm">${esc(gf60.totalDpm.formatNumber(0))}</span>
              </div>
              <div class="dpm-cell">
                <span class="dpm-label">${esc(G.lblBillable)}</span>
                <span class="dpm-value" id="gf-out-billable">${esc(gf60.billableSeries.formatNumber(0))}</span>
              </div>
              <div class="dpm-cell">
                <span class="dpm-label">${esc(G.lblExcess)}</span>
                <span class="dpm-value" id="gf-out-excess">${esc(gf60.excessSeries.formatNumber(0))}</span>
              </div>
              <div class="dpm-cell">
                <span class="dpm-label">${esc(G.lblCost)}</span>
                <span class="dpm-value" id="gf-out-cost">${esc(gf60.illustrativeFirstTierUSD.formatUSD())}</span>
              </div>
            </div>
            <div class="readout-note" id="gf-formula-note">
              ${esc(
                fmt(G.formulaNoteSSR, {
                  formula:
                    dict.meta.code === 'en'
                      ? gf60.formulaText
                      : `max(${gf60.activeSeries.formatNumber(0)}, ${gf60.totalDpm.formatNumber(0)} / ${schema.drills.grafanaDpm.includedDpmPerSeries}) − ${gf60.includedSeries.formatNumber(0)} = ${gf60.excessSeries.formatNumber(0)}`,
                  cost: gf60.illustrativeFirstTierUSD.formatUSD(),
                  bill15: gf15.billableSeries.formatNumber(0),
                  exc15: gf15.excessSeries.formatNumber(0),
                  cost15: gf15.illustrativeFirstTierUSD.formatUSD()
                })
              )}
            </div>
          </div>

          <details class="formula-toggle">
            <summary>${esc(G.sourcesToggle)}</summary>
            <div class="formula-note"><ul>${renderSourceListHtml(dict, schema.drills.grafanaDpm.refs)}</ul></div>
          </details>
        </article>
      </div>
    </section>

    <section class="broadsheet-section" id="ref-betterstack" aria-label="${esc(B.sectionAria)}">
      <div class="sec-head">
        <h2>${esc(B.heading)}</h2>
        <span class="sec-meta" id="bs-scope-meta">${esc(bsMetaText)}</span>
      </div>
      <p class="sec-intro">${esc(B.intro)}</p>
      <div class="bs-controls">
        <label class="drawer-field">${esc(B.inputLabel)}
          <input id="inp-bs-gb" class="inline-input is-wide" type="text" inputmode="decimal" value="303" autocomplete="off">
        </label>
        <span class="sec-meta">${esc(B.inputHint)}</span>
      </div>
      <div id="bs-output" class="table-wrap" tabindex="0" role="region" aria-label="${esc(B.tableAria)}">
        <table class="ref-table">
          <thead>
            <tr>
              <th>${esc(B.colRegion)}</th>
              <th class="num">${esc(B.colIngestRate)}</th>
              <th class="num">${esc(B.colBillable)}</th>
              <th class="num">${esc(B.colIngestFee)}</th>
              <th class="num">${esc(B.colRetentionList)}</th>
              <th class="num">${esc(B.colRetentionFee)}</th>
              <th class="num">${esc(B.colTotal30d)}</th>
            </tr>
          </thead>
          <tbody>${bsRows}</tbody>
        </table>
        <p class="readout-note">${esc(B.unverifiedNote)}</p>
      </div>
      <details class="formula-toggle">
        <summary>${esc(B.sourcesToggle)}</summary>
        <div class="formula-note"><ul>${renderSourceListHtml(dict, schema.regionalReferences.betterStackTelemetry.refs)}</ul></div>
      </details>
    </section>

    <section class="broadsheet-section" id="faq" aria-label="${esc(dict.faq.sectionAria)}">
      <div class="sec-head">
        <h2>${esc(dict.faq.heading)}</h2>
        <span class="sec-meta">${esc(dict.faq.meta)}</span>
      </div>
      <div class="faq-list">
        ${faqHtml}
      </div>
    </section>
  `;

  return renderLayout({
    dict,
    title: dict.meta.title,
    description: dict.meta.tagline,
    canonicalPath: dict.meta.homePath,
    pageKind: 'home',
    activeNav: 'home',
    jsonLd: buildJsonLd(dict),
    bodyHtml,
    scriptSrc: `/assets/js/entry-${dict.meta.slug}.mjs`
  });
}

function buildMethodologyHtml(dict) {
  const M = dict.methodology;

  const coverageRows = schema.coverageBoundaries
    .map((c) => {
      const locRow = (M.coverageRows && M.coverageRows[c.vendor]) || c;
      return `<tr>
      <td><span class="v-name">${esc(c.vendor)}</span></td>
      <td>${esc(locRow.placement)}</td>
      <td><span class="status-mark" data-status="${esc(c.status)}">${esc(statusLabel(dict, c.status))}</span></td>
      <td>${esc(locRow.included)}</td>
      <td>${esc(locRow.excluded)}</td>
    </tr>`;
    })
    .join('');

  const revRows = schema.revisionLog
    .map((r) => {
      const summary = (M.revSummaries && M.revSummaries[r.revision]) || r.summary;
      return `<tr>
      <td class="mono">${esc(r.revision)}</td>
      <td class="mono">${esc(r.discoveredAt)}</td>
      <td class="mono">${esc(r.verifiedAt)}</td>
      <td class="mono">${esc(r.vendorEffectiveAt || M.notStated)}</td>
      <td class="mono">${esc(r.siteUpdatedAt)}</td>
      <td>${esc(summary)}</td>
    </tr>`;
    })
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

  const statusOrder = ['reproducible', 'conditional', 'partial_only', 'over_limit', 'invalid'];
  const statusRowsHtml = statusOrder
    .map(
      (code) => `<tr>
                <td class="status-ledger-k" data-status="${esc(code)}">${esc(statusLabel(dict, code))}</td>
                <td>${esc(M.s1StatusDescs[code])}</td>
              </tr>`
    )
    .join('');

  const tocIds = ['#calc-basis', '#coverage-table', '#revision-log', '#sources-registry', '#independence-charter'];
  const tocHtml = M.toc.map((label, i) => `<li><a href="${tocIds[i]}">${esc(label)}</a></li>`).join('');
  const intakeHtml = wrapEmailOff(esc(fmt(M.s5IntakeText, { email: SITE.contactEmail })));

  const bodyHtml = `
    <section class="method-hero">
      <h1>${esc(M.heroH1)}</h1>
      <p>${esc(M.heroDesc)}</p>
    </section>

    <div class="method-layout">
      <nav class="method-toc" aria-label="${esc(M.tocAria)}">
        <p class="method-toc-title">${esc(M.tocTitle)}</p>
        <ul>
          ${tocHtml}
        </ul>
      </nav>

      <div class="method-main">
        <section class="method-section" id="calc-basis">
          <div class="sec-head">
            <h2>${esc(M.s1Title)}</h2>
            <span class="sec-meta">${esc(fmt(M.s1Meta, { engine: schema.engine, rev: schema.revision }))}</span>
          </div>
          <div class="editorial-prose">
            <p>${esc(M.s1ProseBefore)}<code class="mono">linear</code>, <code class="mono">commitOverage</code>, <code class="mono">floorSpend</code>${esc(M.s1ProseAnd)}<code class="mono">sum</code>${esc(M.s1ProseEnd)}</p>
          </div>
          <table class="status-ledger" aria-label="${esc(M.s1StatusAria)}">
            <tbody>
              ${statusRowsHtml}
            </tbody>
          </table>
          <div class="editorial-prose">
            <p><strong>${esc(M.s1SelfHostedStrong)}</strong>${esc(M.s1SelfHostedText)}</p>
          </div>
        </section>

        <section class="method-section" id="coverage-table">
          <div class="sec-head">
            <h2>${esc(M.s2Title)}</h2>
            <span class="sec-meta">${esc(fmt(M.s2Meta, { verifiedAt: schema.verifiedAt }))}</span>
          </div>
          <div class="table-wrap" tabindex="0" role="region" aria-label="${esc(M.s2TableAria)}">
            <table class="ref-table">
              <thead>
                <tr>
                  ${M.s2Cols.map((c) => `<th>${esc(c)}</th>`).join('')}
                </tr>
              </thead>
              <tbody>${coverageRows}</tbody>
            </table>
          </div>
        </section>

        <section class="method-section" id="revision-log">
          <div class="sec-head">
            <h2>${esc(M.s3Title)}</h2>
            <span class="sec-meta">${esc(M.s3Meta)}</span>
          </div>
          <div class="table-wrap" tabindex="0" role="region" aria-label="${esc(M.s3TableAria)}">
            <table class="ref-table">
              <thead>
                <tr>
                  ${M.s3Cols.map((c) => `<th>${esc(c)}</th>`).join('')}
                </tr>
              </thead>
              <tbody>${revRows}</tbody>
            </table>
          </div>
        </section>

        <section class="method-section" id="sources-registry">
          <div class="sec-head">
            <h2>${esc(M.s4Title)}</h2>
            <span class="sec-meta">${esc(fmt(M.s4Meta, { count: Object.keys(schema.sources).length }))}</span>
          </div>
          <div class="table-wrap" tabindex="0" role="region" aria-label="${esc(M.s4TableAria)}">
            <table class="ref-table">
              <thead>
                <tr>
                  ${M.s4Cols.map((c) => `<th>${esc(c)}</th>`).join('')}
                </tr>
              </thead>
              <tbody>${sourceRows}</tbody>
            </table>
          </div>
        </section>

        <section class="method-section" id="independence-charter">
          <div class="sec-head">
            <h2>${esc(M.s5Title)}</h2>
            <span class="sec-meta">${esc(M.s5Meta)}</span>
          </div>
          <div class="editorial-prose">
            <p><strong>${esc(M.s5IndepStrong)}</strong>${esc(M.s5IndepBefore)}<strong>${esc(M.s5PaidAd)}</strong>${esc(M.s5IndepAfter)}</p>
            <p><strong>${esc(M.s5IntakeStrong)}</strong>${intakeHtml}</p>
          </div>
        </section>
      </div>
    </div>
  `;

  return renderLayout({
    dict,
    title: dict.meta.methodologyTitle,
    description: dict.meta.methodologyDescription,
    canonicalPath: dict.meta.methodologyPath,
    pageKind: 'methodology',
    activeNav: 'methodology',
    bodyHtml,
    scriptSrc: '/assets/js/lang-switch.mjs'
  });
}

function build404Html() {
  const dict = enDict;
  const NF = dict.notFound;
  const bodyHtml = `
    <section class="notfound-sheet">
      <p class="notfound-kicker">${esc(NF.kicker)}</p>
      <h1>${esc(NF.h1)}</h1>
      <div class="editorial-prose">
        <p>${esc(NF.body)}</p>
      </div>
      <div class="notfound-actions">
        <a class="action-btn is-espresso" href="/">${esc(NF.btnSimulator)}</a>
        <a class="action-btn" href="/methodology/">${esc(NF.btnMethodology)}</a>
      </div>
    </section>
  `;
  return renderLayout({
    dict,
    title: dict.meta.notFoundTitle,
    description: 'Requested page not found on OverageIndex.',
    canonicalPath: '/404.html',
    pageKind: '404',
    activeNav: '',
    noindex: true,
    bodyHtml,
    scriptSrc: '/assets/js/lang-switch.mjs'
  });
}

function buildLlmsTxt() {
  const localizedHomeLines = LOCALE_META.map(
    (loc) => `- [${loc.nativeName} (${loc.hreflang}) — Simulator](${SITE.origin}${loc.homePath})`
  ).join('\n');
  const localizedMethodLines = LOCALE_META.map(
    (loc) => `- [${loc.nativeName} (${loc.hreflang}) — Methodology](${SITE.origin}${loc.methodologyPath})`
  ).join('\n');

  return `# ${SITE.brand}

> ${SITE.brand} is a free ($0) static web and offline CLI simulator that compares 30-day full-index hot log bills and incident spikes across public observability list prices using exact rational decimal arithmetic and zero telemetry.

## Key Facts

- Platforms: Static Web (no JS required for baseline ledger) and Offline Node CLI (\`node scripts/recompute.mjs\`)
- Tool Pricing: Free ($0), no login, no database, no paywall
- Languages: 8 static localized editions (${LOCALE_META.map((l) => l.hreflang).join(', ')}) sharing identical deterministic USD math and canonical #fragment state keys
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

- [30-Day Hot Log Bill & Incident Spike Simulator (en)](${SITE.origin}/)
- [Methodology, Coverage Boundaries & Revision Log (en)](${SITE.origin}/methodology/)
- [Machine-Readable Rate Card Schema (JSON)](${SITE.origin}/pricing-schemas.json)

## Localized Editions (8 Languages · Simulator)

${localizedHomeLines}

## Localized Editions (8 Languages · Methodology)

${localizedMethodLines}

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
  const renderAlternates = (pathKey, defaultPath) => {
    const lines = LOCALE_META.map(
      (alt) => `    <xhtml:link rel="alternate" hreflang="${esc(alt.hreflang)}" href="${esc(SITE.origin + alt[pathKey])}"/>`
    );
    lines.push(`    <xhtml:link rel="alternate" hreflang="x-default" href="${esc(SITE.origin + defaultPath)}"/>`);
    return lines.join('\n');
  };

  const urlEntries = [];
  for (const loc of LOCALE_META) {
    urlEntries.push(`  <url>
    <loc>${esc(SITE.origin + loc.homePath)}</loc>
    <lastmod>${esc(schema.verifiedAt)}</lastmod>
${renderAlternates('homePath', '/')}
  </url>`);
  }
  for (const loc of LOCALE_META) {
    urlEntries.push(`  <url>
    <loc>${esc(SITE.origin + loc.methodologyPath)}</loc>
    <lastmod>${esc(schema.verifiedAt)}</lastmod>
${renderAlternates('methodologyPath', '/methodology/')}
  </url>`);
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urlEntries.join('\n')}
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
mkdirSync(resolve(dist, 'assets/js/i18n'), { recursive: true });

let maxHtmlBytes = 0;
let builtPages = 0;

for (const loc of LOCALE_META) {
  const dict = DICTS[loc.slug];
  const homeDir = loc.slug === 'en' ? dist : resolve(dist, loc.slug);
  const methodDir = resolve(homeDir, 'methodology');
  mkdirSync(homeDir, { recursive: true });
  mkdirSync(methodDir, { recursive: true });

  const homeHtml = buildHomeHtml(dict);
  const methodHtml = buildMethodologyHtml(dict);
  const homePath = resolve(homeDir, 'index.html');
  const methodPath = resolve(methodDir, 'index.html');

  writeFileSync(homePath, homeHtml, 'utf8');
  writeFileSync(methodPath, methodHtml, 'utf8');

  for (const [label, content] of [
    [loc.homePath, homeHtml],
    [loc.methodologyPath, methodHtml]
  ]) {
    const bytes = Buffer.byteLength(content, 'utf8');
    if (bytes > maxHtmlBytes) maxHtmlBytes = bytes;
    builtPages++;
    if (bytes > 300 * 1024) {
      console.error(`ERROR: ${label} exceeds 300 KB budget (${bytes} bytes)`);
      process.exit(1);
    }
  }
}

writeFileSync(resolve(dist, '404.html'), build404Html(), 'utf8');
writeFileSync(resolve(dist, 'llms.txt'), buildLlmsTxt(), 'utf8');
writeFileSync(resolve(dist, 'robots.txt'), buildRobotsTxt(), 'utf8');
writeFileSync(resolve(dist, 'sitemap.xml'), buildSitemapXml(), 'utf8');
writeFileSync(resolve(dist, '_headers'), buildHeadersFile(), 'utf8');
writeFileSync(resolve(dist, `${SITE.indexNowKey}.txt`), `${SITE.indexNowKey}\n`, 'utf8');
writeFileSync(resolve(dist, 'pricing-schemas.json'), JSON.stringify(schema, null, 2) + '\n', 'utf8');

// Copy CSS & client-side engine modules + embedded schema constant + per-locale i18n bundles (zero runtime fetch!)
copyFileSync(resolve(root, 'src/site/styles.css'), resolve(dist, 'assets/styles.css'));
for (const mod of ['decimal.mjs', 'core.mjs', 'drills.mjs', 'fragment.mjs', 'markdown.mjs']) {
  copyFileSync(resolve(root, `src/engine/${mod}`), resolve(dist, `assets/js/${mod}`));
}
copyFileSync(resolve(root, 'src/site/scenarios.mjs'), resolve(dist, 'assets/js/scenarios.mjs'));
copyFileSync(resolve(root, 'src/site/markdown-i18n.mjs'), resolve(dist, 'assets/js/markdown-i18n.mjs'));
copyFileSync(resolve(root, 'src/site/lang-switch.mjs'), resolve(dist, 'assets/js/lang-switch.mjs'));
copyFileSync(resolve(root, 'src/site/app.mjs'), resolve(dist, 'assets/js/app.mjs'));
copyFileSync(resolve(root, 'src/i18n/format.mjs'), resolve(dist, 'assets/js/i18n/format.mjs'));

for (const loc of LOCALE_META) {
  copyFileSync(resolve(root, `src/i18n/${loc.slug}.mjs`), resolve(dist, `assets/js/i18n/${loc.slug}.mjs`));
  writeFileSync(
    resolve(dist, `assets/js/entry-${loc.slug}.mjs`),
    `import dict from './i18n/${loc.slug}.mjs';\nimport { bootApp } from './app.mjs';\nbootApp(dict);\n`,
    'utf8'
  );
}

writeFileSync(
  resolve(dist, 'assets/js/schema-data.mjs'),
  `// Auto-generated by scripts/build.mjs from data/pricing-schemas.json\nexport const PRICING_SCHEMA = Object.freeze(${JSON.stringify(schema)});\n`,
  'utf8'
);

console.log(
  `Built OverageIndex 8-locale static site to dist/ (${builtPages} canonical pages + 404.html, max page: ${maxHtmlBytes} bytes, rev: ${schema.revision})`
);
