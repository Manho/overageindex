// Contract & regression tests for the zero-telemetry on-demand promo video modal.
// Verifies faststart MP4 assets in dist/assets/video/, strict CSP (media-src 'self' + connect-src 'none'),
// zero initial <video src>, localized EN/ZH routing across all 8 locales, Range serving, and clean npm pack.

import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createPreviewServer } from '../scripts/preview-server.mjs';
import { bindPromoVideoDialog } from '../src/site/promo-video.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');
const dist = resolve(root, 'dist');

const EN_VIDEO_PATH = '/assets/video/overageindex-promo-16x9-en.mp4';
const ZH_VIDEO_PATH = '/assets/video/overageindex-promo-16x9-zh.mp4';

const LOCALE_HOME_VIDEO = [
  { file: 'index.html', expectedSrc: EN_VIDEO_PATH, triggerText: 'Watch 33s audit film' },
  { file: 'zh-cn/index.html', expectedSrc: ZH_VIDEO_PATH, triggerText: '33 秒看懂账单暴涨' },
  { file: 'zh-tw/index.html', expectedSrc: ZH_VIDEO_PATH, triggerText: '33 秒看懂帳單暴漲' },
  { file: 'ja/index.html', expectedSrc: EN_VIDEO_PATH, triggerText: '33秒でわかる請求急増デモ' },
  { file: 'ko/index.html', expectedSrc: EN_VIDEO_PATH, triggerText: '33초 요금 급증 데모 보기' },
  { file: 'de/index.html', expectedSrc: EN_VIDEO_PATH, triggerText: '33-Sek.-Audit-Film ansehen' },
  { file: 'es/index.html', expectedSrc: EN_VIDEO_PATH, triggerText: 'Ver demo de 33' },
  { file: 'fr/index.html', expectedSrc: EN_VIDEO_PATH, triggerText: 'Voir la démo (33' }
];

function findMp4TopLevelAtomOffsets(filePath) {
  const buf = readFileSync(filePath);
  const offsets = {};
  let off = 0;
  while (off + 8 <= buf.length) {
    let size = buf.readUInt32BE(off);
    const type = buf.toString('ascii', off + 4, off + 8);
    if (size === 1) size = Number(buf.readBigUInt64BE(off + 8));
    if (size < 8) break;
    if (!(type in offsets)) offsets[type] = off;
    off += size;
  }
  return offsets;
}

test('Promo MP4 assets exist in assets/video/ and dist/assets/video/ with faststart moov-before-mdat', () => {
  for (const name of ['overageindex-promo-16x9-en.mp4', 'overageindex-promo-16x9-zh.mp4']) {
    const srcFile = resolve(root, 'assets/video', name);
    const distFile = resolve(dist, 'assets/video', name);
    assert.ok(existsSync(srcFile), `Missing source MP4: assets/video/${name}`);
    assert.ok(existsSync(distFile), `Missing built MP4: dist/assets/video/${name}`);
    assert.equal(statSync(distFile).size, statSync(srcFile).size, `Built MP4 size mismatch for ${name}`);
    assert.ok(statSync(distFile).size > 1_000_000, `Unexpectedly small MP4: ${name}`);

    const atoms = findMp4TopLevelAtomOffsets(distFile);
    assert.ok(typeof atoms.moov === 'number' && typeof atoms.mdat === 'number', `Missing moov/mdat atoms in ${name}`);
    assert.ok(atoms.moov < atoms.mdat, `Expected faststart moov before mdat in ${name} (moov=${atoms.moov}, mdat=${atoms.mdat})`);
  }
});

test('All 8 locale home pages wire lazy native <dialog> modal with localized MP4 target and zero initial <video src>', () => {
  for (const { file, expectedSrc, triggerText } of LOCALE_HOME_VIDEO) {
    const html = readFileSync(resolve(dist, file), 'utf8');

    // Trigger carries localized data-video-src and opens native dialog
    assert.ok(
      html.includes(`id="btn-watch-film" class="film-trigger" data-video-src="${expectedSrc}"`),
      `${file} missing localized trigger data-video-src=${expectedSrc}`
    );
    const normalizedHtml = html.replace(/&nbsp;/g, ' ');
    assert.ok(normalizedHtml.includes(triggerText), `${file} missing trigger copy "${triggerText}"`);

    // Native <dialog> uses closedby="any" and omits redundant role="dialog" / aria-modal
    const dialogOpenTag = html.match(/<dialog\b[^>]*id="promo-video-dialog"[^>]*>/i);
    assert.ok(dialogOpenTag, `${file} missing #promo-video-dialog`);
    assert.ok(dialogOpenTag[0].includes('closedby="any"'), `${file} dialog missing closedby="any"`);
    assert.equal(/\brole\s*=\s*"dialog"/i.test(dialogOpenTag[0]), false, `${file} dialog must not set redundant role="dialog"`);
    assert.equal(/\baria-modal\b/i.test(dialogOpenTag[0]), false, `${file} dialog must not set redundant aria-modal`);

    // <video> has preload="none" and ZERO initial src= attribute so initial load triggers 0 MP4 requests
    const videoTag = html.match(/<video\b[^>]*id="promo-video-player"[^>]*>/i);
    assert.ok(videoTag, `${file} missing #promo-video-player`);
    assert.ok(videoTag[0].includes('preload="none"'), `${file} video must set preload="none"`);
    assert.equal(/\bsrc\s*=/i.test(videoTag[0]), false, `${file} video must NOT set src= in static HTML`);
    assert.equal(/<source\b/i.test(html), false, `${file} must NOT embed eager <source> tags`);

    // Strict CSP meta keeps connect-src 'none' and adds media-src 'self'
    assert.ok(html.includes("media-src 'self'; connect-src 'none';"), `${file} CSP meta missing media-src 'self' + connect-src 'none'`);
  }
});

test('_headers keeps connect-src none while allowing media-src self', () => {
  const headers = readFileSync(resolve(dist, '_headers'), 'utf8');
  assert.ok(
    headers.includes("img-src 'self' data:; media-src 'self'; connect-src 'none';"),
    '_headers CSP must include media-src self and keep connect-src none'
  );
  assert.equal(headers.includes('unsafe-inline'), false);
});

test('npm pack --dry-run completely excludes assets/video/ and all .mp4 files', () => {
  const pkg = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8'));
  assert.equal(
    pkg.files.some((entry) => entry.includes('assets') || entry.includes('video') || entry.includes('.mp4')),
    false,
    'package.json files allowlist must not include assets or video'
  );

  const packOut = execFileSync('npm', ['pack', '--dry-run', '--json'], {
    cwd: root,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe']
  });
  const parsed = JSON.parse(packOut);
  const packedFiles = parsed[0].files.map((f) => f.path);
  assert.ok(packedFiles.length > 0, 'Expected packed files in npm pack output');
  for (const p of packedFiles) {
    assert.equal(p.endsWith('.mp4'), false, `MP4 leaked into npm tarball: ${p}`);
    assert.equal(p.startsWith('assets/'), false, `assets/ leaked into npm tarball: ${p}`);
  }
});

test('Local preview server serves MP4 with video/mp4, Range 206 support, media-src self, and connect-src none', async () => {
  const server = createPreviewServer({ rootDir: dist });
  await new Promise((resolvePromise) => server.listen(0, '127.0.0.1', resolvePromise));
  const { port } = server.address();
  try {
    const res = await fetch(`http://127.0.0.1:${port}${EN_VIDEO_PATH}`, {
      headers: { Range: 'bytes=0-1023' }
    });
    assert.equal(res.status, 206);
    assert.equal(res.headers.get('content-type'), 'video/mp4');
    assert.equal(res.headers.get('accept-ranges'), 'bytes');
    assert.match(res.headers.get('content-range') || '', /^bytes 0-1023\/\d+$/);
    const csp = res.headers.get('content-security-policy') || '';
    assert.ok(csp.includes("media-src 'self'"), `Preview CSP missing media-src self: ${csp}`);
    assert.ok(csp.includes("connect-src 'none'"), `Preview CSP missing connect-src none: ${csp}`);
    const bytes = new Uint8Array(await res.arrayBuffer());
    assert.equal(bytes.length, 1024);
  } finally {
    await new Promise((resolvePromise) => server.close(resolvePromise));
  }
});

test('Regression: stopAndUnload is idempotent and unloads video on cancel without close (Escape -> reopen -> backdrop)', async () => {
  const trigger = new EventTarget();
  trigger.dataset = { videoSrc: EN_VIDEO_PATH };

  const dialog = new EventTarget();
  dialog.open = false;
  dialog.returnValue = '';
  dialog.showModal = () => {
    dialog.open = true;
  };
  dialog.close = () => {
    dialog.open = false;
    dialog.dispatchEvent(new Event('close'));
  };

  let srcAttr = null;
  let loadCalls = 0;
  let pauseCalls = 0;
  let playCalls = 0;
  const video = {
    paused: true,
    preload: 'none',
    get src() {
      return srcAttr || '';
    },
    set src(val) {
      srcAttr = val;
    },
    getAttribute(name) {
      return name === 'src' ? srcAttr : null;
    },
    hasAttribute(name) {
      return name === 'src' && srcAttr !== null;
    },
    removeAttribute(name) {
      if (name === 'src') srcAttr = null;
    },
    play() {
      playCalls++;
      this.paused = false;
      return Promise.resolve();
    },
    pause() {
      pauseCalls++;
      this.paused = true;
    },
    load() {
      loadCalls++;
    }
  };

  bindPromoVideoDialog({ trigger, dialog, video, hasClosedBy: true });

  // 1. Open via trigger click
  trigger.dispatchEvent(new Event('click'));
  assert.equal(dialog.open, true);
  assert.equal(video.paused, false);
  assert.equal(video.getAttribute('src'), EN_VIDEO_PATH);
  assert.equal(playCalls, 1);

  // 2. Normal Escape dismiss fires cancel then close -> stopAndUnload runs idempotently (only 1 load/pause)
  const escCancel = new Event('cancel', { cancelable: true });
  dialog.dispatchEvent(escCancel);
  dialog.open = false;
  dialog.dispatchEvent(new Event('close'));
  await Promise.resolve();
  assert.equal(video.paused, true);
  assert.equal(video.getAttribute('src'), null);
  assert.equal(pauseCalls, 1);
  assert.equal(loadCalls, 1);

  // 3. Reopen via trigger click
  trigger.dispatchEvent(new Event('click'));
  assert.equal(dialog.open, true);
  assert.equal(video.paused, false);
  assert.equal(video.getAttribute('src'), EN_VIDEO_PATH);
  assert.equal(playCalls, 2);

  // 4. Chromium 145 bug: backdrop dismiss on <dialog closedby="any"> fires cancel & closes dialog WITHOUT firing close
  dialog.returnValue = 'stale';
  const backdropCancel = new Event('cancel', { cancelable: true });
  dialog.dispatchEvent(backdropCancel);
  dialog.open = false;
  await Promise.resolve();
  assert.equal(video.paused, true, 'Video must pause when cancel closes dialog without firing close');
  assert.equal(video.getAttribute('src'), null, 'Video src must be removed when cancel closes dialog without firing close');
  assert.equal(dialog.returnValue, '', 'dialog.returnValue must reset on cancel-driven unload');
  assert.equal(pauseCalls, 2);
  assert.equal(loadCalls, 2);

  // 5. Idempotency: a late close event afterward must be a clean no-op
  dialog.dispatchEvent(new Event('close'));
  assert.equal(pauseCalls, 2);
  assert.equal(loadCalls, 2);

  // 6. Guard: a prevented cancel while dialog stays open must NOT stop playback
  trigger.dispatchEvent(new Event('click'));
  assert.equal(dialog.open, true);
  assert.equal(video.paused, false);
  const blockedCancel = new Event('cancel', { cancelable: true });
  blockedCancel.preventDefault();
  dialog.dispatchEvent(blockedCancel);
  await Promise.resolve();
  assert.equal(video.paused, false);
  assert.equal(video.getAttribute('src'), EN_VIDEO_PATH);
});
