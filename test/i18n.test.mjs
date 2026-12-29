// Comprehensive 8-language i18n, P2 polish, GEO parity, and cross-locale invariance tests.
// Uses independently hardcoded canonical route lists & allowlists so generator drift cannot blind tests.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { resolve, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

import { LEGAL_DISCLAIMER, simulateHotLogs } from '../src/engine/core.mjs';
import { buildMarkdownReconciliation } from '../src/engine/markdown.mjs';
import { serializeFragment, parseFragment } from '../src/engine/fragment.mjs';
import { buildLocalizedMarkdown } from '../dist/assets/js/markdown-i18n.mjs';
import { LOCALE_META } from '../src/i18n/locales.mjs';

import enDict from '../src/i18n/en.mjs';
import zhCnDict from '../src/i18n/zh-cn.mjs';
import zhTwDict from '../src/i18n/zh-tw.mjs';
import jaDict from '../src/i18n/ja.mjs';
import koDict from '../src/i18n/ko.mjs';
import deDict from '../src/i18n/de.mjs';
import esDict from '../src/i18n/es.mjs';
import frDict from '../src/i18n/fr.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');
const dist = resolve(root, 'dist');
const schema = JSON.parse(readFileSync(resolve(root, 'data/pricing-schemas.json'), 'utf8'));

const CANONICAL_ORIGIN = 'https://overageindex.com';

const EXPECTED_LOCALES = [
  { code: 'en', slug: 'en', home: '/', method: '/methodology/', homeFile: 'index.html', methodFile: 'methodology/index.html', dict: enDict },
  { code: 'zh-CN', slug: 'zh-cn', home: '/zh-cn/', method: '/zh-cn/methodology/', homeFile: 'zh-cn/index.html', methodFile: 'zh-cn/methodology/index.html', dict: zhCnDict },
  { code: 'zh-TW', slug: 'zh-tw', home: '/zh-tw/', method: '/zh-tw/methodology/', homeFile: 'zh-tw/index.html', methodFile: 'zh-tw/methodology/index.html', dict: zhTwDict },
  { code: 'ja', slug: 'ja', home: '/ja/', method: '/ja/methodology/', homeFile: 'ja/index.html', methodFile: 'ja/methodology/index.html', dict: jaDict },
  { code: 'ko', slug: 'ko', home: '/ko/', method: '/ko/methodology/', homeFile: 'ko/index.html', methodFile: 'ko/methodology/index.html', dict: koDict },
  { code: 'de', slug: 'de', home: '/de/', method: '/de/methodology/', homeFile: 'de/index.html', methodFile: 'de/methodology/index.html', dict: deDict },
  { code: 'es', slug: 'es', home: '/es/', method: '/es/methodology/', homeFile: 'es/index.html', methodFile: 'es/methodology/index.html', dict: esDict },
  { code: 'fr', slug: 'fr', home: '/fr/', method: '/fr/methodology/', homeFile: 'fr/index.html', methodFile: 'fr/methodology/index.html', dict: frDict }
];

const ALLOWED_EXTERNAL_URLS = new Set([
  'https://www.datadoghq.com/pricing/list/',
  'https://docs.datadoghq.com/account_management/billing/log_management/',
  'https://openobserve.ai/pricing/',
  'https://openobserve.ai/blog/observability-pricing-models/',
  'https://signoz.io/pricing/',
  'https://newrelic.com/info/pricing',
  'https://docs.newrelic.com/docs/licenses/license-information/usage-plans/new-relic-usage-plan/',
  'https://docs.newrelic.com/docs/accounts/accounts-billing/new-relic-one-pricing-billing/new-relic-one-pricing-billing/',
  'https://grafana.com/pricing/',
  'https://grafana.com/docs/grafana-cloud/platform/pricing-and-usage/metrics/',
  'https://betterstack.com/pricing',
  'https://betterstack.com/api/v2/pricing?category=observability',
  'https://betterstack.com/docs/uptime/api/usage/pricing/',
  'https://www.honeycomb.io/pricing',
  'https://support.honeycomb.io/articles/9982379308-i-got-a-message-saying-my-events-are-being-throttled-what-gives',
  'https://axiom.co/pricing',
  'https://clickhouse.com/pricing/observability'
]);

const BANNED_SUBSTRINGS = [
  'panelize.dev',
  'cuelock',
  'contactsheet',
  'rivetcards',
  'aggregateRating',
  'Stripe',
  'Creem',
  '.local',
  '硬核',
  '赋能',
  '一站式',
  '秒懂',
  '震撼',
  '神器',
  '干货',
  '防雷',
  '杀手级',
  '偷改',
  '欺诈',
  '暴利',
  '最便宜冠军',
  'Unlock',
  'Seamless',
  'Empower'
];

// Keys whose values are intentionally untranslated symbols, numbers, brand names, or short tech tokens
const IDENTICAL_TO_EN_ALLOWLIST = new Set([
  'drills.nr.fullLabel',
  'drills.nr.coreLabel',
  'drills.nr.p5',
  'drills.nr.p5Core',
  'drills.nr.p6Pro',
  'drills.gf.p60',
  'drills.gf.p30',
  'drills.gf.p15',
  'drills.gf.p10',
  'crossover.colOO',
  'ledger.totalLabel',
  'drawers.modeActiveDesc',
  'errors.fieldInvalid',
  'drills.nr.stdTag',
  'methodology.s1ProseEnd',
  'methodology.s2Cols.2',
  'methodology.s3Cols.0',
  'methodology.s4Cols.0',
  'betterStack.colRegion',
  'drills.nr.editionLabel',
  'drills.nr.optStd',
  'drills.gf.svgSeriesAxis',
  'drills.nr.proCadences.payAsYouGo',
  'betterStack.regions.EU',
  'markdown.engineLabel',
  'markdown.tableHeaders.4'
]);

const BUREAUCRATIC_STAMPS = [
  'Schedule A',
  'Schedule A.2',
  'Schedule B',
  'Drill A',
  'Drill B',
  '附表 A',
  '附表 A.2',
  '附表 B',
  '演练 A',
  '演练 B',
  '演練 A',
  '演練 B',
  '口径',
  '口徑',
  '拒绝汇总',
  '拒絕彙總',
  'JSON-LD FAQPage',
  'Matches JSON-LD FAQPage verbatim',
  '別表 A',
  '別表 B',
  'ドリル A',
  'ドリル B',
  '별표 A',
  '별표 B',
  '드릴 A',
  '드릴 B',
  'Anlage A',
  'Anlage B',
  'Übung A',
  'Übung B',
  'Anexo A',
  'Anexo B',
  'Ejercicio A',
  'Ejercicio B',
  'Annexe A',
  'Annexe B',
  'Exercice A',
  'Exercice B'
];

function flattenStrings(obj, prefix = '', out = {}) {
  if (Array.isArray(obj)) {
    obj.forEach((v, idx) => flattenStrings(v, prefix ? `${prefix}.${idx}` : String(idx), out));
  } else if (obj && typeof obj === 'object') {
    for (const [k, v] of Object.entries(obj)) {
      flattenStrings(v, prefix ? `${prefix}.${k}` : k, out);
    }
  } else {
    out[prefix] = obj;
  }
  return out;
}

function extractPlaceholders(str) {
  return [...String(str).matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
}

function stripTagsToText(html) {
  return html
    .replace(/<(script|style|svg|title)\b[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;|&#160;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractAllHrefs(html) {
  const hrefs = [];
  const re = /<a\b[^>]*?\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/gi;
  let m;
  while ((m = re.exec(html)) !== null) {
    hrefs.push(m[1] ?? m[2] ?? m[3] ?? '');
  }
  return hrefs;
}

function hashDistTree(dir) {
  const entries = [];
  const walk = (d) => {
    for (const name of readdirSync(d).sort()) {
      const full = resolve(d, name);
      if (statSync(full).isDirectory()) {
        walk(full);
      } else {
        const rel = relative(dir, full);
        const h = createHash('sha256').update(readFileSync(full)).digest('hex');
        entries.push(`${rel}:${h}`);
      }
    }
  };
  walk(dir);
  return entries.join('\n');
}

test('i18n(a): All 8 locale dictionaries have 100% key parity, placeholder parity, and zero untranslated leaks', () => {
  assert.equal(LOCALE_META.length, 8);
  assert.equal(enDict.footer.legalDisclaimer, LEGAL_DISCLAIMER);

  const enFlat = flattenStrings(enDict);
  const enKeys = Object.keys(enFlat).sort();
  const leaks = [];

  for (const loc of EXPECTED_LOCALES) {
    const flat = flattenStrings(loc.dict);
    const keys = Object.keys(flat).sort();
    assert.deepEqual(keys, enKeys, `Key mismatch in locale ${loc.code}`);

    for (const key of enKeys) {
      assert.equal(typeof flat[key], 'string', `${loc.code}.${key} must be a string`);
      assert.ok(flat[key].length > 0, `${loc.code}.${key} must not be empty`);

      // Placeholders must match 1:1
      assert.deepEqual(
        extractPlaceholders(flat[key]),
        extractPlaceholders(enFlat[key]),
        `Placeholder mismatch at ${loc.code}.${key}: got "${flat[key]}" vs en "${enFlat[key]}"`
      );

      // Untranslated leak check for non-English locales (long prose/labels must be translated)
      if (loc.code !== 'en' && !key.startsWith('meta.code') && !key.startsWith('meta.slug') && !key.startsWith('meta.htmlLang') && !key.startsWith('meta.hreflang') && !key.startsWith('meta.homePath') && !key.startsWith('meta.methodologyPath')) {
        if (flat[key] === enFlat[key] && !IDENTICAL_TO_EN_ALLOWLIST.has(key)) {
          leaks.push(`${loc.code}.${key}: "${flat[key]}"`);
        }
      }
    }
  }
  assert.deepEqual(leaks, [], `Untranslated English leaks found:\n${leaks.join('\n')}`);
});

test('i18n(a): zh-TW uses authentic Taiwanese Cloud/SRE terminology and contains zero Mainlandisms', () => {
  const twText = JSON.stringify(zhTwDict);

  // Required authentic Taiwanese terms
  for (const term of ['本機離線', '零遙測', '帳單超額', '突發流量', '承諾量', '資料匯入', '席次懸崖', '0 對外請求']) {
    assert.ok(twText.includes(term), `zh-TW missing required Taiwanese term: ${term}`);
  }

  // Strictly forbidden Mainland Chinese terms / Simplified characters / bureaucratic jargon
  const forbiddenMainlandisms = [
    '本地',
    '数据',
    '摄取',
    '席位',
    '默认',
    '链接',
    '剪贴板',
    '服务器',
    '文档',
    '档案',
    '界面',
    '信息',
    '软件',
    '硬件',
    '网络',
    '内存',
    '点击',
    '人话',
    '人話',
    '账单',
    '模拟',
    '核验',
    '离线',
    '遥测',
    '口徑',
    '口径',
    '核对'
  ];
  for (const bad of forbiddenMainlandisms) {
    assert.equal(twText.includes(bad), false, `zh-TW contains forbidden Mainlandism or Simplified char: "${bad}"`);
  }
});

test('i18n(b): All 16 canonical HTML pages exist, <300 KB, 0 inline style=, 0 bare snake_case, SSR 24h 5x & P2 polishes', () => {
  for (const loc of EXPECTED_LOCALES) {
    const homePath = resolve(dist, loc.homeFile);
    const methodPath = resolve(dist, loc.methodFile);
    assert.ok(existsSync(homePath), `Missing built page: ${loc.homeFile}`);
    assert.ok(existsSync(methodPath), `Missing built page: ${loc.methodFile}`);

    const homeHtml = readFileSync(homePath, 'utf8');
    const methodHtml = readFileSync(methodPath, 'utf8');

    for (const [label, html] of [
      [loc.homeFile, homeHtml],
      [loc.methodFile, methodHtml]
    ]) {
      const bytes = Buffer.byteLength(html, 'utf8');
      assert.ok(bytes <= 300 * 1024, `${label} exceeds 300 KB (${bytes} bytes)`);
      assert.equal(/\sstyle\s*=/i.test(html), false, `Forbidden inline style= in ${label}`);
      assert.ok(html.includes(`<html lang="${loc.code}">`), `Wrong <html lang> in ${label}`);
      assert.ok(html.includes('name="theme-color" content="#F6F4EE"'), `Missing archival theme-color in ${label}`);

      const visible = stripTagsToText(html);
      assert.equal(visible.includes('partial_only'), false, `Bare partial_only leaked in ${label}`);
      assert.equal(visible.includes('over_limit'), false, `Bare over_limit leaked in ${label}`);

      // Banned substrings check across all 16 pages (plus strict case-sensitive TODO marker check)
      assert.equal(/\bTODO\b/.test(html), false, `Forbidden TODO marker found in ${label}`);
      for (const banned of BANNED_SUBSTRINGS) {
        assert.equal(
          html.toLowerCase().includes(banned.toLowerCase()),
          false,
          `Banned substring "${banned}" found in ${label}`
        );
      }

      // Regression guard: zero bureaucratic audit/form stamps in visible body copy across all 16 pages
      for (const stamp of BUREAUCRATIC_STAMPS) {
        assert.equal(
          visible.includes(stamp),
          false,
          `Bureaucratic stamp "${stamp}" found in visible text of ${label}`
        );
      }

      // Cloudflare <!--email_off--> wrapping check
      assert.equal(html.includes('<!--email_off--><!--email_off-->'), false, `Double email_off in ${label}`);
      const mailtos = [...html.matchAll(/<a[^>]+href="mailto:[^"]+"[^>]*>[\s\S]*?<\/a>/gi)];
      assert.ok(mailtos.length > 0, `Expected mailto in ${label}`);
      for (const m of mailtos) {
        const snippet = html.slice(Math.max(0, m.index - 20), m.index + m[0].length + 20);
        assert.ok(snippet.includes(`<!--email_off-->${m[0]}<!--/email_off-->`), `Unwrapped mailto in ${label}`);
      }

      // External URL allowlist check
      for (const href of extractAllHrefs(html)) {
        if (href.startsWith('mailto:') || href.startsWith('#')) continue;
        assert.equal(href.startsWith('//'), false, `Protocol-relative href in ${label}: ${href}`);
        const resolved = new URL(href, CANONICAL_ORIGIN);
        if (resolved.origin !== CANONICAL_ORIGIN) {
          assert.ok(ALLOWED_EXTERNAL_URLS.has(resolved.href), `Unauthorized URL in ${label}: ${resolved.href}`);
        }
      }
    }

    // SSR default 24h 5x visual event & USD figures present in raw no-JS HTML across ALL 8 locales
    for (const token of [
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
      assert.ok(homeHtml.includes(token), `Missing SSR visual token "${token}" in ${loc.homeFile}`);
    }

    // P2 Polish (b): Drill B default (excess === 0) SVG note uses secondary warm ink class, NOT vermilion red
    assert.ok(
      homeHtml.includes('class="svg-lbl-secondary" id="gf-svg-excess-lbl"'),
      `Drill B excess===0 SVG note must use svg-lbl-secondary in ${loc.homeFile}`
    );

    // Human-first UX structure regressions across all 8 locales
    const glossaryMatch = homeHtml.match(/<details\b[^>]*\bid="drawer-glossary"[^>]*>([\s\S]*?)<\/details>/i);
    assert.ok(glossaryMatch, `Missing <details id="drawer-glossary"> in ${loc.homeFile}`);
    assert.equal(/\bopen\b/i.test(glossaryMatch[0].split('>')[0]), false, `<details id="drawer-glossary"> must be closed by default in ${loc.homeFile}`);
    assert.ok(glossaryMatch[1].includes('class="glossary-closed-label"') || glossaryMatch[1].includes('glossary-closed-label'), `Missing glossary closed label in ${loc.homeFile}`);
    assert.ok(glossaryMatch[1].includes('glossary-open-label'), `Missing glossary open label in ${loc.homeFile}`);
    const glossaryItems = glossaryMatch[1].match(/class="glossary-item"/g) || [];
    assert.equal(glossaryItems.length, 4, `Expected 4 glossary items in ${loc.homeFile}, got ${glossaryItems.length}`);

    assert.ok(homeHtml.includes('class="inputs-grid"'), `Missing 2x2 .inputs-grid in ${loc.homeFile}`);
    const inputHints = homeHtml.match(/class="input-hint"/g) || [];
    assert.equal(inputHints.length, 4, `Expected 4 .input-hint elements in ${loc.homeFile}, got ${inputHints.length}`);

    assert.ok(homeHtml.includes('class="vbox-explain"'), `Missing .vbox-explain in ${loc.homeFile}`);

    // P1-1 regression: zero double-parenthesized Better Stack region codes like (US) (US) or （US） (US)
    assert.equal(
      /[（(]\w+[）)]\s*[（(]\w+[）)]/.test(stripTagsToText(homeHtml)),
      false,
      `Double-parenthesized region code found in ${loc.homeFile}`
    );

    // P2-2 regression: ISO date wrapped in .nowrap span on masthead
    assert.ok(
      homeHtml.includes('<span class="nowrap">2026-12-23</span>'),
      `Masthead verified date must be wrapped in .nowrap in ${loc.homeFile}`
    );

    // Static language switcher contains real <a href> links to all 8 locales
    for (const target of EXPECTED_LOCALES) {
      assert.ok(
        homeHtml.includes(`href="${target.home}" hreflang="${target.code}"`),
        `${loc.homeFile} switcher missing static link to ${target.home}`
      );
      assert.ok(
        methodHtml.includes(`href="${target.method}" hreflang="${target.code}"`),
        `${loc.methodFile} switcher missing static link to ${target.method}`
      );
    }
  }
});

test('i18n(b): CJK native sans-serif typography rule, P2 (a) 390px deck wrap, P2 (b) #575148 fill, and zero .style. mutations', () => {
  const css = readFileSync(resolve(dist, 'assets/styles.css'), 'utf8');

  // CJK font rules
  for (const selector of [':lang(zh)', ':lang(zh-CN)', ':lang(zh-TW)', ':lang(ja)', ':lang(ko)']) {
    assert.ok(css.includes(selector), `Missing CJK selector ${selector} in styles.css`);
  }
  for (const font of ['PingFang SC', 'PingFang TC', 'Hiragino Sans', 'Apple SD Gothic Neo', 'Noto Sans CJK']) {
    assert.ok(css.includes(font), `Missing native CJK sans-serif font "${font}" in styles.css`);
  }
  for (const forbidden of ['Songti', 'PMingLiU', 'Mincho', 'SimSun']) {
    assert.equal(css.includes(forbidden), false, `Forbidden faux-bold CJK serif "${forbidden}" in styles.css`);
  }

  // P2 Polish (b) secondary warm ink #575148
  assert.ok(css.includes('.svg-lbl-secondary') && css.includes('fill: #575148'), 'Missing .svg-lbl-secondary with fill: #575148');

  // P2 Polish (a) mobile deck-line wraps cleanly (no ellipsis inside @media max-width: 640px)
  const mobileBlock = css.slice(css.indexOf('@media (max-width: 640px)'));
  const deckBlockMatch = mobileBlock.match(/\.deck-line\s*\{([^}]+)\}/);
  assert.ok(deckBlockMatch, 'Missing .deck-line rule inside @media (max-width: 640px)');
  assert.ok(deckBlockMatch[1].includes('white-space: normal'), '.deck-line on mobile must wrap cleanly');
  assert.equal(deckBlockMatch[1].includes('ellipsis'), false, '.deck-line on mobile must NOT clip with ellipsis');

  // Japanese typographic polish: line-break: strict for :lang(ja)
  assert.ok(css.includes(':lang(ja)') && css.includes('line-break: strict'), 'Missing :lang(ja) line-break: strict in styles.css');

  // Typography upgrade guardrails (Item #304): CJK 40ic measure, text-autospace, inline code calibration, lang-link sans-serif, and &nbsp; unit bindings
  assert.ok(css.includes(':is(:lang(zh), :lang(ja))') && css.includes('text-autospace: normal'), 'Missing text-autospace: normal for zh/ja');
  assert.ok(css.includes(':is(:lang(zh), :lang(ja), :lang(ko))') && css.includes('max-width: 40ic'), 'Missing 40ic prose measure for CJK');
  assert.ok(/\.deck-line\s*\{[^}]*max-width:\s*64ch;/.test(css), '.deck-line Latin measure must be capped at 64ch');
  assert.ok(/\.readout-note\s*\{[^}]*max-width:\s*65ch;/.test(css), '.readout-note Latin measure must be capped at 65ch');
  assert.ok(/\.export-panel-note\s*\{[^}]*max-width:\s*65ch;/.test(css), '.export-panel-note Latin measure must be capped at 65ch');
  assert.ok(/code\.mono\s*\{[^}]*font-size:\s*0\.86em;/.test(css), 'Inline code must be calibrated to 0.86em');
  assert.ok(/\.lang-link\s*\{[^}]*font-family:\s*var\(--font-sans\);/.test(css), '.lang-link must declare native system sans-serif var(--font-sans)');

  // Numeric+unit &nbsp; bindings in built HTML across all 8 locales without polluting Markdown or JSON-LD
  let totalBoundUnits = 0;
  for (const loc of EXPECTED_LOCALES) {
    const html = readFileSync(resolve(dist, loc.homeFile), 'utf8');
    const nbspCount = (html.match(/&nbsp;/g) || []).length;
    assert.ok(nbspCount >= 40, `Expected >=40 &nbsp; numeric-unit bindings in ${loc.homeFile}, got ${nbspCount}`);
    totalBoundUnits += nbspCount;
    const jsonLdRaw = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1];
    assert.equal(jsonLdRaw.includes('&nbsp;'), false, `JSON-LD in ${loc.homeFile} must stay plain text`);
  }
  assert.ok(totalBoundUnits >= 500, `Expected >=500 bound numeric-unit pairs across 8 locale home pages, got ${totalBoundUnits}`);

  // Zero .style. mutations in client JS
  for (const jsFile of ['src/site/app.mjs', 'src/site/lang-switch.mjs']) {
    const js = readFileSync(resolve(root, jsFile), 'utf8');
    assert.equal(/\.style\./.test(js), false, `${jsFile} must not mutate .style.* under strict CSP`);
  }
});

test('i18n(b): Deterministic build produces byte-identical dist/ across consecutive runs', () => {
  const before = hashDistTree(dist);
  execFileSync(process.execPath, [resolve(root, 'scripts/build.mjs')], { cwd: root, stdio: 'pipe' });
  const after = hashDistTree(dist);
  assert.equal(after, before, 'Non-deterministic build output detected in dist/');
});

test('i18n(c): Reciprocal hreflang on all 16 pages, 51-URL sitemap.xml with xhtml:link, per-locale JSON-LD FAQ parity, and llms.txt', () => {
  for (const loc of EXPECTED_LOCALES) {
    const homeHtml = readFileSync(resolve(dist, loc.homeFile), 'utf8');
    const methodHtml = readFileSync(resolve(dist, loc.methodFile), 'utf8');

    // Canonical links
    assert.ok(homeHtml.includes(`<link rel="canonical" href="${CANONICAL_ORIGIN}${loc.home}">`));
    assert.ok(methodHtml.includes(`<link rel="canonical" href="${CANONICAL_ORIGIN}${loc.method}">`));

    // All 8 reciprocal hreflang + x-default on both home and methodology
    for (const alt of EXPECTED_LOCALES) {
      assert.ok(
        homeHtml.includes(`<link rel="alternate" hreflang="${alt.code}" href="${CANONICAL_ORIGIN}${alt.home}">`),
        `Missing hreflang=${alt.code} on ${loc.homeFile}`
      );
      assert.ok(
        methodHtml.includes(`<link rel="alternate" hreflang="${alt.code}" href="${CANONICAL_ORIGIN}${alt.method}">`),
        `Missing hreflang=${alt.code} on ${loc.methodFile}`
      );
    }
    assert.ok(homeHtml.includes(`<link rel="alternate" hreflang="x-default" href="${CANONICAL_ORIGIN}/">`));
    assert.ok(methodHtml.includes(`<link rel="alternate" hreflang="x-default" href="${CANONICAL_ORIGIN}/methodology/">`));

    // Per-locale JSON-LD @graph verification
    const blocks = [...homeHtml.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)];
    assert.equal(blocks.length, 1, `Expected 1 JSON-LD block in ${loc.homeFile}`);
    const parsed = JSON.parse(blocks[0][1]);
    const nodes = parsed['@graph'];
    assert.equal(nodes.length, 4);

    const web = nodes.find((n) => n['@type'] === 'WebSite');
    const org = nodes.find((n) => n['@type'] === 'Organization');
    const app = nodes.find((n) => n['@type'] === 'SoftwareApplication');
    const faq = nodes.find((n) => n['@type'] === 'FAQPage');

    assert.equal(web.inLanguage, loc.code);
    assert.equal(app.inLanguage, loc.code);
    assert.equal(faq.inLanguage, loc.code);
    assert.equal('sameAs' in org, false);
    assert.equal(JSON.stringify(nodes).includes('aggregateRating'), false);
    assert.equal(app.offers.price, '0');
    assert.equal(app.offers.priceCurrency, 'USD');

    // Verbatim localized FAQ parity against visible DOM
    const visibleCompact = stripTagsToText(homeHtml).replace(/\s+/g, '');
    assert.equal(faq.mainEntity.length, 6);
    for (const q of faq.mainEntity) {
      assert.ok(visibleCompact.includes(q.name.replace(/\s+/g, '')), `Missing visible FAQ question in ${loc.homeFile}: ${q.name}`);
      assert.ok(visibleCompact.includes(q.acceptedAnswer.text.replace(/\s+/g, '')), `Missing visible FAQ answer in ${loc.homeFile}: ${q.name}`);
    }
  }

  // sitemap.xml: 16 localized URLs with xhtml:link alternates, plus 35 English-only topic pages without them
  const sitemap = readFileSync(resolve(dist, 'sitemap.xml'), 'utf8');
  assert.ok(sitemap.includes('xmlns:xhtml="http://www.w3.org/1999/xhtml"'));
  const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.equal(locs.length, 51, `Expected 51 URLs in sitemap.xml, got ${locs.length}`);
  assert.equal(sitemap.includes('404'), false);
  assert.equal(sitemap.includes('.html'), false);

  for (const loc of EXPECTED_LOCALES) {
    assert.ok(locs.includes(`${CANONICAL_ORIGIN}${loc.home}`), `Missing ${loc.home} in sitemap.xml`);
    assert.ok(locs.includes(`${CANONICAL_ORIGIN}${loc.method}`), `Missing ${loc.method} in sitemap.xml`);
  }
  const xhtmlLinks = [...sitemap.matchAll(/<xhtml:link\s+rel="alternate"\s+hreflang="[^"]+"\s+href="[^"]+"\/>/g)];
  assert.equal(xhtmlLinks.length, 16 * 9, `Expected ${16 * 9} xhtml:link entries in sitemap.xml, got ${xhtmlLinks.length}`);

  // llms.txt lists all 16 canonical URLs cleanly + documents CLI & Local MCP
  const llms = readFileSync(resolve(dist, 'llms.txt'), 'utf8');
  for (const loc of EXPECTED_LOCALES) {
    assert.ok(llms.includes(`${CANONICAL_ORIGIN}${loc.home}`), `Missing ${loc.home} in llms.txt`);
    assert.ok(llms.includes(`${CANONICAL_ORIGIN}${loc.method}`), `Missing ${loc.method} in llms.txt`);
  }
  for (const token of [
    'npx overageindex',
    'npx overageindex mcp',
    'audit_log_overage',
    'drill_new_relic_seat_cliff',
    'drill_grafana_metrics_dpm',
    'get_pricing_schemas',
    'overageindex://pricing-schemas/v1'
  ]) {
    assert.ok(llms.includes(token), `Missing CLI/MCP documentation token "${token}" in dist/llms.txt`);
  }
});

test('i18n(p2): Design Bot 5 Web P2 polishes & methodology CLI/MCP section verified across all 8 locales', () => {
  // 1. Scenario <select> includes localized disabled "custom" option in all 8 locales
  for (const loc of EXPECTED_LOCALES) {
    const homeHtml = readFileSync(resolve(dist, loc.homeFile), 'utf8');
    const methodHtml = readFileSync(resolve(dist, loc.methodFile), 'utf8');
    assert.ok(homeHtml.includes('<option value="custom" disabled>'), `Missing custom option in ${loc.homeFile}`);
    // 6. Methodology CLI & Local MCP section present in all 8 locales
    assert.ok(methodHtml.includes('id="cli-mcp"'), `Missing #cli-mcp section in ${loc.methodFile}`);
    assert.ok(methodHtml.includes('npx overageindex audit --json'), `Missing CLI snippet in ${loc.methodFile}`);
    assert.ok(methodHtml.includes('"overageindex", "mcp"'), `Missing MCP config snippet in ${loc.methodFile}`);
  }

  // 2. Shortened New Relic button 2 labels in zh-CN & zh-TW + text-wrap: balance on .tab-key
  assert.equal(zhCnDict.drills.nr.p6Std, '加第 6 人（触顶）');
  assert.equal(zhTwDict.drills.nr.p6Std, '加第 6 席（觸頂）');
  const css = readFileSync(resolve(dist, 'assets/styles.css'), 'utf8');
  assert.ok(css.includes('text-wrap: balance'), 'Missing text-wrap: balance on segmented buttons');

  // 3. Localized thousands separators in Grafana formula caption (de: 8.000/10.000, fr: 8\u202f000/10\u202f000)
  const deHome = readFileSync(resolve(dist, 'de/index.html'), 'utf8');
  const frHome = readFileSync(resolve(dist, 'fr/index.html'), 'utf8');
  assert.ok(deHome.includes('max(8.000, 8.000 / 1) − 10.000 = 0'), 'de Grafana formula must use German thousands separators');
  assert.ok(frHome.includes('max(8\u202f000, 8\u202f000 / 1) − 10\u202f000 = 0'), 'fr Grafana formula must use French narrow no-break spaces');

  // 4. Zero half-width question marks in visible Chinese text (zh-CN & zh-TW)
  for (const rel of ['zh-cn/index.html', 'zh-cn/methodology/index.html', 'zh-tw/index.html', 'zh-tw/methodology/index.html']) {
    const visible = stripTagsToText(readFileSync(resolve(dist, rel), 'utf8'));
    assert.equal(visible.includes('?'), false, `Half-width "?" found in visible Chinese text of ${rel}`);
  }

  // 5. 404.html eyebrow omits "noindex" while <head> keeps <meta name="robots" content="noindex, nofollow">
  const html404 = readFileSync(resolve(dist, '404.html'), 'utf8');
  assert.ok(html404.includes('<meta name="robots" content="noindex, nofollow">'));
  assert.equal(stripTagsToText(html404).includes('noindex'), false, '404.html visible text must not include "noindex"');
});

test('i18n(d): Cross-locale Markdown export & canonical #fragment invariance across all 8 locales', () => {
  const scenario = {
    ingestedGB: '300',
    indexedM: '300',
    committedM: '300',
    queryGB: '3000',
    spikeWindowHours: '24',
    spikeFactor: '5',
    spikeMode: 'sync'
  };
  const sim = simulateHotLogs(schema, scenario);
  assert.equal(sim.ok, true);

  // English localized markdown matches locked engine buildMarkdownReconciliation byte-for-byte
  const enEngineMd = buildMarkdownReconciliation(sim, schema);
  const enLocMd = buildLocalizedMarkdown(sim, schema, enDict);
  assert.equal(enLocMd, enEngineMd);

  // Every locale produces identical USD totals, official source URLs, localized legal disclaimer, and 0 ad leaks
  for (const loc of EXPECTED_LOCALES) {
    const md = buildLocalizedMarkdown(sim, schema, loc.dict);
    for (const expected of [
      'Datadog Standard Logs (30d)',
      'OpenObserve Cloud (30d, On-Demand)',
      'SigNoz Cloud Teams (30d)',
      '$930.00',
      '$1,084.00',
      '+$154.00',
      '$240.00',
      '$268.00',
      '+$28.00',
      '$120.00',
      '$136.00',
      '+$16.00',
      'https://www.datadoghq.com/pricing/list/',
      'https://openobserve.ai/pricing/',
      'https://signoz.io/pricing/',
      'node scripts/recompute.mjs',
      `${CANONICAL_ORIGIN}${loc.home}`,
      loc.dict.footer.legalDisclaimer
    ]) {
      assert.ok(md.includes(expected), `Markdown for ${loc.code} missing "${expected}"`);
    }
    assert.equal(md.toLowerCase().includes('affiliate link'), false);
    assert.equal(md.toLowerCase().includes('paid advertisement'), false);
    assert.equal(md.toLowerCase().includes('utm_'), false);
  }

  // Canonical #fragment keys are untranslated and byte-identical across locales
  const frag = serializeFragment(scenario, { revision: schema.revision });
  assert.equal(frag, `#v=1&rev=${schema.revision}&gb=300&eventsM=300&commitM=300&q=3000&windowH=24&factor=5&mode=sync`);
  const replayed = parseFragment(frag, schema.revision);
  assert.equal(replayed.ok, true);
  const sim2 = simulateHotLogs(schema, replayed.state);
  assert.equal(sim2.rows[0].incident.total.toFixed(2), '1084.00');
  assert.equal(sim2.rows[1].incident.total.toFixed(2), '268.00');
  assert.equal(sim2.rows[2].incident.total.toFixed(2), '136.00');
});
