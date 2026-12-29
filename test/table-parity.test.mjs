// On small screens every cell is captioned from its column header, so a missing cell mislabels the whole row.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const schema = JSON.parse(readFileSync(resolve(root, 'data/pricing-schemas.json'), 'utf8'));
const LOCALES = ['', 'zh-cn/', 'zh-tw/', 'ja/', 'ko/', 'de/', 'es/', 'fr/'];
const TOPIC_PAGES = [
  'datadog-log-indexing-cost/',
  'new-relic-full-user-pricing/',
  'observability-cost-mcp-server/',
  'pricing-changes/',
  'datadog-vs-signoz-log-pricing/',
  'datadog-vs-openobserve-log-pricing/',
  'openobserve-vs-signoz-log-pricing/',
  'datadog-vs-better-stack-log-pricing/',
  'datadog-vs-new-relic-vs-grafana-billing-cliffs/',
  'grafana-cloud-dpm-pricing/',
  'signoz-minimum-spend-pricing/',
  'openobserve-query-scan-pricing/',
  'better-stack-regional-log-pricing/',
  'datadog-log-commitment-overage/',
  'why-honeycomb-axiom-clickhouse-are-excluded/',
  'log-spike-incident-cost/',
  'new-relic-seat-audit-checklist/',
  'observability-bill-audit-checklist/',
  'ci-observability-cost-gate/',
  'signoz-vs-better-stack-log-pricing/',
  'openobserve-vs-better-stack-log-pricing/',
  'datadog-vs-openobserve-vs-signoz-log-pricing/',
  'new-relic-vs-grafana-cloud-pricing-cliffs/',
  'kubernetes-crashloop-log-overage-cost/',
  'high-cardinality-prometheus-metrics-cost/',
  'microservices-debug-logging-overage-cost/',
  'terabyte-scale-log-overage-cost/',
  'github-actions-observability-budget-gate/',
  'terraform-observability-cost-precheck/',
  '2027-cloud-observability-cost-checklist/',
  'ai-agent-finops-mcp-workflows/',
  'log-event-size-pricing-break-even/',
  'seat-based-vs-usage-based-observability-cliffs/',
  'log-ingestion-vs-indexing-vs-query-pricing/',
  'ondemand-vs-committed-log-pricing/'
];

test('Every table row has one cell per column header on all 51 canonical pages', () => {
  let tables = 0;
  const targets = [...LOCALES.flatMap((l) => [`${l}`, `${l}methodology/`]), ...TOPIC_PAGES];
  for (const rel of targets) {
    const html = readFileSync(resolve(root, 'dist', `${rel}index.html`), 'utf8');
    for (const [table] of html.matchAll(/<table[\s\S]*?<\/table>/g)) {
      const head = table.match(/<thead[\s\S]*?<\/thead>/);
      if (!head) continue;
      tables++;
      const columns = head[0].match(/<th\b/g).length;
      for (const [row] of table.slice(table.indexOf('<tbody')).matchAll(/<tr\b[\s\S]*?<\/tr>/g)) {
        assert.equal(row.match(/<t[dh]\b/g).length, columns, `${rel}: ${row.slice(0, 160)}`);
      }
    }
  }
  assert.ok(tables >= 40, `expected tables across canonical and topic pages, found ${tables}`);
});

test('Methodology source table names the vendor of every pricing source in all 8 locales', () => {
  for (const locale of LOCALES) {
    const html = readFileSync(resolve(root, 'dist', `${locale}methodology/index.html`), 'utf8');
    for (const [id, source] of Object.entries(schema.sources)) {
      const row = [...html.matchAll(/<tr\b[\s\S]*?<\/tr>/g)].map((m) => m[0]).find((r) => r.includes(`>${id}<`));
      assert.ok(row, `${locale}methodology/ is missing ${id}`);
      const cells = [...row.matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/g)].map((m) => m[1].replace(/<[^>]+>/g, '').trim());
      assert.ok(cells.includes(source.vendor), `${locale}methodology/ ${id} does not name ${source.vendor}`);
    }
  }
});
