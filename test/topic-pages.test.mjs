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
  '/ci-observability-cost-gate/',
  '/signoz-vs-better-stack-log-pricing/',
  '/openobserve-vs-better-stack-log-pricing/',
  '/datadog-vs-openobserve-vs-signoz-log-pricing/',
  '/new-relic-vs-grafana-cloud-pricing-cliffs/',
  '/kubernetes-crashloop-log-overage-cost/',
  '/high-cardinality-prometheus-metrics-cost/',
  '/microservices-debug-logging-overage-cost/',
  '/terabyte-scale-log-overage-cost/',
  '/github-actions-observability-budget-gate/',
  '/terraform-observability-cost-precheck/',
  '/2027-cloud-observability-cost-checklist/',
  '/ai-agent-finops-mcp-workflows/',
  '/log-event-size-pricing-break-even/',
  '/seat-based-vs-usage-based-observability-cliffs/',
  '/log-ingestion-vs-indexing-vs-query-pricing/',
  '/ondemand-vs-committed-log-pricing/'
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
    assert.match(built.stdout, /\(51 canonical pages \+ 404\.html/);
  }
});
after(() => rmSync(work, { recursive: true, force: true }));

const decode = (html) =>
  html
    .replace(/&nbsp;|&#160;/g, ' ')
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

test('All 51 canonical pages carry matching Open Graph and Twitter tags; 404.html carries none', () => {
  const png = readPngFacts(readFileSync(join(first, 'assets/og-card.png')));
  assert.deepEqual([png.width, png.height], [1200, 630]);
  assert.equal(CANONICAL.length, 51);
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
    ['/datadog-vs-signoz-log-pricing/', [ddSync.baseline.total.formatUSD(), szSync.baseline.total.formatUSD(), '30M events', '10,000 bytes per event', 'incremental cost is $11.00']],
    ['/datadog-vs-openobserve-log-pricing/', [cross.datadogOnDemand.total.formatUSD(), '$240.00', '$255.00', '$270.00', '4,500 GB queried']],
    ['/openobserve-vs-signoz-log-pricing/', [ooSync.baseline.total.formatUSD(), szSync.baseline.total.formatUSD(), 'at exactly 70 GB', '122.5 GB']],
    ['/datadog-vs-better-stack-log-pricing/', [bs303.regions[0].ingestUSD.formatUSD(), bs303.regions[1].ingestUSD.formatUSD(), bs303.regions[2].ingestUSD.formatUSD(), 'Unverified · Refused']],
    ['/datadog-vs-new-relic-vs-grafana-billing-cliffs/', [ddSync.delta.formatUSD({ signed: true }), '$2,094.00', gf15.illustrativeFirstTierUSD.formatUSD(), '32,000 billable']],
    ['/grafana-cloud-dpm-pricing/', [`${gf15.billableSeries.formatNumber(0)} billable`, `${gf15.excessSeries.formatNumber(0)} excess`, gf15.illustrativeFirstTierUSD.formatUSD()]],
    ['/signoz-minimum-spend-pricing/', ['$49.00', '122.5 GB', 'At floor', 'incremental increase of $11.00', '($0.00 spike delta)']],
    ['/openobserve-query-scan-pricing/', ['$210.00', '$240.00', '$255.00', '$300.00', '15x scan (4,500 GB', 'Unknown (blank)']],
    ['/better-stack-regional-log-pricing/', ['$30.00', '$45.00', '$105.00', '3.5×', 'Unverified']],
    ['/datadog-log-commitment-overage/', ['$3.00', '$3.75', '25.0%', '4.0×', '$930.00', '$1,155.00', '$1,054.00', 'at 350M']],
    ['/why-honeycomb-axiom-clickhouse-are-excluded/', ['Honeycomb', 'Axiom', 'ClickHouse Observability', 'GB-hours', '750M', 'Among the vendors reviewed, only three plans']],
    ['/log-spike-incident-cost/', ['+$4.00', '+$154.00', '+$462.00', '+$346.50']],
    ['/new-relic-seat-audit-checklist/', [nr10Std.total.formatUSD(), nr10Pro.proOptions.annualMonthlyEquiv.total.formatUSD(), 'UTC calendar month']],
    ['/observability-bill-audit-checklist/', ['01 · 24h 5× Retry Storm', '12 · High-Volume Fleet', '$1,084.00', s12Dd.incident.total.formatUSD(), 'Refused (Q unknown)', 'From a repository clone']],
    ['/ci-observability-cost-gate/', ['set -euo pipefail', 'deltaCents = 15400', 'illustrativeFirstTierCents = 14300', 'exit 0 valid / exit 2 invalid', 'npx overageindex']]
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

test('All 16 Jan-launch SEO/GEO matrix pages match exact engine outputs, include reproducible CLI commands, and parseable deep links', () => {
  const k8s24 = simulateHotLogs(schema, {
    ingestedGB: '300',
    indexedM: '600',
    committedM: '600',
    queryGB: '3000',
    spikeWindowHours: '24',
    spikeFactor: '5',
    spikeMode: 'sync'
  }).rows.find((r) => r.vendor === 'Datadog');
  const dbg7dSync = simulateHotLogs(schema, {
    ingestedGB: '300',
    indexedM: '300',
    committedM: '300',
    queryGB: '3000',
    spikeWindowHours: '168',
    spikeFactor: '5',
    spikeMode: 'sync'
  }).rows.find((r) => r.vendor === 'Datadog');
  const dbg7dPay = simulateHotLogs(schema, {
    ingestedGB: '300',
    indexedM: '300',
    committedM: '300',
    queryGB: '3000',
    spikeWindowHours: '168',
    spikeFactor: '5',
    spikeMode: 'payload'
  }).rows.find((r) => r.vendor === 'Datadog');
  const tb10 = simulateHotLogs(schema, {
    ingestedGB: '10000',
    indexedM: '10000',
    committedM: '8000',
    queryGB: '100000',
    spikeWindowHours: '24',
    spikeFactor: '5',
    spikeMode: 'sync'
  });
  const tb10Dd = tb10.rows.find((r) => r.vendor === 'Datadog');
  const tb10Sz = tb10.rows.find((r) => r.vendor === 'SigNoz');
  const gf50k15 = evaluateGrafanaDpm(schema, { activeSeries: '50000', scrapeIntervalSec: '15' });
  const nr6Pro = evaluateNewRelicSeats(schema, { edition: 'pro', fullUsers: 6, coreUsers: 0 }).proOptions.annualMonthlyEquiv.total;

  const newMatrixChecks = [
    ['/signoz-vs-better-stack-log-pricing/', ['$121.20', '$45.00', '$30.00', '$105.00', 'Unverified · Refused', 'npx overageindex']],
    ['/openobserve-vs-better-stack-log-pricing/', ['$242.40', '$45.00', '$105.00', 'refuses total', 'npx overageindex']],
    ['/datadog-vs-openobserve-vs-signoz-log-pricing/', ['$1,084.00', '$268.00', '$136.00', '$49.00', '8.1×', 'npx overageindex']],
    ['/new-relic-vs-grafana-cloud-pricing-cliffs/', ['$406.00', nr6Pro.formatUSD(), 'Refused (max 5 Full)', 'vs 5 Std Full', 'vs Std hybrid', '$143.00', '$585.00', 'npx overageindex']],
    ['/kubernetes-crashloop-log-overage-cost/', [k8s24.delta.formatUSD({ signed: true }), '+$16.00', '+$28.00', 'CrashLoopBackOff', 'npx overageindex']],
    ['/high-cardinality-prometheus-metrics-cost/', ['200,000', gf50k15.illustrativeFirstTierUSD.formatUSD(), '$585.00', 'npx overageindex']],
    ['/microservices-debug-logging-overage-cost/', [dbg7dPay.delta.formatUSD({ signed: true }), dbg7dSync.delta.formatUSD({ signed: true }), '168h', 'npx overageindex']],
    ['/terabyte-scale-log-overage-cost/', [tb10Dd.incident.total.formatUSD(), tb10Sz.incident.total.formatUSD(), '83.33%', '20% short', '$37,633.33 (8.3× SigNoz', '$1,500.00', 'npx overageindex']],
    ['/github-actions-observability-budget-gate/', ['GITHUB_STEP_SUMMARY', 'starter template', 'contents: read', '15400', '14300', 'npx --yes overageindex']],
    ['/terraform-observability-cost-precheck/', ['terraform', 'PLANNED_NR_FULL', 'no silent defaults', '$1,688.00', '$143.00', 'npx --yes overageindex']],
    ['/2027-cloud-observability-cost-checklist/', ['80.0%', '122.5 GB', '4,500 GB', '4.0×', '5.2×', nr6Pro.formatUSD(), 'npx overageindex']],
    ['/ai-agent-finops-mcp-workflows/', ['oo-query-unknown-refused', 'audit_log_overage', 'drill_new_relic_seat_cliff', 'drill_grafana_metrics_dpm', 'get_pricing_schemas', 'npx overageindex']],
    ['/log-event-size-pricing-break-even/', ['$3,630.00', '$930.00', '$120.00', '$75.00', '~4,286 bytes', '10,000 bytes', 'npx overageindex']],
    ['/seat-based-vs-usage-based-observability-cliffs/', ['Refused on Std', '+$1,688.00', '+$3.75', '+$0.40', '+$26.00', 'npx overageindex']],
    ['/log-ingestion-vs-indexing-vs-query-pricing/', ['96.8%', '22.2%', '$930.00', '$270.00', 'npx overageindex']],
    ['/ondemand-vs-committed-log-pricing/', ['80.0%', '240M', '$930.00', '$592.50', '$225.00', 'npx overageindex']]
  ];

  assert.equal(newMatrixChecks.length, 16);
  for (const [path, needles] of newMatrixChecks) {
    const html = page(path);
    const visible = text(html);
    for (const needle of needles) {
      assert.ok(visible.includes(needle), `${path} missing expected figure/text: ${needle}`);
    }
    for (const m of html.matchAll(/href="\/(#v=1&amp;[^"]+)"/g)) {
      const parsed = parseFragment(decode(m[1]), schema.revision);
      assert.equal(parsed.ok, true, `${path} invalid fragment ${m[1]}: ${parsed.error}`);
    }
  }
});

test('Per-row winners, exact baseline ratios, live MCP parity, dynamic deep links, and CLI wrapper exit codes (0/1/2)', () => {
  // 1) Per-row minimum-price winners on /log-event-size-pricing-break-even/ (70M row MUST name SigNoz, not Datadog = OpenObserve)
  {
    const html = page('/log-event-size-pricing-break-even/');
    const tableRows = [...html.matchAll(/<tbody[\s\S]*?<\/tbody>/g)][0][0].match(/<tr\b[\s\S]*?<\/tr>/g) || [];
    const cellsOf = (row) => [...row.matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/g)].map((m) => text(m[1]).trim());
    const row70 = tableRows.map(cellsOf).find((c) => c[1] === '70M');
    const row30 = tableRows.map(cellsOf).find((c) => c[1] === '30M');
    const row15 = tableRows.map(cellsOf).find((c) => c[1] === '15M');
    assert.ok(row70, 'Missing 70M row in event-size sweep table');
    assert.equal(row70[0], '~4,286 bytes');
    assert.equal(row70[5], 'SigNoz', `70M row ($240/$240/$120) must select SigNoz as lowest total, got ${row70[5]}`);
    assert.equal(row30[5], 'Datadog = SigNoz');
    assert.equal(row15[5], 'Datadog');
  }

  // 2) Baseline vs incident ratio accuracy on /datadog-vs-openobserve-vs-signoz-log-pricing/
  {
    const html = page('/datadog-vs-openobserve-vs-signoz-log-pricing/');
    const baselineSec = html.match(/<section class="method-section" id="baseline-ladder">([\s\S]*?)<\/section>/)[1];
    assert.ok(text(baselineSec).includes('widening the quiet-month baseline gap with SigNoz to 8.1×'));
    assert.equal(text(baselineSec).includes('8.2×'), false);
    assert.equal(text(baselineSec).includes('8.3×'), false);
  }

  // 3) Live MCP handler 1-to-1 parity on /ai-agent-finops-mcp-workflows/ (including scenarioId)
  {
    const html = page('/ai-agent-finops-mcp-workflows/');
    const blocks = [...html.matchAll(/<pre class="archival-code"[^>]*><code>([\s\S]*?)<\/code><\/pre>/g)].map((m) => JSON.parse(decode(m[1])));
    const handle = createMcpHandler();
    const call = (name, args) => JSON.parse(handle({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } }).result.content[0].text);
    const liveAudit = call('audit_log_overage', { scenario: '10' });
    const liveNr = call('drill_new_relic_seat_cliff', { edition: 'standard', fullUsers: 6, coreUsers: 0 });
    const liveGf = call('drill_grafana_metrics_dpm', { activeSeries: 8000, scrapeIntervalSec: 15 });

    assert.equal(blocks[0].scenarioId, liveAudit.scenarioId);
    assert.equal(blocks[0].scenarioId, 'oo-query-unknown-refused');
    assert.equal(blocks[0].datadogIncidentUSD, liveAudit.vendors.find((v) => v.vendor === 'Datadog').incidentUSD);
    assert.equal(blocks[0].openObserveRefused, true);
    assert.equal(blocks[1].status, liveNr.status);
    assert.equal(blocks[1].refused, liveNr.refused);
    assert.equal(blocks[2].billableSeries, liveGf.billableSeries);
    assert.equal(blocks[2].illustrativeFirstTierUSD, liveGf.illustrativeFirstTierUSD);
  }

  // 4) Execute Terraform pre-apply wrapper script from /terraform-observability-cost-precheck/ across exit 0, 1, and 2
  {
    const html = page('/terraform-observability-cost-precheck/');
    const blocks = [...html.matchAll(/<pre class="archival-code"[^>]*><code>([\s\S]*?)<\/code><\/pre>/g)].map((m) => decode(m[1]));
    const rawScript = blocks.find((b) => b.includes('PLANNED_NR_FULL') && b.includes('PLANNED_SCRAPE_SEC'));
    assert.ok(rawScript, 'Terraform pre-apply script block not found');
    const localCli = `${process.execPath} ${resolve(root, 'bin/overageindex.mjs')}`;
    const runnable = rawScript.replaceAll(`npx --yes ${pkg.name}@${pkg.version}`, localCli);

    const runWrap = (extraEnv) =>
      spawnSync('bash', ['-c', runnable], {
        cwd: root,
        encoding: 'utf8',
        timeout: 20000,
        env: { PATH: process.env.PATH, ...extraEnv }
      });

    // Happy path -> exit 0
    const ok = runWrap({ PLANNED_NR_FULL: '5', PLANNED_PROM_SERIES: '8000', PLANNED_SCRAPE_SEC: '60' });
    assert.equal(ok.status, 0, `Expected exit 0 on valid Terraform vars, got ${ok.status}: ${ok.stderr}`);

    // Policy violation: 6 Standard Full Users -> exit 1
    const seatFail = runWrap({ PLANNED_NR_FULL: '6', PLANNED_PROM_SERIES: '8000', PLANNED_SCRAPE_SEC: '60' });
    assert.equal(seatFail.status, 1, `Expected exit 1 on 6 seats, got ${seatFail.status}`);

    // Policy violation: 15s scrape interval -> exit 1
    const dpmFail = runWrap({ PLANNED_NR_FULL: '5', PLANNED_PROM_SERIES: '8000', PLANNED_SCRAPE_SEC: '15' });
    assert.equal(dpmFail.status, 1, `Expected exit 1 on 15s scrape, got ${dpmFail.status}`);
    assert.match(dpmFail.stderr, /Excess series: 22000/);

    // Fail-closed: missing or blank variable MUST preserve exact CLI exit code 2 (not JSON.parse SyntaxError)
    const missingNr = runWrap({ PLANNED_PROM_SERIES: '8000', PLANNED_SCRAPE_SEC: '60' });
    assert.equal(missingNr.status, 2, `Expected exact CLI exit code 2 for unset PLANNED_NR_FULL, got ${missingNr.status}: ${missingNr.stderr}`);
    assert.equal(missingNr.stderr.includes('SyntaxError'), false, 'Wrapper must not invoke JSON.parse when CLI exits 2');

    const blankScrape = runWrap({ PLANNED_NR_FULL: '5', PLANNED_PROM_SERIES: '8000', PLANNED_SCRAPE_SEC: '' });
    assert.equal(blankScrape.status, 2, `Expected exact CLI exit code 2 for blank PLANNED_SCRAPE_SEC, got ${blankScrape.status}: ${blankScrape.stderr}`);
    assert.equal(blankScrape.stderr.includes('SyntaxError'), false);
  }

  // 5) Execute GitHub Actions workflow gate bash block from /github-actions-observability-budget-gate/ (0, 1, and 2)
  {
    const html = page('/github-actions-observability-budget-gate/');
    const yaml = decode(html.match(/<pre class="archival-code"[^>]*><code>([\s\S]*?)<\/code><\/pre>/)[1]);
    const stepIdx = yaml.indexOf('- name: Enforce offline cent-exact budget caps');
    assert.ok(stepIdx > 0, 'Missing Enforce step in workflow YAML');
    const stepShell = yaml
      .slice(yaml.indexOf('set -euo pipefail', stepIdx))
      .split('\n')
      .map((line) => line.replace(/^          /, ''))
      .join('\n')
      .replaceAll(`npx --yes ${pkg.name}@${pkg.version}`, `${process.execPath} ${resolve(root, 'bin/overageindex.mjs')}`);

    const baseEnv = {
      PATH: process.env.PATH,
      BASELINE_GB: '300',
      BASELINE_EVENTS_M: '300',
      COMMIT_M: '300',
      QUERY_GB: '3000',
      MAX_DD_SPIKE_CENTS: '20000',
      PROM_SERIES: '8000',
      PROM_SCRAPE_SEC: '60',
      NR_FULL_USERS: '5'
    };
    const pass = spawnSync('bash', ['-c', stepShell], { cwd: root, encoding: 'utf8', env: baseEnv, timeout: 20000 });
    assert.equal(pass.status, 0, `Starter GHA template should pass on sample env: ${pass.stderr}`);

    const budgetFail = spawnSync('bash', ['-c', stepShell], { cwd: root, encoding: 'utf8', env: { ...baseEnv, MAX_DD_SPIKE_CENTS: '10000' }, timeout: 20000 });
    assert.equal(budgetFail.status, 1);

    const invalidFail = spawnSync('bash', ['-c', stepShell], { cwd: root, encoding: 'utf8', env: { ...baseEnv, BASELINE_GB: '' }, timeout: 20000 });
    assert.equal(invalidFail.status, 2);

    // Invalid MAX_DD_SPIKE_CENTS (missing, blank, non-integer, Infinity, negative) must exit 2
    for (const badCap of [undefined, '', '   ', 'abc', 'Infinity', '-5', '12.5']) {
      const envCase = { ...baseEnv };
      if (badCap === undefined) delete envCase.MAX_DD_SPIKE_CENTS;
      else envCase.MAX_DD_SPIKE_CENTS = badCap;
      const capFail = spawnSync('bash', ['-c', stepShell], { cwd: root, encoding: 'utf8', env: envCase, timeout: 20000 });
      assert.equal(capFail.status, 2, `Expected exit 2 for MAX_DD_SPIKE_CENTS=${String(badCap)}, got ${capFail.status}: ${capFail.stderr}`);
    }
  }

  // 6) Dynamic deep-link, Grafana 60s, and heavy-scan parameters under schema mutation (items 4, 5 & P1 #9)
  {
    const s = structuredClone(schema);
    s.plans.find((p) => p.id === 'signoz.teams.monthly.logsOnly').total.minimumUSD = '80.00';
    s.plans.find((p) => p.id === 'signoz.teams.monthly.logsOnly').lines[0].rate = '0.50'; // floorEdge = 160 GB, flipSzEventsM = (150-30)/3 = 40M
    s.plans.find((p) => p.id === 'dd.logs.standard.monthly').lines.find((l) => l.id === 'index').excessRate = '4.50'; // asym = 2.0x
    s.plans.find((p) => p.id === 'oo.cloud.ondemand').lines.find((l) => l.id === 'query').rate = '0.02'; // crossQ = 2,250 GB -> heavyQ = 3,000 GB (10x)
    s.drills.grafanaDpm.includedSeries = '5000'; // 8k -> 9k @ 60s adds +$6.50 above 5,000 included
    const byPath = Object.fromEntries(render(s).map((p) => [p.path, p]));

    const eventPage = byPath['/log-event-size-pricing-break-even/'];
    const eventStates = [...eventPage.bodyHtml.matchAll(/href="\/(#v=1&amp;[^"]+)"/g)].map((m) => parseFragment(decode(m[1]), s.revision).state);
    assert.ok(eventStates.some((st) => st.indexedM === '40' && st.committedM === '40'), 'Event-size deep link must track mutated 40M flip');
    assert.equal(eventStates.some((st) => st.indexedM === '30' && st.committedM === '30'), false, 'Event-size page kept stale 30M flip deep link');

    const seatPage = byPath['/seat-based-vs-usage-based-observability-cliffs/'];
    const seatStates = [...seatPage.bodyHtml.matchAll(/href="\/(#v=1&amp;[^"]+)"/g)].map((m) => parseFragment(decode(m[1]), s.revision).state);
    assert.ok(seatStates.some((st) => st.ingestedGB === '160'), 'SigNoz floor deep link must track mutated 160 GB floor edge');
    assert.equal(seatStates.some((st) => st.ingestedGB === '122.5'), false, 'Seat-vs-usage page kept stale 122.5 GB deep link');
    const seatTxt = text(seatPage.bodyHtml);
    assert.ok(seatTxt.includes('(at 60s: +$6.50)'), 'Grafana 60s figure footnote must derive +$6.50 when includedSeries=5000');
    assert.ok(seatTxt.includes('above 5,000 included'), 'Grafana 60s FAQ eligibility wording must update when includedSeries=5000');
    assert.equal(seatTxt.includes('(at 60s: +$0.00)'), false, 'Grafana 60s figure footnote kept stale +$0.00');

    const sOo = structuredClone(schema);
    sOo.plans.find((p) => p.id === 'oo.cloud.ondemand').lines.find((l) => l.id === 'query').rate = '0.02'; // crossQ = 2,250 GB -> heavyQ = 3,000 GB (10x)
    const metersPage = render(sOo).find((p) => p.path === '/log-ingestion-vs-indexing-vs-query-pricing/');
    const metersAll = `${metersPage.summary} ${text(metersPage.bodyHtml)}`;
    assert.ok(metersAll.includes('OpenObserve 10x scan (3,000 GB)'), 'Summary must use dynamic heavyMult and heavyQ');
    assert.ok(metersAll.includes('--query-gb 3000'), 'CLI command must use dynamic heavyQArg');
    assert.equal(metersAll.includes('20x scan'), false, 'Three-meters page kept stale 20x scan');
    assert.equal(metersAll.includes('6,000 GB'), false, 'Three-meters page kept stale 6,000 GB');

    const checklistTxt = text(byPath['/2027-cloud-observability-cost-checklist/'].bodyHtml);
    assert.ok(checklistTxt.includes('2.0× commitment waste asymmetry'), '2027 checklist must derive commitment asymmetry dynamically');
    assert.equal(checklistTxt.includes('4× billing asymmetry'), false);
  }
});

test('Published CI gate script starts with set -euo pipefail and fails under plain bash when early checks fail', () => {
  const html = page('/ci-observability-cost-gate/');
  const blocks = [...html.matchAll(/<pre class="archival-code"[^>]*><code>([\s\S]*?)<\/code><\/pre>/g)].map((m) => decode(m[1]));
  const rawScript = blocks.find((b) => b.includes('drill grafana') && b.includes('drill new-relic'));
  assert.ok(rawScript, 'CI gate script block not found');
  assert.ok(rawScript.startsWith('set -euo pipefail'), 'CI gate script must start with set -euo pipefail');

  const localCli = `${process.execPath} ${resolve(root, 'bin/overageindex.mjs')}`;
  const runnable = rawScript.replaceAll('npx overageindex', localCli);

  // Case 1: Check 3 passes, Checks 1 & 2 fail -> plain bash MUST exit non-zero
  const earlyFailBoth = runnable.replace('dd.deltaCents > 10000', 'dd.deltaCents > 1000000');
  const res1 = spawnSync('bash', ['-c', earlyFailBoth], { cwd: root, encoding: 'utf8', timeout: 20000 });
  assert.notEqual(res1.status, 0, 'Plain bash must fail when check 1 fails even if check 3 passes');
  assert.match(res1.stderr, /Grafana DPM overage/);

  // Case 2: Check 1 passes (60s) & Check 3 passes, Check 2 fails (6 seats) -> plain bash MUST exit non-zero
  const earlyFailSecond = earlyFailBoth.replace('--scrape-interval 15', '--scrape-interval 60');
  const res2 = spawnSync('bash', ['-c', earlyFailSecond], { cwd: root, encoding: 'utf8', timeout: 20000 });
  assert.notEqual(res2.status, 0, 'Plain bash must fail when check 2 fails even if checks 1 and 3 pass');
  assert.match(res2.stderr, /New Relic cap hit/);

  // Case 3: All 3 checks pass -> plain bash exits 0
  const allPass = earlyFailSecond.replace('--full-users 6', '--full-users 5');
  const res3 = spawnSync('bash', ['-c', allPass], { cwd: root, encoding: 'utf8', timeout: 20000 });
  assert.equal(res3.status, 0, `All-passing CI gate should exit 0, got stderr: ${res3.stderr}`);
});

test('Single-rate and single-allowance mutations update ratios, thresholds, and text across all 15 new pages', () => {
  const whole = (p) => `${p.title} ${p.description} ${p.summary} ${JSON.stringify(p.faq)} ${text(p.bodyHtml)}`;
  const byPath = (s) => Object.fromEntries(render(s).map((p) => [p.path, p]));

  // 1) Mutate OpenObserve query rate alone: 0.01 -> 0.02 (crossover moves 4,500 GB -> 2,250 GB)
  {
    const s = structuredClone(schema);
    s.plans.find((p) => p.id === 'oo.cloud.ondemand').lines.find((l) => l.id === 'query').rate = '0.02';
    const pages = byPath(s);
    for (const path of ['/datadog-vs-openobserve-log-pricing/', '/openobserve-query-scan-pricing/', '/openobserve-vs-signoz-log-pricing/']) {
      const txt = whole(pages[path]);
      assert.ok(txt.includes('2,250'), `${path} missing updated 2,250 GB crossover`);
      assert.equal(txt.includes('4,500'), false, `${path} still has stale 4,500 GB literal`);
    }
  }

  // 2) Mutate SigNoz floor alone: 49.00 -> 80.00 (floor edge moves 122.5 GB -> 200 GB, Q=0 OO crossover moves 70 GB -> 114.29 GB)
  {
    const s = structuredClone(schema);
    s.plans.find((p) => p.id === 'signoz.teams.monthly.logsOnly').total.minimumUSD = '80.00';
    s.sources.SZ_PRICING.section = 'Teams plan $80 monthly minimum spend and 30-day log retention ($0.40/GB)';
    const pages = byPath(s);
    for (const path of ['/signoz-minimum-spend-pricing/', '/datadog-vs-signoz-log-pricing/', '/openobserve-vs-signoz-log-pricing/', '/datadog-vs-openobserve-log-pricing/']) {
      const txt = whole(pages[path]);
      assert.ok(txt.includes('$80.00'), `${path} missing updated $80.00 floor`);
      assert.equal(txt.includes('$49'), false, `${path} still has stale $49 literal`);
      assert.equal(txt.includes('122.5'), false, `${path} still has stale 122.5 literal`);
    }
    assert.ok(whole(pages['/openobserve-vs-signoz-log-pricing/']).includes('114.29'));
    assert.equal(whole(pages['/openobserve-vs-signoz-log-pricing/']).includes('below 70 GB'), false);
  }

  // 3) Mutate SigNoz ingest rate alone: 0.40 -> 0.50 (floor edge moves 122.5 GB -> 98 GB; $30 logs = 60 GB not 75 GB)
  {
    const s = structuredClone(schema);
    s.plans.find((p) => p.id === 'signoz.teams.monthly.logsOnly').lines[0].rate = '0.50';
    const txt = whole(byPath(s)['/signoz-minimum-spend-pricing/']);
    assert.ok(txt.includes('98 GB') && txt.includes('60 GB'));
    assert.equal(txt.includes('122.5'), false, 'stale 122.5 GB');
    assert.equal(txt.includes('75 GB'), false, 'stale 75 GB');
  }

  // 4) Mutate Grafana allowances: includedSeries 10000 -> 20000, includedDpmPerSeries 1 -> 2 (8k @ 15s -> 16,000 billable, $0.00 excess)
  {
    const s = structuredClone(schema);
    s.drills.grafanaDpm.includedSeries = '20000';
    s.drills.grafanaDpm.includedDpmPerSeries = '2';
    const pages = byPath(s);
    for (const path of ['/grafana-cloud-dpm-pricing/', '/datadog-vs-new-relic-vs-grafana-billing-cliffs/', '/observability-bill-audit-checklist/']) {
      const txt = whole(pages[path]);
      assert.ok(txt.includes('16,000 billable'), `${path} missing updated 16,000 billable`);
      assert.equal(txt.includes('32,000 billable'), false, `${path} still has stale 32,000 billable`);
      assert.equal(txt.includes('into 32,000'), false, `${path} still has stale into 32,000`);
      assert.equal(txt.includes('$143.00'), false, `${path} still has stale $143.00`);
      assert.equal(txt.includes('quadruples'), false, `${path} still has stale quadruples`);
    }
    assert.equal(whole(pages['/grafana-cloud-dpm-pricing/']).includes('Excess over 10k'), false);
    assert.equal(whole(pages['/ci-observability-cost-gate/']).includes('14300'), false);
  }

  // 5) Mutate New Relic maxFullUsers: 5 -> 7 (next seat is 8th; cap = 7)
  {
    const s = structuredClone(schema);
    s.drills.newRelicSeats.standard.maxFullUsers = 7;
    const pages = byPath(s);
    for (const path of ['/new-relic-seat-audit-checklist/', '/datadog-vs-new-relic-vs-grafana-billing-cliffs/', '/observability-bill-audit-checklist/', '/ci-observability-cost-gate/']) {
      const txt = whole(pages[path]);
      assert.ok(txt.includes('7') && txt.includes('8'), `${path} missing updated 7/8 seat cap`);
      assert.equal(txt.includes('cap = 5'), false, `${path} still has stale cap = 5`);
      assert.equal(txt.includes('5-seat'), false, `${path} still has stale 5-seat`);
    }
  }

  // 6) Mutate Better Stack freeIngestGB: 3 -> 13 (303 GB -> 290 GB billable)
  {
    const s = structuredClone(schema);
    s.regionalReferences.betterStackTelemetry.freeIngestGB = '13';
    const pages = byPath(s);
    for (const path of ['/better-stack-regional-log-pricing/', '/datadog-vs-better-stack-log-pricing/', '/observability-bill-audit-checklist/']) {
      const txt = whole(pages[path]);
      assert.ok(txt.includes('13 GB'), `${path} missing updated 13 GB free allowance`);
      assert.equal(txt.includes('300 GB billable'), false, `${path} still has stale 300 GB billable`);
      assert.equal(txt.includes('(3 GB free)'), false, `${path} still has stale (3 GB free)`);
    }
  }

  // 7) Mutate Datadog excess rate alone: 3.75 -> 4.50 (asymmetry 4.0x -> 2.0x, surcharge 25.0% -> 50.0%, incident break-even 350M -> 360M)
  {
    const s = structuredClone(schema);
    s.plans.find((p) => p.id === 'dd.logs.standard.monthly').lines.find((l) => l.id === 'index').excessRate = '4.50';
    const pages = byPath(s);
    const ddCommit = whole(pages['/datadog-log-commitment-overage/']);
    assert.ok(ddCommit.includes('2.0×') && ddCommit.includes('50.0%') && ddCommit.includes('360M'));
    assert.equal(ddCommit.includes('4.0×'), false, 'stale 4.0x asymmetry');
    assert.equal(ddCommit.includes('25.0%'), false, 'stale 25.0% surcharge');
    assert.equal(whole(pages['/datadog-log-indexing-cost/']).includes('wastes 4.0×'), false);
    assert.equal(whole(pages['/log-spike-incident-cost/']).includes('+$154.00'), false);
  }

  // 8) Mutate coverageBoundaries excluded text and verifiedAt for excluded-vendors & scope citations
  {
    const s = structuredClone(schema);
    s.verifiedAt = '2030-05-06';
    s.coverageBoundaries.find((b) => b.vendor === 'OpenObserve').excluded = 'Custom OO exclusion marker';
    s.coverageBoundaries.find((b) => b.vendor === 'New Relic').excluded = 'Custom NR exclusion marker';
    s.coverageBoundaries.find((b) => b.vendor === 'Honeycomb').excluded = 'Custom HC exclusion marker';
    const pages = byPath(s);
    assert.ok(whole(pages['/datadog-vs-openobserve-log-pricing/']).includes('Custom OO exclusion marker'));
    assert.ok(whole(pages['/openobserve-vs-signoz-log-pricing/']).includes('Custom OO exclusion marker'));
    assert.ok(whole(pages['/openobserve-query-scan-pricing/']).includes('Custom OO exclusion marker'));
    assert.ok(whole(pages['/new-relic-seat-audit-checklist/']).includes('Custom NR exclusion marker'));
    assert.ok(whole(pages['/why-honeycomb-axiom-clickhouse-are-excluded/']).includes('Custom HC exclusion marker'));
    assert.ok(whole(pages['/why-honeycomb-axiom-clickhouse-are-excluded/']).includes('2030-05-06'));
  }

  // 9) Non-terminating rational rates: tagged rows never drop or crash on toFixed(6) rounding mismatch
  {
    // 9a) Datadog committed rate 3.25 -> incidentBreakEvenM = 300 + 40*(3.75/3.25) = 346.153846...M
    const sDd = structuredClone(schema);
    sDd.plans.find((p) => p.id === 'dd.logs.standard.monthly').lines.find((l) => l.id === 'index').committedRate = '3.25';
    const ddTxt = whole(byPath(sDd)['/datadog-log-commitment-overage/']);
    assert.ok(ddTxt.includes('346.15M'), 'Datadog commitment page must render non-terminating break-even 346.15M without crashing');
    assert.ok(ddTxt.includes('$1,155.00'), 'Datadog break-even row must render exact incident tie ($1,155.00)');

    // 9b) OpenObserve query rate 0.007 -> crossQ = 45 / 0.007 = 6,428.571428... GB (21.43x scan)
    const sOo = structuredClone(schema);
    sOo.plans.find((p) => p.id === 'oo.cloud.ondemand').lines.find((l) => l.id === 'query').rate = '0.007';
    const ooPage = byPath(sOo)['/openobserve-query-scan-pricing/'];
    const ooTxt = whole(ooPage);
    assert.ok(ooTxt.includes('6,428.57 GB'), 'OpenObserve query page must render exact non-terminating crossover 6,428.57 GB');
    assert.ok(ooTxt.includes('21.43x scan (6,428.57 GB — Datadog on-demand tie)'), 'OpenObserve crossover figure must not fall back to 10x');
    assert.ok(ooPage.bodyHtml.includes('class="is-cross"'), 'OpenObserve crossover table must highlight tagged crossover row');

    // 9c) SigNoz ingest rate 0.30 -> floorEdge = 49 / 0.30 = 163.333333... GB
    const sSz = structuredClone(schema);
    sSz.plans.find((p) => p.id === 'signoz.teams.monthly.logsOnly').lines[0].rate = '0.30';
    const szPage = byPath(sSz)['/signoz-minimum-spend-pricing/'];
    const szTxt = whole(szPage);
    assert.ok(szTxt.includes('163.33 GB'), 'SigNoz floor page must render non-terminating floor edge 163.33 GB');
    assert.ok(szTxt.includes('At floor'), 'SigNoz floor table must preserve "At floor" label on non-terminating floor edge');
    assert.ok(szPage.bodyHtml.includes('class="is-cross"'), 'SigNoz floor table must highlight tagged floor row');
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
  const oldTb10Dd = simulateHotLogs(schema, { ingestedGB: '10000', indexedM: '10000', committedM: '8000', queryGB: '100000', spikeWindowHours: '24', spikeFactor: '5', spikeMode: 'sync' }).rows[0].incident.total.formatUSD();

  for (const [path, stale] of [
    [datadog, oldDelta],
    [newRelic, oldSeats],
    ['/grafana-cloud-dpm-pricing/', oldGf],
    ['/better-stack-regional-log-pricing/', oldBsSg],
    ['/datadog-vs-signoz-log-pricing/', oldDelta],
    ['/datadog-vs-openobserve-log-pricing/', oldDelta],
    ['/log-spike-incident-cost/', oldDelta],
    ['/new-relic-seat-audit-checklist/', oldSeats],
    ['/signoz-vs-better-stack-log-pricing/', oldBsSg],
    ['/openobserve-vs-better-stack-log-pricing/', oldBsSg],
    ['/datadog-vs-openobserve-vs-signoz-log-pricing/', oldDelta],
    ['/new-relic-vs-grafana-cloud-pricing-cliffs/', oldGf],
    ['/high-cardinality-prometheus-metrics-cost/', '$1,235.00'],
    ['/kubernetes-crashloop-log-overage-cost/', '+$304.00'],
    ['/microservices-debug-logging-overage-cost/', '+$28.00'],
    ['/terabyte-scale-log-overage-cost/', oldTb10Dd],
    ['/seat-based-vs-usage-based-observability-cliffs/', '+$1,688.00'],
    ['/2027-cloud-observability-cost-checklist/', oldGf],
    ['/ai-agent-finops-mcp-workflows/', oldGf],
    ['/github-actions-observability-budget-gate/', oldGf],
    ['/terraform-observability-cost-precheck/', oldGf],
    ['/log-ingestion-vs-indexing-vs-query-pricing/', '$930.00'],
    ['/log-event-size-pricing-break-even/', '$3,630.00'],
    ['/ondemand-vs-committed-log-pricing/', '$930.00']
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
    assert.match(res.stdout, /^\[DRY RUN\] Would POST 51 URLs/);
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
