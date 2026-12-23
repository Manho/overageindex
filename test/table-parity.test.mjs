// On small screens every cell is captioned from its column header, so a missing cell mislabels the whole row.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const schema = JSON.parse(readFileSync(resolve(root, 'data/pricing-schemas.json'), 'utf8'));
const LOCALES = ['', 'zh-cn/', 'zh-tw/', 'ja/', 'ko/', 'de/', 'es/', 'fr/'];

test('Every table row has one cell per column header on all 16 pages', () => {
  let tables = 0;
  for (const locale of LOCALES) {
    for (const page of ['', 'methodology/']) {
      const html = readFileSync(resolve(root, 'dist', `${locale}${page}index.html`), 'utf8');
      for (const [table] of html.matchAll(/<table[\s\S]*?<\/table>/g)) {
        const head = table.match(/<thead[\s\S]*?<\/thead>/);
        if (!head) continue;
        tables++;
        const columns = head[0].match(/<th\b/g).length;
        for (const [row] of table.slice(table.indexOf('<tbody')).matchAll(/<tr\b[\s\S]*?<\/tr>/g)) {
          assert.equal(row.match(/<t[dh]\b/g).length, columns, `${locale}${page}: ${row.slice(0, 160)}`);
        }
      }
    }
  }
  assert.ok(tables >= 16, `expected tables on every page, found ${tables}`);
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
