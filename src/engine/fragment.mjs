import { ENGINE_VERSION } from './core.mjs';

const ALLOWED_KEYS = new Set([
  'v',
  'rev',
  'gb',
  'eventsM',
  'commitM',
  'q',
  'iq',
  'incQ',
  'windowH',
  'factor',
  'mode',
  'drill',
  'nrEdition',
  'nrFull',
  'nrCore',
  'gfSeries',
  'gfInterval',
  'bsGb'
]);

function isBlank(val) {
  return val === null || val === undefined || String(val).trim() === '';
}

export function serializeFragment(state, { revision, includeDrills = false, roundNumbers = false } = {}) {
  const params = [];
  params.push(['v', ENGINE_VERSION]);
  params.push(['rev', revision]);

  const fmt = (val) => {
    if (isBlank(val)) return null;
    const trimmed = String(val).trim();
    if (!roundNumbers) return trimmed;
    const num = Number(trimmed);
    return Number.isFinite(num) ? String(Math.round(num)) : trimmed;
  };

  const qSerialized = isBlank(state.queryGB) ? 'unknown' : fmt(state.queryGB);

  const fields = [
    ['gb', fmt(state.ingestedGB)],
    ['eventsM', fmt(state.indexedM)],
    ['commitM', fmt(state.committedM)],
    ['q', qSerialized],
    ['windowH', fmt(state.spikeWindowHours)],
    ['factor', fmt(state.spikeFactor)],
    ['mode', state.spikeMode || 'baseline']
  ];

  if (state.incidentQueryGB !== undefined) {
    const iqSerialized = isBlank(state.incidentQueryGB) ? 'unknown' : fmt(state.incidentQueryGB);
    if (iqSerialized !== qSerialized) {
      fields.push(['iq', iqSerialized]);
    }
  }

  if (includeDrills) {
    if (state.drill) fields.push(['drill', String(state.drill)]);
    if (state.nrEdition) fields.push(['nrEdition', String(state.nrEdition)]);
    if (state.nrFull !== undefined) fields.push(['nrFull', String(state.nrFull)]);
    if (state.nrCore !== undefined) fields.push(['nrCore', String(state.nrCore)]);
    if (state.gfSeries !== undefined) fields.push(['gfSeries', String(state.gfSeries)]);
    if (state.gfInterval !== undefined) fields.push(['gfInterval', String(state.gfInterval)]);
    if (state.bsGb !== undefined) fields.push(['bsGb', String(state.bsGb)]);
  }

  for (const [k, v] of fields) {
    if (v !== null && v !== undefined && v !== '') {
      params.push([k, v]);
    }
  }

  return '#' + params.map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`).join('&');
}

export function parseFragment(hashString, expectedRevision) {
  if (!hashString || hashString === '#') {
    return { ok: true, empty: true, state: null };
  }

  const raw = hashString.startsWith('#') ? hashString.slice(1) : hashString;
  // Allow plain anchor links like #drill-newrelic, #drill-grafana, #ref-betterstack, #faq
  if (!raw.includes('=')) {
    return { ok: true, empty: true, anchor: raw, state: null };
  }

  const pairs = raw.split('&');
  const seen = new Set();
  const map = {};

  for (const pair of pairs) {
    if (!pair) continue;
    const eqIdx = pair.indexOf('=');
    if (eqIdx <= 0) {
      return { ok: false, status: 'invalid', error: `Malformed fragment segment: "${pair}"` };
    }
    let key;
    let val;
    try {
      key = decodeURIComponent(pair.slice(0, eqIdx));
      val = decodeURIComponent(pair.slice(eqIdx + 1));
    } catch {
      return { ok: false, status: 'invalid', error: 'Invalid percent-encoding in URL fragment' };
    }
    if (!ALLOWED_KEYS.has(key)) {
      return { ok: false, status: 'invalid', error: `Disallowed fragment parameter: "${key}"` };
    }
    if (seen.has(key)) {
      return { ok: false, status: 'invalid', error: `Duplicate fragment parameter: "${key}"` };
    }
    seen.add(key);
    map[key] = val;
  }

  // Fail-closed version & revision checks
  if (map.v !== ENGINE_VERSION) {
    return {
      ok: false,
      status: 'invalid',
      error: `Unsupported scenario engine version "${map.v || '(missing)'}". Expected v=${ENGINE_VERSION}. Refusing to replay with incompatible rules.`
    };
  }
  if (!map.rev || map.rev !== expectedRevision) {
    return {
      ok: false,
      status: 'invalid',
      error: `Unavailable rate revision "${map.rev || '(missing)'}". Loaded rate card is "${expectedRevision}". Refusing to silently substitute latest list prices.`
    };
  }

  if (seen.has('iq') && seen.has('incQ')) {
    return { ok: false, status: 'invalid', error: 'Duplicate incident query parameter: both "iq" and "incQ" present' };
  }

  const rawQ = map.q;
  const rawIQ = map.iq !== undefined ? map.iq : map.incQ;

  const parseOptionalQuery = (val) => {
    if (val === undefined) return undefined;
    const trimmed = String(val).trim();
    if (trimmed === '' || trimmed === 'unknown') return null;
    return trimmed;
  };

  const state = {
    ingestedGB: map.gb,
    indexedM: map.eventsM,
    committedM: map.commitM,
    queryGB: parseOptionalQuery(rawQ),
    incidentQueryGB: parseOptionalQuery(rawIQ),
    spikeWindowHours: map.windowH !== undefined ? map.windowH : '0',
    spikeFactor: map.factor !== undefined ? map.factor : '1',
    spikeMode: map.mode || 'baseline',
    drill: map.drill || null,
    nrEdition: map.nrEdition || null,
    nrFull: map.nrFull !== undefined ? map.nrFull : null,
    nrCore: map.nrCore !== undefined ? map.nrCore : null,
    gfSeries: map.gfSeries !== undefined ? map.gfSeries : null,
    gfInterval: map.gfInterval !== undefined ? map.gfInterval : null,
    bsGb: map.bsGb !== undefined ? map.bsGb : null
  };

  return { ok: true, empty: false, version: map.v, revision: map.rev, state };
}
