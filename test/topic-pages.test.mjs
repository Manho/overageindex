// The four English topic pages, the social card and the IndexNow URL list.
// Builds go to temporary directories: another test file rebuilds dist/ while this one runs.

import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { computeNextMonthRecommit, computeQueryCrossover, simulateHotLogs } from '../src/engine/core.mjs';
import { evaluateBetterStackRegional, evaluateGrafanaDpm, evaluateNewRelicSeats } from '../src/engine/drills.mjs';
import { parseFragment } from '../src/engine/fragment.mjs';
import { createMcpHandler } from '../src/mcp/server.mjs';
import { buildTopicPages } from '../src/site/topics.mjs';
import { expectedStamp, readPngFacts } from '../scripts/render-og-card.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const readJson = (rel) => JSON.parse(readFileSync(resolve(root, rel), 'utf8'));
const schema = readJson('data/pricing-schemas.json');
const pkg = readJson('package.json');
const serverJson = readJson('server.json');

const ORIGIN = 'https://overageindex.com';
const TOPICS = [
  '/datadog-log-indexing-cost/',
  '/new-relic-full-user-pricing/',
  '/observability-cost-mcp-server/',
  '/pricing-changes/',
  '/datadog-vs-signoz-log-pricing/',
  '/datadog-vs-openobserve-log-pricing/',
  '/openobserve-vs-signoz-log-pricing/',
  '/datadog-vs-better-stack-log-pricing/',
  '/datadog-vs-new-relic-vs-grafana-billing-cliffs/',
  '/grafana-cloud-dpm-pricing/',
  '/signoz-minimum-spend-pricing/',
  '/openobserve-query-scan-pricing/',
  '/better-stack-regional-log-pricing/',
  '/datadog-log-commitment-overage/',
  '/why-honeycomb-axiom-clickhouse-are-excluded/',
  '/log-spike-incident-cost/',
  '/new-relic-seat-audit-checklist/',
  '/observability-bill-audit-checklist/',
  '/ci-observability-cost-gate/'
];
const LOCALE_PREFIXES = ['/', '/zh-cn/', '/zh-tw/', '/ja/', '/ko/', '/de/', '/es/', '/fr/'];
const CANONICAL = [...LOCALE_PREFIXES.flatMap((p) => [p, `${p}methodology/`]), ...TOPICS];

const work = mkdtempSync(join(tmpdir(), 'overageindex-topics-'));
const first = join(work, 'a');
const second = join(work, 'b');
const page = (path) => readFileSync(join(first, path, 'index.html'), 'utf8');
const run = (args, env = {}) =>
  spawnSync(process.execPath, args, { cwd: root, encoding: 'utf8', env: { ...process.env, ...env } });

before(() => {
  for (const dir of [first, second]) {
    const built = run(['scripts/build.mjs'], { OVERAGEINDEX_DIST: dir });
    assert.equal(built.status, 0, built.stderr);
    assert.match(built.stdout, /\(35 canonical pages \+ 404\.html/);
  }
});
after(() => rmSync(work, { recursive: true, force: true }));

const decode = (html) =>
  html
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&#x27;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
const text = (html) => decode(html.replace(/<!--[\s\S]*?-->/g, '').replace(/<[^>]+>/g, ''));
const jsonLd = (html) => JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
const meta = (html, key) => {
  const found = [...html.matchAll(new RegExp(`<meta (?:property|name)="${key}" content="([^"]*)">`, 'g'))];
  assert.equal(found.length, 1, `expected exactly one ${key}`);
  return decode(found[0][1]);
};
const digestTree = (dir) => {
  const files = {};
  const walk = (at) => {
    for (const name of readdirSync(at).sort()) {
      const path = join(at, name);
      if (statSync(path).isDirectory()) walk(path);
      else files[relative(dir, path)] = createHash('sha256').update(readFileSync(path)).digest('hex');
    }
  };
  walk(dir);
  return files;
};

function render(withSchema) {
  const handle = createMcpHandler();
  const request = (method, params = {}) => handle({ jsonrpc: '2.0', id: 1, method, params }).result;
  return buildTopicPages({
    schema: withSchema,
    pkg,
    serverJson,
    baseGraph: [],
    mcp: {
      tools: request('tools/list').tools,
      protocolVersions: ['2025-03-26'],
      call: (name, args) => JSON.parse(request('tools/call', { name, arguments: args }).content[0].text),
      scannedRoots: ['bin'],
      scannedFiles: 1,
      networkReferences: 0
    }
  });
}

test('Two builds are byte-identical, including the topic pages and the social card', () => {
  const a = digestTree(first);
  assert.deepEqual(a, digestTree(second));
  for (const rel of [...TOPICS.map((p) => `${p.slice(1)}index.html`), '404.html', 'assets/og-card.png']) {
    assert.ok(a[rel], `${rel} was not built`);
  }
});

test('Topic pages stay under 300 KB, carry no inline style and point only to themselves', () => {
  for (const path of TOPICS) {
    const html = page(path);
    assert.ok(Buffer.byteLength(html) < 300 * 1024, `${path} is too large`);
    assert.equal(/\sstyle\s*=/i.test(html), false, `${path} has an inline style`);
    assert.equal(/<style\b/i.test(html), false, `${path} has a style element`);
    assert.equal(/<script(?![^>]*(?:\ssrc=|application\/ld\+json))/i.test(html), false, `${path} has an inline script`);
    assert.deepEqual([...html.matchAll(/<link rel="canonical" href="([^"]+)">/g)].map((m) => m[1]), [`${ORIGIN}${path}`]);
    assert.equal(/rel="alternate"/.test(html), false, `${path} advertises translations that do not exist`);
    assert.equal((html.match(/<h1\b/g) || []).length, 1);
    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
    assert.equal(new Set(ids).size, ids.length, `${path} repeats an id`);
    for (const [, target] of html.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.includes(target), `${path} #${target}`);
    assert.ok(html.includes('What this page does not cover'), `${path} must state its limits`);
  }
});

test('Every internal link on the topic pages leads to a file that was built', () => {
  for (const path of TOPICS) {
    for (const [, raw] of page(path).matchAll(/\shref="(\/[^"]*)"/g)) {
      const { pathname } = new URL(decode(raw), ORIGIN);
      const file = join(first, pathname, pathname.endsWith('/') ? 'index.html' : '');
      assert.ok(statSync(file).isFile(), `${path} links to missing ${pathname}`);
    }
  }
});

test('All 35 canonical pages carry matching Open Graph and Twitter tags; 404.html carries none', () => {
  const png = readPngFacts(readFileSync(join(first, 'assets/og-card.png')));
  assert.deepEqual([png.width, png.height], [1200, 630]);
  assert.equal(CANONICAL.length, 35);
  for (const path of CANONICAL) {
    const html = page(path);
    const title = decode(html.match(/<title>([^<]*)<\/title>/)[1]);
    assert.equal(meta(html, 'og:title'), title);
    assert.equal(meta(html, 'og:description'), meta(html, 'description'));
    assert.equal(meta(html, 'og:type'), 'website');
    assert.equal(meta(html, 'og:url'), `${ORIGIN}${path}`);
    assert.equal(meta(html, 'og:image'), `${ORIGIN}/assets/og-card.png`);
    assert.equal(meta(html, 'og:image:width'), String(png.width));
    assert.equal(meta(html, 'og:image:height'), String(png.height));
    assert.equal(meta(html, 'twitter:card'), 'summary_large_image');
  }
  assert.equal(readFileSync(join(first, '404.html'), 'utf8').includes('og:'), false);
});

test('The social card was drawn from the current rates', () => {
  const { figures } = readPngFacts(readFileSync(resolve(root, 'assets/og-card.png')));
  assert.equal(figures, expectedStamp(schema), 'Redraw assets/og-card.png with scripts/render-og-card.mjs');
});

test('Visible FAQ and FAQPage JSON-LD match one to one, in order', () => {
  for (const path of TOPICS) {
    const html = page(path);
    const visible = [...html.matchAll(/<div class="faq-item"><h3>([\s\S]*?)<\/h3><p>([\s\S]*?)<\/p><\/div>/g)].map((m) => [
      text(m[1]),
      text(m[2])
    ]);
    const nodes = jsonLd(html).filter((n) => n['@type'] === 'FAQPage');
    assert.equal(nodes.length, 1);
    assert.ok(visible.length >= 3, `${path} has too few questions`);
    assert.deepEqual(nodes[0].mainEntity.map((q) => [q.name, q.acceptedAnswer.text]), visible);
  }
});

test('Datadog page shows the engine results and its links reopen the same scenarios', () => {
  const html = page('/datadog-log-indexing-cost/');
  const visible = text(html);
  const base = { ingestedGB: '300', indexedM: '300', committedM: '300', queryGB: '3000', spikeFactor: '5' };
  const wanted = [
    { ...base, spikeWindowHours: '24', spikeMode: 'sync' },
    { ...base, spikeWindowHours: '24', spikeMode: 'payload' },
    { ...base, spikeWindowHours: '72', spikeMode: 'sync' }
  ];
  const states = [...html.matchAll(/href="\/(#v=1&amp;[^"]+)"/g)].map((m) => {
    const parsed = parseFragment(decode(m[1]), schema.revision);
    assert.equal(parsed.ok, true, parsed.error);
    return parsed.state;
  });
  for (const scenario of wanted) {
    const delta = simulateHotLogs(schema, scenario).rows.find((r) => r.vendor === 'Datadog').delta;
    assert.ok(visible.includes(delta.formatUSD({ signed: true })), `missing ${delta.formatUSD()}`);
    assert.ok(
      states.some((s) => Object.entries(scenario).every(([k, v]) => String(s[k]) === v)),
      `no link for ${JSON.stringify(scenario)}`
    );
  }
  for (const indexedM of ['29', '30', '31']) {
    const r = computeNextMonthRecommit(schema, { ingestedGB: '300', indexedM, lockedCommittedM: '300' });
    assert.ok(visible.includes(`${indexedM}M`) && visible.includes(r.datadogRecommit.total.formatUSD()));
  }
});

test('New Relic page shows every seat option, refuses a sixth Standard seat and links to the drill', () => {
  const html = page('/new-relic-full-user-pricing/');
  const visible = text(html);
  const pro = evaluateNewRelicSeats(schema, { edition: 'pro', fullUsers: 6, coreUsers: 0 }).proOptions;
  const totals = [
    evaluateNewRelicSeats(schema, { edition: 'standard', fullUsers: 5, coreUsers: 0 }).total,
    evaluateNewRelicSeats(schema, { edition: 'standard', fullUsers: 5, coreUsers: 1 }).total,
    pro.annualMonthlyEquiv.total,
    pro.monthlyBilling.total,
    pro.payAsYouGo.total
  ];
  for (const total of totals) assert.ok(visible.includes(total.formatUSD()), `missing ${total.formatUSD()}`);
  assert.match(html, /Not sold on Standard<\/td><td[^>]*>Refused<\/td><td[^>]*>Refused/);
  assert.ok(html.includes('UTC'));
  const drills = [...html.matchAll(/href="\/(#v=1&amp;[^"]+)"/g)].map((m) => parseFragment(decode(m[1]), schema.revision).state);
  const has = (nrEdition, nrFull, nrCore) =>
    drills.some((s) => s.drill === 'newrelic' && s.nrEdition === nrEdition && +s.nrFull === nrFull && +s.nrCore === nrCore);
  assert.ok(has('standard', 6, 0) && has('pro', 6, 0) && has('standard', 5, 1));
});

test('MCP page lists the live tools, and its configuration starts the published command', () => {
  const html = page('/observability-cost-mcp-server/');
  const visible = text(html);
  const tools = createMcpHandler()({ jsonrpc: '2.0', id: 1, method: 'tools/list' }).result.tools;
  for (const tool of tools) {
    assert.ok(visible.includes(tool.name) && visible.includes(tool.description), tool.name);
    for (const input of Object.keys(tool.inputSchema.properties)) assert.ok(visible.includes(input), input);
  }
  const blocks = [...html.matchAll(/<pre class="archival-code"[^>]*><code>([\s\S]*?)<\/code><\/pre>/g)].map((m) => decode(m[1]));
  const configs = blocks.filter((b) => b.includes('"mcpServers"')).map((b) => JSON.parse(b).mcpServers.overageindex);
  assert.deepEqual(configs[0], { command: 'npx', args: ['-y', `${pkg.name}@${pkg.version}`, 'mcp'] });
  const entry = configs[1].args[0].replace('/absolute/path/to/overageindex', root);
  const reply = spawnSync(configs[1].command, [entry, configs[1].args[1]], {
    encoding: 'utf8',
    input: `${JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list' })}\n`,
    timeout: 20000
  });
  assert.equal(JSON.parse(reply.stdout.trim()).result.tools.length, tools.length);
  assert.ok(blocks.some((b) => b.startsWith('[mcp_servers.overageindex]')), 'Codex needs TOML');
});

test('Revision page lists every source with its URL, date and digest', () => {
  const html = page('/pricing-changes/');
  const rows = [...html.matchAll(/<tr\b[\s\S]*?<\/tr>/g)].map((m) => m[0]);
  const sources = Object.values(schema.sources);
  for (const s of sources) {
    const row = rows.find((r) => decode(r).includes(`href="${s.url}"`) && text(r).includes(s.contentDigest));
    assert.ok(row && text(row).includes(s.checkedAt) && text(row).includes(s.vendor), s.url);
  }
  assert.ok(text(html).includes(`Checked ${schema.verifiedAt} · 0 vendor price changes since baseline`));
  assert.ok(text(html).includes(`${sources.length} official sources`));
});

test('All 15 new comparison, cliff, and audit pages match exact engine outputs and parseable deep links', () => {
  const syncSim = simulateHotLogs(schema, {
    ingestedGB: '300',
    indexedM: '300',
    committedM: '300',
    queryGB: '3000',
    spikeWindowHours: '24',
    spikeFactor: '5',
    spikeMode: 'sync'
  });
  const ddSync = syncSim.rows.find((r) => r.vendor === 'Datadog');
  const ooSync = syncSim.rows.find((r) => r.vendor === 'OpenObserve');
  const szSync = syncSim.rows.find((r) => r.vendor === 'SigNoz');
  const cross = computeQueryCrossover(schema);
  const gf15 = evaluateGrafanaDpm(schema, { activeSeries: '8000', scrapeIntervalSec: '15' });
  const bs303 = evaluateBetterStackRegional(schema, { ingestedGB: '303' });
  const nr10Pro = evaluateNewRelicSeats(schema, { edition: 'pro', fullUsers: 10, coreUsers: 0 });
  const nr10Std = evaluateNewRelicSeats(schema, { edition: 'standard', fullUsers: 5, coreUsers: 5 });
  const s12Dd = simulateHotLogs(schema, {
    ingestedGB: '2400',
    indexedM: '2400',
    committedM: '2000',
    queryGB: '24000',
    spikeWindowHours: '24',
    spikeFactor: '5',
    spikeMode: 'sync'
  }).rows.find((r) => r.vendor === 'Datadog');

  const checks = [
    ['/datadog-vs-signoz-log-pricing/', [ddSync.baseline.total.formatUSD(), szSync.baseline.total.formatUSD(), '30M', '$11.00']],
    ['/datadog-vs-openobserve-log-pricing/', [cross.datadogOnDemand.total.formatUSD(), '$240.00', '$255.00', '$270.00', '4,500']],
    ['/openobserve-vs-signoz-log-pricing/', [ooSync.baseline.total.formatUSD(), szSync.baseline.total.formatUSD(), '70', '122.5']],
    ['/datadog-vs-better-stack-log-pricing/', [bs303.regions[0].ingestUSD.formatUSD(), bs303.regions[1].ingestUSD.formatUSD(), bs303.regions[2].ingestUSD.formatUSD(), 'Unverified']],
    ['/datadog-vs-new-relic-vs-grafana-billing-cliffs/', [ddSync.delta.formatUSD({ signed: true }), '$2,094.00', gf15.illustrativeFirstTierUSD.formatUSD()]],
    ['/grafana-cloud-dpm-pricing/', [gf15.billableSeries.formatNumber(0), gf15.excessSeries.formatNumber(0), gf15.illustrativeFirstTierUSD.formatUSD()]],
    ['/signoz-minimum-spend-pricing/', ['$49.00', '122.5', '$11.00', '$0.00']],
    ['/openobserve-query-scan-pricing/', ['$210.00', '$240.00', '$255.00', '$300.00', 'Refused']],
    ['/better-stack-regional-log-pricing/', ['$30.00', '$45.00', '$105.00', '3.5×', 'Unverified']],
    ['/datadog-log-commitment-overage/', ['$3.00', '$3.75', '25.0%', '4.0×', '$930.00', '$1,155.00']],
    ['/why-honeycomb-axiom-clickhouse-are-excluded/', ['Honeycomb', 'Axiom', 'ClickHouse Observability', 'GB-hours', '750M']],
    ['/log-spike-incident-cost/', ['+$4.00', '+$154.00', '+$462.00', '+$346.50']],
    ['/new-relic-seat-audit-checklist/', [nr10Std.total.formatUSD(), nr10Pro.proOptions.annualMonthlyEquiv.total.formatUSD(), 'UTC']],
    ['/observability-bill-audit-checklist/', ['01 ·', '12 ·', '$1,084.00', s12Dd.incident.total.formatUSD(), 'Refused']],
    ['/ci-observability-cost-gate/', ['deltaCents', '15400', '14300', 'Exit code', 'npx overageindex']]
  ];

  for (const [path, needles] of checks) {
    const html = page(path);
    const visible = text(html);
    for (const needle of needles) {
      assert.ok(visible.includes(needle), `${path} missing expected figure/text: ${needle}`);
    }
    // Every simulator #v=1 fragment link on the page must parse cleanly against current schema revision
    for (const m of html.matchAll(/href="\/(#v=1&amp;[^"]+)"/g)) {
      const parsed = parseFragment(decode(m[1]), schema.revision);
      assert.equal(parsed.ok, true, `${path} invalid fragment ${m[1]}: ${parsed.error}`);
    }
  }
});

test('A changed schema changes the pages, so no figure, date or revision is typed in by hand', () => {
  const next = structuredClone(schema);
  next.revision = '2031-02-03.v7';
  next.verifiedAt = '2031-02-03';
  const bump = (node) => {
    for (const [key, value] of Object.entries(node)) {
      if (value && typeof value === 'object') bump(value);
      else if (/^(rate|committedRate|excessRate|firstFull|additionalFull|core|minimumUSD|ingestPerGB|retentionPerGBMonth|.*(?:Rate|Usd|USD|Price|PerSeat))$/.test(key) && /^\d+(\.\d+)?$/.test(String(value))) {
        node[key] = typeof value === 'number' ? value * 11 : String(Number((Number(value) * 11).toFixed(4)));
      }
    }
  };
  bump(next.plans);
  bump(next.drills);
  bump(next.regionalReferences);
  next.revisionLog.push({ ...schema.revisionLog[0], revision: next.revision, verifiedAt: next.verifiedAt, changeType: 'vendor_price_change', summary: 'Test entry' });

  const before = Object.fromEntries(render(schema).map((p) => [p.path, p]));
  const afterChange = Object.fromEntries(render(next).map((p) => [p.path, p]));
  const [datadog, newRelic, mcp, changes] = TOPICS;
  const oldDelta = simulateHotLogs(schema, { ingestedGB: '300', indexedM: '300', committedM: '300', queryGB: '3000', spikeWindowHours: '24', spikeFactor: '5', spikeMode: 'sync' }).rows[0].delta.formatUSD();
  const oldSeats = evaluateNewRelicSeats(schema, { edition: 'standard', fullUsers: 5, coreUsers: 0 }).total.formatUSD();
  const oldGf = evaluateGrafanaDpm(schema, { activeSeries: '8000', scrapeIntervalSec: '15' }).illustrativeFirstTierUSD.formatUSD();
  const oldBsSg = evaluateBetterStackRegional(schema, { ingestedGB: '303' }).regions.find((r) => r.code === 'SG').ingestUSD.formatUSD();

  for (const [path, stale] of [
    [datadog, oldDelta],
    [newRelic, oldSeats],
    ['/grafana-cloud-dpm-pricing/', oldGf],
    ['/better-stack-regional-log-pricing/', oldBsSg],
    ['/datadog-vs-signoz-log-pricing/', oldDelta],
    ['/datadog-vs-openobserve-log-pricing/', oldDelta],
    ['/log-spike-incident-cost/', oldDelta],
    ['/new-relic-seat-audit-checklist/', oldSeats]
  ]) {
    const whole = (p) => `${p.title} ${p.description} ${p.summary} ${JSON.stringify(p.faq)} ${text(p.bodyHtml)}`;
    assert.ok(whole(before[path]).includes(stale), `${path} baseline missing ${stale}`);
    assert.equal(whole(afterChange[path]).includes(stale), false, `${path} still shows stale ${stale}`);
  }
  for (const path of [datadog, newRelic, mcp, '/datadog-vs-signoz-log-pricing/', '/grafana-cloud-dpm-pricing/', '/observability-bill-audit-checklist/']) {
    assert.ok(afterChange[path].bodyHtml.includes(`rev=${next.revision}`), `${path} missing updated rev`);
  }
  for (const path of TOPICS) {
    assert.ok(afterChange[path].bodyHtml.includes(next.verifiedAt), `${path} missing updated verifiedAt`);
    assert.equal(afterChange[path].bodyHtml.includes(`rev=${schema.revision}`), false, `${path} kept stale rev`);
  }
  assert.ok(text(afterChange[changes].bodyHtml).includes(`Checked ${next.verifiedAt} · 1 vendor price change since baseline`));
});

test('Digest wording follows the data: labels are never called hashes, and hashes are', () => {
  const wording = (digest) => {
    const next = structuredClone(schema);
    for (const s of Object.values(next.sources)) s.contentDigest = digest;
    return text(render(next).find((p) => p.path === '/pricing-changes/').bodyHtml);
  };
  assert.ok(wording('a-label').includes('It is not a cryptographic hash'));
  assert.ok(wording(`sha256:${'0'.repeat(64)}`).includes('Each digest is the SHA-256'));
});

test('Sitemap, llms.txt and English footers include the topic pages; other locales do not link to them', () => {
  const sitemap = readFileSync(join(first, 'sitemap.xml'), 'utf8');
  const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.deepEqual([...locs].sort(), CANONICAL.map((p) => `${ORIGIN}${p}`).sort());
  const llms = readFileSync(join(first, 'llms.txt'), 'utf8');
  for (const topic of TOPICS) {
    assert.ok(llms.includes(`${ORIGIN}${topic}`), `${topic} missing from llms.txt`);
    for (const from of ['/', '/methodology/', ...TOPICS]) assert.ok(page(from).includes(`href="${topic}"`), `${from} -> ${topic}`);
    for (const from of ['/de/', '/zh-cn/methodology/']) assert.equal(page(from).includes(`href="${topic}"`), false);
  }
});

test('submit-indexnow.mjs --dry-run lists every sitemap URL, sends nothing and beats --apply', () => {
  // Any attempt to send would throw instead of reaching the network.
  const guard = `data:text/javascript,${encodeURIComponent('globalThis.fetch = () => { throw new Error("network used"); };')}`;
  const sitemap = join(first, 'sitemap.xml');
  for (const flags of [['--dry-run'], [], ['--apply', '--dry-run']]) {
    const res = run(['--import', guard, 'scripts/submit-indexnow.mjs', ...flags, '--sitemap', sitemap]);
    assert.equal(res.status, 0, res.stderr);
    assert.match(res.stdout, /^\[DRY RUN\] Would POST 35 URLs/);
    const { urlList } = JSON.parse(res.stdout.slice(res.stdout.indexOf('{')));
    assert.deepEqual([...urlList].sort(), CANONICAL.map((p) => `${ORIGIN}${p}`).sort());
  }
  const bad = join(work, 'bad.xml');
  for (const [content, message] of [
    ['<urlset></urlset>', /No <loc>/],
    ['<loc>https://example.com/</loc>', /not on https:\/\/overageindex\.com/]
  ]) {
    writeFileSync(bad, content);
    const res = run(['--import', guard, 'scripts/submit-indexnow.mjs', '--dry-run', '--sitemap', bad]);
    assert.equal(res.status, 1);
    assert.match(res.stderr, message);
  }
  assert.equal(run(['--import', guard, 'scripts/submit-indexnow.mjs', '--sitemap', join(work, 'none.xml')]).status, 1);
});
