#!/usr/bin/env node
// Zero-dependency IndexNow submission utility.
// Defaults strictly to --dry-run. Never sends live HTTP requests unless --apply is explicitly passed.

import { SITE } from '../src/site/config.mjs';

const apply = process.argv.includes('--apply');
const host = new URL(SITE.origin).host;
const payload = {
  host,
  key: SITE.indexNowKey,
  keyLocation: `${SITE.origin}/${SITE.indexNowKey}.txt`,
  urlList: [
    `${SITE.origin}/`,
    `${SITE.origin}/methodology/`
  ]
};

if (!apply) {
  console.log('[DRY RUN] Would POST to https://api.indexnow.org/indexnow:');
  console.log(JSON.stringify(payload, null, 2));
  process.exit(0);
}

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'content-type': 'application/json; charset=utf-8' },
  body: JSON.stringify(payload),
  signal: AbortSignal.timeout(15000)
});

console.log(`IndexNow response: HTTP ${res.status}`);
if (res.status !== 200 && res.status !== 202) {
  console.error(await res.text());
  process.exit(1);
}
