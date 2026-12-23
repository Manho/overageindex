// Client-side interactive controller for OverageIndex.
// Runs 100% in memory using the identical deterministic engine as scripts/recompute.mjs.
// Zero network requests after initial asset load.

import { PRICING_SCHEMA } from './schema-data.mjs';
import {
  simulateHotLogs,
  computeNextMonthRecommit,
  computeQueryCrossover
} from './core.mjs';
import {
  evaluateNewRelicSeats,
  evaluateGrafanaDpm,
  evaluateBetterStackRegional
} from './drills.mjs';
import { serializeFragment, parseFragment } from './fragment.mjs';
import { buildMarkdownReconciliation } from './markdown.mjs';

const DEFAULT_STATE = {
  ingestedGB: '300',
  indexedM: '300',
  committedM: '300',
  queryGB: '3000',
  incidentQueryGB: '3000',
  spikeWindowHours: '0',
  spikeFactor: '1',
  spikeMode: 'baseline',
  // Drills & regional
  nrEdition: 'standard',
  nrFull: '5',
  nrCore: '0',
  gfSeries: '8000',
  gfInterval: '60',
  bsGb: '303',
  // Crossover & recommit drawers
  crossQ: '3000',
  recommitM: '30'
};

let state = { ...DEFAULT_STATE };
let lastValidSim = simulateHotLogs(PRICING_SCHEMA, state);
let isStale = false;

function $(id) {
  return document.getElementById(id);
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function showGlobalError(msg) {
  const banner = $('global-error-banner');
  if (!banner) return;
  if (!msg) {
    banner.classList.add('banner-hidden');
    banner.textContent = '';
    return;
  }
  banner.classList.remove('banner-hidden');
  banner.innerHTML = `<strong>Validation / Replay Error:</strong> ${escapeHtml(msg)}`;
}

function syncInputsFromState() {
  if ($('inp-gb')) $('inp-gb').value = state.ingestedGB ?? '';
  if ($('inp-events')) $('inp-events').value = state.indexedM ?? '';
  if ($('inp-commit')) $('inp-commit').value = state.committedM ?? '';
  if ($('inp-query')) $('inp-query').value = state.queryGB === null ? '' : (state.queryGB ?? '');
  if ($('inp-inc-query')) $('inp-inc-query').value = state.incidentQueryGB === null ? '' : (state.incidentQueryGB ?? '');
  if ($('inp-window-h')) $('inp-window-h').value = state.spikeWindowHours ?? '0';
  if ($('inp-factor')) $('inp-factor').value = state.spikeFactor ?? '1';
  if ($('inp-mode')) $('inp-mode').value = state.spikeMode ?? 'baseline';

  if ($('inp-nr-edition')) $('inp-nr-edition').value = state.nrEdition;
  if ($('inp-nr-full')) $('inp-nr-full').value = state.nrFull;
  if ($('inp-nr-core')) $('inp-nr-core').value = state.nrCore;
  if ($('inp-gf-series')) $('inp-gf-series').value = state.gfSeries;
  if ($('inp-gf-interval')) $('inp-gf-interval').value = state.gfInterval;
  if ($('inp-bs-gb')) $('inp-bs-gb').value = state.bsGb;

  // Active state on preset spike buttons
  const presets = [
    ['btn-preset-base', state.spikeMode === 'baseline'],
    ['btn-preset-24-sync', state.spikeMode === 'sync' && String(state.spikeWindowHours) === '24' && String(state.spikeFactor) === '5'],
    ['btn-preset-24-payload', state.spikeMode === 'payload' && String(state.spikeWindowHours) === '24' && String(state.spikeFactor) === '5'],
    ['btn-preset-72-sync', state.spikeMode === 'sync' && String(state.spikeWindowHours) === '72' && String(state.spikeFactor) === '5']
  ];
  for (const [id, active] of presets) {
    const el = $(id);
    if (!el) continue;
    el.classList.toggle('btn-active', active);
    el.setAttribute('aria-pressed', active ? 'true' : 'false');
  }
}

function renderSourceLinks(refIds) {
  return refIds
    .map((id) => {
      const s = PRICING_SCHEMA.sources[id];
      if (!s) return '';
      return `<li><a href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">${escapeHtml(s.vendor)}: ${escapeHtml(s.section)}</a> (Verified ${escapeHtml(s.checkedAt)})</li>`;
    })
    .join('');
}

function renderMainLedger(sim) {
  const tbody = $('main-ledger-body');
  const deltaStrip = $('delta-strip');
  const avgHint = $('avg-bytes-hint');
  if (!tbody || !deltaStrip) return;

  if (avgHint && sim.derived.avgBytesBaseline) {
    avgHint.textContent = `Derived avg: ${sim.derived.avgBytesBaseline.formatNumber(0)} B/event (baseline)${
      sim.inputs.spikeMode !== 'baseline' && sim.derived.avgBytesIncident
        ? ` -> ${sim.derived.avgBytesIncident.formatNumber(0)} B/event (incident)`
        : ''
    }`;
  } else if (avgHint) {
    avgHint.textContent = 'Derived avg: N/A (0 indexed events)';
  }

  const exp = sim.expanded;
  const ddRow = sim.rows.find((r) => r.vendor === 'Datadog');
  const isSpike = sim.inputs.spikeMode !== 'baseline' && !exp.delta.extraGB.isZero();
  deltaStrip.classList.toggle('is-spike', isSpike);

  const staleTag = isStale ? '<span class="stale-badge">STALE — RETAINING LAST VALID RESULT</span>' : '';

  if (!isSpike) {
    deltaStrip.innerHTML = `<p class="delta-headline"><strong>Baseline 30-Day Ledger</strong> — ${escapeHtml(exp.baseline.ingestedGB.formatNumber(2))} GB ingested, ${escapeHtml(exp.baseline.indexedM.formatNumber(2))}M indexed, Datadog commitment locked at ${escapeHtml(exp.baseline.committedM.formatNumber(2))}M.${staleTag}</p><span class="sheet-meta">Fixed alphabetical order · Never sorted by price</span>`;
  } else {
    const modeDesc =
      sim.inputs.spikeMode === 'sync'
        ? `${sim.inputs.spikeWindowHours.formatNumber(0)}h ${sim.inputs.spikeFactor.formatNumber(2)}x spike (events scale synchronously)`
        : `${sim.inputs.spikeWindowHours.formatNumber(0)}h ${sim.inputs.spikeFactor.formatNumber(2)}x spike (larger payload bytes only, event count fixed)`;
    const ddDeltaStr = ddRow && ddRow.delta ? ddRow.delta.formatUSD({ signed: true }) : 'N/A';
    const ovgStr =
      ddRow && ddRow.indexOverageDelta && !ddRow.indexOverageDelta.isZero()
        ? ` (including <span class="delta-figure">${escapeHtml(ddRow.indexOverageDelta.formatUSD({ signed: true }))}</span> on-demand index overage at $3.75/M)`
        : ' (zero index overage — event count remained within locked commitment)';
    deltaStrip.innerHTML = `<p class="delta-headline"><strong>${escapeHtml(modeDesc)}</strong>: +${escapeHtml(exp.delta.extraGB.formatNumber(2))} GB / +${escapeHtml(exp.delta.extraIndexedM.formatNumber(2))}M events &rarr; Datadog delta <span class="delta-figure">${escapeHtml(ddDeltaStr)}</span>${ovgStr}.${staleTag}</p><span class="sheet-meta">Commitment locked at ${escapeHtml(exp.incident.committedM.formatNumber(2))}M</span>`;
  }

  tbody.innerHTML = sim.rows
    .map((row) => {
      const baseCell =
        row.baseline.total !== null
          ? `<span class="amount-main">${escapeHtml(row.baseline.total.formatUSD())}</span>`
          : `<span class="amount-main">Refused</span><span class="amount-sub">Ingest only: ${escapeHtml(row.baseline.lines[0].amount.formatUSD())}</span>`;

      const incCell =
        row.incident.total !== null
          ? `<span class="amount-main">${escapeHtml(row.incident.total.formatUSD())}</span>`
          : `<span class="amount-main">Refused</span><span class="amount-sub">Ingest only: ${escapeHtml(row.incident.lines[0].amount.formatUSD())}</span>`;

      let deltaCell = '<span class="delta-zero">Refused</span>';
      if (row.delta !== null) {
        const isPos = !row.delta.isZero();
        const overageNote =
          row.indexOverageDelta && !row.indexOverageDelta.isZero()
            ? `<span class="amount-sub">Index overage: ${escapeHtml(row.indexOverageDelta.formatUSD({ signed: true }))}</span>`
            : '';
        deltaCell = `<span class="${isPos ? 'delta-pos' : 'delta-zero'}">${escapeHtml(row.delta.formatUSD({ signed: true }))}</span>${overageNote}`;
      } else {
        deltaCell = `<span class="delta-zero">Refused</span><span class="amount-sub">Query GB unknown</span>`;
      }

      const lineBreakdowns = row.incident.lines
        .map((l) => {
          const amt = l.missing ? 'UNKNOWN (refused)' : l.amount.formatUSD();
          return `<div>${escapeHtml(l.label)}: ${escapeHtml(l.formulaText)} = <strong>${escapeHtml(amt)}</strong></div>`;
        })
        .join('');

      const allRefs = [...new Set([...row.incident.refs, ...row.incident.lines.flatMap((l) => l.refs)])];

      return `<tr data-vendor="${escapeHtml(row.vendor)}">
        <td class="cell-vendor">
          <div class="vendor-name">${escapeHtml(row.displayName)}</div>
          <div class="vendor-basis">${escapeHtml(row.contractBasis)}</div>
          <details class="formula-details">
            <summary>Formula &amp; verified sources</summary>
            <div class="formula-box">
              ${lineBreakdowns}
              <div>Total: ${escapeHtml(row.incident.totalFormulaText)}</div>
              <ul>${renderSourceLinks(allRefs)}</ul>
            </div>
          </details>
        </td>
        <td class="num" data-label="Baseline (30d)"><div>${baseCell}</div></td>
        <td class="num" data-label="Incident Month (30d)"><div>${incCell}</div></td>
        <td class="num" data-label="Incident Delta"><div>${deltaCell}</div></td>
        <td data-label="Status"><span class="status-code status-${escapeHtml(row.status)}">${escapeHtml(row.status)}</span></td>
      </tr>`;
    })
    .join('');
}

function renderCrossoverDrawer() {
  const out = $('crossover-output');
  if (!out) return;
  const cross = computeQueryCrossover(PRICING_SCHEMA, {
    ingestedGB: '300',
    indexedM: '60',
    queryPoints: ['3000', '4500', '6000']
  });

  const rowsHtml = cross.points
    .map((p) => {
      const isSelected = String(state.crossQ) === p.queryGB.toFixed(0);
      const diffClass = !p.diffVsDatadog.isZero() && !p.diffVsDatadog.isNegative() ? 'delta-pos' : 'mono';
      return `<tr${isSelected ? ' class="row-selected"' : ''}>
        <td class="num">${escapeHtml(p.queryGB.formatNumber(0))} GB</td>
        <td class="num">${escapeHtml(p.openObserve.total.formatUSD())}</td>
        <td class="num">${escapeHtml(p.datadogOnDemand.total.formatUSD())}</td>
        <td class="num"><span class="${diffClass}">${escapeHtml(p.diffVsDatadog.formatUSD({ signed: true }))}</span></td>
        <td class="num">${escapeHtml(p.signozStandalone.total.formatUSD())}</td>
      </tr>`;
    })
    .join('');

  out.innerHTML = `<table class="kv-table">
    <thead>
      <tr>
        <th class="num">Query Scan (Q)</th>
        <th class="num">OpenObserve On-Demand</th>
        <th class="num">Datadog On-Demand (C=0)</th>
        <th class="num">OpenObserve − Datadog</th>
        <th class="num">SigNoz Teams (ref)</th>
      </tr>
    </thead>
    <tbody>${rowsHtml}</tbody>
  </table>
  <p class="muted-note">Sample: G = 300 GB, I = 60M events, C = 0 (pure on-demand). Every +1,500 GB queried shifts OpenObserve by +$15.00. Only the Datadog and OpenObserve subtotals cross at Q = 4,500 GB ($255.00); SigNoz remains $120.00.</p>`;
}

function renderRecommitDrawer() {
  const out = $('recommit-output');
  if (!out) return;
  const pts = ['29', '30', '31'].map((m) =>
    computeNextMonthRecommit(PRICING_SCHEMA, {
      ingestedGB: '300',
      indexedM: m,
      lockedCommittedM: state.committedM || '300'
    })
  );

  const rowsHtml = pts
    .map((r) => {
      const avgB = r.ingestedGB.mul(r.indexedM.isZero() ? 1 : 1000).div(r.indexedM);
      return `<tr>
        <td class="num">${escapeHtml(r.indexedM.formatNumber(0))}M (${escapeHtml(avgB.formatNumber(0))} B/evt)</td>
        <td class="num">${escapeHtml(r.datadogRecommit.total.formatUSD())}</td>
        <td class="num">${escapeHtml(r.signozStandalone.total.formatUSD())}</td>
        <td class="num">${escapeHtml(r.datadogLocked.total.formatUSD())}</td>
      </tr>`;
    })
    .join('');

  out.innerHTML = `<table class="kv-table">
    <thead>
      <tr>
        <th class="num">Indexed Events (G=300 GB)</th>
        <th class="num">Datadog Next-Month Re-Commit (C=I)</th>
        <th class="num">SigNoz Standalone</th>
        <th class="num">Datadog w/ Locked C=${escapeHtml(state.committedM || '300')}M</th>
      </tr>
    </thead>
    <tbody>${rowsHtml}</tbody>
  </table>
  <p class="muted-note">Flip point at G = 300 GB occurs at 30M events (10,000 B/event) where both equal $120.00 — only when re-contracting next month. Under a locked 300M commitment, Datadog stays at $930.00 and the flip point does not exist. SigNoz existing-account incremental note: max($49, prior + added) − max($49, prior), e.g. $40 prior + $20 added logs = +$11.00 incremental spend.</p>`;
}

function renderNewRelicDrill() {
  const out = $('nr-output');
  if (!out) return;
  const res = evaluateNewRelicSeats(PRICING_SCHEMA, {
    edition: state.nrEdition,
    fullUsers: state.nrFull,
    coreUsers: state.nrCore
  });

  if (!res.ok) {
    out.innerHTML = `<div class="drill-callout is-over-limit"><span class="status-code status-invalid">invalid</span> ${escapeHtml(res.errors.join('; '))}</div>`;
    return;
  }

  if (res.status === 'over_limit') {
    out.innerHTML = `<div class="drill-callout is-over-limit">
      <div><span class="status-code status-over_limit">over_limit</span> <strong>Standard Edition Not Applicable (${res.fullUsers} Full Users)</strong></div>
      <p class="my-8">${escapeHtml(res.message)}</p>
      <div class="btn-bar">
        <button type="button" class="btn btn-primary btn-small" id="btn-nr-switch-pro">Switch Edition to Pro (${res.fullUsers} Full Users)</button>
        <button type="button" class="btn btn-small" id="btn-nr-try-core">Compare: 5 Full + 1 Core ($455.00)</button>
      </div>
    </div>`;
    const sw = $('btn-nr-switch-pro');
    if (sw) {
      sw.addEventListener('click', () => {
        state.nrEdition = 'pro';
        syncInputsFromState();
        renderNewRelicDrill();
      });
    }
    const tc = $('btn-nr-try-core');
    if (tc) {
      tc.addEventListener('click', () => {
        state.nrEdition = 'standard';
        state.nrFull = '5';
        state.nrCore = '1';
        syncInputsFromState();
        renderNewRelicDrill();
      });
    }
    return;
  }

  if (res.edition === 'standard') {
    out.innerHTML = `<div class="drill-callout">
      <div class="drill-summary-row">
        <span>Standard Edition (${res.fullUsers} Full, ${res.coreUsers} Core)</span>
        <span class="amount-main">${escapeHtml(res.total.formatUSD())}</span>
      </div>
      <div class="muted-note mono">${escapeHtml(res.formulaText)} · Status: <span class="status-code status-reproducible">reproducible</span></div>
      <div class="muted-note">Reference (different permissions): 5 Standard Full + 1 Core = <strong class="mono">${escapeHtml(res.comparison5Full1Core.formatUSD())}</strong>. Monthly UTC peak privilege rule applies (mid-month downgrades do not refund).</div>
    </div>`;
    return;
  }

  const p = res.proOptions;
  out.innerHTML = `<div class="drill-callout">
    <div class="mb-6"><strong>Pro Edition (${res.fullUsers} Full, ${res.coreUsers} Core)</strong> — <span class="status-code status-reproducible">reproducible</span></div>
    <table class="kv-table">
      <thead><tr><th>Billing Cadence</th><th class="num">Rate / Full Seat</th><th class="num">Monthly Seats Total</th></tr></thead>
      <tbody>
        <tr><td>${escapeHtml(p.annualMonthlyEquiv.label)}</td><td class="num">${escapeHtml(p.annualMonthlyEquiv.ratePerFull.formatUSD())}</td><td class="num delta-pos">${escapeHtml(p.annualMonthlyEquiv.total.formatUSD())}</td></tr>
        <tr><td>${escapeHtml(p.monthlyBilling.label)}</td><td class="num">${escapeHtml(p.monthlyBilling.ratePerFull.formatUSD())}</td><td class="num delta-pos">${escapeHtml(p.monthlyBilling.total.formatUSD())}</td></tr>
        <tr><td>${escapeHtml(p.payAsYouGo.label)}</td><td class="num">${escapeHtml(p.payAsYouGo.ratePerFull.formatUSD())}</td><td class="num delta-pos">${escapeHtml(p.payAsYouGo.total.formatUSD())}</td></tr>
      </tbody>
    </table>
    <div class="muted-note">Reference (different permissions): 5 Standard Full + 1 Core = <strong class="mono">${escapeHtml(res.comparison5Full1Core.formatUSD())}</strong>. Seats only; excludes data ingest fees.</div>
  </div>`;
}

function renderGrafanaDrill() {
  const out = $('gf-output');
  if (!out) return;
  const res = evaluateGrafanaDpm(PRICING_SCHEMA, {
    activeSeries: state.gfSeries,
    scrapeIntervalSec: state.gfInterval
  });

  if (!res.ok) {
    out.innerHTML = `<div class="drill-callout is-over-limit"><span class="status-code status-invalid">invalid</span> ${escapeHtml(res.errors.join('; '))}</div>`;
    return;
  }

  const hasExcess = !res.excessSeries.isZero();
  out.innerHTML = `<div class="drill-callout${hasExcess ? ' is-over-limit' : ''}">
    <table class="kv-table">
      <tbody>
        <tr><th>Steady Active Series (P95)</th><td class="num">${escapeHtml(res.activeSeries.formatNumber(0))}</td></tr>
        <tr><th>Total DPM at ${escapeHtml(res.scrapeIntervalSec.formatNumber(0))}s (${escapeHtml(res.dpmPerSeries.formatNumber(2))} DPM/series)</th><td class="num">${escapeHtml(res.totalDpm.formatNumber(0))} DPM</td></tr>
        <tr><th>Billable Series = max(P95 Active, P95 DPM / 1)</th><td class="num"><strong>${escapeHtml(res.billableSeries.formatNumber(0))}</strong></td></tr>
        <tr><th>Excess Series Above 10,000 Included</th><td class="num"><span class="${hasExcess ? 'delta-pos' : 'delta-zero'}">${escapeHtml(res.excessSeries.formatNumber(0))}</span></td></tr>
        <tr><th>Illustrative First-Tier Cost ($6.50 / 1k)</th><td class="num"><span class="${hasExcess ? 'delta-pos' : 'amount-main'}">${escapeHtml(res.illustrativeFirstTierUSD.formatUSD())}</span></td></tr>
      </tbody>
    </table>
    <div class="muted-note mono">${escapeHtml(res.formulaText)} · Status: <span class="status-code status-conditional">conditional</span></div>
    <div class="muted-note">Reverting to 60s removes the excess immediately. Excludes volume tier discounts, $19.00 Pro platform fee, and query limits.</div>
  </div>`;
}

function renderBetterStackRef() {
  const out = $('bs-output');
  if (!out) return;
  const res = evaluateBetterStackRegional(PRICING_SCHEMA, { ingestedGB: state.bsGb });
  if (!res.ok) {
    out.innerHTML = `<div class="drill-callout is-over-limit"><span class="status-code status-invalid">invalid</span> ${escapeHtml(res.errors.join('; '))}</div>`;
    return;
  }

  const rowsHtml = res.regions
    .map(
      (r) => `<tr>
      <td>${escapeHtml(r.label)} (${escapeHtml(r.code)})</td>
      <td class="num" data-label="Ingest Rate">${escapeHtml(r.ingestRate.formatUSD())}/GB</td>
      <td class="num" data-label="Billable Ingest">${escapeHtml(r.billableIngestGB.formatNumber(2))} GB</td>
      <td class="num" data-label="Ingest Subtotal"><strong>${escapeHtml(r.ingestUSD.formatUSD())}</strong></td>
      <td class="num" data-label="Retention List">${escapeHtml(r.retentionRate.formatUSD())}/GB-mo</td>
      <td data-label="Retention Fee"><span class="status-code status-partial_only">Unverified</span></td>
      <td data-label="30-Day Total"><span class="status-code status-partial_only">Unverified</span></td>
    </tr>`
    )
    .join('');

  out.innerHTML = `<table class="ledger-table">
    <thead>
      <tr>
        <th>Region</th>
        <th class="num">Ingest Rate</th>
        <th class="num">Billable GB (after 3 GB free)</th>
        <th class="num">Ingest Subtotal</th>
        <th class="num">Retention Rate</th>
        <th>Retention Fee</th>
        <th>30-Day Total</th>
      </tr>
    </thead>
    <tbody>${rowsHtml}</tbody>
  </table>
  <p class="muted-note">${escapeHtml(res.unverifiedNote)} Free tier allowance: ${escapeHtml(res.freeIngestGB.formatNumber(0))} GB ingest and ${res.freeRetentionDays} days retention (single region, unconsumed allowance).</p>`;
}

function recomputeAndRender() {
  const sim = simulateHotLogs(PRICING_SCHEMA, state);
  if (!sim.ok) {
    isStale = true;
    showGlobalError(sim.errors.join('; ') + ' — Retaining last valid ledger marked Stale.');
    if (lastValidSim) renderMainLedger(lastValidSim);
    return;
  }
  isStale = false;
  lastValidSim = sim;
  showGlobalError('');
  renderMainLedger(sim);
  renderCrossoverDrawer();
  renderRecommitDrawer();

  // Refresh open share/markdown previews if visible
  if ($('share-panel') && !$('share-panel').classList.contains('banner-hidden')) {
    updateSharePreview();
  }
  if ($('markdown-panel') && !$('markdown-panel').classList.contains('banner-hidden')) {
    updateMarkdownPreview();
  }
}

function updateSharePreview(specificDrill = null) {
  const round = Boolean($('chk-share-round')?.checked);
  const incDrills = Boolean(specificDrill || $('chk-share-drills')?.checked);
  const frag = serializeFragment(
    { ...state, drill: specificDrill || undefined },
    { revision: PRICING_SCHEMA.revision, includeDrills: incDrills, roundNumbers: round }
  );
  const fullUrl = `${window.location.origin}${window.location.pathname}${frag}`;
  if ($('share-url-preview')) $('share-url-preview').value = fullUrl;
  return { frag, fullUrl };
}

function updateMarkdownPreview() {
  const md = buildMarkdownReconciliation(lastValidSim, PRICING_SCHEMA);
  if ($('markdown-preview')) $('markdown-preview').value = md;
  return md;
}

async function copyText(text, feedbackId) {
  let ok = false;
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      ok = true;
    }
  } catch {
    ok = false;
  }
  if (!ok) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.className = 'sr-copy-helper';
    document.body.appendChild(ta);
    ta.select();
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    document.body.removeChild(ta);
  }
  const fb = $(feedbackId);
  if (fb) fb.textContent = ok ? 'Copied to clipboard.' : 'Selected in preview box (copy manually).';
}

function applyHashFromLocation() {
  const hash = window.location.hash;
  if (!hash) return;
  const parsed = parseFragment(hash, PRICING_SCHEMA.revision);
  if (!parsed.ok) {
    isStale = true;
    showGlobalError(parsed.error);
    if (lastValidSim) renderMainLedger(lastValidSim);
    return;
  }
  if (parsed.empty) return;

  const s = parsed.state;
  const next = { ...state };
  if (s.ingestedGB !== undefined) next.ingestedGB = s.ingestedGB;
  if (s.indexedM !== undefined) next.indexedM = s.indexedM;
  if (s.committedM !== undefined) next.committedM = s.committedM;
  if (s.queryGB !== undefined) next.queryGB = s.queryGB;
  next.incidentQueryGB = s.incidentQueryGB !== undefined ? s.incidentQueryGB : next.queryGB;
  if (s.spikeWindowHours !== undefined) next.spikeWindowHours = s.spikeWindowHours;
  if (s.spikeFactor !== undefined) next.spikeFactor = s.spikeFactor;
  if (s.spikeMode !== undefined) next.spikeMode = s.spikeMode;
  if (s.nrEdition) next.nrEdition = s.nrEdition;
  if (s.nrFull !== null) next.nrFull = s.nrFull;
  if (s.nrCore !== null) next.nrCore = s.nrCore;
  if (s.gfSeries !== null) next.gfSeries = s.gfSeries;
  if (s.gfInterval !== null) next.gfInterval = s.gfInterval;
  if (s.bsGb !== null) next.bsGb = s.bsGb;

  const testSim = simulateHotLogs(PRICING_SCHEMA, next);
  if (!testSim.ok) {
    isStale = true;
    showGlobalError('Fragment replay failed: ' + testSim.errors.join('; '));
    if (lastValidSim) renderMainLedger(lastValidSim);
    return;
  }

  state = next;
  syncInputsFromState();
  recomputeAndRender();
  renderNewRelicDrill();
  renderGrafanaDrill();
  renderBetterStackRef();

  if (s.drill === 'newrelic' && $('drill-newrelic')) $('drill-newrelic').scrollIntoView();
  if (s.drill === 'grafana' && $('drill-grafana')) $('drill-grafana').scrollIntoView();
}

function bindEvents() {
  const bindInput = (id, key, onAfter) => {
    const el = $(id);
    if (!el) return;
    el.addEventListener('input', () => {
      state[key] = el.value;
      if (key === 'queryGB') {
        const normalized = el.value.trim() === '' ? null : el.value.trim();
        state.incidentQueryGB = normalized;
        state.queryGB = normalized;
        if ($('inp-inc-query')) $('inp-inc-query').value = el.value;
      }
      if (key === 'incidentQueryGB') {
        state.incidentQueryGB = el.value.trim() === '' ? null : el.value.trim();
      }
      onAfter();
    });
  };

  bindInput('inp-gb', 'ingestedGB', recomputeAndRender);
  bindInput('inp-events', 'indexedM', recomputeAndRender);
  bindInput('inp-commit', 'committedM', recomputeAndRender);
  bindInput('inp-query', 'queryGB', recomputeAndRender);
  bindInput('inp-inc-query', 'incidentQueryGB', recomputeAndRender);
  bindInput('inp-window-h', 'spikeWindowHours', () => {
    if (state.spikeMode === 'baseline' && Number(state.spikeWindowHours) > 0) {
      state.spikeMode = 'sync';
      if ($('inp-mode')) $('inp-mode').value = 'sync';
    }
    syncInputsFromState();
    recomputeAndRender();
  });
  bindInput('inp-factor', 'spikeFactor', () => {
    syncInputsFromState();
    recomputeAndRender();
  });

  if ($('inp-mode')) {
    $('inp-mode').addEventListener('change', (e) => {
      state.spikeMode = e.target.value;
      syncInputsFromState();
      recomputeAndRender();
    });
  }

  if ($('btn-q-unknown')) {
    $('btn-q-unknown').addEventListener('click', () => {
      state.queryGB = null;
      state.incidentQueryGB = null;
      syncInputsFromState();
      recomputeAndRender();
    });
  }

  // Spike presets — ALWAYS derive from current baseline inputs (never compound!)
  const setSpikePreset = (mode, hours, factor) => {
    state.spikeMode = mode;
    state.spikeWindowHours = hours;
    state.spikeFactor = factor;
    syncInputsFromState();
    recomputeAndRender();
  };

  $('btn-preset-base')?.addEventListener('click', () => setSpikePreset('baseline', '0', '1'));
  $('btn-preset-24-sync')?.addEventListener('click', () => setSpikePreset('sync', '24', '5'));
  $('btn-preset-24-payload')?.addEventListener('click', () => setSpikePreset('payload', '24', '5'));
  $('btn-preset-72-sync')?.addEventListener('click', () => setSpikePreset('sync', '72', '5'));
  $('btn-reset-all')?.addEventListener('click', () => {
    state = { ...DEFAULT_STATE };
    syncInputsFromState();
    recomputeAndRender();
    renderNewRelicDrill();
    renderGrafanaDrill();
    renderBetterStackRef();
  });

  // Crossover quick selectors
  for (const qVal of ['3000', '4500', '6000']) {
    $(`btn-cross-${qVal}`)?.addEventListener('click', () => {
      state.crossQ = qVal;
      state.ingestedGB = '300';
      state.indexedM = '60';
      state.committedM = '0';
      state.queryGB = qVal;
      state.incidentQueryGB = qVal;
      state.spikeMode = 'baseline';
      state.spikeWindowHours = '0';
      state.spikeFactor = '1';
      syncInputsFromState();
      recomputeAndRender();
    });
  }

  // Share panel
  $('btn-open-share')?.addEventListener('click', () => {
    const panel = $('share-panel');
    if (!panel) return;
    panel.classList.toggle('banner-hidden');
    if (!panel.classList.contains('banner-hidden')) {
      updateSharePreview();
    }
  });
  $('chk-share-round')?.addEventListener('change', () => updateSharePreview());
  $('chk-share-drills')?.addEventListener('change', () => updateSharePreview());
  $('btn-copy-share')?.addEventListener('click', () => {
    const { fullUrl } = updateSharePreview();
    copyText(fullUrl, 'share-feedback');
  });
  $('btn-apply-hash')?.addEventListener('click', () => {
    const { frag } = updateSharePreview();
    window.history.replaceState(null, '', frag);
    if ($('share-feedback')) $('share-feedback').textContent = 'Applied #fragment to address bar (client-side only).';
  });

  // Markdown export panel
  $('btn-copy-md')?.addEventListener('click', () => {
    const panel = $('markdown-panel');
    if (panel) panel.classList.remove('banner-hidden');
    const md = updateMarkdownPreview();
    copyText(md, 'md-feedback');
  });

  // Drill A: New Relic
  $('inp-nr-edition')?.addEventListener('change', (e) => {
    state.nrEdition = e.target.value;
    renderNewRelicDrill();
  });
  $('inp-nr-full')?.addEventListener('input', (e) => {
    state.nrFull = e.target.value;
    renderNewRelicDrill();
  });
  $('inp-nr-core')?.addEventListener('input', (e) => {
    state.nrCore = e.target.value;
    renderNewRelicDrill();
  });
  $('btn-nr-5')?.addEventListener('click', () => {
    state.nrEdition = 'standard';
    state.nrFull = '5';
    state.nrCore = '0';
    syncInputsFromState();
    renderNewRelicDrill();
  });
  $('btn-nr-6-std')?.addEventListener('click', () => {
    state.nrEdition = 'standard';
    state.nrFull = '6';
    state.nrCore = '0';
    syncInputsFromState();
    renderNewRelicDrill();
  });
  $('btn-nr-6-pro')?.addEventListener('click', () => {
    state.nrEdition = 'pro';
    state.nrFull = '6';
    state.nrCore = '0';
    syncInputsFromState();
    renderNewRelicDrill();
  });
  $('btn-share-nr')?.addEventListener('click', () => {
    const panel = $('share-panel');
    if (panel) panel.classList.remove('banner-hidden');
    if ($('chk-share-drills')) $('chk-share-drills').checked = true;
    const { fullUrl } = updateSharePreview('newrelic');
    copyText(fullUrl, 'nr-share-feedback');
  });

  // Drill B: Grafana
  $('inp-gf-series')?.addEventListener('input', (e) => {
    state.gfSeries = e.target.value;
    renderGrafanaDrill();
  });
  $('inp-gf-interval')?.addEventListener('input', (e) => {
    state.gfInterval = e.target.value;
    renderGrafanaDrill();
  });
  $('btn-gf-60')?.addEventListener('click', () => {
    state.gfInterval = '60';
    syncInputsFromState();
    renderGrafanaDrill();
  });
  $('btn-gf-15')?.addEventListener('click', () => {
    state.gfInterval = '15';
    syncInputsFromState();
    renderGrafanaDrill();
  });
  $('btn-share-gf')?.addEventListener('click', () => {
    const panel = $('share-panel');
    if (panel) panel.classList.remove('banner-hidden');
    if ($('chk-share-drills')) $('chk-share-drills').checked = true;
    const { fullUrl } = updateSharePreview('grafana');
    copyText(fullUrl, 'gf-share-feedback');
  });

  // Better Stack Regional
  $('inp-bs-gb')?.addEventListener('input', (e) => {
    state.bsGb = e.target.value;
    renderBetterStackRef();
  });

  window.addEventListener('hashchange', applyHashFromLocation);
}

// Initialize on DOM ready
function init() {
  if (!$('main-ledger-body')) return;
  syncInputsFromState();
  bindEvents();
  if (window.location.hash && window.location.hash.includes('=')) {
    applyHashFromLocation();
  } else {
    recomputeAndRender();
    renderNewRelicDrill();
    renderGrafanaDrill();
    renderBetterStackRef();
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
