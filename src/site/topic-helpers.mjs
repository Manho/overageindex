// Shared pure HTML/formatting/figure helpers for English topic pages.
// Deterministic: no filesystem, network, or clock access; zero inline style=.

import { Rat } from '../engine/decimal.mjs';
import { serializeFragment } from '../engine/fragment.mjs';
import { BAR_W, esc, escText, refTable, ratioSize } from './render.mjs';

export const usd = (r) => r.formatUSD();
export const signed = (r) => r.formatUSD({ signed: true });
export const qty = (r) => {
  const two = r.toFixed(2);
  return two.endsWith('.00') ? r.formatNumber(0) : r.formatNumber(2);
};
export const count = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
export const listOf = (items) =>
  items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;

export const pct = (part, whole) =>
  whole.isZero() ? '0.0%' : `${part.mul(Rat.from(100)).div(whole).toFixed(1)}%`;

export const timesRatio = (a, b) => (b.isZero() ? '—' : `${a.div(b).toFixed(1)}×`);

const ORDINALS = ['zeroth', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth'];
export const ordinal = (n) => ORDINALS[n] || `${n}th`;

// Exact OpenObserve On-Demand vs Datadog On-Demand (300 GB, 60M events, C=0) query-scan crossover in GB.
export function computeDdOoCrossQ(schema) {
  const ddPlan = schema.plans.find((p) => p.id === 'dd.logs.standard.monthly');
  const ooPlan = schema.plans.find((p) => p.id === 'oo.cloud.ondemand');
  const ddIngest = Rat.from(ddPlan.lines.find((l) => l.id === 'ingest').rate);
  const ddExcess = Rat.from(ddPlan.lines.find((l) => l.id === 'index').excessRate);
  const ooIngest = Rat.from(ooPlan.lines.find((l) => l.id === 'ingest').rate);
  const ooQuery = Rat.from(ooPlan.lines.find((l) => l.id === 'query').rate);
  const ddTotal = Rat.from(300).mul(ddIngest).add(Rat.from(60).mul(ddExcess));
  const ooBase = Rat.from(300).mul(ooIngest);
  const diff = ddTotal.sub(ooBase);
  return diff.isNegative() ? Rat.ZERO : diff.div(ooQuery);
}

export const fragmentFor = (schema, scenario, drills = {}) =>
  `/${serializeFragment({ ...scenario, ...drills }, { revision: schema.revision, includeDrills: Object.keys(drills).length > 0 })}`;

/* ---------- HTML primitives ---------- */

export const para = (text) => `<p>${escText(text)}</p>`;
export const prose = (...texts) => `<div class="editorial-prose">${texts.map(para).join('')}</div>`;

export const code = (text, label) =>
  `<div class="code-block"><div class="code-bar"><span class="code-label">${esc(label)}</span><div class="code-bar-actions"><span class="copy-feedback" aria-live="polite"></span><button type="button" class="code-copy-btn">Copy</button></div></div><pre class="archival-code" tabindex="0" aria-label="${esc(label)}"><code>${esc(text)}</code></pre></div>`;

export const table = (aria, cols, rows, cls = 'ref-table') =>
  `<div class="table-wrap" tabindex="0" role="region" aria-label="${esc(aria)}">${refTable(cols, rows, cls)}</div>`;

export const deepLink = (href, text, primary = false) =>
  `<a class="action-btn${primary ? ' is-espresso' : ''}" href="${esc(href)}">${esc(text)}</a>`;

export const actions = (...links) => `<div class="topic-actions">${links.join('')}</div>`;

export const external = (url, text) =>
  `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">${esc(text)}</a>`;

export const section = ({ id, title, meta = '', body }) => `
        <section class="method-section" id="${esc(id)}">
          <div class="sec-head">
            <h2>${esc(title)}</h2>${meta ? `\n            <span class="sec-meta">${esc(meta)}</span>` : ''}
          </div>
          ${body}
        </section>`;

export const scopeSection = (items) =>
  section({
    id: 'limits',
    title: 'What this page does not cover',
    body: `<ul class="topic-list">${items.map((t) => `<li>${escText(t)}</li>`).join('')}</ul>`
  });

export const relatedSection = (links) =>
  section({
    id: 'related',
    title: 'Related comparisons and guides',
    body: `<ul class="topic-list">${links
      .map((l) => `<li><a href="${esc(l.path)}">${esc(l.label)}</a> — ${escText(l.note)}</li>`)
      .join('')}</ul>`
  });

export const faqSection = (faq) =>
  section({
    id: 'faq',
    title: 'Questions',
    body: `<div class="faq-list">${faq
      .map((f) => `<div class="faq-item"><h3>${esc(f.name)}</h3><p>${esc(f.answer)}</p></div>`)
      .join('')}</div>`
  });

export const sourceSection = (schema, ids) => {
  const uniqueIds = [...new Set(ids)].filter((id) => schema.sources[id]);
  return section({
    id: 'sources',
    title: 'Official sources',
    meta: `Rate card ${schema.revision}`,
    body: `<ul class="topic-list">${uniqueIds
      .map((id) => {
        const s = schema.sources[id];
        return `<li>${external(s.url, `${s.vendor}: ${s.section}`)} (checked ${esc(s.checkedAt)}, digest <code class="topic-digest">${esc(s.contentDigest)}</code>)</li>`;
      })
      .join('')}</ul>`
  });
};

export function sheet({ schema, h1, deck, figure = '', sections }) {
  const toc = sections
    .map((html) => {
      const id = html.match(/<section class="method-section" id="([^"]+)"/)[1];
      return `<li><a href="#${id}">${html.match(/<h2>(.*?)<\/h2>/)[1]}</a></li>`;
    })
    .join('');
  return `
    <article class="topic-sheet">
    <section class="method-hero">
      <h1>${escText(h1)}</h1>
      <p>${escText(deck)}</p>
      <p class="topic-dateline">Rate card <span class="mono">${esc(schema.revision)}</span>, checked <span class="mono">${esc(schema.verifiedAt)}</span>. US direct list prices in USD, 30-day retention unless noted.</p>
    </section>
    ${figure}
    <div class="method-layout${figure ? '' : ' is-ruled'}">
      <nav class="method-toc" aria-label="On this page">
        <p class="method-toc-title">On this page</p>
        <ul>${toc}</ul>
      </nav>
      <div class="method-main">${sections.join('')}
      </div>
    </div>
    </article>`;
}

export function bar({ ink, over = 0, max, hatchId }) {
  const safeMax = Math.max(max, 1);
  const px = (v) => (v > 0 ? Math.max(5, Math.round((v / safeMax) * BAR_W)) : 0);
  const inkW = px(ink);
  const overW = over > 0 ? Math.min(BAR_W - inkW, px(over)) : 0;
  const defs =
    overW && hatchId
      ? `<defs><pattern id="${esc(hatchId)}" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="5" height="5" fill="#FCFBF8"></rect><line x1="0" y1="0" x2="0" y2="5" stroke="#B92B1E" stroke-width="6"></line></pattern></defs>`
      : '';
  const overRect =
    overW && hatchId
      ? `<rect class="bar-over" x="${inkW}" y="0" width="${overW}" height="28" fill="url(#${esc(hatchId)})"></rect>`
      : '';
  return `<svg class="topic-bar" viewBox="0 0 ${BAR_W} 28" aria-hidden="true">${defs}<line x1="0" y1="27.5" x2="${BAR_W}" y2="27.5" class="bar-track"></line><rect class="bar-ink" x="0" y="0" width="${inkW}" height="28"></rect>${overRect}</svg>`;
}

export const figureRow = ({ label, amount, red = false, barHtml, foot }) =>
  `<div class="topic-row"><p class="topic-row-label">${escText(label)}</p><p class="topic-row-num${red ? ' is-vermilion' : ''}">${esc(amount)}</p>${barHtml}<p class="topic-row-foot">${escText(foot)}</p></div>`;

export const figure = ({ kicker, ratio, rows }) => `<section class="verdict topic-figure">
      <div class="verdict-figure">
        <p class="vbox-label">${escText(kicker)}</p>
        <p class="vbox-ratio" data-size="${ratioSize(ratio)}">${esc(ratio)}</p>
      </div>
      <div class="topic-rows">${rows.join('')}</div>
    </section>`;
