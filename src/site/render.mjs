// Shared, dependency-free HTML/SVG renderers for OverageIndex.
// scripts/build.mjs (static HTML) and src/site/app.mjs (in-browser updates) both call these,
// so the no-JS page and the live page always draw the same markup and the same geometry.
// Visual values are expressed only through SVG attributes and class names (strict style-src 'self').

// Same {token} interpolation as i18n/format.mjs, inlined so this file resolves from both src/ and dist/.
const fmt = (template, vars) =>
  String(template).replace(/\{(\w+)\}/g, (m, k) => (Object.hasOwn(vars, k) ? String(vars[k]) : m));

export const BAR_W = 640;
export const GF_W = 540;
export const GF_MAX_SERIES = 50000;

export function esc(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Keep numeric+unit pairs bound across line wraps in HTML/DOM prose while leaving raw dicts,
// Markdown, CLI, MCP, and JSON-LD exports pure plain text.
const NUMERIC_UNIT_RE =
  /(?<![$\w.,\u202f-])(\d+(?:[.,\u202f]\d+)*(?:[kM])?) (GB(?:-hours)?|MB|KB|TB|PB|B(?![A-Za-z])|Go|Ko|Mo|To|octets?|bytes?|ms|days?|hours?|mins?|minutes?|secs?|seconds?|months?|mo(?![A-Za-z])|lines?|events?|seats?|users?|series|Tage?n?|Stunden?|Sekunden?|Monate?n?|Zeilen?|d[ií]as?|horas?|segundos?|meses?|l[ií]neas?|jours?|heures?|secondes?|mois|lignes?|%|天|小时|小時|秒|分钟|分鐘|倍|人|席|个|個|条(?!数)|條(?!數)|万条?|萬條?|亿条?|億條?|日(?:間)?|時間|分|件|行|名|(?:초|분|시간|일|건|명|줄|배)(?![가-힣]))(?![A-Za-z0-9\u00C0-\u024F])/g;

export function bindUnits(str) {
  return String(str).replace(NUMERIC_UNIT_RE, '$1\u00A0$2');
}

export function escText(str) {
  return esc(str).replace(NUMERIC_UNIT_RE, '$1&nbsp;$2');
}

// The dictionaries carry a leading text triangle on disclosure labels; the redesign draws a
// real, rotating chevron in CSS instead.
export function bare(label) {
  return String(label).replace(/^▸\s*/, '');
}

// Digit grouping for counts (GB, lines, series). USD amounts keep list-price notation ($1,084.00).
export function num(dict, text) {
  const s = String(text);
  if (dict.meta.htmlLang.startsWith('de')) return s.replace(/[.,]/g, (c) => (c === ',' ? '.' : ','));
  if (dict.meta.htmlLang.startsWith('fr')) return s.replace(/[.,]/g, (c) => (c === ',' ? '\u202f' : ','));
  return s;
}

const n0 = (dict, rat) => num(dict, rat.formatNumber(0));
const label = (text) => ` data-label="${esc(text)}"`;

function hatch(id, { ground = '#FCFBF8', step = 5, stroke = 3 } = {}) {
  return `<pattern id="${id}" width="${step}" height="${step}" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="${step}" height="${step}" fill="${ground}"></rect><line x1="0" y1="0" x2="0" y2="${step}" stroke="#B92B1E" stroke-width="${stroke * 2}"></line></pattern>`;
}

/* ---------- Verdict: two bills on one shared scale ---------- */

export function verdictGeometry(ddSync, ddPay) {
  const sync = Number(ddSync.delta.toFixed(2));
  const ovg = ddSync.indexOverageDelta ? Number(ddSync.indexOverageDelta.toFixed(2)) : 0;
  const pay = Number(ddPay.delta.toFixed(2));
  const max = Math.max(sync, pay, 1);
  const px = (v) => (v > 0 ? Math.max(6, Math.round((v / max) * BAR_W)) : 0);
  const syncIng = px(Math.max(0, sync - ovg));
  const syncOvg = ovg > 0 ? Math.max(0, Math.min(BAR_W - syncIng, Math.round((ovg / max) * BAR_W))) : 0;
  return { syncIng, syncOvg, payIng: px(pay) };
}

export function verdictRatio(ddSync, ddPay) {
  return ddPay.delta.isZero() ? '1.0×' : `${ddSync.delta.div(ddPay.delta).toFixed(1)}×`;
}

export function ratioSize(text) {
  return text.length <= 5 ? 'm' : text.length <= 7 ? 's' : 'xs';
}

export function verdictBars(which, g) {
  const track = `<line x1="0" y1="27.5" x2="${BAR_W}" y2="27.5" class="bar-track"></line>`;
  if (which === 'sync') {
    return `<svg class="vbox-svg" viewBox="0 0 ${BAR_W} 28" aria-hidden="true"><defs>${hatch('hatch-vermilion')}</defs>${track}<rect id="vbox-bar-sync-ing" class="bar-ink" x="0" y="0" width="${g.syncIng}" height="28"></rect><rect id="vbox-bar-sync-ovg" class="bar-over" x="${g.syncIng}" y="0" width="${g.syncOvg}" height="28" fill="url(#hatch-vermilion)"></rect></svg>`;
  }
  return `<svg class="vbox-svg" viewBox="0 0 ${BAR_W} 28" aria-hidden="true">${track}<rect id="vbox-bar-pay-ing" class="bar-ink" x="0" y="0" width="${g.payIng}" height="28"></rect></svg>`;
}

/* ---------- Main 30-day comparison ---------- */

export function ledgerRows({ sim, dict, sources }) {
  const L = dict.ledger;
  const exp = sim.expanded;
  const maxDelta = Math.max(
    ...sim.rows.map((r) => (r.delta !== null ? Math.abs(Number(r.delta.toFixed(2))) : 0)),
    1
  );
  const W = 240;

  const sub = (row, phase) => {
    const e = exp[phase];
    const bill = row[phase];
    if (row.vendor === 'Datadog') return `${n0(dict, e.ingestedGB)} GB / ${n0(dict, e.indexedM)}M`;
    if (row.vendor === 'OpenObserve') {
      return e.queryGB === null
        ? fmt(L.ingestPrefix, { amount: bill.lines[0].amount.formatUSD() })
        : `Q = ${n0(dict, e.queryGB)} GB`;
    }
    return bill.floorApplied ? L.floorActive : `${n0(dict, e.ingestedGB)} GB × $0.40`;
  };

  return sim.rows
    .map((row) => {
      const key = row.vendor === 'Datadog' ? 'dd' : row.vendor === 'OpenObserve' ? 'oo' : 'sz';
      const amount = (phase, id = '') =>
        `<div class="${row[phase].total !== null ? 'amt-ink' : 'amt-refused'}"${id}>${escText(row[phase].total !== null ? row[phase].total.formatUSD() : L.totalRefused)}</div><div class="amt-sub">${escText(sub(row, phase))}</div>`;

      let delta;
      if (row.delta === null) {
        const ing = row.incident.lines[0].amount.sub(row.baseline.lines[0].amount);
        delta = `<span class="amt-refused" id="val-${key}-delta">${escText(L.refusedQUnknown)}</span><div class="delta-caption">${escText(fmt(L.ingestDeltaOnly, { amount: ing.formatUSD({ signed: true }) }))}</div>`;
      } else {
        const val = Number(row.delta.toFixed(2));
        const ovg = row.indexOverageDelta ? Number(row.indexOverageDelta.toFixed(2)) : 0;
        const over = ovg > 0.001;
        const total = Math.round((Math.abs(val) / maxDelta) * W);
        const ing = Math.max(0, val - ovg);
        const ingW = over ? Math.max(ing > 0 ? 4 : 0, Math.round((ing / maxDelta) * W)) : total;
        const ovgW = over ? Math.max(0, total - ingW) : 0;
        const caption = over
          ? fmt(L.captionOverage, { amount: row.indexOverageDelta.formatUSD() })
          : row.vendor === 'Datadog' && val > 0
            ? L.captionDdIngestOnly
            : val > 0
              ? L.captionLinearIngest
              : row.vendor === 'SigNoz' && row.incident.floorApplied
                ? L.captionFloorAbsorbed
                : L.captionNoSpike;
        delta = `<span class="delta-num${over ? ' is-vermilion' : ''}" id="val-${key}-delta">${esc(row.delta.formatUSD({ signed: true }))}</span><svg class="delta-svg" viewBox="0 0 ${W} 10" aria-hidden="true"><line x1="0" y1="9.5" x2="${W}" y2="9.5" class="bar-track"></line><rect class="bar-ink" x="0" y="0" width="${ingW}" height="10"></rect>${ovgW > 0 ? `<rect class="bar-over" x="${ingW}" y="0" width="${ovgW}" height="10" fill="url(#hatch-vermilion)"></rect>` : ''}</svg><div class="delta-caption${over ? ' is-red' : ''}">${escText(caption)}</div>`;
      }

      const lines = row.incident.lines
        .map((l) => {
          const name = (L.lineLabels && L.lineLabels[`${row.planId}:${l.id}`]) || l.label;
          return `<div>${escText(name)}: ${escText(l.missing ? L.unknownRefused : l.formulaText)} = <strong>${esc(l.missing ? L.unknownRefused : l.amount.formatUSD())}</strong></div>`;
        })
        .join('');
      const refs = [...new Set([...row.incident.refs, ...row.incident.lines.flatMap((l) => l.refs)])];
      const basis = (L.planContractBasis && L.planContractBasis[row.planId]) || row.contractBasis;
      const status = (dict.statusLabels && dict.statusLabels[row.status]) || row.status;

      return `<tr data-vendor="${esc(row.vendor)}">
        <td class="col-vendor">
          <div class="v-head"><span class="v-name">${esc(row.displayName)}</span><span class="status-mark" data-status="${esc(row.status)}">${esc(status)}</span></div>
          <div class="v-sub">${escText(basis)}</div>
          <details class="formula-toggle" data-key="${key}">
            <summary>${escText(bare(L.formulaToggle))}</summary>
            <div class="formula-note">${lines}<div>${escText(L.totalLabel)}: ${escText(row.incident.total === null ? L.totalRefused : row.incident.totalFormulaText)}</div><ul>${sources(refs)}</ul></div>
          </details>
        </td>
        <td class="col-base num"${label(L.colBase)}>${amount('baseline')}</td>
        <td class="col-inc num"${label(L.colInc)}>${amount('incident', ` id="val-${key}-inc"`)}</td>
        <td class="col-delta"${label(L.colDelta)}>${delta}</td>
      </tr>`;
    })
    .join('');
}

/* ---------- Reference tables ---------- */

// cols: [{ text, num }]; rows: [{ cls, cells: [{ html, cls }] }]
export function refTable(cols, rows, cls = 'ref-table') {
  const head = cols.map((c) => `<th${c.num ? ' class="num"' : ''}>${escText(c.text)}</th>`).join('');
  const body = rows
    .map(
      (r) =>
        `<tr${r.cls ? ` class="${r.cls}"` : ''}>${r.cells
          .map((c, i) => {
            const k = [cols[i].num ? 'num' : '', c.cls || ''].filter(Boolean).join(' ');
            return `<td${k ? ` class="${k}"` : ''}${label(cols[i].text)}>${c.html}</td>`;
          })
          .join('')}</tr>`
    )
    .join('');
  return `<table class="${cls}"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>`;
}

export function crossoverTable(cross, dict, selectedQ) {
  const C = dict.crossover;
  return refTable(
    [
      { text: C.colQueryScan },
      { text: C.colOO, num: true },
      { text: C.colDd, num: true },
      { text: C.colDiff, num: true },
      { text: C.colSzRef, num: true }
    ],
    cross.points.map((p) => {
      const higher = !p.diffVsDatadog.isZero() && !p.diffVsDatadog.isNegative();
      return {
        cls: String(selectedQ) === p.queryGB.toFixed(0) ? 'is-cross' : '',
        cells: [
          { html: `${esc(n0(dict, p.queryGB))}&nbsp;GB`, cls: 'row-key' },
          { html: esc(p.openObserve.total.formatUSD()) },
          { html: esc(p.datadogOnDemand.total.formatUSD()) },
          { html: esc(p.diffVsDatadog.formatUSD({ signed: true })), cls: higher ? 'is-red' : '' },
          { html: esc(p.signozStandalone.total.formatUSD()) }
        ]
      };
    })
  );
}

export function recommitTable(points, dict, commit) {
  const D = dict.drawers;
  return refTable(
    [
      { text: D.colIndexedEvents },
      { text: D.colDdRecommit, num: true },
      { text: D.colSzStandalone, num: true },
      { text: fmt(D.colDdLocked, { commit }), num: true }
    ],
    points.map((r) => ({
      cells: [
        {
          html: `${esc(n0(dict, r.indexedM))}M <span class="cell-aside">${escText(fmt(D.bPerEvt, { bytes: n0(dict, r.ingestedGB.mul(1000).div(r.indexedM)) }))}</span>`,
          cls: 'row-key'
        },
        { html: esc(r.datadogRecommit.total.formatUSD()) },
        { html: esc(r.signozStandalone.total.formatUSD()) },
        { html: esc(r.datadogLocked.total.formatUSD()) }
      ]
    }))
  );
}

export function betterStackTable(res, dict) {
  const B = dict.betterStack;
  return refTable(
    [
      { text: B.colRegion },
      { text: B.colIngestRate, num: true },
      { text: B.colBillable, num: true },
      { text: B.colIngestFee, num: true },
      { text: B.colRetentionList, num: true },
      { text: B.colRetentionFee, num: true },
      { text: B.colTotal30d, num: true }
    ],
    res.regions.map((r) => ({
      cells: [
        { html: `${esc((B.regions && B.regions[r.code]) || r.label)} (${esc(r.code)})`, cls: 'row-key' },
        { html: `${esc(r.ingestRate.formatUSD())} / GB` },
        { html: `${esc(num(dict, r.billableIngestGB.formatNumber(2)))}&nbsp;GB` },
        { html: `<strong>${esc(r.ingestUSD.formatUSD())}</strong>` },
        { html: `${esc(r.retentionRate.formatUSD())} ${esc(B.gbMoUnit)}` },
        { html: esc(B.unverifiedRefused), cls: 'cell-refused' },
        { html: esc(B.unverifiedRefused), cls: 'cell-refused' }
      ]
    }))
  );
}

/* ---------- Crossover chart (OpenObserve vs. Datadog on-demand) ---------- */

export function crossoverChart(dict, variant) {
  const C = dict.crossover;
  const wide = variant === 'wide';
  const f = wide
    ? { w: 1120, h: 372, x0: 64, x1: 1112, y0: 316, y1: 36, id: 'hatch-cross', tick: 28, gap: 14 }
    : { w: 360, h: 316, x0: 41, x1: 356, y0: 268, y1: 40, id: 'hatch-cross-m', tick: 22, gap: 9 };
  const X = (q) => +(f.x0 + (q / 7500) * (f.x1 - f.x0)).toFixed(1);
  const Y = (usd) => +(f.y0 - ((usd - 200) / 100) * (f.y0 - f.y1)).toFixed(1);
  const gb = (q) => num(dict, String(q).replace(/\B(?=(\d{3})+$)/g, ','));
  const ticks = wide ? [0, 1500, 3000, 4500, 6000, 7500] : [0, 1500, 3000, 4500, 7500];

  const grid = [225, 250, 275, 300]
    .map((v) => `<line x1="${f.x0}" y1="${Y(v)}" x2="${f.x1}" y2="${Y(v)}" class="svg-grid"></line>`)
    .join('');
  const yLabels = [200, 225, 250, 275, 300]
    .map((v) => `<text x="${f.x0 - (wide ? 14 : 6)}" y="${Y(v) + 4}" text-anchor="end" class="svg-lbl">$${v}</text>`)
    .join('');
  const xLabels = ticks
    .map((q) => {
      const anchor = q === 0 ? 'start' : q === 7500 ? 'end' : 'middle';
      const unit = q !== 0 && (wide || q === 7500) ? ' GB' : '';
      return `<text x="${X(q)}" y="${f.y0 + f.tick}" text-anchor="${anchor}" class="${q === 4500 ? 'svg-lbl-strong' : 'svg-lbl'}">${gb(q)}${unit}</text>`;
    })
    .join('');
  const points = wide
    ? `<circle cx="${X(3000)}" cy="${Y(240)}" r="4" class="pt-ink"></circle><text x="${X(3000) + 14}" y="${Y(240) + 18}" class="svg-lbl-strong">$240.00</text><circle cx="${X(6000)}" cy="${Y(270)}" r="4" class="pt-red"></circle><text x="${X(6000) - 12}" y="${Y(270) - 12}" text-anchor="end" class="svg-lbl-red">$270.00</text>`
    : '';

  return `<svg class="crossover-svg is-${variant}" viewBox="0 0 ${f.w} ${f.h}" role="img" aria-label="${esc(C.svgAria)}">
    <defs>${hatch(f.id, { step: 7, stroke: 0.6 })}</defs>
    ${grid}
    <polygon points="${X(4500)},${Y(255)} ${X(7500)},${Y(285)} ${X(7500)},${Y(255)}" fill="url(#${f.id})"></polygon>
    <line x1="${f.x0}" y1="${f.y0}" x2="${f.x1}" y2="${f.y0}" class="svg-axis"></line>
    <line x1="${X(4500)}" y1="${Y(255)}" x2="${X(4500)}" y2="${f.y0}" class="svg-drop"></line>
    <line x1="${f.x0}" y1="${Y(255)}" x2="${f.x1}" y2="${Y(255)}" class="svg-dd"></line>
    <line x1="${f.x0}" y1="${Y(210)}" x2="${X(4500)}" y2="${Y(255)}" class="svg-oo"></line>
    <line x1="${X(4500)}" y1="${Y(255)}" x2="${X(7500)}" y2="${Y(285)}" class="svg-oo is-over"></line>
    ${points}
    <circle cx="${X(4500)}" cy="${Y(255)}" r="${wide ? 7 : 5}" class="pt-cross"></circle>
    ${yLabels}
    ${xLabels}
    <text x="${f.x0 + 8}" y="${Y(255) - f.gap + 2}" class="svg-lbl-prussian">${esc(C.svgDdLabel)}</text>
    <text x="${X(wide ? 900 : 1500) + 8}" y="${Y(wide ? 219 : 225) + (wide ? 26 : 24)}" class="svg-lbl-strong">${esc(C.colOO)}</text>
    ${wide ? `<text x="${X(4500) + 16}" y="${Y(255) + 30}" class="svg-lbl-strong">${esc(C.svgCrossLabel)}</text>` : ''}
    <text x="${f.x1}" y="${Y(285) - (wide ? 16 : 12)}" text-anchor="end" class="svg-lbl-red">${esc(C.svgSlopeLabel)}</text>
  </svg>`;
}

/* ---------- New Relic seat jump: same shared-scale grammar as the verdict ---------- */

export function newRelicChart(dict) {
  const N = dict.drills.nr;
  const max = 2520;
  const px = (usd) => Math.round((usd / max) * GF_W);
  const track = `<line x1="0" y1="21.5" x2="${GF_W}" y2="21.5" class="bar-track"></line>`;
  const ticks = [0, 500, 1000, 1500, 2000, 2500]
    .map((v) => {
      const x = v === 0 ? 0 : px(v);
      const anchor = v === 0 ? 'start' : v === 2500 ? 'end' : 'middle';
      const txt = `$${String(v).replace(/\B(?=(\d{3})+$)/g, ',')}`;
      return `<line x1="${x}" y1="22" x2="${x}" y2="27" class="svg-axis"></line><text x="${v === 2500 ? GF_W : x}" y="46" text-anchor="${anchor}" class="svg-lbl">${txt}</text>`;
    })
    .join('');
  return `<div class="plate" role="img" aria-label="${esc(N.svgAria)}">
    <p class="plate-row"><strong>${escText(N.svg5Std)}</strong><span>${escText(N.svgStdFoot)}</span></p>
    <svg class="drill-plate-svg" viewBox="0 0 ${GF_W} 22" aria-hidden="true">${track}<rect class="bar-ink" x="0" y="0" width="${px(406)}" height="22"></rect></svg>
    <p class="plate-row"><strong class="is-red">${escText(N.svgProDelta)}</strong><span>${escText(N.svg6Cap)}</span></p>
    <svg class="drill-plate-svg" viewBox="0 0 ${GF_W} 52" aria-hidden="true"><defs>${hatch('hatch-nr')}</defs>${track}<rect class="bar-ink" x="0" y="0" width="${px(406)}" height="22"></rect><rect class="bar-over" x="${px(406)}" y="0" width="${px(2094) - px(406)}" height="22" fill="url(#hatch-nr)"></rect>${ticks}</svg>
    <p class="plate-foot">${escText(N.svgProFoot)}</p>
  </div>`;
}

/* ---------- Grafana scrape multiplier ---------- */

export function grafanaFormulaText(dict, res, includedDpmPerSeries) {
  const a = num(dict, res.activeSeries.formatNumber(0));
  const d = num(dict, res.totalDpm.formatNumber(0));
  const inc = num(dict, res.includedSeries.formatNumber(0));
  const exc = num(dict, res.excessSeries.formatNumber(0));
  const base = `max(${a}, ${d} / ${includedDpmPerSeries}) − ${inc} = ${exc}`;
  return dict.meta.code === 'en' ? `${base} excess series` : base;
}

export function grafanaGeometry(billable, excess) {
  const px = (n) => Math.round((n / GF_MAX_SERIES) * GF_W);
  const cap = px(10000);
  return { cap, included: Math.min(cap, px(Math.min(billable, 10000))), excess: Math.min(GF_W - cap, px(excess)) };
}

export function grafanaChart(dict, g) {
  const G = dict.drills.gf;
  const ticks = [0, 10000, 20000, 30000, 40000, 50000]
    .map((v) => {
      const x = Math.round((v / GF_MAX_SERIES) * GF_W);
      const anchor = v === 0 ? 'start' : v === GF_MAX_SERIES ? 'end' : 'middle';
      const txt = v === 0 ? '0' : num(dict, `${v / 1000},000`);
      return `<text x="${x}" y="78" text-anchor="${anchor}" class="${v === 10000 ? 'svg-lbl-prussian' : 'svg-lbl'}">${txt}</text>`;
    })
    .join('');
  return `<div class="plate">
    <p class="plate-row"><strong id="gf-svg-active-lbl">${escText(fmt(G.svgBillable, { n: num(dict, '8,000') }))}</strong><span class="svg-lbl-secondary" id="gf-svg-excess-lbl">${escText(G.svgWithinFree)}</span></p>
    <svg class="drill-plate-svg" viewBox="0 0 ${GF_W} 84" role="img" aria-label="${esc(G.svgAria)}"><defs>${hatch('hatch-gf')}</defs>
      <line x1="0" y1="53.5" x2="${GF_W}" y2="53.5" class="bar-track"></line>
      <rect id="gf-svg-included" class="bar-ink" x="0" y="32" width="${g.included}" height="22"></rect>
      <rect id="gf-svg-excess" class="bar-over" x="${g.cap}" y="32" width="${g.excess}" height="22" fill="url(#hatch-gf)"></rect>
      <line x1="${g.cap}" y1="6" x2="${g.cap}" y2="60" class="svg-cap"></line>
      <text x="${g.cap + 9}" y="22" class="svg-lbl-prussian">${esc(G.svgIncluded)}</text>
      ${ticks}
    </svg>
    <p class="plate-foot">${esc(G.lblBillable)}</p>
  </div>`;
}
