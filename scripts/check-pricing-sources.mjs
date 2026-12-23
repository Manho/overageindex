#!/usr/bin/env node
// Daily conditional GET pricing source monitor for OverageIndex.
// Strictly read-only against pricing-schemas.json: NEVER overwrites live rates.
// Supports ETag / Last-Modified, structural digest diffing, nav-change silencing,
// missing-unit quarantine, footnote & policy_doc review, deduplication,
// stream-bounded body caps, 429 Retry-After backoff, 403 manual pause, and recovery tracking.

import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { assertValidPricingSchema } from '../src/schema/validate.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DEFAULT_SCHEMA_PATH = resolve(__dirname, '../data/pricing-schemas.json');
export const DEFAULT_STATE_PATH = resolve(__dirname, '../.monitor-state.json');

const USER_AGENT = 'OverageIndex-RateCheck/1.0 (+mailto:audit@overageindex.com)';
export const MAX_BODY_BYTES = 5 * 1024 * 1024;
const TIMEOUT_MS = 15_000;
const STALE_MS = 48 * 60 * 60 * 1000;

export const POLICY_DOC_CONFIGS = {
  DD_LOG_BILLING: {
    mode: 'policy_doc',
    anchors: ['commitment', 'on demand', '50% premium'],
    articleRegion: {
      startMarker: 'Log Management Billing',
      endMarkers: ['Request a personalized demo', 'Ask AI']
    }
  },
  NR_USER_BILLING: {
    mode: 'policy_doc',
    anchors: ['highest user type', 'calendar month', 'UTC'],
    articleRegion: null
  },
  GF_METRICS_DOCS: {
    mode: 'policy_doc',
    anchors: ['billable_series', 'active_series', 'included_dpm', '95th percentile'],
    articleRegion: {
      startMarker: 'Metrics pricing',
      endMarkers: ['Was this page helpful?']
    }
  },
  BS_API_DOCS: {
    mode: 'policy_doc',
    anchors: ['/api/v2/pricing', 'pay-as-you-go', 'included'],
    articleRegion: null
  },
  HC_THROTTLE: {
    mode: 'policy_doc',
    anchors: ['throttling', 'two months in a row', '72 consecutive hours'],
    articleRegion: {
      startMarker: 'I got a message saying my events are being',
      endMarkers: ['Related Articles']
    }
  }
};

export const POLICY_DOC_SOURCE_IDS = new Set(Object.keys(POLICY_DOC_CONFIGS));

const CHALLENGE_PATTERNS = [
  /\bjust a moment\b/i,
  /\bverif(?:y|ying) you are human\b/i,
  /\bcf-browser-verification\b/i,
  /\bchecking your browser\b/i,
  /\battention required\b/i,
  /\b(?:solve|complete|pass)\s+(?:the\s+|this\s+)?captcha\b/i,
  /\baccess denied\b/i,
  /\bplease sign in\b/i,
  /\bsign in to continue\b/i,
  /\blog in to continue\b/i,
  /\brequest unsuccessful\.?\s+incapsula\b/i,
  /\bincident id\b[\s\S]{0,80}\b(?:imperva|incapsula|access denied|blocked)\b/i,
  /\bpress\s*(?:&|and)\s*hold\b[\s\S]{0,80}\bhuman\b/i,
  /\bperimeterx\b/i,
  /\benable javascript and cookies to continue\b/i
];

const SHORT_BODY_CHALLENGE_PATTERNS = [
  /\bcaptcha\b/i,
  /\bcloudflare\b[\s\S]{0,120}\b(?:ray id|security check)\b/i
];

const JSON_CHALLENGE_PATTERNS = [
  /\baccess denied\b/i,
  /\bunauthorized\b/i,
  /\bforbidden\b/i,
  /\bverif(?:y|ying) you are human\b/i,
  /\bjust a moment\b/i,
  /\bplease sign in\b/i,
  /\bcaptcha\b/i,
  /\bcf-browser-verification\b/i,
  /\bperimeterx\b/i,
  /\bincapsula\b/i
];

const SHORT_CHALLENGE_TEXT_MAX = 4000;

const RELATIVE_UPDATED_RE =
  /\b(?:last\s+)?updated\s+(?:\d+|an?)\s+(?:second|minute|hour|day|week|month|year)s?\s+ago\b/gi;

const RAW_TEXT_TAGS = new Set(['script', 'style', 'title']);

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

// ============================================================================
// Linear-time O(n) HTML scanners (zero catastrophic backtracking on malformed markup)
// ============================================================================

function isTagNameChar(ch) {
  return (
    (ch >= 'a' && ch <= 'z') ||
    (ch >= 'A' && ch <= 'Z') ||
    (ch >= '0' && ch <= '9') ||
    ch === '-'
  );
}

function isTagBoundary(ch) {
  return !ch || ch === '>' || ch === '/' || ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r' || ch === '\f';
}

function findTagOpenEnd(html, from) {
  let quote = '';
  for (let i = from; i < html.length; i++) {
    const ch = html[i];
    if (quote) {
      if (ch === quote) quote = '';
    } else if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (ch === '>') {
      return i;
    }
  }
  return -1;
}

function stripHtmlCommentsLinear(html) {
  if (!html.includes('<!--')) return html;
  const parts = [];
  let pos = 0;
  while (pos < html.length) {
    const start = html.indexOf('<!--', pos);
    if (start === -1) {
      parts.push(html.slice(pos));
      break;
    }
    const end = html.indexOf('-->', start + 4);
    if (end === -1) {
      // Unclosed comment: keep remaining text without quadratic rescan
      parts.push(html.slice(pos));
      break;
    }
    parts.push(html.slice(pos, start), ' ');
    pos = end + 3;
  }
  return parts.join('');
}

function createCloseTagFinder(lower) {
  const eofFrom = new Map();
  return function findNextClose(tagName, from) {
    const noCloseAt = eofFrom.get(tagName);
    if (noCloseAt !== undefined && from >= noCloseAt) return -1;
    const needle = `</${tagName}`;
    let search = from;
    while (search < lower.length) {
      const idx = lower.indexOf(needle, search);
      if (idx === -1) {
        eofFrom.set(tagName, noCloseAt === undefined ? from : Math.min(noCloseAt, from));
        return -1;
      }
      const after = lower[idx + needle.length];
      if (after === '>' || after === ' ' || after === '\t' || after === '\n' || after === '\r' || after === '\f') {
        return idx;
      }
      search = idx + 2;
    }
    eofFrom.set(tagName, noCloseAt === undefined ? from : Math.min(noCloseAt, from));
    return -1;
  };
}

function createOpenTagFinder(lower) {
  const eofFrom = new Map();
  return function findNextOpen(tagName, from) {
    const noOpenAt = eofFrom.get(tagName);
    if (noOpenAt !== undefined && from >= noOpenAt) return -1;
    const needle = `<${tagName}`;
    let search = from;
    while (search < lower.length) {
      const idx = lower.indexOf(needle, search);
      if (idx === -1) {
        eofFrom.set(tagName, noOpenAt === undefined ? from : Math.min(noOpenAt, from));
        return -1;
      }
      const after = lower[idx + needle.length];
      if (isTagBoundary(after)) {
        return idx;
      }
      search = idx + 1;
    }
    eofFrom.set(tagName, noOpenAt === undefined ? from : Math.min(noOpenAt, from));
    return -1;
  };
}

function findTagBlocks(html, tagNames, { nested = false, attrPredicate = null } = {}) {
  const tagSet = new Set(tagNames.map((t) => t.toLowerCase()));
  const lower = html.toLowerCase();
  const findNextClose = createCloseTagFinder(lower);
  const findNextOpen = nested ? createOpenTagFinder(lower) : null;
  const blocks = [];
  let pos = 0;

  while (pos < html.length) {
    const lt = lower.indexOf('<', pos);
    if (lt === -1) break;
    let nameEnd = lt + 1;
    while (nameEnd < lower.length && isTagNameChar(lower[nameEnd])) {
      nameEnd++;
    }
    const tag = lower.slice(lt + 1, nameEnd);
    if (!tag || !tagSet.has(tag) || !isTagBoundary(lower[nameEnd])) {
      pos = lt + 1;
      continue;
    }

    const openEnd = findTagOpenEnd(html, nameEnd);
    if (openEnd === -1) break;

    const attrs = html.slice(nameEnd, openEnd);
    if (attrs.trimEnd().endsWith('/')) {
      pos = openEnd + 1;
      continue;
    }

    if (attrPredicate && !attrPredicate(attrs)) {
      pos = openEnd + 1;
      continue;
    }

    let closeStart = findNextClose(tag, openEnd + 1);
    if (closeStart === -1) {
      pos = openEnd + 1;
      continue;
    }

    if (nested && !RAW_TEXT_TAGS.has(tag)) {
      let scan = openEnd + 1;
      let depth = 1;
      while (depth > 0) {
        const nextClose = findNextClose(tag, scan);
        if (nextClose === -1) {
          closeStart = -1;
          break;
        }
        const nextOpen = findNextOpen(tag, scan);
        if (nextOpen !== -1 && nextOpen < nextClose) {
          const nestedOpenEnd = findTagOpenEnd(html, nextOpen + 1 + tag.length);
          if (nestedOpenEnd === -1) {
            closeStart = -1;
            break;
          }
          const nestedAttrs = html.slice(nextOpen + 1 + tag.length, nestedOpenEnd);
          if (!nestedAttrs.trimEnd().endsWith('/')) {
            depth++;
          }
          scan = nestedOpenEnd + 1;
        } else {
          depth--;
          closeStart = nextClose;
          const closeEndTmp = lower.indexOf('>', nextClose + 2 + tag.length);
          if (closeEndTmp === -1) {
            closeStart = -1;
            break;
          }
          scan = closeEndTmp + 1;
        }
      }
      if (closeStart === -1) {
        pos = openEnd + 1;
        continue;
      }
    }

    const closeEnd = lower.indexOf('>', closeStart + 2 + tag.length);
    if (closeEnd === -1) break;

    blocks.push({
      tag,
      attrs,
      start: lt,
      end: closeEnd + 1,
      inner: html.slice(openEnd + 1, closeStart)
    });
    pos = closeEnd + 1;
  }

  return blocks;
}

function stripTagBlocks(html, tagNames, options = {}) {
  const blocks = findTagBlocks(html, tagNames, options);
  if (blocks.length === 0) return html;
  const parts = [];
  let pos = 0;
  for (const b of blocks) {
    if (b.start >= pos) {
      parts.push(html.slice(pos, b.start), ' ');
      pos = b.end;
    }
  }
  parts.push(html.slice(pos));
  return parts.join('');
}

export function stripChromeHtml(html) {
  const noComments = stripHtmlCommentsLinear(html);
  // Strip raw-text non-nested <script>/<style> blocks first so literal "<nav>"/"<script>"
  // inside JS strings or CSS never confuses nested HTML chrome stripping.
  const noRawText = stripTagBlocks(noComments, ['script', 'style'], { nested: false });
  return stripTagBlocks(noRawText, ['noscript', 'svg', 'nav', 'header', 'footer'], {
    nested: true
  });
}

function decodeHtmlEntities(str) {
  return str
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;|&#34;/gi, '"')
    .replace(/&#39;|&#x27;|&apos;/gi, "'")
    .replace(/&rsquo;|&lsquo;/gi, "'")
    .replace(/&rdquo;|&ldquo;/gi, '"');
}

function htmlToPlainText(fragment) {
  // Linear-time tag stripping (avoids any regex issues on malformed unclosed '<')
  let out = '';
  let inTag = false;
  for (let i = 0; i < fragment.length; i++) {
    const ch = fragment[i];
    if (ch === '<') {
      inTag = true;
      out += ' ';
    } else if (ch === '>') {
      inTag = false;
      out += ' ';
    } else if (!inTag) {
      out += ch;
    }
  }
  return decodeHtmlEntities(out).replace(/\s+/g, ' ').trim();
}

function extractTitleText(rawHtml) {
  const blocks = findTagBlocks(rawHtml, ['title']);
  return blocks.length > 0 ? htmlToPlainText(blocks[0].inner) : '';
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
  const lower = rawHtml.toLowerCase();
  let pos = 0;

  while (pos < rawHtml.length) {
    const idx = lower.indexOf('<astro-island', pos);
    if (idx === -1) break;
    const openEnd = findTagOpenEnd(rawHtml, idx + 13);
    if (openEnd === -1) break;
    pos = openEnd + 1;

    const attrs = rawHtml.slice(idx + 13, openEnd);
    if (!/pricingOptions/i.test(attrs)) continue;
    const pm = attrs.match(/\bprops\s*=\s*(?:"([^"]+)"|'([^']+)')/i);
    if (!pm) continue;
    const encoded = pm[1] || pm[2] || '';
    if (!encoded) continue;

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
          const priceMatch = priceStr.match(/\$\s*(\d+(?:,\d{3})*(?:\.\d+)?)/);
          if (!priceMatch) continue;
          const val = priceMatch[1].replace(/,/g, '');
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
  return findTagBlocks(trInner, ['td', 'th']).map((b) => ({
    tag: b.tag,
    colName: extractColNameAttr(b.attrs),
    text: htmlToPlainText(b.inner)
  }));
}

function extractTableRates(htmlFragment) {
  const results = [];
  const tables = findTagBlocks(htmlFragment, ['table']);
  for (const table of tables) {
    const tableInner = table.inner;
    const headers = [];
    const theads = findTagBlocks(tableInner, ['thead']);
    if (theads.length > 0) {
      const headerRows = findTagBlocks(theads[0].inner, ['tr']);
      if (headerRows.length > 0) {
        for (const c of extractTableCells(headerRows[0].inner)) {
          headers.push(c.text || c.colName || '');
        }
      }
    }

    const tbodies = findTagBlocks(tableInner, ['tbody']);
    const bodyRegion =
      tbodies.length > 0
        ? tbodies.map((b) => b.inner).join(' ')
        : stripTagBlocks(tableInner, ['thead']);
    const rows = findTagBlocks(bodyRegion, ['tr']);

    let rowIndex = 0;
    for (const row of rows) {
      const cells = extractTableCells(row.inner);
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

function sliceArticleRegion(plainText, articleRegion) {
  if (!articleRegion || typeof articleRegion !== 'object') return plainText;
  let sliced = plainText;
  if (typeof articleRegion.startMarker === 'string' && articleRegion.startMarker.trim()) {
    const startIdx = sliced.toLowerCase().indexOf(articleRegion.startMarker.toLowerCase());
    if (startIdx >= 0) {
      sliced = sliced.slice(startIdx);
    }
  }
  if (Array.isArray(articleRegion.endMarkers) && articleRegion.endMarkers.length > 0) {
    const lowerSliced = sliced.toLowerCase();
    let earliestEnd = -1;
    for (const marker of articleRegion.endMarkers) {
      if (typeof marker !== 'string' || !marker.trim()) continue;
      const idx = lowerSliced.indexOf(marker.toLowerCase());
      if (idx > 0 && (earliestEnd === -1 || idx < earliestEnd)) {
        earliestEnd = idx;
      }
    }
    if (earliestEnd > 0) {
      sliced = sliced.slice(0, earliestEnd);
    }
  }
  return sliced.trim();
}

function extractPolicyDocText(strippedHtml, articleRegion = null) {
  // Strip <aside> sidebars/callouts inside <main>/<body>
  const noAside = stripTagBlocks(strippedHtml, ['aside'], { nested: true });

  // Prefer the largest substantial <article> first (avoids <main> sidebars like BS_API_DOCS
  // while skipping tiny widget <article> tags like GF_METRICS_DOCS's 40-char Assistant card).
  let chosenText = '';
  const articles = findTagBlocks(noAside, ['article'], { nested: true });
  for (const a of articles) {
    const t = htmlToPlainText(a.inner);
    if (t.length >= 200 && t.length > chosenText.length) {
      chosenText = t;
    }
  }

  if (!chosenText) {
    const mains = findTagBlocks(noAside, ['main'], { nested: true });
    for (const m of mains) {
      const t = htmlToPlainText(m.inner);
      if (t.length >= 200 && t.length > chosenText.length) {
        chosenText = t;
      }
    }
  }

  if (!chosenText) {
    const bodies = findTagBlocks(noAside, ['body']);
    chosenText = bodies.length > 0 ? htmlToPlainText(bodies[0].inner) : htmlToPlainText(noAside);
  }

  const regional = sliceArticleRegion(chosenText, articleRegion);
  return regional.replace(RELATIVE_UPDATED_RE, ' ').replace(/\s+/g, ' ').trim();
}

function classifyJsonError(canonical) {
  for (const pat of JSON_CHALLENGE_PATTERNS) {
    if (pat.test(canonical)) {
      return { ok: false, reason: 'challenge_or_login_wall' };
    }
  }
  return { ok: false, reason: 'json_error_response' };
}

function isJsonErrorObject(obj) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return false;
  if ('error' in obj && obj.error !== null && obj.error !== false && obj.error !== undefined) return true;
  if ('errors' in obj && obj.errors !== null && obj.errors !== false && (!Array.isArray(obj.errors) || obj.errors.length > 0)) {
    return true;
  }
  if (obj.success === false || obj.ok === false) return true;
  if (typeof obj.code === 'number' && obj.code >= 400) return true;
  if (typeof obj.status === 'number' && obj.status >= 400) return true;
  if (typeof obj.status === 'string' && /^(?:error|fail|failed|denied|blocked|unauthorized|forbidden)$/i.test(obj.status)) {
    return true;
  }
  if (
    (typeof obj.message === 'string' || typeof obj.msg === 'string') &&
    !('data' in obj) &&
    !('prices' in obj) &&
    !('items' in obj)
  ) {
    return true;
  }
  return false;
}

function hasPricingFields(obj) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return false;
  const checkContainer = (c) => {
    if (!c || typeof c !== 'object' || Array.isArray(c)) return false;
    for (const [k, v] of Object.entries(c)) {
      if (/(?:price|rate|cost|amount)/i.test(k) && (typeof v === 'number' || typeof v === 'string')) {
        return true;
      }
    }
    return false;
  };
  return checkContainer(obj) || checkContainer(obj.attributes);
}

function validateJsonPricingPayload(raw) {
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { ok: false, reason: 'invalid_json' };
  }

  if (!parsed || typeof parsed !== 'object') {
    return { ok: false, reason: 'invalid_json_payload' };
  }

  const canonical = JSON.stringify(parsed);

  if (Array.isArray(parsed)) {
    if (parsed.length === 0) {
      return { ok: false, reason: 'empty_json_payload' };
    }
    if (parsed.some((item) => isJsonErrorObject(item))) {
      return classifyJsonError(canonical);
    }
    if (!parsed.some((item) => hasPricingFields(item))) {
      return { ok: false, reason: 'invalid_json_pricing_payload' };
    }
  } else {
    if (isJsonErrorObject(parsed)) {
      return classifyJsonError(canonical);
    }

    if ('data' in parsed) {
      if (!Array.isArray(parsed.data) || parsed.data.length === 0) {
        return { ok: false, reason: 'empty_json_payload' };
      }
      if (parsed.data.some((item) => isJsonErrorObject(item))) {
        return classifyJsonError(canonical);
      }
      if (!parsed.data.some((item) => hasPricingFields(item))) {
        return { ok: false, reason: 'invalid_json_pricing_payload' };
      }
    } else {
      if (Object.keys(parsed).length === 0) {
        return { ok: false, reason: 'empty_json_payload' };
      }
      if (canonical.length < SHORT_CHALLENGE_TEXT_MAX) {
        for (const pat of JSON_CHALLENGE_PATTERNS) {
          if (pat.test(canonical)) {
            return { ok: false, reason: 'challenge_or_login_wall' };
          }
        }
      }
      const listField = Array.isArray(parsed.prices)
        ? parsed.prices
        : Array.isArray(parsed.items)
          ? parsed.items
          : null;
      if (listField) {
        if (listField.length === 0) return { ok: false, reason: 'empty_json_payload' };
        if (listField.some((item) => isJsonErrorObject(item))) return classifyJsonError(canonical);
        if (!listField.some((item) => hasPricingFields(item))) {
          return { ok: false, reason: 'invalid_json_pricing_payload' };
        }
      } else if (!hasPricingFields(parsed)) {
        return { ok: false, reason: 'invalid_json_pricing_payload' };
      }
    }
  }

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
}

export function extractStructuralSnapshot(body, contentType = 'text/html', options = {}) {
  const raw = String(body || '');
  if (!raw.trim()) {
    return { ok: false, reason: 'empty_body' };
  }

  const mode = options.mode || 'pricing';
  const anchors = Array.isArray(options.anchors) ? options.anchors : [];
  const articleRegion = options.articleRegion || null;

  // Handle JSON API responses (e.g., Better Stack public pricing API) with error/challenge guard
  if (/application\/json/i.test(contentType) || raw.trim().startsWith('{') || raw.trim().startsWith('[')) {
    return validateJsonPricingPayload(raw);
  }

  const stripped = stripChromeHtml(raw);
  const titleText = extractTitleText(raw);
  const fullPlainText = htmlToPlainText(stripped);

  // Run challenge/login-wall detection ONLY on <title> + stripped plain text (never raw HTML scripts/attrs)
  if (isChallengeOrLoginWall(titleText, fullPlainText)) {
    return { ok: false, reason: 'challenge_or_login_wall' };
  }

  // Policy/billing-mechanics/formula/API docs: normalize primary article text & verify required anchors
  if (mode === 'policy_doc') {
    const docText = extractPolicyDocText(stripped, articleRegion);
    if (docText.length < 80) {
      return { ok: false, reason: 'empty_policy_doc' };
    }
    if (anchors.length > 0) {
      const lowerDoc = docText.toLowerCase();
      const missingAnchors = anchors.filter((a) => !lowerDoc.includes(String(a).toLowerCase()));
      if (missingAnchors.length > 0) {
        return {
          ok: false,
          mode: 'policy_doc',
          reason: 'missing_policy_anchors',
          missingAnchors,
          matchedAnchorsCount: anchors.length - missingAnchors.length,
          totalAnchors: anchors.length,
          structuralDigest: sha256(docText)
        };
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
  const delBlocks = findTagBlocks(stripped, ['del', 's']);
  let withoutDel = stripped;
  if (delBlocks.length > 0) {
    const parts = [];
    let pos = 0;
    for (const b of delBlocks) {
      const t = htmlToPlainText(b.inner);
      if (t) struckRates.push(t);
      if (b.start >= pos) {
        parts.push(stripped.slice(pos, b.start), ' ');
        pos = b.end;
      }
    }
    parts.push(stripped.slice(pos));
    withoutDel = parts.join('');
  }

  // Extract footnotes (<aside>, <small>, <p>, <div> with data-footnote or class="...footnote...")
  const footnotes = [];
  const fnAttrRe = /(?:data-footnote|class\s*=\s*["'][^"']*footnote[^"']*["'])/i;
  const fnBlocks = findTagBlocks(withoutDel, ['aside', 'small', 'p', 'div'], {
    nested: true,
    attrPredicate: (attrs) => fnAttrRe.test(attrs)
  });
  let mainNoFootnotes = withoutDel;
  if (fnBlocks.length > 0) {
    const parts = [];
    let pos = 0;
    for (const b of fnBlocks) {
      const t = htmlToPlainText(b.inner);
      if (t) footnotes.push(t);
      if (b.start >= pos) {
        parts.push(withoutDel.slice(pos, b.start), ' ');
        pos = b.end;
      }
    }
    parts.push(withoutDel.slice(pos));
    mainNoFootnotes = parts.join('');
  }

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

async function readBodyBounded(res, maxBytes) {
  const clHeader = res.headers?.get?.('content-length');
  if (clHeader !== null && clHeader !== undefined && clHeader !== '') {
    const declared = Number(clHeader);
    if (Number.isFinite(declared) && declared > maxBytes) {
      await res.body?.cancel?.('response_too_large').catch(() => {});
      return { tooLarge: true, bytes: declared, buffer: null };
    }
  }

  if (res.body && typeof res.body.getReader === 'function') {
    const reader = res.body.getReader();
    const chunks = [];
    let totalBytes = 0;
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (!value || value.byteLength === 0) continue;
        totalBytes += value.byteLength;
        if (totalBytes > maxBytes) {
          await reader.cancel('response_too_large').catch(() => {});
          return { tooLarge: true, bytes: totalBytes, buffer: null };
        }
        chunks.push(Buffer.from(value.buffer, value.byteOffset, value.byteLength));
      }
    } finally {
      reader.releaseLock();
    }
    return { tooLarge: false, bytes: totalBytes, buffer: Buffer.concat(chunks, totalBytes) };
  }

  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.byteLength > maxBytes) {
    return { tooLarge: true, bytes: buf.byteLength, buffer: null };
  }
  return { tooLarge: false, bytes: buf.byteLength, buffer: buf };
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

    // 200 OK — stream-bounded body read inside per-source try/catch so mid-body resets/timeouts
    // never abort remaining sources or drop state persistence.
    let bodyRead;
    try {
      bodyRead = await readBodyBounded(res, MAX_BODY_BYTES);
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

    if (bodyRead.tooLarge) {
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

    const bodyText = bodyRead.buffer.toString('utf8');
    const contentType = res.headers.get('content-type') || 'text/html';
    const snap = extractStructuralSnapshot(bodyText, contentType, {
      mode: src.mode || 'pricing',
      anchors: src.anchors,
      articleRegion: src.articleRegion
    });

    if (!snap.ok) {
      // Policy doc anchor-breaking edit on an existing baseline where other vendor anchors
      // still match (e.g. "50% premium" -> "75% premium" or "two months in a row" -> "one month"):
      // alert via pending_review with missingAnchors rather than silent quarantine.
      if (
        snap.reason === 'missing_policy_anchors' &&
        Boolean(entry.structuralDigest) &&
        snap.matchedAnchorsCount > 0
      ) {
        const dedupKey = `${src.id}|policy_anchor|${entry.structuralDigest}|${snap.structuralDigest}`;
        const seenKeys = new Set(entry.dedupKeys || []);
        entry.pendingPolicyDigest = snap.structuralDigest;
        if (seenKeys.has(dedupKey)) {
          nextState[src.id] = entry;
          results.push({
            id: src.id,
            httpStatus: 200,
            status: 'duplicate_suppressed',
            reason: 'policy_anchor_changed',
            missingAnchors: snap.missingAnchors,
            dedupKey,
            freezeComparison: Boolean(entry.freezeComparison),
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
          status: 'pending_review',
          reason: 'policy_anchor_changed',
          missingAnchors: snap.missingAnchors,
          dedupKey,
          oldDigest: entry.structuralDigest,
          newDigest: snap.structuralDigest,
          freezeComparison: Boolean(entry.freezeComparison),
          liveRatesPreserved: true,
          alert: true
        });
        continue;
      }

      entry.inIncident = true;
      entry.lastQuarantineReason = snap.reason;
      nextState[src.id] = entry;
      const quarantinedResult = {
        id: src.id,
        httpStatus: 200,
        status: 'quarantined',
        reason: snap.reason,
        freezeComparison: true,
        liveRatesPreserved: true
      };
      if (snap.reason === 'missing_policy_anchors') {
        quarantinedResult.missingAnchors = snap.missingAnchors;
        quarantinedResult.alert = true;
      }
      results.push(quarantinedResult);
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

    // Policy/mechanics doc changed -> pending_review (alert: true, do NOT advance ETag,
    // and do NOT trigger irreversible pricing freezeComparison: true).
    if (snap.mode === 'policy_doc') {
      const dedupKey = `${src.id}|policy|${entry.structuralDigest}|${snap.structuralDigest}`;
      const seenKeys = new Set(entry.dedupKeys || []);
      entry.pendingPolicyDigest = snap.structuralDigest;
      if (seenKeys.has(dedupKey)) {
        nextState[src.id] = entry;
        results.push({
          id: src.id,
          httpStatus: 200,
          status: 'duplicate_suppressed',
          reason: 'policy_doc_changed',
          dedupKey,
          freezeComparison: Boolean(entry.freezeComparison),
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
        status: 'pending_review',
        reason: 'policy_doc_changed',
        dedupKey,
        oldDigest: entry.structuralDigest,
        newDigest: snap.structuralDigest,
        freezeComparison: Boolean(entry.freezeComparison),
        liveRatesPreserved: true,
        alert: true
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

function enrichSourceConfig(src) {
  const defaults = POLICY_DOC_CONFIGS[src.id];
  if (!defaults) {
    return { ...src, mode: src.mode || 'pricing' };
  }
  return {
    ...src,
    mode: src.mode || defaults.mode,
    anchors: src.anchors ?? defaults.anchors,
    articleRegion: src.articleRegion !== undefined ? src.articleRegion : defaults.articleRegion
  };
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
    sources = JSON.parse(readFileSync(manifestPath, 'utf8')).map(enrichSourceConfig);
  } else {
    const schema = assertValidPricingSchema(JSON.parse(readFileSync(schemaPath, 'utf8')));
    sources = Object.entries(schema.sources).map(([id, src]) =>
      enrichSourceConfig({
        id,
        vendor: src.vendor,
        url: src.url
      })
    );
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
