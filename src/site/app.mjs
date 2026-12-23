// Client-side interactive controller for OverageIndex v2.0 (Direction B · Archival Print Broadsheet).
// Runs 100% in memory using the identical deterministic Rat engine as scripts/recompute.mjs.
// Driven by single-source locale dictionary injected via bootApp(dict).
// Zero network requests after initial asset load; zero inline style= mutations (strict style-src 'self' CSP).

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
import { buildLocalizedMarkdown } from './markdown-i18n.mjs';
import { WORKLOAD_SCENARIOS } from './scenarios.mjs';
import { fmt, localizeEngineError } from './i18n/format.mjs';
import { initLangSwitcher } from './lang-switch.mjs';

const DEFAULT_STATE = {
  ingestedGB: WORKLOAD_SCENARIOS[0].ingestedGB,
  indexedM: WORKLOAD_SCENARIOS[0].indexedM,
  committedM: WORKLOAD_SCENARIOS[0].committedM,
  queryGB: WORKLOAD_SCENARIOS[0].queryGB,
  incidentQueryGB: WORKLOAD_SCENARIOS[0].incidentQueryGB,
  spikeWindowHours: WORKLOAD_SCENARIOS[0].spikeWindowHours,
  spikeFactor: WORKLOAD_SCENARIOS[0].spikeFactor,
  spikeMode: WORKLOAD_SCENARIOS[0].spikeMode,
  nrEdition: 'standard',
  nrFull: '5',
  nrCore: '0',
  gfSeries: '8000',
  gfInterval: '60',
  bsGb: '303',
  crossQ: '4500'
};

let dict = null;
let state = { ...DEFAULT_STATE };
let lastKnownQueryGB = '3000';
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

function isBlank(v) {
  return v === null || v === undefined || String(v).trim() === '';
}

function statusLabel(code) {
  return (dict && dict.statusLabels && dict.statusLabels[code]) || code;
}

function formatErrors(errList) {
  return errList.map((e) => localizeEngineError(e, dict)).join('; ');
}

function showGlobalError(msg) {
  const banner = $('global-error-banner');
  if (!banner) return;
  if (!msg) {
    banner.classList.add('is-hidden');
    banner.textContent = '';
    return;
  }
  banner.classList.remove('is-hidden');
  banner.innerHTML = `<strong>${escapeHtml(dict.errors.bannerPrefix)}</strong> ${escapeHtml(msg)}<span class="stale-stamp">${escapeHtml(dict.errors.staleStamp)}</span>`;
}

function renderSourceLinks(refIds) {
  return refIds
    .map((id) => {
      const s = PRICING_SCHEMA.sources[id];
      if (!s) return '';
      return `<li><a href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">${escapeHtml(s.vendor)}: ${escapeHtml(s.section)}</a> (${escapeHtml(dict.ledger.verifiedPrefix)} ${escapeHtml(s.checkedAt)})</li>`;
    })
    .join('');
}

function syncInputsFromState() {
  if ($('inp-gb')) $('inp-gb').value = state.ingestedGB ?? '';
  if ($('inp-events')) $('inp-events').value = state.indexedM ?? '';
  if ($('inp-commit')) $('inp-commit').value = state.committedM ?? '';

  const qUnknown = isBlank(state.queryGB);
  if ($('inp-query')) {
    $('inp-query').value = qUnknown ? '' : String(state.queryGB);
    $('inp-query').classList.toggle('is-unknown', qUnknown);
  }
  if ($('btn-q-unknown')) {
    $('btn-q-unknown').setAttribute('aria-pressed', qUnknown ? 'true' : 'false');
  }

  const iqUnknown = isBlank(state.incidentQueryGB);
  if ($('inp-inc-query')) {
    $('inp-inc-query').value = iqUnknown ? '' : String(state.incidentQueryGB);
    $('inp-inc-query').classList.toggle('is-unknown', iqUnknown);
  }

  if ($('inp-window-h')) $('inp-window-h').value = state.spikeWindowHours ?? '24';
  if ($('inp-factor')) $('inp-factor').value = state.spikeFactor ?? '5';
  if ($('inp-mode')) $('inp-mode').value = state.spikeMode ?? 'sync';

  if ($('inp-nr-edition')) $('inp-nr-edition').value = state.nrEdition;
  if ($('inp-nr-full')) $('inp-nr-full').value = String(state.nrFull);
  if ($('inp-nr-core')) $('inp-nr-core').value = String(state.nrCore);
  if ($('inp-gf-series')) $('inp-gf-series').value = String(state.gfSeries);
  if ($('inp-gf-interval')) $('inp-gf-interval').value = String(state.gfInterval);
  if ($('inp-bs-gb')) $('inp-bs-gb').value = String(state.bsGb);

  updateTabulatorStates();
}

function updateTabulatorStates() {
  const win = String(state.spikeWindowHours).trim();
  const fac = String(state.spikeFactor).trim();
  const mode = state.spikeMode;

  const setPressed = (id, active) => {
    const el = $(id);
    if (el) el.setAttribute('aria-pressed', active ? 'true' : 'false');
  };

  setPressed('btn-preset-24-sync', mode === 'sync' && Number(win) === 24 && Number(fac) === 5);
  setPressed('btn-preset-24-payload', mode === 'payload' && Number(win) === 24 && Number(fac) === 5);
  setPressed('btn-preset-72-sync', mode === 'sync' && Number(win) === 72 && Number(fac) === 5);
  setPressed('btn-preset-base', mode === 'baseline');

  setPressed('pod-sync', mode === 'sync');
  setPressed('pod-payload', mode === 'payload');
}

function renderVerdictBox(sim) {
  const cmpWin = sim.inputs.spikeMode === 'baseline' ? '24' : sim.inputs.spikeWindowHours.toFixed(4);
  const cmpFactor = sim.inputs.spikeMode === 'baseline' ? '5' : sim.inputs.spikeFactor.toFixed(4);

  const syncCmp = simulateHotLogs(PRICING_SCHEMA, {
    ingestedGB: state.ingestedGB,
    indexedM: state.indexedM,
    committedM: state.committedM,
    queryGB: state.queryGB,
    incidentQueryGB: state.incidentQueryGB,
    spikeWindowHours: cmpWin,
    spikeFactor: cmpFactor,
    spikeMode: 'sync'
  });

  const payCmp = simulateHotLogs(PRICING_SCHEMA, {
    ingestedGB: state.ingestedGB,
    indexedM: state.indexedM,
    committedM: state.committedM,
    queryGB: state.queryGB,
    incidentQueryGB: state.incidentQueryGB,
    spikeWindowHours: cmpWin,
    spikeFactor: cmpFactor,
    spikeMode: 'payload'
  });

  if (!syncCmp.ok || !payCmp.ok) return;

  const ddSync = syncCmp.rows.find((r) => r.vendor === 'Datadog');
  const ddPay = payCmp.rows.find((r) => r.vendor === 'Datadog');
  if (!ddSync || !ddPay || ddSync.delta === null || ddPay.delta === null) return;

  const syncDeltaNum = Number(ddSync.delta.toFixed(2));
  const syncOvgNum = ddSync.indexOverageDelta ? Number(ddSync.indexOverageDelta.toFixed(2)) : 0;
  const syncIngNum = Math.max(0, syncDeltaNum - syncOvgNum);
  const payDeltaNum = Number(ddPay.delta.toFixed(2));

  const ratioStr = !ddPay.delta.isZero() ? `${ddSync.delta.div(ddPay.delta).toFixed(1)}×` : '1.0×';

  if ($('vbox-kicker-text')) {
    $('vbox-kicker-text').textContent = fmt(dict.verdict.kicker, {
      extraGB: syncCmp.expanded.delta.extraGB.formatNumber(0)
    });
  }
  if ($('vbox-ratio')) $('vbox-ratio').textContent = ratioStr;
  if ($('pod-sync-delta')) $('pod-sync-delta').textContent = ddSync.delta.formatUSD({ signed: true });
  if ($('pod-sync-note')) {
    $('pod-sync-note').textContent = fmt(dict.verdict.overageNote, {
      amount: ddSync.indexOverageDelta.formatUSD()
    });
  }
  if ($('pod-payload-delta')) $('pod-payload-delta').textContent = ddPay.delta.formatUSD({ signed: true });
  if ($('vbox-lbl-sync')) $('vbox-lbl-sync').textContent = ddSync.delta.formatUSD({ signed: true });
  if ($('vbox-lbl-pay')) $('vbox-lbl-pay').textContent = ddPay.delta.formatUSD({ signed: true });

  const maxBar = Math.max(syncDeltaNum, payDeltaNum, 1);
  const sIngW = syncIngNum > 0 ? Math.max(5, Math.round((syncIngNum / maxBar) * 248)) : 0;
  const sOvgW = syncOvgNum > 0 ? Math.min(248 - sIngW, Math.round((syncOvgNum / maxBar) * 248)) : 0;
  const pIngW = payDeltaNum > 0 ? Math.max(5, Math.round((payDeltaNum / maxBar) * 248)) : 0;

  $('vbox-bar-sync-ing')?.setAttribute('width', String(sIngW));
  $('vbox-bar-sync-ovg')?.setAttribute('x', String(sIngW));
  $('vbox-bar-sync-ovg')?.setAttribute('width', String(sOvgW));
  $('vbox-bar-pay-ing')?.setAttribute('width', String(pIngW));
}

function renderMainLedger(sim) {
  const tbody = $('main-ledger-body');
  if (!tbody) return;

  renderVerdictBox(sim);

  const exp = sim.expanded;
  const L = dict.ledger;
  const maxRowDelta = Math.max(
    ...sim.rows.map((r) => (r.delta !== null ? Math.abs(Number(r.delta.toFixed(2))) : 0)),
    1
  );

  tbody.innerHTML = sim.rows
    .map((row) => {
      const vendorKey = row.vendor === 'Datadog' ? 'dd' : row.vendor === 'OpenObserve' ? 'oo' : 'sz';

      const baseSub =
        row.vendor === 'Datadog'
          ? `${exp.baseline.ingestedGB.formatNumber(0)} GB / ${exp.baseline.indexedM.formatNumber(0)}M`
          : row.vendor === 'OpenObserve'
            ? exp.baseline.queryGB === null
              ? fmt(L.ingestPrefix, { amount: row.baseline.lines[0].amount.formatUSD() })
              : `Q = ${exp.baseline.queryGB.formatNumber(0)} GB`
            : row.baseline.floorApplied
              ? L.floorActive
              : `${exp.baseline.ingestedGB.formatNumber(0)} GB × $0.40`;

      const incSub =
        row.vendor === 'Datadog'
          ? `${exp.incident.ingestedGB.formatNumber(0)} GB / ${exp.incident.indexedM.formatNumber(0)}M`
          : row.vendor === 'OpenObserve'
            ? exp.incident.queryGB === null
              ? fmt(L.ingestPrefix, { amount: row.incident.lines[0].amount.formatUSD() })
              : `Q = ${exp.incident.queryGB.formatNumber(0)} GB`
            : row.incident.floorApplied
              ? L.floorActive
              : `${exp.incident.ingestedGB.formatNumber(0)} GB × $0.40`;

      const baseCell =
        row.baseline.total !== null
          ? `<div class="amt-ink">${escapeHtml(row.baseline.total.formatUSD())}</div><div class="amt-sub">${escapeHtml(baseSub)}</div>`
          : `<div class="amt-refused">${escapeHtml(L.totalRefused)}</div><div class="amt-sub">${escapeHtml(baseSub)}</div>`;

      const incCell =
        row.incident.total !== null
          ? `<div class="amt-ink" id="val-${vendorKey}-inc">${escapeHtml(row.incident.total.formatUSD())}</div><div class="amt-sub">${escapeHtml(incSub)}</div>`
          : `<div class="amt-refused" id="val-${vendorKey}-inc">${escapeHtml(L.totalRefused)}</div><div class="amt-sub">${escapeHtml(incSub)}</div>`;

      let deltaHtml;
      if (row.delta === null) {
        const ingDelta = row.incident.lines[0].amount.sub(row.baseline.lines[0].amount);
        deltaHtml = `<div class="delta-stack">
          <div class="delta-line"><span class="amt-refused" id="val-${vendorKey}-delta">${escapeHtml(L.refusedQUnknown)}</span></div>
          <div class="delta-caption">${escapeHtml(fmt(L.ingestDeltaOnly, { amount: ingDelta.formatUSD({ signed: true }) }))}</div>
        </div>`;
      } else {
        const deltaVal = Number(row.delta.toFixed(2));
        const ovgVal = row.indexOverageDelta ? Number(row.indexOverageDelta.toFixed(2)) : 0;
        const isPenalty = ovgVal > 0.001;
        const barTotal = Math.round((Math.abs(deltaVal) / maxRowDelta) * 180);
        const ingDeltaVal = Math.max(0, deltaVal - ovgVal);
        const barIng =
          deltaVal > 0 ? Math.max(ingDeltaVal > 0 ? 4 : 0, Math.round((ingDeltaVal / maxRowDelta) * 180)) : 0;
        const barOvg = isPenalty ? Math.max(0, barTotal - barIng) : 0;

        const caption = isPenalty
          ? fmt(L.captionOverage, { amount: row.indexOverageDelta.formatUSD() })
          : row.vendor === 'Datadog' && deltaVal > 0
            ? L.captionDdIngestOnly
            : deltaVal > 0
              ? L.captionLinearIngest
              : row.vendor === 'SigNoz' && row.incident.floorApplied
                ? L.captionFloorAbsorbed
                : L.captionNoSpike;

        deltaHtml = `<div class="delta-stack">
          <div class="delta-line">
            <span class="delta-num${isPenalty ? ' is-vermilion' : ''}" id="val-${vendorKey}-delta">${escapeHtml(row.delta.formatUSD({ signed: true }))}</span>
            <svg class="delta-svg" viewBox="0 0 180 12" aria-hidden="true">
              <rect x="0" y="2" width="180" height="8" fill="#EFECE4"></rect>
              <rect x="0" y="2" width="${isPenalty ? barIng : barTotal}" height="8" fill="#1C1917"></rect>
              ${barOvg > 0 ? `<rect x="${barIng}" y="2" width="${barOvg}" height="8" fill="url(#hatch-vermilion)" stroke="#B92B1E" stroke-width="0.75"></rect>` : ''}
            </svg>
          </div>
          <div class="delta-caption${isPenalty ? ' is-red' : ''}">${escapeHtml(caption)}</div>
        </div>`;
      }

      const lineBreakdowns = row.incident.lines
        .map((l) => {
          const amt = l.missing ? L.unknownRefused : l.amount.formatUSD();
          const lineLabel = (L.lineLabels && L.lineLabels[`${row.planId}:${l.id}`]) || l.label;
          const formulaDisp = l.missing ? L.unknownRefused : l.formulaText;
          return `<div>${escapeHtml(lineLabel)}: ${escapeHtml(formulaDisp)} = <strong>${escapeHtml(amt)}</strong></div>`;
        })
        .join('');

      const allRefs = [...new Set([...row.incident.refs, ...row.incident.lines.flatMap((l) => l.refs)])];
      const basisText = (L.planContractBasis && L.planContractBasis[row.planId]) || row.contractBasis;
      const totalFormulaDisp =
        row.incident.total === null ? L.totalRefused : row.incident.totalFormulaText;

      return `<tr data-vendor="${escapeHtml(row.vendor)}">
        <td class="col-vendor">
          <div class="v-head">
            <span class="v-name">${escapeHtml(row.displayName)}</span>
            <span class="status-mark" data-status="${escapeHtml(row.status)}">${escapeHtml(statusLabel(row.status))}</span>
          </div>
          <div class="v-sub">
            <span class="v-basis-text">${escapeHtml(basisText)}</span>
          </div>
          <details class="formula-toggle">
            <summary>${escapeHtml(L.formulaToggle)}</summary>
            <div class="formula-note">
              ${lineBreakdowns}
              <div>${escapeHtml(L.totalLabel)}: ${escapeHtml(totalFormulaDisp)}</div>
              <ul>${renderSourceLinks(allRefs)}</ul>
            </div>
          </details>
        </td>
        <td class="col-base num">${baseCell}</td>
        <td class="col-inc num">${incCell}</td>
        <td class="col-delta">${deltaHtml}</td>
      </tr>`;
    })
    .join('');

  if ($('ledger-scope-readout')) {
    $('ledger-scope-readout').textContent = fmt(L.scopeReadout, {
      gb: exp.incident.ingestedGB.formatNumber(0),
      events: exp.incident.indexedM.formatNumber(0),
      rev: PRICING_SCHEMA.revision,
      stale: isStale ? L.staleTag : ''
    });
  }

  if ($('avg-bytes-hint')) {
    const avgTxt = sim.derived.avgBytesBaseline
      ? fmt(L.avgBytesDerived, {
          base: sim.derived.avgBytesBaseline.formatNumber(0),
          inc:
            sim.inputs.spikeMode !== 'baseline' && sim.derived.avgBytesIncident
              ? fmt(L.avgBytesArrow, { inc: sim.derived.avgBytesIncident.formatNumber(0) })
              : ''
        })
      : L.avgBytesNA;
    $('avg-bytes-hint').textContent = `${avgTxt} · ${L.inMemoryNote}`;
  }

  const customSum = $('custom-spike-summary');
  if (customSum && customSum.firstElementChild) {
    const D = dict.drawers;
    const modeLabel =
      sim.inputs.spikeMode === 'sync'
        ? D.modeSyncShort
        : sim.inputs.spikeMode === 'payload'
          ? D.modePayloadShort
          : D.modeBaselineShort;
    const qText =
      exp.incident.queryGB === null ? D.unknownText : `${exp.incident.queryGB.formatNumber(0)} GB`;
    const activeDesc =
      sim.inputs.spikeMode === 'baseline'
        ? D.modeBaselineDesc
        : fmt(D.modeActiveDesc, {
            hours: sim.inputs.spikeWindowHours.formatNumber(0),
            factor: sim.inputs.spikeFactor.formatNumber(2),
            mode: modeLabel
          });
    customSum.firstElementChild.textContent = fmt(D.customSummary, { active: activeDesc, q: qText });
  }

  updateTabulatorStates();
}

function renderCrossoverDrawer() {
  const out = $('crossover-output');
  if (!out) return;
  const C = dict.crossover;
  const cross = computeQueryCrossover(PRICING_SCHEMA, {
    ingestedGB: '300',
    indexedM: '60',
    queryPoints: ['3000', '4500', '6000']
  });

  const rowsHtml = cross.points
    .map((p) => {
      const qStr = p.queryGB.toFixed(0);
      const isSelected = String(state.crossQ) === qStr;
      const isHigher = !p.diffVsDatadog.isZero() && !p.diffVsDatadog.isNegative();
      return `<tr${isSelected ? ' class="is-cross"' : ''}>
        <td class="mono">${escapeHtml(p.queryGB.formatNumber(0))} GB</td>
        <td class="num mono">${escapeHtml(p.openObserve.total.formatUSD())}</td>
        <td class="num mono">${escapeHtml(p.datadogOnDemand.total.formatUSD())}</td>
        <td class="num mono${isHigher ? ' delta-caption is-red' : ''}">${escapeHtml(p.diffVsDatadog.formatUSD({ signed: true }))}</td>
        <td class="num mono">${escapeHtml(p.signozStandalone.total.formatUSD())}</td>
      </tr>`;
    })
    .join('');

  out.innerHTML = `<table class="ref-table">
    <thead>
      <tr>
        <th>${escapeHtml(C.colQueryScan)}</th>
        <th class="num">${escapeHtml(C.colOO)}</th>
        <th class="num">${escapeHtml(C.colDd)}</th>
        <th class="num">${escapeHtml(C.colDiff)}</th>
        <th class="num">${escapeHtml(C.colSzRef)}</th>
      </tr>
    </thead>
    <tbody>${rowsHtml}</tbody>
  </table>`;

  for (const qVal of ['3000', '4500', '6000']) {
    const btn = $(`btn-cross-${qVal}`);
    if (btn) {
      const isActive =
        String(state.ingestedGB).trim() === '300' &&
        String(state.indexedM).trim() === '60' &&
        String(state.committedM).trim() === '0' &&
        String(state.queryGB).trim() === qVal;
      btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    }
  }
}

function renderRecommitDrawer() {
  const out = $('recommit-output');
  const sum = $('recommit-summary');
  if (!out) return;
  const D = dict.drawers;

  const currentGB = isBlank(state.ingestedGB) ? '300' : state.ingestedGB;
  const currentCommit = isBlank(state.committedM) ? '300' : state.committedM;
  let refFlip;
  try {
    refFlip = computeNextMonthRecommit(PRICING_SCHEMA, {
      ingestedGB: currentGB,
      indexedM: '30',
      lockedCommittedM: currentCommit
    });
  } catch {
    refFlip = computeNextMonthRecommit(PRICING_SCHEMA, {
      ingestedGB: '300',
      indexedM: '30',
      lockedCommittedM: '300'
    });
  }

  if (sum && sum.firstElementChild) {
    const bytesTxt = refFlip.flipAvgBytes
      ? fmt(D.bPerEvt, { bytes: refFlip.flipAvgBytes.formatNumber(0) })
      : 'N/A';
    sum.firstElementChild.textContent = fmt(D.recommitSummary, {
      events: refFlip.flipEventsM.formatNumber(2),
      bytes: bytesTxt
    });
  }

  const pts = ['29', '30', '31'].map((m) =>
    computeNextMonthRecommit(PRICING_SCHEMA, {
      ingestedGB: '300',
      indexedM: m,
      lockedCommittedM: currentCommit
    })
  );

  const rowsHtml = pts
    .map((r) => {
      const avgB = r.ingestedGB.mul(1000).div(r.indexedM);
      return `<tr>
        <td class="num mono">${escapeHtml(r.indexedM.formatNumber(0))}M (${escapeHtml(fmt(D.bPerEvt, { bytes: avgB.formatNumber(0) }))})</td>
        <td class="num mono">${escapeHtml(r.datadogRecommit.total.formatUSD())}</td>
        <td class="num mono">${escapeHtml(r.signozStandalone.total.formatUSD())}</td>
        <td class="num mono">${escapeHtml(r.datadogLocked.total.formatUSD())}</td>
      </tr>`;
    })
    .join('');

  out.innerHTML = `<table class="ref-table">
    <thead>
      <tr>
        <th class="num">${escapeHtml(D.colIndexedEvents)}</th>
        <th class="num">${escapeHtml(D.colDdRecommit)}</th>
        <th class="num">${escapeHtml(D.colSzStandalone)}</th>
        <th class="num">${escapeHtml(fmt(D.colDdLocked, { commit: currentCommit }))}</th>
      </tr>
    </thead>
    <tbody>${rowsHtml}</tbody>
  </table>
  <p class="readout-note">${escapeHtml(fmt(D.recommitNoteRuntime, { commit: currentCommit }))}</p>`;
}

function renderNewRelicDrill() {
  const out = $('nr-output');
  const statusEl = $('nr-status-label');
  if (!out) return;
  const N = dict.drills.nr;

  const fullNum = Number(state.nrFull);
  const coreNum = Number(state.nrCore);

  $('btn-nr-5')?.setAttribute('aria-pressed', String(state.nrEdition === 'standard' && fullNum === 5 && coreNum === 0));
  $('btn-nr-6-std')?.setAttribute('aria-pressed', String(state.nrEdition === 'standard' && fullNum === 6 && coreNum === 0));
  $('btn-nr-5-core')?.setAttribute('aria-pressed', String(state.nrEdition === 'standard' && fullNum === 5 && coreNum === 1));
  $('btn-nr-6-pro')?.setAttribute('aria-pressed', String(state.nrEdition === 'pro' && fullNum === 6 && coreNum === 0));

  const res = evaluateNewRelicSeats(PRICING_SCHEMA, {
    edition: state.nrEdition,
    fullUsers: state.nrFull,
    coreUsers: state.nrCore
  });

  if (!res.ok) {
    if (statusEl) {
      statusEl.setAttribute('data-status', 'invalid');
      statusEl.textContent = statusLabel('invalid');
    }
    out.innerHTML = `<div class="readout-top"><span class="stamp-refused">${escapeHtml(N.invalidStamp)}</span></div><div class="readout-note">${escapeHtml(formatErrors(res.errors))}</div>`;
    return;
  }

  if (statusEl) {
    statusEl.setAttribute('data-status', res.status);
    statusEl.textContent = statusLabel(res.status);
  }

  const base5Std = evaluateNewRelicSeats(PRICING_SCHEMA, { edition: 'standard', fullUsers: 5, coreUsers: 0 }).total;

  if (res.status === 'over_limit') {
    out.innerHTML = `<div class="readout-top">
      <span class="stamp-refused" id="nr-output-main">${escapeHtml(N.overLimitStamp)}</span>
      <button type="button" class="ink-link" id="btn-nr-switch-pro">${escapeHtml(fmt(N.switchProBtn, { full: res.fullUsers }))}</button>
    </div>
    <div class="readout-note">${escapeHtml(fmt(N.overLimitMsg, { max: res.maxFullUsers }))} ${escapeHtml(N.altPrefix)}<button type="button" class="ink-link" id="btn-nr-try-core">${escapeHtml(fmt(N.tryCoreBtn, { amount: res.comparison5Full1Core.formatUSD() }))}</button>.</div>`;

    $('btn-nr-switch-pro')?.addEventListener('click', () => {
      state.nrEdition = 'pro';
      syncInputsFromState();
      renderNewRelicDrill();
    });
    $('btn-nr-try-core')?.addEventListener('click', () => {
      state.nrEdition = 'standard';
      state.nrFull = '5';
      state.nrCore = '1';
      syncInputsFromState();
      renderNewRelicDrill();
    });
    return;
  }

  if (res.edition === 'standard') {
    out.innerHTML = `<div class="readout-top">
      <span class="readout-big" id="nr-output-main">${escapeHtml(res.total.formatUSD())} ${escapeHtml(N.perMo)}</span>
      <span class="status-mark">${escapeHtml(fmt(N.stdTag, { full: res.fullUsers, core: res.coreUsers }))}</span>
    </div>
    <div class="readout-note">${escapeHtml(fmt(N.stdNoteRuntime, { formula: res.formulaText }))}<strong class="mono">${escapeHtml(res.comparison5Full1Core.formatUSD())}</strong>${escapeHtml(N.seatsOnlySuffix)}</div>`;
    return;
  }

  const p = res.proOptions;
  const rows = [
    ['annualMonthlyEquiv', p.annualMonthlyEquiv],
    ['monthlyBilling', p.monthlyBilling],
    ['payAsYouGo', p.payAsYouGo]
  ]
    .map(([key, opt]) => {
      const diff = opt.total.sub(base5Std);
      const isPos = !diff.isZero() && !diff.isNegative();
      const cadenceLabel = (N.proCadences && N.proCadences[key]) || opt.label;
      return `<tr>
        <td>${escapeHtml(cadenceLabel)} (${escapeHtml(opt.ratePerFull.formatUSD())}${escapeHtml(N.perSeat)})</td>
        <td class="num mono amt-ink">${escapeHtml(opt.total.formatUSD())}</td>
        <td class="num mono${isPos ? ' delta-caption is-red' : ''}">${escapeHtml(diff.formatUSD({ signed: true }))}</td>
      </tr>`;
    })
    .join('');

  out.innerHTML = `<div class="readout-top">
    <span class="readout-big" id="nr-output-main">${escapeHtml(p.annualMonthlyEquiv.total.formatUSD())} – ${escapeHtml(p.payAsYouGo.total.formatUSD())}</span>
    <span class="status-mark">${escapeHtml(fmt(N.proTag, { full: res.fullUsers, core: res.coreUsers }))}</span>
  </div>
  <table class="pro-ledger" aria-label="${escapeHtml(N.proTableAria)}">
    <thead><tr><th>${escapeHtml(N.colCadence)}</th><th class="num">${escapeHtml(N.colMonthly)}</th><th class="num">${escapeHtml(N.colDeltaVs5)}</th></tr></thead>
    <tbody>${rows}</tbody>
  </table>
  <div class="readout-note">${escapeHtml(N.proNotePrefix)}<strong class="mono">${escapeHtml(res.comparison5Full1Core.formatUSD())}</strong>${escapeHtml(N.seatsOnlySuffix)}</div>`;
}

function renderGrafanaDrill() {
  const out = $('gf-output');
  if (!out) return;
  const G = dict.drills.gf;

  const ivNum = Number(state.gfInterval);
  for (const iv of [60, 30, 15, 10]) {
    $(`btn-gf-${iv}`)?.setAttribute('aria-pressed', String(ivNum === iv));
  }

  const res = evaluateGrafanaDpm(PRICING_SCHEMA, {
    activeSeries: state.gfSeries,
    scrapeIntervalSec: state.gfInterval
  });

  if (!res.ok) {
    out.innerHTML = `<div class="readout-top"><span class="stamp-refused">${escapeHtml(dict.drills.nr.invalidStamp)}</span></div><div class="readout-note">${escapeHtml(formatErrors(res.errors))}</div>`;
    return;
  }

  const billableNum = Number(res.billableSeries.toFixed(0));
  const excessNum = Number(res.excessSeries.toFixed(0));
  const hasExcess = !res.excessSeries.isZero();

  const incW = Math.min(100, Math.round((Math.min(billableNum, 10000) / 50000) * 500));
  const excW = Math.min(400, Math.round((excessNum / 50000) * 500));
  $('gf-svg-included')?.setAttribute('width', String(incW));
  $('gf-svg-excess')?.setAttribute('width', String(excW));
  if ($('gf-svg-active-lbl')) {
    $('gf-svg-active-lbl').textContent = fmt(G.svgBillable, { n: res.billableSeries.formatNumber(0) });
  }
  const excLbl = $('gf-svg-excess-lbl');
  if (excLbl) {
    // P2 Polish (b): secondary warm ink (#575148) when excess === 0; vermilion strictly when excess > 0
    excLbl.setAttribute('class', hasExcess ? 'svg-lbl-red' : 'svg-lbl-secondary');
    excLbl.textContent = hasExcess
      ? fmt(G.svgExcess, {
          excess: res.excessSeries.formatNumber(0),
          cost: res.illustrativeFirstTierUSD.formatUSD()
        })
      : G.svgWithinFree;
  }

  const gfMathFormula =
    dict.meta.code === 'en'
      ? res.formulaText
      : `max(${res.activeSeries.formatNumber(0)}, ${res.totalDpm.formatNumber(0)} / ${PRICING_SCHEMA.drills.grafanaDpm.includedDpmPerSeries}) − ${res.includedSeries.formatNumber(0)} = ${res.excessSeries.formatNumber(0)}`;

  out.innerHTML = `<div class="dpm-grid">
    <div class="dpm-cell">
      <span class="dpm-label">${escapeHtml(G.lblDpm)}</span>
      <span class="dpm-value" id="gf-out-dpm">${escapeHtml(res.totalDpm.formatNumber(0))}</span>
    </div>
    <div class="dpm-cell">
      <span class="dpm-label">${escapeHtml(G.lblBillable)}</span>
      <span class="dpm-value" id="gf-out-billable">${escapeHtml(res.billableSeries.formatNumber(0))}</span>
    </div>
    <div class="dpm-cell">
      <span class="dpm-label">${escapeHtml(G.lblExcess)}</span>
      <span class="dpm-value${hasExcess ? ' is-red' : ''}" id="gf-out-excess">${escapeHtml(res.excessSeries.formatNumber(0))}</span>
    </div>
    <div class="dpm-cell">
      <span class="dpm-label">${escapeHtml(G.lblCost)}</span>
      <span class="dpm-value${hasExcess ? ' is-red' : ''}" id="gf-out-cost">${escapeHtml(res.illustrativeFirstTierUSD.formatUSD())}</span>
    </div>
  </div>
  <div class="readout-note" id="gf-formula-note">
    ${escapeHtml(
      fmt(G.formulaNoteRuntime, {
        formula: gfMathFormula,
        cost: res.illustrativeFirstTierUSD.formatUSD(),
        fee: res.proPlatformFeeUSD.toFixed(2)
      })
    )}
  </div>`;
}

function renderBetterStackRef() {
  const out = $('bs-output');
  if (!out) return;
  const B = dict.betterStack;
  const res = evaluateBetterStackRegional(PRICING_SCHEMA, { ingestedGB: state.bsGb });
  if (!res.ok) {
    out.innerHTML = `<div class="readout-top"><span class="stamp-refused">${escapeHtml(dict.drills.nr.invalidStamp)}</span></div><div class="readout-note">${escapeHtml(formatErrors(res.errors))}</div>`;
    return;
  }

  if ($('bs-scope-meta')) {
    $('bs-scope-meta').textContent = fmt(B.meta, {
      ingested: res.ingestedGB.formatNumber(0),
      free: res.freeIngestGB.formatNumber(0),
      days: res.freeRetentionDays,
      billable: res.billableIngestGB.formatNumber(2)
    });
  }

  const rowsHtml = res.regions
    .map((r) => {
      const regionName = (B.regions && B.regions[r.code]) || r.label;
      return `<tr>
      <td>${escapeHtml(regionName)} (${escapeHtml(r.code)})</td>
      <td class="num mono">${escapeHtml(r.ingestRate.formatUSD())} / GB</td>
      <td class="num mono">${escapeHtml(r.billableIngestGB.formatNumber(2))} GB</td>
      <td class="num mono"><strong>${escapeHtml(r.ingestUSD.formatUSD())}</strong></td>
      <td class="num mono">${escapeHtml(r.retentionRate.formatUSD())} ${escapeHtml(B.gbMoUnit)}</td>
      <td class="num mono amt-refused">${escapeHtml(B.unverifiedRefused)}</td>
      <td class="num mono amt-refused">${escapeHtml(B.unverifiedRefused)}</td>
    </tr>`;
    })
    .join('');

  out.innerHTML = `<table class="ref-table">
    <thead>
      <tr>
        <th>${escapeHtml(B.colRegion)}</th>
        <th class="num">${escapeHtml(B.colIngestRate)}</th>
        <th class="num">${escapeHtml(B.colBillable)}</th>
        <th class="num">${escapeHtml(B.colIngestFee)}</th>
        <th class="num">${escapeHtml(B.colRetentionList)}</th>
        <th class="num">${escapeHtml(B.colRetentionFee)}</th>
        <th class="num">${escapeHtml(B.colTotal30d)}</th>
      </tr>
    </thead>
    <tbody>${rowsHtml}</tbody>
  </table>
  <p class="readout-note">${escapeHtml(B.unverifiedNote)}</p>`;
}

function recomputeAndRender() {
  const sim = simulateHotLogs(PRICING_SCHEMA, state);
  if (!sim.ok) {
    isStale = true;
    showGlobalError(formatErrors(sim.errors));
    if (lastValidSim) renderMainLedger(lastValidSim);
    return;
  }
  isStale = false;
  lastValidSim = sim;
  showGlobalError('');
  renderMainLedger(sim);
  renderCrossoverDrawer();
  renderRecommitDrawer();

  if ($('share-panel') && !$('share-panel').classList.contains('is-hidden')) {
    updateSharePreview();
  }
  if ($('markdown-panel') && !$('markdown-panel').classList.contains('is-hidden')) {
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
  const md = buildLocalizedMarkdown(lastValidSim, PRICING_SCHEMA, dict);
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
  if (fb) fb.textContent = ok ? dict.ledger.copiedFeedback : dict.ledger.manualCopyFeedback;
}

function applyHashFromLocation() {
  const hash = window.location.hash;
  if (!hash) return;
  const parsed = parseFragment(hash, PRICING_SCHEMA.revision);
  if (!parsed.ok) {
    isStale = true;
    showGlobalError(localizeEngineError(parsed.error, dict));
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
    showGlobalError(dict.errors.replayFailedPrefix + formatErrors(testSim.errors));
    if (lastValidSim) renderMainLedger(lastValidSim);
    return;
  }

  state = next;
  if (!isBlank(state.queryGB)) lastKnownQueryGB = String(state.queryGB);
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
      if (key === 'queryGB') {
        const raw = el.value;
        const normalized = isBlank(raw) ? null : raw.trim();
        state.queryGB = normalized;
        state.incidentQueryGB = normalized;
        if (normalized !== null) lastKnownQueryGB = normalized;
        if ($('inp-inc-query')) {
          $('inp-inc-query').value = raw;
          $('inp-inc-query').classList.toggle('is-unknown', normalized === null);
        }
        el.classList.toggle('is-unknown', normalized === null);
        $('btn-q-unknown')?.setAttribute('aria-pressed', normalized === null ? 'true' : 'false');
      } else if (key === 'incidentQueryGB') {
        const normalized = isBlank(el.value) ? null : el.value.trim();
        state.incidentQueryGB = normalized;
        el.classList.toggle('is-unknown', normalized === null);
      } else {
        state[key] = el.value;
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
    updateTabulatorStates();
    recomputeAndRender();
  });
  bindInput('inp-factor', 'spikeFactor', () => {
    updateTabulatorStates();
    recomputeAndRender();
  });

  $('inp-mode')?.addEventListener('change', (e) => {
    state.spikeMode = e.target.value;
    updateTabulatorStates();
    recomputeAndRender();
  });

  $('btn-q-unknown')?.addEventListener('click', () => {
    if (isBlank(state.queryGB)) {
      state.queryGB = lastKnownQueryGB || '3000';
      state.incidentQueryGB = state.queryGB;
    } else {
      lastKnownQueryGB = String(state.queryGB);
      state.queryGB = null;
      state.incidentQueryGB = null;
    }
    syncInputsFromState();
    recomputeAndRender();
  });

  const setSpikePreset = (mode, hours, factor) => {
    state.spikeMode = mode;
    state.spikeWindowHours = hours;
    state.spikeFactor = factor;
    syncInputsFromState();
    recomputeAndRender();
  };

  $('btn-preset-24-sync')?.addEventListener('click', () => setSpikePreset('sync', '24', '5'));
  $('btn-preset-24-payload')?.addEventListener('click', () => setSpikePreset('payload', '24', '5'));
  $('btn-preset-72-sync')?.addEventListener('click', () => setSpikePreset('sync', '72', '5'));
  $('btn-preset-base')?.addEventListener('click', () => setSpikePreset('baseline', '0', '1'));

  $('pod-sync')?.addEventListener('click', () => {
    const win = state.spikeMode === 'baseline' ? '24' : state.spikeWindowHours;
    const fac = state.spikeMode === 'baseline' ? '5' : state.spikeFactor;
    setSpikePreset('sync', win, fac);
  });
  $('pod-payload')?.addEventListener('click', () => {
    const win = state.spikeMode === 'baseline' ? '24' : state.spikeWindowHours;
    const fac = state.spikeMode === 'baseline' ? '5' : state.spikeFactor;
    setSpikePreset('payload', win, fac);
  });

  $('sel-demo-workload')?.addEventListener('change', (e) => {
    const sc = WORKLOAD_SCENARIOS[Number(e.target.value)] || WORKLOAD_SCENARIOS[0];
    state.ingestedGB = sc.ingestedGB;
    state.indexedM = sc.indexedM;
    state.committedM = sc.committedM;
    state.queryGB = sc.queryGB;
    state.incidentQueryGB = sc.incidentQueryGB;
    state.spikeWindowHours = sc.spikeWindowHours;
    state.spikeFactor = sc.spikeFactor;
    state.spikeMode = sc.spikeMode;
    if (!isBlank(sc.queryGB)) lastKnownQueryGB = String(sc.queryGB);
    syncInputsFromState();
    recomputeAndRender();
  });

  $('btn-reset-all')?.addEventListener('click', () => {
    state = { ...DEFAULT_STATE };
    lastKnownQueryGB = '3000';
    if ($('sel-demo-workload')) $('sel-demo-workload').value = '0';
    syncInputsFromState();
    recomputeAndRender();
    renderNewRelicDrill();
    renderGrafanaDrill();
    renderBetterStackRef();
  });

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
      lastKnownQueryGB = qVal;
      syncInputsFromState();
      recomputeAndRender();
    });
  }

  $('btn-open-share')?.addEventListener('click', () => {
    const panel = $('share-panel');
    if (!panel) return;
    panel.classList.toggle('is-hidden');
    if (!panel.classList.contains('is-hidden')) {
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
    // Notify language switcher immediately so clicking a language link carries the newly applied hash
    window.dispatchEvent(new Event('hashchange'));
    if ($('share-feedback')) {
      $('share-feedback').textContent = dict.ledger.appliedHashFeedback;
    }
  });

  $('btn-copy-md')?.addEventListener('click', () => {
    const panel = $('markdown-panel');
    if (panel) panel.classList.remove('is-hidden');
    const md = updateMarkdownPreview();
    copyText(md, 'md-feedback');
  });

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
  $('btn-nr-5-core')?.addEventListener('click', () => {
    state.nrEdition = 'standard';
    state.nrFull = '5';
    state.nrCore = '1';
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
  $('nr-full-dec')?.addEventListener('click', () => {
    state.nrFull = String(Math.max(0, (parseInt(state.nrFull, 10) || 0) - 1));
    syncInputsFromState();
    renderNewRelicDrill();
  });
  $('nr-full-inc')?.addEventListener('click', () => {
    state.nrFull = String((parseInt(state.nrFull, 10) || 0) + 1);
    syncInputsFromState();
    renderNewRelicDrill();
  });
  $('nr-core-dec')?.addEventListener('click', () => {
    state.nrCore = String(Math.max(0, (parseInt(state.nrCore, 10) || 0) - 1));
    syncInputsFromState();
    renderNewRelicDrill();
  });
  $('nr-core-inc')?.addEventListener('click', () => {
    state.nrCore = String((parseInt(state.nrCore, 10) || 0) + 1);
    syncInputsFromState();
    renderNewRelicDrill();
  });
  $('btn-share-nr')?.addEventListener('click', () => {
    const panel = $('share-panel');
    if (panel) panel.classList.remove('is-hidden');
    if ($('chk-share-drills')) $('chk-share-drills').checked = true;
    const { fullUrl } = updateSharePreview('newrelic');
    copyText(fullUrl, 'nr-share-feedback');
  });

  $('inp-gf-series')?.addEventListener('input', (e) => {
    state.gfSeries = e.target.value;
    renderGrafanaDrill();
  });
  $('inp-gf-interval')?.addEventListener('input', (e) => {
    state.gfInterval = e.target.value;
    renderGrafanaDrill();
  });
  for (const iv of [60, 30, 15, 10]) {
    $(`btn-gf-${iv}`)?.addEventListener('click', () => {
      state.gfInterval = String(iv);
      syncInputsFromState();
      renderGrafanaDrill();
    });
  }
  $('btn-share-gf')?.addEventListener('click', () => {
    const panel = $('share-panel');
    if (panel) panel.classList.remove('is-hidden');
    if ($('chk-share-drills')) $('chk-share-drills').checked = true;
    const { fullUrl } = updateSharePreview('grafana');
    copyText(fullUrl, 'gf-share-feedback');
  });

  $('inp-bs-gb')?.addEventListener('input', (e) => {
    state.bsGb = e.target.value;
    renderBetterStackRef();
  });

  window.addEventListener('hashchange', applyHashFromLocation);
}

function init() {
  initLangSwitcher();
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

export function bootApp(localeDict) {
  dict = localeDict;
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
}
