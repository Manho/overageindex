// Independent hardcoded GEO, URL, Privacy, and Compliance guardrails.
// IMPORTANT: Does NOT import SITE or pricing-schemas.json for allowlists so constant drift cannot blind tests!

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildMarkdownReconciliation } from '../src/engine/markdown.mjs';
import { simulateHotLogs } from '../src/engine/core.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');
const dist = resolve(root, 'dist');

const CANONICAL_ORIGIN = 'https://overageindex.com';
const EXPECTED_INDEXNOW_KEY = '2cec9be29fe1b82d219c5396f57f493f';

// Independently hardcoded allowlist of verified external official URLs ONLY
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

const TOPIC_FILES = [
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

// The project's own repository and package page may be linked from the MCP page and nowhere else.
const MCP_PAGE_ONLY_URLS = new Set([
  'https://github.com/Manho/overageindex',
  'https://www.npmjs.com/package/overageindex'
]);

const BANNED_SUBSTRINGS = [
  'panelize.dev',
  'cuelock',
  'contactsheet',
  'rivetcards',
  'subpip',
  'aggregateRating',
  'Stripe',
  'Creem',
  '.local',
  'TODO',
  '偷改',
  '欺诈',
  '暴利',
  '最便宜冠军',
  'Unlock',
  'Seamless',
  'Empower'
];

function extractAllHrefs(html) {
  const hrefs = [];
  // Matches double-quoted, single-quoted, and unquoted href attributes
  const re = /<a\b[^>]*?\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/gi;
  let m;
  while ((m = re.exec(html)) !== null) {
    hrefs.push(m[1] ?? m[2] ?? m[3] ?? '');
  }
  return hrefs;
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

test('Built static artifacts exist and index.html is < 300 KB with no-JS default prices & H1', () => {
  const indexHtml = readFileSync(resolve(dist, 'index.html'), 'utf8');
  const bytes = Buffer.byteLength(indexHtml, 'utf8');
  assert.ok(bytes <= 300 * 1024, `index.html too large: ${bytes} bytes`);

  const h1Match = indexHtml.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i);
  assert.ok(h1Match, 'Missing <h1> in raw HTML');
  assert.equal(stripTagsToText(h1Match[1]), 'Cloud Log Bill & Incident Spike Calculator');
  assert.ok(stripTagsToText(indexHtml).includes('Sample Scenario · Official Public Prices · Checked 2026-12-23'));
  assert.ok(indexHtml.includes('<span class="nowrap">2026-12-23</span>'));

  // Default prices present in raw no-JS HTML
  for (const price of ['$930.00', '$240.00', '$120.00', '$406.00', '$143.00', '$45.00', '$30.00', '$105.00']) {
    assert.ok(indexHtml.includes(price), `Missing default price ${price} in raw no-JS HTML`);
  }
});

test('Zero banned words, zero panelize.dev or sibling leaks across all built files', () => {
  const files = [
    'index.html',
    'methodology/index.html',
    '404.html',
    ...TOPIC_FILES,
    'llms.txt',
    'robots.txt',
    'sitemap.xml',
    '_headers',
    'pricing-schemas.json'
  ];
  for (const rel of files) {
    const content = readFileSync(resolve(dist, rel), 'utf8');
    for (const banned of BANNED_SUBSTRINGS) {
      assert.equal(
        content.toLowerCase().includes(banned.toLowerCase()),
        false,
        `Banned substring "${banned}" found in dist/${rel}`
      );
    }
  }
});

test('Strict same-origin and hardcoded external URL allowlist across index, methodology, and 404.html', () => {
  for (const rel of ['index.html', 'methodology/index.html', '404.html', ...TOPIC_FILES]) {
    const html = readFileSync(resolve(dist, rel), 'utf8');
    assert.equal(/\sstyle\s*=/i.test(html), false, `Inline style attribute forbidden under strict CSP in ${rel}`);
    const hrefs = extractAllHrefs(html);
    assert.ok(hrefs.length > 0, `Expected links in ${rel}`);
    for (const href of hrefs) {
      if (href.startsWith('mailto:')) {
        assert.equal(href, 'mailto:audit@overageindex.com', `Unexpected mailto in ${rel}: ${href}`);
        continue;
      }
      if (href.startsWith('#')) continue;
      // Reject protocol-relative tricks like //evil.com
      assert.equal(href.startsWith('//'), false, `Protocol-relative href forbidden in ${rel}: ${href}`);
      const resolved = new URL(href, CANONICAL_ORIGIN);
      if (resolved.origin === CANONICAL_ORIGIN) {
        continue;
      }
      assert.ok(
        ALLOWED_EXTERNAL_URLS.has(resolved.href) ||
          (rel === 'observability-cost-mcp-server/index.html' && MCP_PAGE_ONLY_URLS.has(resolved.href)),
        `Unauthorized external URL in ${rel}: ${resolved.href}`
      );
    }
  }
});

test('Cloudflare <!--email_off--> wraps every mailto link without double nesting', () => {
  for (const rel of ['index.html', 'methodology/index.html', '404.html', ...TOPIC_FILES]) {
    const html = readFileSync(resolve(dist, rel), 'utf8');
    const mailtos = [...html.matchAll(/<a[^>]+href="mailto:[^"]+"[^>]*>[\s\S]*?<\/a>/gi)];
    assert.equal(html.includes('<!--email_off--><!--email_off-->'), false, `Double email_off in ${rel}`);
    for (const m of mailtos) {
      const start = Math.max(0, m.index - 20);
      const end = m.index + m[0].length + 20;
      const snippet = html.slice(start, end);
      assert.ok(
        snippet.includes(`<!--email_off-->${m[0]}<!--/email_off-->`),
        `mailto link not wrapped in <!--email_off--> in ${rel}: ${snippet}`
      );
    }
  }
});

test('JSON-LD @graph entity isolation, 1:1 FAQ match, no aggregateRating, independent IndexNow key', () => {
  const indexHtml = readFileSync(resolve(dist, 'index.html'), 'utf8');
  const blocks = [...indexHtml.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)];
  assert.equal(blocks.length, 1);
  const parsed = JSON.parse(blocks[0][1]);
  const nodes = parsed['@graph'];
  assert.ok(Array.isArray(nodes) && nodes.length === 4);

  const org = nodes.find((n) => n['@type'] === 'Organization');
  const app = nodes.find((n) => n['@type'] === 'SoftwareApplication');
  const faq = nodes.find((n) => n['@type'] === 'FAQPage');

  assert.equal(org['@id'], 'https://overageindex.com/#org');
  assert.equal('sameAs' in org, false, 'Organization #org must NOT carry sameAs');

  assert.equal(app['@id'], 'https://overageindex.com/#app');
  assert.equal(app.publisher['@id'], 'https://overageindex.com/#org');
  assert.equal(app.offers.price, '0');
  assert.equal(app.offers.priceCurrency, 'USD');
  assert.equal(app.downloadUrl, 'https://overageindex.com/pricing-schemas.json');
  assert.deepEqual(app.sameAs, ['https://overageindex.com/']);
  assert.equal(JSON.stringify(nodes).includes('aggregateRating'), false);

  // 1:1 FAQ verbatim verification
  const visiblePage = stripTagsToText(indexHtml).replace(/\s+/g, '');
  assert.ok(faq.mainEntity.length >= 5);
  for (const q of faq.mainEntity) {
    assert.ok(visiblePage.includes(q.name.replace(/\s+/g, '')), `Missing visible FAQ question: ${q.name}`);
    assert.ok(
      visiblePage.includes(q.acceptedAnswer.text.replace(/\s+/g, '')),
      `Missing visible FAQ answer for: ${q.name}`
    );
  }

  // IndexNow independent key file
  const keyFile = resolve(dist, `${EXPECTED_INDEXNOW_KEY}.txt`);
  assert.ok(existsSync(keyFile), 'IndexNow key file missing');
  assert.equal(readFileSync(keyFile, 'utf8').trim(), EXPECTED_INDEXNOW_KEY);
});

test('404.html noindex, sitemap.xml direct 200 paths, robots.txt repeated Disallow, _headers & wrangler.jsonc', () => {
  const html404 = readFileSync(resolve(dist, '404.html'), 'utf8');
  assert.ok(/<meta\s+name="robots"\s+content="noindex,\s*nofollow"/i.test(html404));
  assert.equal(stripTagsToText(html404).includes('noindex'), false, '404.html visible eyebrow must not display noindex');

  const sitemap = readFileSync(resolve(dist, 'sitemap.xml'), 'utf8');
  assert.equal(sitemap.includes('404'), false);
  assert.equal(sitemap.includes('.html'), false);
  assert.ok(sitemap.includes('<loc>https://overageindex.com/</loc>'));
  assert.ok(sitemap.includes('<loc>https://overageindex.com/methodology/</loc>'));

  const robots = readFileSync(resolve(dist, 'robots.txt'), 'utf8');
  const disallowMatches = robots.match(/^Disallow:\s+\/cdn-cgi\/$/gm) || [];
  assert.equal(disallowMatches.length, 3, 'Disallow must be repeated in all 3 User-agent groups');
  assert.ok(robots.includes('OAI-SearchBot'));
  assert.ok(robots.includes('Claude-SearchBot'));
  assert.ok(robots.includes('PerplexityBot'));
  assert.ok(robots.includes('Sitemap: https://overageindex.com/sitemap.xml'));

  const headers = readFileSync(resolve(dist, '_headers'), 'utf8');
  assert.ok(headers.includes('/llms.txt\n  Content-Type: text/plain; charset=utf-8'));
  assert.ok(headers.includes("connect-src 'none'"));

  const langJs = readFileSync(resolve(root, 'src/site/lang-switch.mjs'), 'utf8');
  assert.equal(/\.style\./.test(langJs), false, 'lang-switch.mjs must not mutate .style.* under strict style-src self CSP');

  const wrangler = JSON.parse(readFileSync(resolve(root, 'wrangler.jsonc'), 'utf8'));
  assert.equal(wrangler.assets.not_found_handling, '404-page');
});

test('Markdown reconciliation export contains mandatory legal disclaimer, sources, and zero ads', () => {
  const schema = JSON.parse(readFileSync(resolve(root, 'data/pricing-schemas.json'), 'utf8'));
  const sim = simulateHotLogs(schema, {
    ingestedGB: '300',
    indexedM: '300',
    committedM: '300',
    queryGB: '3000',
    spikeWindowHours: '24',
    spikeFactor: '5',
    spikeMode: 'sync'
  });
  const md = buildMarkdownReconciliation(sim, schema);
  assert.ok(md.includes('Independent estimate; not affiliated with or endorsed by any listed vendor.'));
  assert.ok(md.includes('https://www.datadoghq.com/pricing/list/'));
  assert.ok(md.includes('https://signoz.io/pricing/'));
  assert.ok(md.includes('https://openobserve.ai/pricing/'));
  assert.ok(md.includes('$1,084.00'));
  assert.ok(md.includes('+$154.00'));
  assert.ok(md.includes('Verified 2026-12-23'));
  assert.equal(md.toLowerCase().includes('affiliate link'), false);
  assert.equal(md.toLowerCase().includes('paid advertisement'), false);
  assert.equal(md.toLowerCase().includes('sponsored'), false);
  assert.equal(md.toLowerCase().includes('utm_'), false);
});
