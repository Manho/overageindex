#!/usr/bin/env node
// Daily conditional GET pricing source monitor for OverageIndex.
// Strictly read-only against pricing-schemas.json: NEVER overwrites live rates.
// Supports ETag / Last-Modified, structural digest diffing, nav-change silencing,
// missing-unit quarantine, footnote review, deduplication, 429 Retry-After backoff,
// 403 manual pause, and recovery tracking.

import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { assertValidPricingSchema } from '../src/schema/validate.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DEFAULT_SCHEMA_PATH = resolve(__dirname, '../data/pricing-schemas.json');
const DEFAULT_STATE_PATH = resolve(tmpdir(), 'overageindex-monitor-state.json');

const USER_AGENT = 'OverageIndex-RateCheck/1.0 (+mailto:audit@overageindex.com)';
export const MAX_BODY_BYTES = 5 * 1024 * 1024;
const TIMEOUT_MS = 15_000;
const STALE_MS = 48 * 60 * 60 * 1000;

export const POLICY_DOC_SOURCE_IDS = new Set([
  'DD_LOG_BILLING',
  'NR_USER_BILLING',
  'GF_METRICS_DOCS',
  'BS_API_DOCS',
  'HC_THROTTLE'
]);

const CHALLENGE_PATTERNS = [
  /\bjust a moment\b/i,
  /\bverify you are human\b/i,
  /\bcf-browser-verification\b/i,
  /\bchecking your browser\b/i,
  /\battention required\b/i,
  /\b(?:solve|complete|pass)\s+(?:the\s+|this\s+)?captcha\b/i,
  /\baccess denied\b/i,
  /\bplease sign in\b/i
];

const SHORT_BODY_CHALLENGE_PATTERNS = [
  /\bcaptcha\b/i,
  /\bcloudflare\b[\s\S]{0,120}\b(?:ray id|security check)\b/i
];

const SHORT_CHALLENGE_TEXT_MAX = 4000;

const TABLE_UNIT_HINT_RE =
  /\b(gb(?:-?hours?|-?hrs?)?|tb|mb|1m\b|million|events?|logs?|samples?|data\s+points?|series|users?|seats?|hosts?|containers?|spans?|traces?|monitors?|checks?|month|mo|year|yr|day|hour|hr|ingest(?:ed|ion)?|retention|storage|compute|query|queries|per\s+unit|per\s+gb|billed\s+(?:annually|month-to-month|on-demand))\b/i;

function sha256(str) {
  return createHash('sha256').update(str).digest('hex');
}

function isPrivateOrLoopbackHost(hostname) {
  const h = hostname.toLowerCase();
  if (h === 'localhost' || h === '::1' || h === '[::1]') return true;
  if (/^127\./.test(h) || /^10\./.test(h) || /^192\.168\./.test(h) || /^169\.254\./.test(h)) return true;
  if (/^172\.(1[6-9]|2\d|3[0-1])\./.test(h)) return true;
  return false;
}

function stripChromeHtml(html) {
  return html
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<(script|style|noscript|svg|nav|header|footer)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ');
}

function decodeHtmlEntities(str) {
  return str
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;|&#34;/gi, '"')
    .replace(/&#39;|&#x27;|&apos;/gi, "'");
}

function htmlToPlainText(fragment) {
  return decodeHtmlEntities(fragment.replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
}

function extractTitleText(rawHtml) {
  const m = rawHtml.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
  return m ? htmlToPlainText(m[1]) : '';
}

function isChallengeOrLoginWall(titleText, plainText) {
  const visible = titleText ? `${titleText} ${plainText}` : plainText;
  for (const pat of CHALLENGE_PATTERNS) {
    if (pat.test(visible)) {
      return true;
    }
  }
  if (plainText.length < SHORT_CHALLENGE_TEXT_MAX) {
    for (const pat of SHORT_BODY_CHALLENGE_PATTERNS) {
      if (pat.test(visible)) {
        return true;
      }
    }
  }
  return false;
}

function unwrapAstroValue(node) {
  if (Array.isArray(node)) {
    if (node.length === 2 && node[0] === 0) {
      return unwrapAstroValue(node[1]);
    }
    if (node.length === 2 && node[0] === 1 && Array.isArray(node[1])) {
      return node[1].map(unwrapAstroValue);
    }
    return node.map(unwrapAstroValue);
  }
  if (node && typeof node === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(node)) {
      out[k] = unwrapAstroValue(v);
    }
    return out;
  }
  return node;
}

function extractAstroPricingOptions(rawHtml) {
  const matches = [];
  const seen = new Set();
  const islandRe = /<astro-island\b[^>]*\bprops=(?:"([^"]+)"|'([^']+)')[^>]*>/gi;
  let im;
  while ((im = islandRe.exec(rawHtml)) !== null) {
    const encoded = im[1] || im[2] || '';
    if (!encoded || !/pricingOptions/i.test(encoded)) continue;
    let parsed;
    try {
      parsed = JSON.parse(decodeHtmlEntities(encoded));
    } catch {
      continue;
    }
    const unwrapped = unwrapAstroValue(parsed);
    const stack = [unwrapped];
    while (stack.length > 0) {
      const cur = stack.pop();
      if (!cur || typeof cur !== 'object') continue;
      if (Array.isArray(cur)) {
        for (const item of cur) stack.push(item);
        continue;
      }
      if (Array.isArray(cur.pricingOptions)) {
        for (const opt of cur.pricingOptions) {
          if (!opt || typeof opt !== 'object') continue;
          const priceStr = String(opt.price || '');
          const pm = priceStr.match(/\$\s*(\d+(?:,\d{3})*(?:\.\d+)?)/);
          if (!pm) continue;
          const val = pm[1].replace(/,/g, '');
          const periodClean = String(opt.period || '')
            .replace(/^\s*(?:\/\s*|per\s+)/i, '')
            .replace(/\s+/g, ' ')
            .trim()
            .toLowerCase();
          const labelClean = String(opt.label || '')
            .replace(/\s+/g, ' ')
            .trim()
            .toLowerCase();
          const unit = [periodClean || 'unit', labelClean ? `(${labelClean})` : ''].filter(Boolean).join(' ');
          const dedup = `${unit}:${val}`;
          if (!seen.has(dedup)) {
            seen.add(dedup);
            matches.push({ value: val, unit });
          }
        }
      }
      for (const v of Object.values(cur)) {
        if (v && typeof v === 'object') stack.push(v);
      }
    }
  }
  return matches;
}

function extractColNameAttr(attrs) {
  const m = attrs.match(/\bdata-col-name\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\s>]+))/i);
  return m ? decodeHtmlEntities(m[1] || m[2] || m[3] || '').replace(/\s+/g, ' ').trim() : '';
}

function extractTableCells(trInner) {
  const cells = [];
  const cellRe = /<(td|th)\b([^>]*)>([\s\S]*?)<\/\1>/gi;
  let cm;
  while ((cm = cellRe.exec(trInner)) !== null) {
    cells.push({
      tag: cm[1].toLowerCase(),
      colName: extractColNameAttr(cm[2]),
      text: htmlToPlainText(cm[3])
    });
  }
  return cells;
}

function extractTableRates(htmlFragment) {
  const results = [];
  const tableRe = /<table\b[^>]*>([\s\S]*?)<\/table>/gi;
  let tm;
  while ((tm = tableRe.exec(htmlFragment)) !== null) {
    const tableInner = tm[1];
    const headers = [];
    const theadMatch = tableInner.match(/<thead\b[^>]*>([\s\S]*?)<\/thead>/i);
    if (theadMatch) {
      const firstHeaderRow = theadMatch[1].match(/<tr\b[^>]*>([\s\S]*?)<\/tr>/i);
      if (firstHeaderRow) {
        for (const c of extractTableCells(firstHeaderRow[1])) {
          headers.push(c.text || c.colName || '');
        }
      }
    }

    const tbodyMatch = tableInner.match(/<tbody\b[^>]*>([\s\S]*?)<\/tbody>/i);
    const bodyRegion = tbodyMatch ? tbodyMatch[1] : tableInner.replace(/<thead\b[^>]*>[\s\S]*?<\/thead>/gi, '');
    const trRe = /<tr\b[^>]*>([\s\S]*?)<\/tr>/gi;
    let rm;
    let rowIndex = 0;
    while ((rm = trRe.exec(bodyRegion)) !== null) {
      const cells = extractTableCells(rm[1]);
      if (cells.length === 0) continue;

      if (headers.length === 0 && rowIndex === 0 && cells.every((c) => c.tag === 'th')) {
        for (const c of cells) headers.push(c.text || c.colName || '');
        rowIndex++;
        continue;
      }
      rowIndex++;

      const priceCellIndices = [];
      const descriptiveTexts = [];
      for (let idx = 0; idx < cells.length; idx++) {
        const t = cells[idx].text;
        if (!t) continue;
        if (/\$\s*\d/.test(t)) {
          priceCellIndices.push(idx);
        } else {
          // Avoid duplicating mobile-inlined sibling text (e.g. DD_LIST td[0] includes td[1])
          const lowerT = t.toLowerCase();
          const isDuplicate = descriptiveTexts.some((prev) => prev.toLowerCase().includes(lowerT));
          if (!isDuplicate) {
            descriptiveTexts.push(t);
          }
        }
      }

      if (priceCellIndices.length === 0) continue;

      const rowContext = descriptiveTexts.join(' | ').toLowerCase().replace(/\s+/g, ' ').trim();
      for (const idx of priceCellIndices) {
        const cell = cells[idx];
        const colContext = (cell.colName || headers[idx] || '').toLowerCase().replace(/\s+/g, ' ').trim();
        const combinedHint = `${rowContext} ${colContext}`;
        if (!TABLE_UNIT_HINT_RE.test(combinedHint)) continue;

        const unitParts = [];
        if (rowContext) unitParts.push(rowContext);
        if (colContext && !rowContext.includes(colContext)) {
          unitParts.push(colContext);
        }
        const unit = unitParts.join(' | ') || colContext || 'table_rate';

        const dollarRe = /\$\s*(\d+(?:,\d{3})*(?:\.\d+)?)/g;
        let dm;
        while ((dm = dollarRe.exec(cell.text)) !== null) {
          results.push({ value: dm[1].replace(/,/g, ''), unit });
        }
      }
    }
  }
  return results;
}

function extractPolicyDocText(strippedHtml) {
  const mainMatch = strippedHtml.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
  if (mainMatch) {
    const mainText = htmlToPlainText(mainMatch[1]);
    if (mainText.length >= 200) return mainText;
  }
  const articleMatch = strippedHtml.match(/<article\b[^>]*>([\s\S]*?)<\/article>/i);
  if (articleMatch) {
    const articleText = htmlToPlainText(articleMatch[1]);
    if (articleText.length >= 200) return articleText;
  }
  const bodyMatch = strippedHtml.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i);
  if (bodyMatch) {
    return htmlToPlainText(bodyMatch[1]);
  }
  return htmlToPlainText(strippedHtml);
}

export function extractStructuralSnapshot(body, contentType = 'text/html', options = {}) {
  const raw = String(body || '');
  if (!raw.trim()) {
    return { ok: false, reason: 'empty_body' };
  }

  const mode = options.mode || 'pricing';
  const anchors = Array.isArray(options.anchors) ? options.anchors : [];

  // Handle JSON API responses (e.g., Better Stack public pricing API)
  if (/application\/json/i.test(contentType) || raw.trim().startsWith('{') || raw.trim().startsWith('[')) {
    try {
      const parsed = JSON.parse(raw);
      const canonical = JSON.stringify(parsed);
      return {
        ok: true,
        kind: 'json',
        currency: 'USD',
        units: ['GB'],
        rates: [{ key: 'json_payload', value: sha256(canonical) }],
        struckRates: [],
        footnotes: [],
        structuralDigest: sha256(canonical),
        ratesDigest: sha256(canonical),
        footnotesDigest: sha256('')
      };
    } catch {
      return { ok: false, reason: 'invalid_json' };
    }
  }

  const stripped = stripChromeHtml(raw);
  const titleText = extractTitleText(raw);
  const fullPlainText = htmlToPlainText(stripped);

  // Run challenge/login-wall detection ONLY on <title> + stripped plain text (never raw HTML scripts/attrs)
  if (isChallengeOrLoginWall(titleText, fullPlainText)) {
    return { ok: false, reason: 'challenge_or_login_wall' };
  }

  // Policy/billing-mechanics/formula/API docs: normalize primary plain text & optional anchors
  if (mode === 'policy_doc') {
    const docText = extractPolicyDocText(stripped);
    if (docText.length < 80) {
      return { ok: false, reason: 'empty_policy_doc' };
    }
    if (anchors.length > 0) {
      const lowerDoc = docText.toLowerCase();
      const missingAnchors = anchors.filter((a) => !lowerDoc.includes(String(a).toLowerCase()));
      if (missingAnchors.length > 0) {
        return { ok: false, reason: 'missing_policy_anchors', missingAnchors };
      }
    }
    const docDigest = sha256(docText);
    return {
      ok: true,
      kind: 'policy_doc',
      mode: 'policy_doc',
      currency: null,
      units: [],
      rates: [{ key: 'policy_doc_text', value: docDigest }],
      struckRates: [],
      footnotes: [],
      textLength: docText.length,
      ratesDigest: docDigest,
      footnotesDigest: sha256(''),
      structuralDigest: docDigest
    };
  }

  // Extract struck-through (<del>/<s>) prices separately so old vs new prices are never conflated
  const struckRates = [];
  const withoutDel = stripped.replace(/<(del|s)\b[^>]*>([\s\S]*?)<\/\1>/gi, (_, _tag, inner) => {
    const t = htmlToPlainText(inner);
    if (t) struckRates.push(t);
    return ' ';
  });

  // Extract footnotes (<aside>, <small>, or elements with data-footnote / class="footnote")
  const footnotes = [];
  const mainNoFootnotes = withoutDel.replace(
    /<(?:aside|small|p|div)\b[^>]*(?:data-footnote|class=["'][^"']*footnote[^"']*["'])[^>]*>([\s\S]*?)<\/(?:aside|small|p|div)>/gi,
    (_, inner) => {
      const t = htmlToPlainText(inner);
      if (t) footnotes.push(t);
      return ' ';
    }
  );

  // Detect currency drift (must be USD / $)
  const astroRates = extractAstroPricingOptions(raw);
  const hasUsd = /\$|\bUSD\b/i.test(mainNoFootnotes) || astroRates.length > 0;
  const hasForeignOnly = !hasUsd && /€|£|¥|\bEUR\b|\bGBP\b|\bJPY\b/i.test(mainNoFootnotes);
  if (hasForeignOnly) {
    return { ok: false, reason: 'currency_drift' };
  }

  // Extract inline pricing patterns with explicit rate + unit (longest tokens first + word boundaries)
  const text = htmlToPlainText(mainNoFootnotes);
  const rateUnitMatches = [];
  const rateUnitRe =
    /\$\s*(\d+(?:,\d{3})*(?:\.\d+)?)\s*(?:(?:\/\s*|per\s+)(million\s+(?:events|data\s+points|samples)|mn\s+samples|\d*\s*M\s+(?:events|data\s+points|samples)|1k\s+series|thousand\s+series|month|mo|(?:uncompressed\s+)?GB(?:-?hours?|-?hrs?)?|(?:first\s+|additional\s+|full\s+platform\s+)?(?:user|seat)s?|M)\b|\s+(monthly\s+minimum|minimum|platform\s+fee)\b)/gi;
  let m;
  while ((m = rateUnitRe.exec(text)) !== null) {
    const val = m[1].replace(/,/g, '');
    const unit = (m[2] || m[3] || '').toLowerCase().replace(/\s+/g, ' ').trim();
    rateUnitMatches.push({ value: val, unit });
  }

  // Generic HTML <table> row extractor (pairs $<amount> cells with sibling unit/metric cells & headers)
  const tableRates = extractTableRates(mainNoFootnotes);
  for (const r of tableRates) {
    rateUnitMatches.push(r);
  }

  // Astro island serialized pricingOptions (e.g. OpenObserve $0.70/GB Pay as you go alongside $0.50/GB annual)
  for (const r of astroRates) {
    rateUnitMatches.push(r);
  }

  if (rateUnitMatches.length === 0) {
    return { ok: false, reason: 'missing_rates_or_units' };
  }

  const units = [...new Set(rateUnitMatches.map((r) => r.unit))].sort();
  const rates = rateUnitMatches
    .map((r) => ({ unit: r.unit, value: r.value }))
    .sort((a, b) => `${a.unit}:${a.value}`.localeCompare(`${b.unit}:${b.value}`));
  const sortedFootnotes = [...new Set(footnotes)].sort();
  const sortedStruck = [...new Set(struckRates)].sort();

  const ratesCanonical = JSON.stringify({ currency: 'USD', units, rates, struckRates: sortedStruck });
  const footnotesCanonical = JSON.stringify(sortedFootnotes);
  const fullCanonical = JSON.stringify({ currency: 'USD', units, rates, struckRates: sortedStruck, footnotes: sortedFootnotes });

  return {
    ok: true,
    kind: 'html',
    currency: 'USD',
    units,
    rates,
    struckRates: sortedStruck,
    footnotes: sortedFootnotes,
    ratesDigest: sha256(ratesCanonical),
    footnotesDigest: sha256(footnotesCanonical),
    structuralDigest: sha256(fullCanonical)
  };
}

function parseRetryAfterMs(headerVal, nowMs) {
  if (!headerVal) return 3600_000;
  const secs = Number(headerVal);
  if (Number.isFinite(secs) && secs >= 0) {
    return secs * 1000;
  }
  const dateMs = Date.parse(headerVal);
  if (Number.isFinite(dateMs)) {
    return Math.max(0, dateMs - nowMs);
  }
  return 3600_000;
}

export async function checkSources({
  sources,
  state = {},
  nowMs = Date.now(),
  allowLocal = false,
  resumeIds = [],
  fetchImpl = globalThis.fetch
}) {
  const nextState = JSON.parse(JSON.stringify(state));
  const allowedHosts = new Set(sources.map((s) => new URL(s.url).host));
  const resumeSet = new Set(resumeIds);
  const results = [];

  // Group by host and process sequentially per host
  for (const src of sources) {
    const prev = nextState[src.id] || {};
    const entry = { ...prev };
    const urlObj = new URL(src.url);

    if (resumeSet.has(src.id) && entry.pausedManual) {
      entry.pausedManual = false;
      entry.pauseReason = null;
    }

    if (!allowLocal && isPrivateOrLoopbackHost(urlObj.hostname)) {
      results.push({ id: src.id, status: 'blocked_host', liveRatesPreserved: true });
      continue;
    }

    if (entry.pausedManual) {
      results.push({
        id: src.id,
        status: 'skipped_paused',
        reason: entry.pauseReason || 'manual_review_required',
        liveRatesPreserved: true,
        freezeComparison: true
      });
      nextState[src.id] = entry;
      continue;
    }

    if (entry.backoffUntilMs && nowMs < entry.backoffUntilMs) {
      results.push({
        id: src.id,
        status: 'skipped_backoff',
        backoffUntil: new Date(entry.backoffUntilMs).toISOString(),
        liveRatesPreserved: true
      });
      nextState[src.id] = entry;
      continue;
    }

    const headers = { 'User-Agent': USER_AGENT };
    if (entry.etag) headers['If-None-Match'] = entry.etag;
    if (entry.lastModified) headers['If-Modified-Since'] = entry.lastModified;

    let res;
    try {
      res = await fetchImpl(src.url, {
        method: 'GET',
        headers,
        redirect: 'manual',
        signal: AbortSignal.timeout(TIMEOUT_MS)
      });
    } catch (err) {
      entry.lastError = err.message;
      entry.inIncident = true;
      entry.stale = entry.lastCheckedAtMs ? nowMs - entry.lastCheckedAtMs > STALE_MS : true;
      nextState[src.id] = entry;
      results.push({
        id: src.id,
        status: 'network_error',
        error: err.message,
        stale: entry.stale,
        liveRatesPreserved: true
      });
      continue;
    }

    // Reject redirects to unregistered or private hosts
    if (res.status >= 300 && res.status < 400) {
      const loc = res.headers.get('location') || '';
      let targetHost = '';
      try {
        const targetUrl = new URL(loc, src.url);
        targetHost = targetUrl.host;
        if (!allowedHosts.has(targetHost) || (!allowLocal && isPrivateOrLoopbackHost(targetUrl.hostname))) {
          entry.inIncident = true;
          nextState[src.id] = entry;
          results.push({
            id: src.id,
            status: 'blocked_redirect',
            location: loc,
            liveRatesPreserved: true
          });
          continue;
        }
      } catch {
        entry.inIncident = true;
        nextState[src.id] = entry;
        results.push({ id: src.id, status: 'blocked_redirect', location: loc, liveRatesPreserved: true });
        continue;
      }
    }

    if (res.status === 304) {
      const wasIncident = Boolean(entry.inIncident || entry.backoffUntilMs);
      const stillFrozen = Boolean(entry.pendingPriceApproval || entry.freezeComparison);
      entry.lastCheckedAtMs = nowMs;
      entry.lastCheckedAt = new Date(nowMs).toISOString();
      entry.backoffUntilMs = null;
      entry.inIncident = false;
      entry.stale = false;
      entry.freezeComparison = stillFrozen;
      nextState[src.id] = entry;
      results.push({
        id: src.id,
        httpStatus: 304,
        status: wasIncident && !stillFrozen ? 'recovered' : 'not_modified',
        freezeComparison: stillFrozen,
        pendingApproval: Boolean(entry.pendingPriceApproval),
        liveRatesPreserved: true,
        alert: false
      });
      continue;
    }

    if (res.status === 429) {
      const retryMs = parseRetryAfterMs(res.headers.get('retry-after'), nowMs);
      entry.backoffUntilMs = nowMs + retryMs;
      entry.inIncident = true;
      entry.stale = entry.lastCheckedAtMs ? nowMs - entry.lastCheckedAtMs > STALE_MS : false;
      nextState[src.id] = entry;
      results.push({
        id: src.id,
        httpStatus: 429,
        status: 'backoff',
        retryAfterMs: retryMs,
        backoffUntil: new Date(entry.backoffUntilMs).toISOString(),
        liveRatesPreserved: true
      });
      continue;
    }

    if (res.status === 403 || res.status === 401) {
      entry.pausedManual = true;
      entry.pauseReason = `http_${res.status}`;
      entry.inIncident = true;
      nextState[src.id] = entry;
      results.push({
        id: src.id,
        httpStatus: res.status,
        status: 'paused_manual',
        reason: entry.pauseReason,
        freezeComparison: true,
        liveRatesPreserved: true
      });
      continue;
    }

    if (res.status >= 500) {
      entry.inIncident = true;
      entry.lastError = `http_${res.status}`;
      entry.stale = entry.lastCheckedAtMs ? nowMs - entry.lastCheckedAtMs > STALE_MS : false;
      nextState[src.id] = entry;
      results.push({
        id: src.id,
        httpStatus: res.status,
        status: 'transient_error',
        stale: entry.stale,
        liveRatesPreserved: true
      });
      continue;
    }

    if (res.status !== 200) {
      entry.inIncident = true;
      nextState[src.id] = entry;
      results.push({
        id: src.id,
        httpStatus: res.status,
        status: 'unexpected_status',
        liveRatesPreserved: true
      });
      continue;
    }

    // 200 OK — enforce body size cap
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.byteLength > MAX_BODY_BYTES) {
      entry.inIncident = true;
      nextState[src.id] = entry;
      results.push({
        id: src.id,
        httpStatus: 200,
        status: 'quarantined',
        reason: 'response_too_large',
        freezeComparison: true,
        liveRatesPreserved: true
      });
      continue;
    }

    const bodyText = buf.toString('utf8');
    const contentType = res.headers.get('content-type') || 'text/html';
    const snap = extractStructuralSnapshot(bodyText, contentType, {
      mode: src.mode || 'pricing',
      anchors: src.anchors
    });

    if (!snap.ok) {
      entry.inIncident = true;
      entry.lastQuarantineReason = snap.reason;
      nextState[src.id] = entry;
      results.push({
        id: src.id,
        httpStatus: 200,
        status: 'quarantined',
        reason: snap.reason,
        freezeComparison: true,
        liveRatesPreserved: true
      });
      continue;
    }

    const etag = res.headers.get('etag');
    const lastMod = res.headers.get('last-modified');

    const wasIncident = Boolean(entry.inIncident || entry.backoffUntilMs);
    entry.lastCheckedAtMs = nowMs;
    entry.lastCheckedAt = new Date(nowMs).toISOString();
    entry.backoffUntilMs = null;
    entry.inIncident = false;
    entry.stale = false;

    // First baseline capture — safe to store ETag/Last-Modified
    if (!entry.structuralDigest) {
      if (etag) entry.etag = etag;
      if (lastMod) entry.lastModified = lastMod;
      entry.structuralDigest = snap.structuralDigest;
      entry.ratesDigest = snap.ratesDigest;
      entry.footnotesDigest = snap.footnotesDigest;
      entry.rates = snap.rates;
      entry.footnotes = snap.footnotes;
      entry.dedupKeys = entry.dedupKeys || [];
      entry.pendingPriceApproval = false;
      entry.freezeComparison = false;
      nextState[src.id] = entry;
      results.push({
        id: src.id,
        httpStatus: 200,
        status: wasIncident ? 'recovered' : 'baseline_captured',
        structuralDigest: snap.structuralDigest,
        freezeComparison: false,
        liveRatesPreserved: true,
        alert: false
      });
      continue;
    }

    // Structural digest unchanged (e.g. nav/chrome-only change or vendor reverted to verified baseline) -> silent!
    if (entry.structuralDigest === snap.structuralDigest) {
      if (etag) entry.etag = etag;
      if (lastMod) entry.lastModified = lastMod;
      const wasFrozen = Boolean(entry.pendingPriceApproval || entry.freezeComparison);
      entry.pendingPriceApproval = false;
      entry.freezeComparison = false;
      nextState[src.id] = entry;
      results.push({
        id: src.id,
        httpStatus: 200,
        status: wasIncident || wasFrozen ? 'recovered' : 'no_change',
        structuralDigest: snap.structuralDigest,
        freezeComparison: false,
        liveRatesPreserved: true,
        alert: false
      });
      continue;
    }

    // Rates unchanged, footnotes changed -> pending_review (do NOT advance ETag past unreviewed change)
    if (entry.ratesDigest === snap.ratesDigest && entry.footnotesDigest !== snap.footnotesDigest) {
      entry.pendingFootnotesDigest = snap.footnotesDigest;
      nextState[src.id] = entry;
      results.push({
        id: src.id,
        httpStatus: 200,
        status: 'pending_review',
        reason: 'footnote_text_changed',
        oldFootnotes: entry.footnotes,
        newFootnotes: snap.footnotes,
        freezeComparison: Boolean(entry.freezeComparison),
        liveRatesPreserved: true,
        alert: true
      });
      continue;
    }

    // Numeric rate changed -> NEVER overwrite ETag/Last-Modified with unapproved response;
    // persist freezeComparison & pendingPriceApproval until human review approves a new rate card!
    entry.pendingPriceApproval = true;
    entry.freezeComparison = true;
    const dedupKey = `${src.id}|${entry.ratesDigest}|${snap.ratesDigest}`;
    const seenKeys = new Set(entry.dedupKeys || []);
    if (seenKeys.has(dedupKey)) {
      nextState[src.id] = entry;
      results.push({
        id: src.id,
        httpStatus: 200,
        status: 'duplicate_suppressed',
        dedupKey,
        freezeComparison: true,
        pendingApproval: true,
        liveRatesPreserved: true,
        alert: false
      });
      continue;
    }

    seenKeys.add(dedupKey);
    entry.dedupKeys = [...seenKeys];
    nextState[src.id] = entry;
    results.push({
      id: src.id,
      httpStatus: 200,
      status: 'price_changed',
      dedupKey,
      oldRates: entry.rates,
      newRates: snap.rates,
      freezeComparison: true,
      pendingApproval: true,
      liveRatesPreserved: true,
      alert: true
    });
  }

  return { results, state: nextState };
}

async function runCli() {
  const argv = process.argv.slice(2);
  const getOpt = (f, fb) => {
    const i = argv.indexOf(f);
    return i >= 0 && argv[i + 1] ? argv[i + 1] : fb;
  };
  const schemaPath = getOpt('--schema', DEFAULT_SCHEMA_PATH);
  const statePath = getOpt('--state', DEFAULT_STATE_PATH);
  const manifestPath = getOpt('--manifest', '');
  const allowLocal = argv.includes('--allow-local');
  const dryRun = argv.includes('--dry-run');
  const resumeArg = getOpt('--resume', '');
  const resumeIds = resumeArg ? resumeArg.split(',').map((s) => s.trim()).filter(Boolean) : [];
  const idsArg = getOpt('--ids', '');
  const filterIds = idsArg ? new Set(idsArg.split(',').map((s) => s.trim()).filter(Boolean)) : null;

  let sources;
  if (manifestPath) {
    sources = JSON.parse(readFileSync(manifestPath, 'utf8')).map((s) => ({
      ...s,
      mode: s.mode || (POLICY_DOC_SOURCE_IDS.has(s.id) ? 'policy_doc' : 'pricing')
    }));
  } else {
    const schema = assertValidPricingSchema(JSON.parse(readFileSync(schemaPath, 'utf8')));
    sources = Object.entries(schema.sources).map(([id, src]) => ({
      id,
      vendor: src.vendor,
      url: src.url,
      mode: POLICY_DOC_SOURCE_IDS.has(id) ? 'policy_doc' : 'pricing'
    }));
  }
  if (filterIds) {
    sources = sources.filter((s) => filterIds.has(s.id));
  }

  if (dryRun) {
    console.log(JSON.stringify({ dryRun: true, count: sources.length, sources }, null, 2));
    return;
  }

  const state = existsSync(statePath) ? JSON.parse(readFileSync(statePath, 'utf8')) : {};
  const outcome = await checkSources({ sources, state, allowLocal, resumeIds });
  writeFileSync(statePath, JSON.stringify(outcome.state, null, 2) + '\n', 'utf8');
  console.log(JSON.stringify(outcome.results, null, 2));
}

if (import.meta.url === `file://${process.argv[1]}`) {
  runCli().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
