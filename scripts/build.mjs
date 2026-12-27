#!/usr/bin/env node
// Deterministic static site generator for OverageIndex v2.0 (Direction B · Archival Print Broadsheet).
// Generates all 8 mainstream Cloud/SRE/FinOps locales (16 localized pages + 4 English topic pages + /404.html),
// pre-rendered no-JS SSR HTML (default 24h 5x Sync state), pure geometric SVGs (zero inline style=),
// reciprocal hreflang + x-default, per-locale JSON-LD @graph, sitemap.xml with xhtml:link,
// llms.txt, robots.txt, _headers, IndexNow key, and zero-fetch local ES modules.

import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync, rmSync, copyFileSync, readdirSync, statSync } from 'node:fs';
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
import { TOPIC_GROUPS, TOPIC_NAV, NETWORK_PATTERN_SOURCE, buildTopicPages } from '../src/site/topics.mjs';
import { createMcpHandler } from '../src/mcp/server.mjs';
import {
  esc,
  escText,
  bare,
  num,
  verdictGeometry,
  verdictRatio,
  ratioSize,
  verdictBars,
  ledgerRows,
  refTable,
  crossoverTable,
  recommitTable,
  betterStackTable,
  crossoverChart,
  newRelicChart,
  grafanaGeometry,
  grafanaFormulaText,
  grafanaChart
} from '../src/site/render.mjs';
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
// Tests build into their own directory so they never race with readers of dist/.
const dist = process.env.OVERAGEINDEX_DIST ? resolve(process.env.OVERAGEINDEX_DIST) : resolve(root, 'dist');
if (dist === root || root.startsWith(`${dist}/`)) {
  console.error(`ERROR: refusing to clean ${dist}: it contains the source tree`);
  process.exit(1);
}

const schemaRaw = readFileSync(resolve(root, 'data/pricing-schemas.json'), 'utf8');
const schema = assertValidPricingSchema(JSON.parse(schemaRaw));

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
      return `<li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">${esc(s.vendor)}: ${escText(s.section)}</a> (${esc(dict.ledger.verifiedPrefix)} ${esc(s.checkedAt)})</li>`;
    })
    .join('');
}

// Browsers may break a CJK line between any two characters. These compounds stay whole in headings.
const UNBROKEN = {
  'zh-CN': '不清楚”时， 用来算什么 云日志 日志 月账单 总账单 账单 故障 流量 暴增 试算器 可检索 对比 多少 数据 反超 另外 两个 容易 踩坑 计费点 计费 席位 跳档 高频 抓取 翻倍 权限 指标 间隔 陷阱 地区 写入费 写入 单价 参考 仅列 常见 问题 细节 说明 用来 什么 使用 收费 为什么 测试 线上 包月 额度 锁定 不变的 查询 扫描量 不清楚 显示 总价 只算 存储费 留空 填进去 用量 上传 你们的 服务器 怎么 本地 自己 验算 一遍 或者 反馈 某家 官网 改价了 厂商 范围 价格表 价格 更新 记录 精确 算费 逻辑 状态 标签 含义 观测 哪些 没算 公开 链接 清单 独立性 原则 纠错 方式 离线 命令行 服务',
  'zh-TW': '不清楚」時， 用來算什麼 席次懸崖 涵蓋範圍 資料匯入費 雲端 日誌 月帳單 總帳單 帳單 突發 流量 試算器 可搜尋 比較 多少 資料 掃過 反超 另外 兩個 常見 地雷 席次 懸崖 高頻 抓取 翻倍 指標 間隔 陷阱 區域 匯入費 匯入 單價 參考 僅列 問題 計費 細節 說明 用來 什麼 使用 需要 付費 為什麼 測試 承諾量 鎖定 不變 查詢 掃描量 不清楚 顯示 總額 只算 儲存費 留白 輸入的 容量 筆數 傳送 你們的 伺服器 如何 本機 離線 自己 驗算 回報 原廠 牌價 更新 廠商 涵蓋 範圍 紀錄 精確 十進位 運算 狀態 標籤 觀測 哪些 沒算 公開 連結 清冊 獨立性 原則 勘誤 服務',
  ja: '30日間 30日 対象範囲・ 対象範囲 計算できますか ポリシーと 価格改定を クラウドログ 月額・ 月額 障害 スパイク 試算 ツール 検索 可能 ログ 比較 スキャン 増えると 上回る ライン 以外で よく踏む 課金 トラップ シート 上限と メトリクス 高頻度 収集 フル 権限 跳ね上がり スクレイプ リージョン別 取り込み費 取り込み 単価 質問と 対象 範囲・ 範囲 何が 計算 できますか 無料 ですか 試すとき 月間 契約枠が 固定 される なぜ 不明 すると 合計が 合計 非表示 なる 理由は 保存費 空欄 入力した 容量や 利用 状況が サーバーへ 送信 される ことは ありますか ローカルで 検算 したり 価格 改定を 知らせる 方法は 仕組み・ 更新 履歴 正確な 小数 ステータス 表示の 意味 掲載 算出 する もの・ もの 推測 しない 公開 定価の 公式 料金 ページ 一覧 独立性 ポリシー 訂正の 連絡先 オフライン ローカル サーバー',
  ko: '요금· 방식· 범위·'
};
const unbrokenPattern = Object.fromEntries(
  Object.entries(UNBROKEN).map(([lang, words]) => [
    lang,
    new RegExp([...new Set(words.split(' '))].sort((a, b) => b.length - a.length).join('|'), 'g')
  ])
);

function headingHtml(dict, text) {
  const pattern = unbrokenPattern[dict.meta.hreflang];
  const base = escText(text);
  return pattern ? base.replace(pattern, '<span class="nb">$&</span>') : base;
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
        operatingSystem: 'Web, CLI, MCP',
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

function renderSocialMeta({ title, description, canonicalUrl }) {
  const image = `${SITE.origin}/assets/og-card.png`;
  return [
    ['property', 'og:type', 'website'],
    ['property', 'og:site_name', SITE.brand],
    ['property', 'og:title', title],
    ['property', 'og:description', description],
    ['property', 'og:url', canonicalUrl],
    ['property', 'og:image', image],
    ['property', 'og:image:width', '1200'],
    ['property', 'og:image:height', '630'],
    ['name', 'twitter:card', 'summary_large_image'],
    ['name', 'twitter:title', title],
    ['name', 'twitter:description', description],
    ['name', 'twitter:image', image]
  ]
    .map(([attr, key, value]) => `  <meta ${attr}="${key}" content="${esc(value)}">`)
    .join('\n');
}

// Topic pages exist only in English, so only English pages link to them.
function renderTopicLinks(dict, currentPath) {
  if (dict.meta.slug !== 'en') return '';
  const groupsHtml = TOPIC_GROUPS.map((group) => {
    const items = group.items
      .map(
        (t) =>
          `<li><a href="${esc(t.path)}"${t.path === currentPath ? ' aria-current="page"' : ''}>${esc(t.label)}</a></li>`
      )
      .join('\n          ');
    return `<div class="footer-topic-group">
        <p class="footer-topic-heading">${esc(group.heading)}</p>
        <ul>
          ${items}
        </ul>
      </div>`;
  }).join('\n      ');
  return `
      <nav class="footer-topics" aria-label="Topic pages">
      ${groupsHtml}
      </nav>`;
}

function renderLangSwitcher(dict, pageKind) {
  const pathKey = pageKind === 'methodology' ? 'methodologyPath' : 'homePath';
  const items = LOCALE_META.map((loc) => {
    const isCurrent = loc.slug === dict.meta.slug;
    const href = loc[pathKey];
    return `<li><a class="lang-link" href="${esc(href)}" hreflang="${esc(loc.hreflang)}" lang="${esc(loc.htmlLang)}"${isCurrent ? ' aria-current="true"' : ''}><span>${esc(loc.nativeName)}</span><span class="lang-code">${esc(loc.hreflang)}</span></a></li>`;
  }).join('');

  return `<details class="lang-switcher">
          <summary class="lang-trigger" aria-label="${esc(dict.nav.langAria)}"><span>${esc(dict.meta.shortLabel)}</span><span class="lang-caret" aria-hidden="true"></span></summary>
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
    "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; media-src 'self'; connect-src 'none'; font-src 'none'; form-action 'none'; base-uri 'none'";
  const hreflangHtml = noindex ? '' : renderHreflangHead(pageKind);
  const editionHtml = esc(dict.nav.edition).replace(
    '{verifiedAt}',
    `<span class="nowrap">${esc(schema.verifiedAt)}</span>`
  );
  const charterHtml = wrapEmailOff(escText(fmt(dict.footer.charterText, { email: SITE.contactEmail })));
  const offlineScopeHtml = escText(dict.footer.offlineScope).replace(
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
  <link rel="icon" type="image/svg+xml" href="/favicon.svg">
  <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
  <link rel="apple-touch-icon" href="/apple-touch-icon.png">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  ${noindex ? '<meta name="robots" content="noindex, nofollow">' : `<link rel="canonical" href="${esc(canonicalUrl)}">`}
${hreflangHtml ? `${hreflangHtml}\n` : ''}${noindex ? '' : `${renderSocialMeta({ title, description, canonicalUrl })}\n`}  <link rel="stylesheet" href="/assets/styles.css">
  ${jsonLd ? `<script type="application/ld+json">${jsonLd}</script>` : ''}
</head>
<body>
  <header class="masthead">
    <div class="masthead-inner">
      <a class="masthead-brand" href="${esc(dict.meta.homePath)}"><span class="masthead-lockup"><svg class="masthead-mark" viewBox="4 4 56 56" width="19" height="19" aria-hidden="true" focusable="false"><path class="mark-ink" d="M4 44h32L20 60H4z"/><path class="mark-cliff" d="M44 44V20L60 4v56H28z"/></svg><span>${esc(SITE.brand)}</span></span></a>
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
      <p><strong>${esc(dict.footer.disclosureLabel)}</strong> ${escText(dict.footer.legalDisclaimer)}</p>
      <p><strong>${esc(dict.footer.charterLabel)}</strong> ${charterHtml}</p>
      <div class="footer-links">
        <a href="${esc(dict.meta.homePath)}">${esc(dict.footer.linkSimulator)}</a>
        <a href="${esc(dict.meta.methodologyPath)}">${esc(dict.footer.linkMethodology)}</a>
        <a href="/pricing-schemas.json">pricing-schemas.json</a>
        <a href="/llms.txt">llms.txt</a>
      </div>${renderTopicLinks(dict, canonicalPath)}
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

  const divergenceRatio = verdictRatio(ddSyncRow, ddPayloadRow);
  const verdictGeo = verdictGeometry(ddSyncRow, ddPayloadRow);

  const L = dict.ledger;
  const H = dict.hero;
  const F = dict.film;
  const V = dict.verdict;
  const D = dict.drawers;
  const C = dict.crossover;
  const N = dict.drills.nr;
  const G = dict.drills.gf;
  const B = dict.betterStack;
  const videoSrc =
    dict.meta.slug === 'zh-cn' || dict.meta.slug === 'zh-tw'
      ? '/assets/video/overageindex-promo-16x9-zh.mp4'
      : '/assets/video/overageindex-promo-16x9-en.mp4';

  const preRenderedRows = ledgerRows({
    sim: defaultSim,
    dict,
    sources: (refs) => renderSourceListHtml(dict, refs)
  });
  const crossoverTableHtml = crossoverTable(computeQueryCrossover(schema), dict, '4500');
  const recommitTableHtml = recommitTable(
    ['29', '30', '31'].map((m) =>
      computeNextMonthRecommit(schema, { ingestedGB: '300', indexedM: m, lockedCommittedM: '300' })
    ),
    dict,
    '300'
  );

  const nr5 = evaluateNewRelicSeats(schema, { edition: 'standard', fullUsers: 5, coreUsers: 0 });
  const gf60 = evaluateGrafanaDpm(schema, { activeSeries: '8000', scrapeIntervalSec: '60' });
  const gf15 = evaluateGrafanaDpm(schema, { activeSeries: '8000', scrapeIntervalSec: '15' });
  const bs303 = evaluateBetterStackRegional(schema, { ingestedGB: '303' });

  const scenarioOptionsHtml =
    `<option value="custom" disabled>${esc(H.scenarioCustom)}</option>` +
    WORKLOAD_SCENARIOS.map((sc, idx) => {
      const label = (H.scenarios && H.scenarios[sc.id]) || sc.label;
      return `<option value="${idx}"${idx === 0 ? ' selected' : ''}>${esc(label)}</option>`;
    }).join('');

  const faqHtml = dict.faq.items
    .map(
      (item) => `<div class="faq-item">
      <h3>${headingHtml(dict, item.name)}</h3>
      <p>${wrapEmailOff(escText(item.answer))}</p>
    </div>`
    )
    .join('');

  const scopeReadoutText = fmt(L.scopeReadout, {
    gb: defaultSim.expanded.incident.ingestedGB.formatNumber(0),
    events: defaultSim.expanded.incident.indexedM.formatNumber(0),
    rev: schema.revision,
    stale: ''
  });
  const avgHintText = `${fmt(L.avgBytesDerived, { base: num(dict, '1,000'), inc: '' })} · ${L.inMemoryNote}`;
  const customActiveDesc = fmt(D.modeActiveDesc, { hours: '24', factor: num(dict, '5.00'), mode: D.modeSyncShort });
  const customSummaryText = fmt(D.customSummary, { active: customActiveDesc, q: `${num(dict, '3,000')} GB` });
  const recommitSummaryText = fmt(D.recommitSummary, {
    events: num(dict, '30.00'),
    bytes: fmt(D.bPerEvt, { bytes: num(dict, '10,000') })
  });
  const bsMetaText = fmt(B.meta, {
    ingested: '303',
    free: '3',
    days: '3',
    billable: num(dict, '300.00')
  });

  const bodyHtml = `
    <div id="global-error-banner" class="banner-error is-hidden" role="alert"></div>

    <section class="hero">
      <h1>${headingHtml(dict, dict.meta.h1)}</h1>
      <p class="deck-line">${escText(dict.nav.deck)}</p>
      <div class="hero-film-row">
        <button type="button" id="btn-watch-film" class="film-trigger" data-video-src="${esc(videoSrc)}" aria-haspopup="dialog" aria-controls="promo-video-dialog">
          <span class="film-play-glyph" aria-hidden="true"><svg viewBox="0 0 12 12" width="10" height="10" focusable="false"><polygon points="2,1 11,6 2,11"/></svg></span>
          <span>${escText(F.triggerLabel)}</span>
        </button>
        <span class="film-trigger-note">${escText(F.triggerNote)}</span>
      </div>
    </section>

    <section class="verdict" aria-live="polite">
      <div class="verdict-figure">
        <p class="vbox-label" id="vbox-kicker-text">${escText(fmt(V.kicker, { extraGB: num(dict, defaultSim.expanded.delta.extraGB.formatNumber(0)) }))}</p>
        <p class="vbox-ratio" id="vbox-ratio" data-size="${ratioSize(divergenceRatio)}">${esc(divergenceRatio)}</p>
      </div>
      <div class="verdict-scale" role="group" aria-label="${esc(V.svgAria)}">
        <button type="button" class="vbox-choice" id="pod-sync" aria-pressed="true">
          <span class="vbox-sub">${escText(V.syncLabel)}</span>
          <span class="vbox-num is-vermilion" id="pod-sync-delta">${esc(ddSyncRow.delta.formatUSD({ signed: true }))}</span>
          ${verdictBars('sync', verdictGeo)}
          <span class="vbox-foot" id="pod-sync-note">${escText(fmt(V.overageNote, { amount: ddSyncRow.indexOverageDelta.formatUSD() }))}</span>
        </button>
        <button type="button" class="vbox-choice" id="pod-payload" aria-pressed="false">
          <span class="vbox-sub">${escText(V.payloadLabel)}</span>
          <span class="vbox-num" id="pod-payload-delta">${esc(ddPayloadRow.delta.formatUSD({ signed: true }))}</span>
          ${verdictBars('payload', verdictGeo)}
          <span class="vbox-foot">${escText(V.zeroOverageNote)}</span>
        </button>
        <p class="vbox-explain">${escText(V.plainExplain)}</p>
      </div>
    </section>

    <section class="workload" aria-label="${esc(H.presetsAria)}">
      <div class="inputs-grid">
        <div class="input-block">
          <label class="input-label" for="inp-gb">${escText(H.inputs.gbLabel)}</label>
          <span class="inline-field">
            <input id="inp-gb" class="inline-input" type="text" inputmode="decimal" value="300" autocomplete="off" aria-label="${esc(H.gbAria)}">
            <label class="input-unit" for="inp-gb">${esc(H.inputs.gbUnit)}</label>
          </span>
          <p class="input-hint">${escText(H.inputs.gbHint)}</p>
        </div>
        <div class="input-block">
          <label class="input-label" for="inp-events">${escText(H.inputs.eventsLabel)}</label>
          <span class="inline-field">
            <input id="inp-events" class="inline-input" type="text" inputmode="decimal" value="300" autocomplete="off" aria-label="${esc(H.eventsAria)}">
            <label class="input-unit" for="inp-events">${esc(H.inputs.eventsUnit)}</label>
          </span>
          <p class="input-hint">${escText(H.inputs.eventsHint)}</p>
        </div>
        <div class="input-block">
          <label class="input-label" for="inp-commit">${escText(H.inputs.commitLabel)}</label>
          <span class="inline-field">
            <input id="inp-commit" class="inline-input" type="text" inputmode="decimal" value="300" autocomplete="off" aria-label="${esc(H.commitAria)}">
            <label class="input-unit" for="inp-commit">${esc(H.inputs.commitUnit)}</label>
          </span>
          <p class="input-hint">${escText(H.inputs.commitHint)}</p>
        </div>
        <div class="input-block">
          <label class="input-label" for="inp-query">${escText(H.inputs.queryLabel)}</label>
          <span class="inline-field">
            <input id="inp-query" class="inline-input" type="text" inputmode="decimal" value="3000" placeholder="${esc(H.unknownPlaceholder)}" autocomplete="off" aria-label="${esc(H.queryAria)}">
            <label class="input-unit" for="inp-query">${esc(H.inputs.queryUnit)}</label>
            <button type="button" id="btn-q-unknown" class="inline-unknown-btn" aria-pressed="false">${esc(H.unknownBtn)}</button>
          </span>
          <p class="input-hint">${escText(H.inputs.queryHint)}</p>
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
    </section>

    <div class="drawer-list">
    <details class="editorial-drawer" id="drawer-custom">
      <summary id="custom-spike-summary">
        <span>${escText(bare(customSummaryText))}</span>
        <span class="drawer-action">${esc(D.editLabel)}</span>
      </summary>
      <div class="drawer-body">
        <div class="drawer-inputs">
          <label class="drawer-field">${escText(D.windowLabel)}
            <input id="inp-window-h" class="inline-input" type="text" inputmode="decimal" value="24" autocomplete="off">
          </label>
          <label class="drawer-field">${escText(D.factorLabel)}
            <input id="inp-factor" class="inline-input" type="text" inputmode="decimal" value="5" autocomplete="off">
          </label>
          <label class="drawer-field">${escText(D.modeLabel)}
            <select id="inp-mode" class="broadsheet-select" aria-label="${esc(D.modeAria)}">
              <option value="sync" selected>${esc(D.modeSync)}</option>
              <option value="payload">${esc(D.modePayload)}</option>
              <option value="baseline">${esc(D.modeBaseline)}</option>
            </select>
          </label>
          <label class="drawer-field">${escText(D.incQueryLabel)}
            <input id="inp-inc-query" class="inline-input" type="text" inputmode="decimal" value="3000" placeholder="${esc(D.unknownText)}" autocomplete="off">
          </label>
        </div>
      </div>
    </details>
      <details class="editorial-drawer glossary-drawer" id="drawer-glossary">
        <summary>
          <span>${escText(dict.glossary.summary)}</span>
          <span class="drawer-action glossary-closed-label">${esc(dict.glossary.toggleLabel)}</span>
          <span class="drawer-action glossary-open-label">${esc(dict.glossary.closeLabel)}</span>
        </summary>
        <div class="drawer-body">
          <dl class="glossary-grid">
            ${dict.glossary.items
              .map(
                (g) => `<div class="glossary-item">
              <dt>${escText(g.term)}</dt>
              <dd>${escText(g.body)}</dd>
            </div>`
              )
              .join('')}
          </dl>
        </div>
      </details>

    </div>

      <section class="broadsheet-section" id="schedule-a" aria-label="${esc(L.sectionAria)}">
        <div class="sec-head">
          <h2>${headingHtml(dict, L.heading)}</h2>
          <span class="sec-meta" id="ledger-scope-readout">${escText(scopeReadoutText)}</span>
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
          <span class="sec-meta" id="avg-bytes-hint">${escText(avgHintText)}</span>
        </div>

        <div id="share-panel" class="export-panel is-hidden">
          <p class="export-panel-note"><strong>${esc(L.sharePanelTitle)}</strong> ${escText(L.sharePanelNoteBefore)}<code class="mono">#fragment</code>${escText(L.sharePanelNoteAfter)}</p>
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

    <details class="editorial-drawer" id="drawer-recommit">
      <summary id="recommit-summary">
        <span>${escText(bare(recommitSummaryText))}</span>
        <span class="drawer-action">${esc(D.inspectLabel)}</span>
      </summary>
      <div class="drawer-body">
        <div id="recommit-output" class="table-wrap" tabindex="0" role="region" aria-label="${esc(D.recommitTableAria)}">
          ${recommitTableHtml}
          <p class="readout-note">${escText(D.recommitNoteSSR)}</p>
        </div>
      </div>
    </details>

    <section class="broadsheet-section" id="crossover-section" aria-label="${esc(C.sectionAria)}">
      <div class="sec-head">
        <h2>${headingHtml(dict, C.heading)}</h2>
        <div class="sec-side">
          <p class="sec-intro">${escText(C.intro)}</p>
          <p class="sec-meta">${escText(C.meta)}</p>
        </div>
      </div>
      <figure class="crossover-figure">
        <figcaption class="plate-title"><span>${escText(C.plateTitle)}</span><span class="plate-key">${escText(C.plateRight)}</span></figcaption>
        ${crossoverChart(dict, 'wide')}
        ${crossoverChart(dict, 'narrow')}
      </figure>
      <div class="tabulator-strip crossover-presets" role="group" aria-label="${esc(C.loadAria)}">
        <button type="button" id="btn-cross-3000" class="tab-key" aria-pressed="false">${escText(fmt(C.loadBtn, { q: num(dict, '3,000') }))}</button>
        <button type="button" id="btn-cross-4500" class="tab-key" aria-pressed="false">${escText(fmt(C.loadBtn, { q: num(dict, '4,500') }))}</button>
        <button type="button" id="btn-cross-6000" class="tab-key" aria-pressed="false">${escText(fmt(C.loadBtn, { q: num(dict, '6,000') }))}</button>
      </div>
      <div id="crossover-output" class="table-wrap" tabindex="0" role="region" aria-label="${esc(C.tableAria)}">${crossoverTableHtml}</div>
      <p class="readout-note">${escText(C.note)}</p>
    </section>

    <section class="broadsheet-section" id="drills-section" aria-label="${esc(dict.drills.sectionAria)}">
      <div class="sec-head">
        <h2>${headingHtml(dict, dict.drills.heading)}</h2>
        <span class="sec-meta">${escText(dict.drills.meta)}</span>
      </div>

      <div class="broadsheet-columns">
        <article class="b-col" id="drill-newrelic">
          <div class="b-col-head">
            <h3>${headingHtml(dict, N.title)}</h3>
            <div class="b-col-head-meta">
              <span class="status-mark" id="nr-status-label" data-status="reproducible">${esc(statusLabel(dict, 'reproducible'))}</span>
              <button type="button" id="btn-share-nr" class="ink-link">${esc(N.shareBtn)}</button>
            </div>
          </div>
          <span id="nr-share-feedback" class="copy-feedback" aria-live="polite"></span>
          <p class="drill-intro">${escText(N.intro)}</p>

          ${newRelicChart(dict)}

          <div class="tabulator-strip" role="group" aria-label="${esc(N.presetsAria)}">
            <button type="button" class="tab-key" id="btn-nr-5" aria-pressed="true">${escText(N.p5)}</button>
            <button type="button" class="tab-key" id="btn-nr-6-std" data-tone="cliff" aria-pressed="false">${escText(N.p6Std)}</button>
            <button type="button" class="tab-key" id="btn-nr-5-core" aria-pressed="false">${escText(N.p5Core)}</button>
            <button type="button" class="tab-key" id="btn-nr-6-pro" aria-pressed="false">${escText(N.p6Pro)}</button>
          </div>

          <div class="stepper-bar">
            <label class="drawer-field">${esc(N.editionLabel)}
              <select id="inp-nr-edition" class="broadsheet-select" aria-label="${esc(N.editionAria)}">
                <option value="standard" selected>${esc(N.optStd)}</option>
                <option value="pro">${esc(N.optPro)}</option>
              </select>
            </label>
            <div class="stepper-item">
              <span>${esc(N.fullLabel)}</span>
              <button type="button" class="step-key" id="nr-full-dec" aria-label="${esc(N.decFullAria)}">−</button>
              <input id="inp-nr-full" class="step-input" type="number" min="0" step="1" value="5" aria-label="${esc(N.fullAria)}">
              <button type="button" class="step-key" id="nr-full-inc" aria-label="${esc(N.incFullAria)}">+</button>
            </div>
            <div class="stepper-item">
              <span>${esc(N.coreLabel)}</span>
              <button type="button" class="step-key" id="nr-core-dec" aria-label="${esc(N.decCoreAria)}">−</button>
              <input id="inp-nr-core" class="step-input" type="number" min="0" step="1" value="0" aria-label="${esc(N.coreAria)}">
              <button type="button" class="step-key" id="nr-core-inc" aria-label="${esc(N.incCoreAria)}">+</button>
            </div>
          </div>

          <div class="drill-readout" id="nr-output">
            <div class="readout-top">
              <span class="readout-big" id="nr-output-main">${esc(nr5.total.formatUSD())} ${esc(N.perMo)}</span>
              <span class="status-mark">${escText(fmt(N.stdTag, { full: 5, core: 0 }))}</span>
            </div>
            <div class="readout-note">${escText(fmt(N.stdNoteSSR, { formula: nr5.formulaText }))}<strong>$455.00</strong>.</div>
          </div>

          <details class="formula-toggle">
            <summary>${esc(bare(N.sourcesToggle))}</summary>
            <div class="formula-note"><ul>${renderSourceListHtml(dict, schema.drills.newRelicSeats.standard.refs)}</ul></div>
          </details>
        </article>

        <article class="b-col" id="drill-grafana">
          <div class="b-col-head">
            <h3>${headingHtml(dict, G.title)}</h3>
            <div class="b-col-head-meta">
              <span class="status-mark" data-status="conditional">${esc(statusLabel(dict, 'conditional'))}</span>
              <button type="button" id="btn-share-gf" class="ink-link">${esc(G.shareBtn)}</button>
            </div>
          </div>
          <span id="gf-share-feedback" class="copy-feedback" aria-live="polite"></span>
          <p class="drill-intro">${escText(G.intro)}</p>

          ${grafanaChart(dict, grafanaGeometry(8000, 0))}

          <div class="tabulator-strip" role="group" aria-label="${esc(G.presetsAria)}">
            <button type="button" class="tab-key" id="btn-gf-60" aria-pressed="true">${esc(G.p60)}</button>
            <button type="button" class="tab-key" id="btn-gf-30" aria-pressed="false">${esc(G.p30)}</button>
            <button type="button" class="tab-key" id="btn-gf-15" data-tone="cliff" aria-pressed="false">${esc(G.p15)}</button>
            <button type="button" class="tab-key" id="btn-gf-10" data-tone="cliff" aria-pressed="false">${esc(G.p10)}</button>
          </div>

          <div class="stepper-bar">
            <label class="drawer-field">${esc(G.seriesLabel)}
              <input id="inp-gf-series" class="inline-input" type="text" inputmode="decimal" value="8000" autocomplete="off">
            </label>
            <label class="drawer-field">${esc(G.intervalLabel)}
              <input id="inp-gf-interval" class="inline-input" type="text" inputmode="decimal" value="60" autocomplete="off">
            </label>
          </div>

          <div id="gf-output">
            <div class="dpm-grid">
              <div class="dpm-cell">
                <span class="dpm-label">${esc(G.lblDpm)}</span>
                <span class="dpm-value" id="gf-out-dpm">${esc(num(dict, gf60.totalDpm.formatNumber(0)))}</span>
              </div>
              <div class="dpm-cell">
                <span class="dpm-label">${esc(G.lblBillable)}</span>
                <span class="dpm-value" id="gf-out-billable">${esc(num(dict, gf60.billableSeries.formatNumber(0)))}</span>
              </div>
              <div class="dpm-cell">
                <span class="dpm-label">${esc(G.lblExcess)}</span>
                <span class="dpm-value" id="gf-out-excess">${esc(num(dict, gf60.excessSeries.formatNumber(0)))}</span>
              </div>
              <div class="dpm-cell">
                <span class="dpm-label">${esc(G.lblCost)}</span>
                <span class="dpm-value" id="gf-out-cost">${esc(gf60.illustrativeFirstTierUSD.formatUSD())}</span>
              </div>
            </div>
            <div class="readout-note" id="gf-formula-note">
              ${escText(
                fmt(G.formulaNoteSSR, {
                  formula: grafanaFormulaText(dict, gf60, schema.drills.grafanaDpm.includedDpmPerSeries),
                  cost: gf60.illustrativeFirstTierUSD.formatUSD(),
                  bill15: num(dict, gf15.billableSeries.formatNumber(0)),
                  exc15: num(dict, gf15.excessSeries.formatNumber(0)),
                  cost15: gf15.illustrativeFirstTierUSD.formatUSD()
                })
              )}
            </div>
          </div>

          <details class="formula-toggle">
            <summary>${esc(bare(G.sourcesToggle))}</summary>
            <div class="formula-note"><ul>${renderSourceListHtml(dict, schema.drills.grafanaDpm.refs)}</ul></div>
          </details>
        </article>
      </div>
    </section>

    <section class="broadsheet-section" id="ref-betterstack" aria-label="${esc(B.sectionAria)}">
      <div class="sec-head">
        <h2>${headingHtml(dict, B.heading)}</h2>
        <div class="sec-side">
          <p class="sec-intro">${escText(B.intro)}</p>
          <p class="sec-meta" id="bs-scope-meta">${escText(bsMetaText)}</p>
        </div>
      </div>
      <div class="bs-controls">
        <label class="drawer-field">${escText(B.inputLabel)}
          <input id="inp-bs-gb" class="inline-input" type="text" inputmode="decimal" value="303" autocomplete="off">
        </label>
        <span class="sec-meta">${escText(B.inputHint)}</span>
      </div>
      <div id="bs-output" class="table-wrap" tabindex="0" role="region" aria-label="${esc(B.tableAria)}">
        ${betterStackTable(bs303, dict)}
        <p class="readout-note">${escText(B.unverifiedNote)}</p>
      </div>
      <details class="formula-toggle">
        <summary>${esc(bare(B.sourcesToggle))}</summary>
        <div class="formula-note"><ul>${renderSourceListHtml(dict, schema.regionalReferences.betterStackTelemetry.refs)}</ul></div>
      </details>
    </section>

    <section class="broadsheet-section is-split" id="faq" aria-label="${esc(dict.faq.sectionAria)}">
      <div class="sec-head">
        <h2>${headingHtml(dict, dict.faq.heading)}</h2>
        <span class="sec-meta">${esc(dict.faq.meta)}</span>
      </div>
      <div class="faq-list">
        ${faqHtml}
      </div>
    </section>

    <dialog id="promo-video-dialog" class="film-dialog" closedby="any" aria-labelledby="promo-video-title">
      <div class="film-dialog-head">
        <div class="film-dialog-heading">
          <h2 id="promo-video-title" class="film-dialog-title">${escText(F.dialogTitle)}</h2>
          <p class="film-dialog-meta">${escText(F.dialogMeta)}</p>
        </div>
        <form method="dialog" class="film-dialog-form">
          <button type="submit" id="btn-close-film" class="film-close-btn" aria-label="${esc(F.closeAria)}" autofocus>${esc(F.closeLabel)}</button>
        </form>
      </div>
      <div class="film-stage">
        <video id="promo-video-player" class="film-video" controls playsinline preload="none" width="1920" height="1080" aria-label="${esc(F.videoAria)}">${escText(F.noSupport)}</video>
      </div>
    </dialog>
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

  const coverageTable = refTable(
    M.s2Cols.map((text) => ({ text })),
    schema.coverageBoundaries.map((c) => {
      const locRow = (M.coverageRows && M.coverageRows[c.vendor]) || c;
      return {
        cells: [
          { html: `<span class="v-name">${esc(c.vendor)}</span>`, cls: 'row-key' },
          { html: esc(locRow.placement) },
          { html: `<span class="status-mark" data-status="${esc(c.status)}">${esc(statusLabel(dict, c.status))}</span>` },
          { html: escText(locRow.included) },
          { html: escText(locRow.excluded) }
        ]
      };
    }),
    'ref-table is-prose'
  );

  const revisionTable = refTable(
    M.s3Cols.map((text) => ({ text })),
    schema.revisionLog.map((r) => ({
      cells: [
        { html: esc(r.revision), cls: 'row-key mono' },
        { html: esc(r.discoveredAt), cls: 'mono' },
        { html: esc(r.verifiedAt), cls: 'mono' },
        { html: esc(r.vendorEffectiveAt || M.notStated), cls: 'mono' },
        { html: esc(r.siteUpdatedAt), cls: 'mono' },
        { html: esc((M.revSummaries && M.revSummaries[r.revision]) || r.summary) }
      ]
    })),
    'ref-table is-prose'
  );

  const sourcesTable = refTable(
    M.s4Cols.map((text) => ({ text })),
    Object.entries(schema.sources).map(([id, src]) => ({
      cells: [
        { html: esc(id), cls: 'row-key mono' },
        { html: esc(src.vendor) },
        {
          html: `<a href="${esc(src.url)}" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">${esc(src.section)}</a>`
        },
        { html: esc(src.checkedAt), cls: 'mono' },
        { html: esc(src.diffNotes) }
      ]
    })),
    'ref-table is-prose'
  );

  const statusOrder = ['reproducible', 'conditional', 'partial_only', 'over_limit', 'invalid'];
  const statusRowsHtml = statusOrder
    .map(
      (code) => `<tr>
                <td class="status-ledger-k" data-status="${esc(code)}">${esc(statusLabel(dict, code))}</td>
                <td>${escText(M.s1StatusDescs[code])}</td>
              </tr>`
    )
    .join('');

  const tocIds = ['#calc-basis', '#coverage-table', '#revision-log', '#sources-registry', '#independence-charter', '#cli-mcp'];
  const tocHtml = M.toc.map((label, i) => `<li><a href="${tocIds[i]}">${esc(label)}</a></li>`).join('');
  const intakeHtml = wrapEmailOff(esc(fmt(M.s5IntakeText, { email: SITE.contactEmail })));

  const bodyHtml = `
    <section class="method-hero">
      <h1>${headingHtml(dict, M.heroH1)}</h1>
      <p>${escText(M.heroDesc)}</p>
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
            <h2>${headingHtml(dict, M.s1Title)}</h2>
            <span class="sec-meta">${esc(fmt(M.s1Meta, { engine: schema.engine, rev: schema.revision }))}</span>
          </div>
          <div class="editorial-prose">
            <p>${escText(M.s1ProseBefore)}<code class="mono">linear</code>, <code class="mono">commitOverage</code>, <code class="mono">floorSpend</code>${escText(M.s1ProseAnd)}<code class="mono">sum</code>${escText(M.s1ProseEnd)}</p>
          </div>
          <table class="status-ledger" aria-label="${esc(M.s1StatusAria)}">
            <tbody>
              ${statusRowsHtml}
            </tbody>
          </table>
          <div class="editorial-prose">
            <p><strong>${escText(M.s1SelfHostedStrong)}</strong>${escText(M.s1SelfHostedText)}</p>
          </div>
        </section>

        <section class="method-section" id="coverage-table">
          <div class="sec-head">
            <h2>${headingHtml(dict, M.s2Title)}</h2>
            <span class="sec-meta">${esc(fmt(M.s2Meta, { verifiedAt: schema.verifiedAt }))}</span>
          </div>
          <div class="table-wrap" tabindex="0" role="region" aria-label="${esc(M.s2TableAria)}">
            ${coverageTable}
          </div>
        </section>

        <section class="method-section" id="revision-log">
          <div class="sec-head">
            <h2>${headingHtml(dict, M.s3Title)}</h2>
            <span class="sec-meta">${esc(M.s3Meta)}</span>
          </div>
          <div class="table-wrap" tabindex="0" role="region" aria-label="${esc(M.s3TableAria)}">
            ${revisionTable}
          </div>
        </section>

        <section class="method-section" id="sources-registry">
          <div class="sec-head">
            <h2>${headingHtml(dict, M.s4Title)}</h2>
            <span class="sec-meta">${esc(fmt(M.s4Meta, { count: Object.keys(schema.sources).length }))}</span>
          </div>
          <div class="table-wrap" tabindex="0" role="region" aria-label="${esc(M.s4TableAria)}">
            ${sourcesTable}
          </div>
        </section>

        <section class="method-section" id="independence-charter">
          <div class="sec-head">
            <h2>${headingHtml(dict, M.s5Title)}</h2>
            <span class="sec-meta">${esc(M.s5Meta)}</span>
          </div>
          <div class="editorial-prose">
            <p><strong>${esc(M.s5IndepStrong)}</strong>${esc(M.s5IndepBefore)}<strong>${esc(M.s5PaidAd)}</strong>${esc(M.s5IndepAfter)}</p>
            <p><strong>${esc(M.s5IntakeStrong)}</strong>${intakeHtml}</p>
          </div>
        </section>

        <section class="method-section" id="cli-mcp">
          <div class="sec-head">
            <h2>${headingHtml(dict, M.s6Title)}</h2>
            <span class="sec-meta">${esc(M.s6Meta)}</span>
          </div>
          <div class="editorial-prose">
            <p>${esc(M.s6Intro)}</p>
            <p><strong>${esc(M.s6CliLabel)}</strong></p>
          </div>
          <pre class="archival-code"><code>npx overageindex audit --json
npx overageindex drill new-relic --full-users 6 --json
npx overageindex drill grafana --active-series 8000 --scrape-interval 15 --json
npx overageindex schemas --json</code></pre>
          <div class="editorial-prose">
            <p><strong>${esc(M.s6McpLabel)}</strong></p>
          </div>
          <pre class="archival-code"><code>{
  "mcpServers": {
    "overageindex": {
      "command": "npx",
      "args": ["-y", "overageindex", "mcp"]
    }
  }
}</code></pre>
          <div class="editorial-prose">
            <p>${esc(M.s6McpNote)}</p>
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
      <h1>${headingHtml(dict, NF.h1)}</h1>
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

/* ---------- English topic pages ---------- */

function shippedScripts(pkg) {
  const roots = pkg.files.map((f) => f.replace(/\/$/, '')).filter((f) => /^(bin|src)(\/|$)/.test(f));
  const walk = (rel) => {
    const abs = resolve(root, rel);
    if (statSync(abs).isFile()) return rel.endsWith('.mjs') ? [rel] : [];
    return readdirSync(abs)
      .sort()
      .flatMap((name) => walk(`${rel}/${name}`));
  };
  return { roots, files: roots.flatMap(walk) };
}

// The MCP page quotes the real server: its tool list, its protocol versions and one of its answers.
function readMcpFacts(pkg) {
  const handle = createMcpHandler();
  const request = (method, params = {}) => handle({ jsonrpc: '2.0', id: 1, method, params }).result;
  const { roots, files } = shippedScripts(pkg);
  const network = new RegExp(NETWORK_PATTERN_SOURCE);
  const speaks = (v) =>
    request('initialize', { protocolVersion: v, capabilities: {}, clientInfo: { name: 'build', version: '0' } })
      .protocolVersion === v;
  return {
    tools: request('tools/list').tools,
    protocolVersions: ['2024-11-05', '2025-03-26', '2025-06-18', '2025-11-25'].filter(speaks),
    call: (name, args) => JSON.parse(request('tools/call', { name, arguments: args }).content[0].text),
    scannedRoots: roots,
    scannedFiles: files.length,
    networkReferences: files.filter((f) => network.test(readFileSync(resolve(root, f), 'utf8'))).length
  };
}

const pkg = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8'));
const topicPages = buildTopicPages({
  schema,
  pkg,
  serverJson: JSON.parse(readFileSync(resolve(root, 'server.json'), 'utf8')),
  mcp: readMcpFacts(pkg),
  baseGraph: JSON.parse(buildJsonLd(enDict))['@graph'].filter((node) => node['@type'] !== 'FAQPage')
});

function buildTopicHtml(page) {
  return renderLayout({
    dict: enDict,
    title: `${page.title} — ${SITE.brand}`,
    description: page.description,
    canonicalPath: page.path,
    pageKind: 'topic',
    activeNav: '',
    jsonLd: page.jsonLd,
    bodyHtml: wrapEmailOff(page.bodyHtml),
    scriptSrc: '/assets/js/lang-switch.mjs'
  });
}

function buildLlmsTxt() {
  const topicLines = topicPages
    .map((p) => `- [${TOPIC_NAV.find((t) => t.path === p.path).label} (en)](${SITE.origin}${p.path}): ${p.summary}`)
    .join('\n');
  const localizedHomeLines = LOCALE_META.map(
    (loc) => `- [${loc.nativeName} (${loc.hreflang}) — Simulator](${SITE.origin}${loc.homePath})`
  ).join('\n');
  const localizedMethodLines = LOCALE_META.map(
    (loc) => `- [${loc.nativeName} (${loc.hreflang}) — Methodology](${SITE.origin}${loc.methodologyPath})`
  ).join('\n');

  return `# ${SITE.brand}

> ${SITE.brand} is a free ($0) static web and offline CLI simulator that compares 30-day full-index hot log bills and incident spikes across public observability list prices using exact rational decimal arithmetic and zero telemetry.

## Key Facts

- Platforms: Static Web (no JS required for baseline ledger), Offline Agent-Aware CLI (\`npx overageindex\` / \`node scripts/recompute.mjs\`), and 100% Offline Local Stdio MCP Server (\`npx overageindex mcp\`)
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

## CLI & Local MCP Server

- Package: \`overageindex\` (Node >= 18 ESM, zero external runtime dependencies, 100% offline, zero telemetry)
- CLI commands:
  - \`npx overageindex audit [--scenario 01..12] [--baseline-gb <n>] [--baseline-events-m <n>] [--commit-m <n>] [--query-gb <n> | --query-unknown] [--spike-hours <n>] [--spike-multiplier <n>] [--spike-mode sync|payload|baseline] [--json | --markdown | --text] [--share-url]\`
  - \`npx overageindex drill new-relic [--edition standard|pro] [--full-users <n>] [--core-users <n>] [--billing annual|monthly|payg] [--json]\`
  - \`npx overageindex drill grafana [--active-series <n>] [--scrape-interval <n>] [--json]\`
  - \`npx overageindex drill better-stack [--monthly-gb <n>] [--json]\`
  - \`npx overageindex schemas [--json]\`
- Local Stdio MCP Server (\`npx overageindex mcp\`):
  - Transport: newline-delimited JSON-RPC 2.0 over stdio (protocol versions \`2024-11-05\` and \`2025-03-26\`)
  - Read-only deterministic tools: \`audit_log_overage\`, \`drill_new_relic_seat_cliff\`, \`drill_grafana_metrics_dpm\`, \`get_pricing_schemas\`
  - Read-only resource: \`overageindex://pricing-schemas/v1\` (\`application/json\`)

## Canonical Pages

- [30-Day Hot Log Bill & Incident Spike Simulator (en)](${SITE.origin}/)
- [Methodology, Coverage Boundaries & Revision Log (en)](${SITE.origin}/methodology/)
- [Machine-Readable Rate Card Schema (JSON)](${SITE.origin}/pricing-schemas.json)

## Topic Pages (English)

${topicLines}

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

  for (const page of topicPages) {
    urlEntries.push(`  <url>
    <loc>${esc(SITE.origin + page.path)}</loc>
    <lastmod>${esc(schema.verifiedAt)}</lastmod>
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
  const faviconSvg = readFileSync(resolve(root, 'assets/favicon.svg'), 'utf8');
  const styleMatch = faviconSvg.match(/<style>([\s\S]*?)<\/style>/);
  const styleHash = styleMatch ? createHash('sha256').update(styleMatch[1], 'utf8').digest('base64') : '';
  const faviconCsp = styleHash
    ? `default-src 'none'; style-src 'sha256-${styleHash}'; connect-src 'none'; form-action 'none'; base-uri 'none'; frame-ancestors 'none'`
    : "default-src 'none'; connect-src 'none'; form-action 'none'; base-uri 'none'; frame-ancestors 'none'";

  return `/llms.txt
  Content-Type: text/plain; charset=utf-8

/pricing-schemas.json
  Content-Type: application/json; charset=utf-8

/*
  Content-Security-Policy: default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; media-src 'self'; connect-src 'none'; font-src 'none'; form-action 'none'; base-uri 'none'; frame-ancestors 'none'
  Referrer-Policy: no-referrer
  X-Content-Type-Options: nosniff

/favicon.svg
  ! Content-Security-Policy
  Content-Type: image/svg+xml; charset=utf-8
  Content-Security-Policy: ${faviconCsp}
`;
}

// Clean & rebuild dist/
rmSync(dist, { recursive: true, force: true });
mkdirSync(resolve(dist, 'assets/js/i18n'), { recursive: true });

let maxHtmlBytes = 0;
let builtPages = 0;

function countPage(label, content) {
  const bytes = Buffer.byteLength(content, 'utf8');
  if (bytes > maxHtmlBytes) maxHtmlBytes = bytes;
  builtPages++;
  if (bytes > 300 * 1024) {
    console.error(`ERROR: ${label} exceeds 300 KB budget (${bytes} bytes)`);
    process.exit(1);
  }
}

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

  countPage(loc.homePath, homeHtml);
  countPage(loc.methodologyPath, methodHtml);
}

for (const page of topicPages) {
  const html = buildTopicHtml(page);
  const dir = resolve(dist, page.path.slice(1));
  mkdirSync(dir, { recursive: true });
  writeFileSync(resolve(dir, 'index.html'), html, 'utf8');
  countPage(page.path, html);
}

writeFileSync(resolve(dist, '404.html'), build404Html(), 'utf8');
writeFileSync(resolve(dist, 'llms.txt'), buildLlmsTxt(), 'utf8');
writeFileSync(resolve(dist, 'robots.txt'), buildRobotsTxt(), 'utf8');
writeFileSync(resolve(dist, 'sitemap.xml'), buildSitemapXml(), 'utf8');
writeFileSync(resolve(dist, '_headers'), buildHeadersFile(), 'utf8');
writeFileSync(resolve(dist, `${SITE.indexNowKey}.txt`), `${SITE.indexNowKey}\n`, 'utf8');
writeFileSync(resolve(dist, 'pricing-schemas.json'), JSON.stringify(schema, null, 2) + '\n', 'utf8');

// Copy CSS, icons, promo videos & client-side engine modules + embedded schema constant + per-locale i18n bundles (zero runtime fetch!)
copyFileSync(resolve(root, 'src/site/styles.css'), resolve(dist, 'assets/styles.css'));
copyFileSync(resolve(root, 'assets/og-card.png'), resolve(dist, 'assets/og-card.png'));
copyFileSync(resolve(root, 'assets/favicon.svg'), resolve(dist, 'favicon.svg'));
copyFileSync(resolve(root, 'assets/favicon-32x32.png'), resolve(dist, 'favicon-32x32.png'));
copyFileSync(resolve(root, 'assets/apple-touch-icon.png'), resolve(dist, 'apple-touch-icon.png'));
const videoSrcDir = resolve(root, 'assets/video');
const videoDistDir = resolve(dist, 'assets/video');
mkdirSync(videoDistDir, { recursive: true });
for (const file of readdirSync(videoSrcDir).filter((name) => name.endsWith('.mp4')).sort()) {
  copyFileSync(resolve(videoSrcDir, file), resolve(videoDistDir, file));
}
for (const mod of ['decimal.mjs', 'core.mjs', 'drills.mjs', 'fragment.mjs', 'markdown.mjs']) {
  copyFileSync(resolve(root, `src/engine/${mod}`), resolve(dist, `assets/js/${mod}`));
}
copyFileSync(resolve(root, 'src/site/render.mjs'), resolve(dist, 'assets/js/render.mjs'));
copyFileSync(resolve(root, 'src/site/scenarios.mjs'), resolve(dist, 'assets/js/scenarios.mjs'));
copyFileSync(resolve(root, 'src/site/markdown-i18n.mjs'), resolve(dist, 'assets/js/markdown-i18n.mjs'));
copyFileSync(resolve(root, 'src/site/lang-switch.mjs'), resolve(dist, 'assets/js/lang-switch.mjs'));
copyFileSync(resolve(root, 'src/site/promo-video.mjs'), resolve(dist, 'assets/js/promo-video.mjs'));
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
  `Built OverageIndex 8-locale static site to ${process.env.OVERAGEINDEX_DIST ? dist : 'dist/'} (${builtPages} canonical pages + 404.html, max page: ${maxHtmlBytes} bytes, rev: ${schema.revision})`
);
