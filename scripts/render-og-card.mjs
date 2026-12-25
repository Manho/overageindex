#!/usr/bin/env node
// Draws the social cards from engine values and photographs them with a local Chromium.
//
//   node scripts/render-og-card.mjs --html <dir>       write og-card.html and social-preview.html only
//   node scripts/render-og-card.mjs --stamp <png>      record the card's figures inside a finished PNG
//   CHROME_BIN=/path/to/chrome node scripts/render-og-card.mjs --out <dir>   do all of it on this machine
//
// The site build only copies assets/og-card.png, so builds stay byte-identical without a browser.
// The figures are stored in a PNG text chunk; the test suite compares them with the engine and
// fails when a rate change has made the card out of date.

import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { crc32, deflateSync, inflateSync } from 'node:zlib';
import { esc } from '../src/site/render.mjs';
import { logFacts } from '../src/site/topics.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const FIGURES_KEY = 'overageindex-figures';

export const CARDS = Object.freeze([
  { name: 'og-card', width: 1200, height: 630 },
  { name: 'social-preview', width: 1280, height: 640 }
]);

export function cardFigures(schema) {
  const { sync, payload, ratio, extraGB } = logFacts(schema);
  return {
    ratio,
    sync: sync.dd.delta.formatUSD({ signed: true }),
    payload: payload.dd.delta.formatUSD({ signed: true }),
    extraGB: extraGB.formatNumber(0),
    syncShare: 1,
    payloadShare: Number(payload.dd.delta.div(sync.dd.delta).toFixed(4)),
    ingestShare: Number(sync.dd.delta.sub(sync.dd.indexOverageDelta).div(sync.dd.delta).toFixed(4))
  };
}

const stampText = (f) => `${f.ratio.replace('×', 'x')} | ${f.sync} | ${f.payload} | ${f.extraGB} GB`;

export function cardHtml(schema, { width, height }) {
  const f = cardFigures(schema);
  const barW = width > 1200 ? 448 : 414;
  const w = (share) => Math.max(5, Math.round(share * barW));
  const bar = (ink, over) => `<svg width="${barW}" height="22" viewBox="0 0 ${barW} 22"><defs><pattern id="h" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#FCFBF8"/><line x1="0" y1="0" x2="0" y2="6" stroke="#B92B1E" stroke-width="7"/></pattern></defs><line x1="0" y1="21.5" x2="${barW}" y2="21.5" stroke="#1C1917"/><rect width="${ink}" height="22" fill="#1C1917"/>${over ? `<rect x="${ink}" width="${over}" height="22" fill="url(#h)"/>` : ''}</svg>`;
  const ingest = w(f.ingestShare);
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>OverageIndex card</title><style>
*{margin:0;box-sizing:border-box}
html,body{width:${width}px;height:${height}px;overflow:hidden;background:#F6F4EE}
body{display:flex;flex-direction:column;padding:44px 64px 40px;color:#1C1917;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",system-ui,sans-serif;-webkit-font-smoothing:antialiased}
.mast{display:flex;justify-content:space-between;align-items:baseline;padding-bottom:16px;border-bottom:2px solid #231F1B}
.brand{display:inline-flex;align-items:baseline;gap:11px;font:600 32px "New York",ui-serif,"Iowan Old Style","Times New Roman",serif;letter-spacing:-.01em}
.brand-mark{display:block;flex:none}
.sub{color:#57534E;font-size:22px}
.main{flex:1;display:grid;grid-template-columns:minmax(0,1fr) ${barW}px;gap:56px;align-items:center}
.ratio{margin-left:-.04em;color:#B92B1E;font:400 ${width > 1200 ? 262 : 244}px/.86 "New York",ui-serif,"Iowan Old Style","Times New Roman",serif;font-variant-numeric:lining-nums;letter-spacing:-.055em;white-space:nowrap}
.kick{margin-bottom:26px;font-size:28px;line-height:1.3}
.row+.row{margin-top:36px;padding-top:28px;border-top:1px solid #D8D2C5}
.lab{color:#57534E;font-size:25px}
.num{margin:4px 0 12px;font:500 62px/1.1 ui-monospace,"SF Mono",Menlo,monospace;letter-spacing:-.04em}
.red{color:#B92B1E}
svg{display:block}
.colo{display:flex;justify-content:space-between;padding-top:16px;border-top:1px solid #D8D2C5;color:#57534E;font-size:22px}
.colo b{color:#1C1917;font-weight:600}
</style></head><body>
<div class="mast"><span class="brand"><svg class="brand-mark" width="29" height="29" viewBox="4 4 56 56" aria-hidden="true"><path fill="#1C1917" d="M4 44h32L20 60H4z"/><path fill="#B92B1E" d="M44 44V20L60 4v56H28z"/></svg><span>OverageIndex</span></span><span class="sub">30-day hot log bills and incident spikes</span></div>
<div class="main">
<div><p class="kick">${esc(f.extraGB)} GB of extra Datadog logs.<br>Same volume, two bills.</p><p class="ratio">${esc(f.ratio)}</p></div>
<div><div class="row"><p class="lab">More log lines</p><p class="num red">${esc(f.sync)}</p>${bar(ingest, barW - ingest)}</div>
<div class="row"><p class="lab">Longer log lines</p><p class="num">${esc(f.payload)}</p>${bar(w(f.payloadShare), 0)}</div></div>
</div>
<div class="colo"><b>overageindex.com</b><span>Computed from public list prices</span></div>
</body></html>
`;
}

const SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function* pngChunks(png) {
  if (!png.subarray(0, 8).equals(SIGNATURE)) throw new Error('not a PNG file');
  for (let at = 8; at < png.length; ) {
    const length = png.readUInt32BE(at);
    yield { type: png.toString('latin1', at + 4, at + 8), data: png.subarray(at + 8, at + 8 + length), at, end: at + 12 + length };
    at += 12 + length;
  }
}

export function readPngFacts(png) {
  const chunks = [...pngChunks(png)];
  const text = chunks
    .filter((c) => c.type === 'tEXt')
    .map((c) => c.data.toString('latin1').split('\0'))
    .find(([key]) => key === FIGURES_KEY);
  return {
    width: chunks[0].data.readUInt32BE(0),
    height: chunks[0].data.readUInt32BE(4),
    figures: text ? text[1] : null
  };
}

function chunk(type, data) {
  const body = Buffer.concat([Buffer.from(type, 'latin1'), data]);
  const head = Buffer.alloc(4);
  head.writeUInt32BE(data.length);
  const tail = Buffer.alloc(4);
  tail.writeUInt32BE(crc32(body));
  return Buffer.concat([head, body, tail]);
}

// Rows are stored top to bottom and only ever refer to the row above, so extra rows can be cut off the end.
export function trimPng(png, height) {
  const chunks = [...pngChunks(png)];
  const ihdr = Buffer.from(chunks[0].data);
  const channels = { 2: 3, 6: 4 }[ihdr[9]];
  if (ihdr[8] !== 8 || !channels || ihdr[12] !== 0) throw new Error('expected an 8-bit RGB or RGBA PNG without interlacing');
  if (ihdr.readUInt32BE(4) < height) throw new Error(`the screenshot is shorter than ${height}px`);
  const rows = inflateSync(Buffer.concat(chunks.filter((c) => c.type === 'IDAT').map((c) => c.data)));
  const kept = rows.subarray(0, height * (1 + ihdr.readUInt32BE(0) * channels));
  ihdr.writeUInt32BE(height, 4);
  return Buffer.concat([SIGNATURE, chunk('IHDR', ihdr), chunk('IDAT', deflateSync(kept, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

export function stampPng(png, schema) {
  const kept = [...pngChunks(png)].filter(
    (c) => !(c.type === 'tEXt' && c.data.toString('latin1').startsWith(`${FIGURES_KEY}\0`))
  );
  const text = chunk('tEXt', Buffer.from(`${FIGURES_KEY}\0${stampText(cardFigures(schema))}`, 'latin1'));
  const parts = kept.map((c) => png.subarray(c.at, c.end));
  return Buffer.concat([SIGNATURE, parts[0], text, ...parts.slice(1)]);
}

export const expectedStamp = (schema) => stampText(cardFigures(schema));

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const schema = JSON.parse(readFileSync(resolve(root, 'data/pricing-schemas.json'), 'utf8'));
  const [mode, target] = process.argv.slice(2);
  if (!['--html', '--stamp', '--out'].includes(mode) || !target) {
    console.error('Usage: render-og-card.mjs --html <dir> | --stamp <png> | --out <dir>  (--out needs CHROME_BIN)');
    process.exit(2);
  }
  if (mode === '--stamp') {
    writeFileSync(target, stampPng(readFileSync(target), schema));
    console.log(`Stamped ${target}: ${expectedStamp(schema)}`);
  } else {
    const dir = resolve(target);
    mkdirSync(dir, { recursive: true });
    for (const card of CARDS) {
      const html = resolve(dir, `${card.name}.html`);
      writeFileSync(html, cardHtml(schema, card), 'utf8');
      if (mode === '--html') continue;
      if (!process.env.CHROME_BIN) {
        console.error('Set CHROME_BIN to a Chromium or Chrome executable.');
        process.exit(2);
      }
      const png = resolve(dir, `${card.name}.png`);
      // Headless Chrome can count its window frame in the window size, so ask for more height and trim it.
      execFileSync(process.env.CHROME_BIN, [
        '--headless',
        '--hide-scrollbars',
        '--force-device-scale-factor=1',
        `--window-size=${card.width},${card.height + 200}`,
        `--screenshot=${png}`,
        pathToFileURL(html).href
      ]);
      writeFileSync(png, stampPng(trimPng(readFileSync(png), card.height), schema));
    }
    console.log(`Wrote ${CARDS.map((c) => `${c.name} ${c.width}x${c.height}`).join(', ')} to ${dir}`);
  }
}
