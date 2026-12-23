#!/usr/bin/env node
// Zero-dependency IndexNow submission utility. The URL list is every <loc> in the built sitemap.
//
//   node scripts/submit-indexnow.mjs [--dry-run] [--sitemap <path>]   print the request, send nothing (default)
//   node scripts/submit-indexnow.mjs --apply                          send it
//
// --dry-run always wins: if both flags are present, nothing is sent.

import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE } from '../src/site/config.mjs';

const ENDPOINT = 'https://api.indexnow.org/indexnow';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

function fail(message) {
  console.error(`ERROR: ${message}`);
  process.exit(1);
}

let dryRun = false;
let apply = false;
let sitemapPath = resolve(root, 'dist/sitemap.xml');
const args = process.argv.slice(2);
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--dry-run') dryRun = true;
  else if (args[i] === '--apply') apply = true;
  else if (args[i] === '--sitemap' && args[i + 1]) sitemapPath = resolve(args[++i]);
  else fail(`Unknown or incomplete option "${args[i]}"`);
}

let xml = '';
try {
  xml = readFileSync(sitemapPath, 'utf8');
} catch {
  fail(`Cannot read ${sitemapPath}. Run "npm run build" first.`);
}

const urlList = [...xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map((m) => m[1].replaceAll('&amp;', '&'));
if (urlList.length === 0) fail(`No <loc> entries found in ${sitemapPath}`);
if (new Set(urlList).size !== urlList.length) fail('The sitemap lists the same URL twice');
for (const url of urlList) {
  if (!URL.canParse(url) || new URL(url).origin !== SITE.origin) fail(`Sitemap URL is not on ${SITE.origin}: ${url}`);
}

const payload = {
  host: new URL(SITE.origin).host,
  key: SITE.indexNowKey,
  keyLocation: `${SITE.origin}/${SITE.indexNowKey}.txt`,
  urlList
};

if (dryRun || !apply) {
  console.log(`[DRY RUN] Would POST ${urlList.length} URLs to ${ENDPOINT}:`);
  console.log(JSON.stringify(payload, null, 2));
  process.exit(0);
}

const res = await fetch(ENDPOINT, {
  method: 'POST',
  headers: { 'content-type': 'application/json; charset=utf-8' },
  body: JSON.stringify(payload),
  signal: AbortSignal.timeout(15000)
});

console.log(`IndexNow response: HTTP ${res.status} (${urlList.length} URLs)`);
if (res.status !== 200 && res.status !== 202) {
  console.error(await res.text());
  process.exit(1);
}
