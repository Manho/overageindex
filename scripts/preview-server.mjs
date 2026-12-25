#!/usr/bin/env node
// Lightweight zero-dependency local static preview server honoring dist/_headers and real 404.html.
// Supports optional --host, --port, and --access-log <path> for zero-leak E2E verification.

import { createHash } from 'node:crypto';
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync, appendFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve, extname } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const distDir = resolve(__dirname, '../dist');

const argv = process.argv.slice(2);
const getOpt = (flag, fallback) => {
  const idx = argv.indexOf(flag);
  return idx >= 0 && argv[idx + 1] ? argv[idx + 1] : fallback;
};

const host = getOpt('--host', '127.0.0.1');
const port = Number(getOpt('--port', '4173'));
const accessLog = getOpt('--access-log', '');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.mp4': 'video/mp4'
};

const COMMON_HEADERS = {
  'Content-Security-Policy':
    "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; media-src 'self'; connect-src 'none'; font-src 'none'; form-action 'none'; base-uri 'none'; frame-ancestors 'none'",
  'Referrer-Policy': 'no-referrer',
  'X-Content-Type-Options': 'nosniff'
};

export function createPreviewServer({ rootDir = distDir, logFile = '' } = {}) {
  return createServer((req, res) => {
    const reqUrl = new URL(req.url || '/', 'http://127.0.0.1');
    const pathname = decodeURIComponent(reqUrl.pathname);

    if (logFile) {
      appendFileSync(logFile, `${new Date().toISOString()} ${req.method} ${req.url}\n`, 'utf8');
    }

    // Prevent directory traversal
    let rel = pathname.replace(/^\/+/, '');
    if (rel.includes('..')) {
      res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8', ...COMMON_HEADERS });
      res.end('Bad Request');
      return;
    }

    let filePath = resolve(rootDir, rel);
    if (!filePath.startsWith(rootDir)) {
      res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8', ...COMMON_HEADERS });
      res.end('Forbidden');
      return;
    }

    if (existsSync(filePath) && statSync(filePath).isDirectory()) {
      filePath = resolve(filePath, 'index.html');
    }

    if (!existsSync(filePath) || !statSync(filePath).isFile()) {
      const notFoundPath = resolve(rootDir, '404.html');
      const body = existsSync(notFoundPath) ? readFileSync(notFoundPath) : Buffer.from('404 Not Found');
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8', ...COMMON_HEADERS });
      res.end(req.method === 'HEAD' ? undefined : body);
      return;
    }

    const ext = extname(filePath);
    const body = readFileSync(filePath);
    const contentType = MIME[ext] || 'application/octet-stream';
    const headers = {
      'Content-Type': contentType,
      'Accept-Ranges': 'bytes',
      ...COMMON_HEADERS
    };
    if (pathname === '/favicon.svg') {
      const m = body.toString('utf8').match(/<style>([\s\S]*?)<\/style>/);
      if (m) {
        const hash = createHash('sha256').update(m[1], 'utf8').digest('base64');
        headers['Content-Type'] = 'image/svg+xml; charset=utf-8';
        headers['Content-Security-Policy'] =
          `default-src 'none'; style-src 'sha256-${hash}'; connect-src 'none'; form-action 'none'; base-uri 'none'; frame-ancestors 'none'`;
      }
    }

    const rangeHeader = req.headers.range;
    if (rangeHeader && /^bytes=\d*-\d*$/.test(rangeHeader)) {
      const [startStr, endStr] = rangeHeader.replace('bytes=', '').split('-');
      const total = body.length;
      const start = startStr === '' ? Math.max(0, total - Number(endStr)) : Number(startStr);
      const end = endStr === '' ? total - 1 : Math.min(total - 1, Number(endStr));
      if (Number.isNaN(start) || Number.isNaN(end) || start > end || start >= total) {
        res.writeHead(416, { 'Content-Range': `bytes */${total}`, ...COMMON_HEADERS });
        res.end();
        return;
      }
      const chunk = body.subarray(start, end + 1);
      headers['Content-Range'] = `bytes ${start}-${end}/${total}`;
      headers['Content-Length'] = String(chunk.length);
      res.writeHead(206, headers);
      res.end(req.method === 'HEAD' ? undefined : chunk);
      return;
    }

    headers['Content-Length'] = String(body.length);
    res.writeHead(200, headers);
    res.end(req.method === 'HEAD' ? undefined : body);
  });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const server = createPreviewServer({ rootDir: distDir, logFile: accessLog });
  server.listen(port, host, () => {
    console.log(`OverageIndex preview server listening on http://${host}:${port}`);
  });
}
