// 12 Audited Workload Scenarios (Demo Mode) for OverageIndex v2.0.
// Pure deterministic parameter presets consumed by build.mjs, app.mjs, and unit tests.

export const WORKLOAD_SCENARIOS = Object.freeze([
  Object.freeze({
    id: 'retry-storm-24h-sync',
    label: '01 · 24h 5× Retry Storm (Sync)',
    ingestedGB: '300',
    indexedM: '300',
    committedM: '300',
    queryGB: '3000',
    incidentQueryGB: '3000',
    spikeWindowHours: '24',
    spikeFactor: '5',
    spikeMode: 'sync'
  }),
  Object.freeze({
    id: 'json-bloat-24h-payload',
    label: '02 · 24h 5× JSON Bloat (Payload)',
    ingestedGB: '300',
    indexedM: '300',
    committedM: '300',
    queryGB: '3000',
    incidentQueryGB: '3000',
    spikeWindowHours: '24',
    spikeFactor: '5',
    spikeMode: 'payload'
  }),
  Object.freeze({
    id: 'weekend-loop-72h-sync',
    label: '03 · 72h 5× Weekend Loop (Sync)',
    ingestedGB: '300',
    indexedM: '300',
    committedM: '300',
    queryGB: '3000',
    incidentQueryGB: '3000',
    spikeWindowHours: '72',
    spikeFactor: '5',
    spikeMode: 'sync'
  }),
  Object.freeze({
    id: 'steady-baseline-300',
    label: '04 · Steady Baseline (300 GB / 300M)',
    ingestedGB: '300',
    indexedM: '300',
    committedM: '300',
    queryGB: '3000',
    incidentQueryGB: '3000',
    spikeWindowHours: '0',
    spikeFactor: '1',
    spikeMode: 'baseline'
  }),
  Object.freeze({
    id: 'early-team-80gb-floor',
    label: '05 · Early Team 80 GB ($49 Floor)',
    ingestedGB: '80',
    indexedM: '80',
    committedM: '80',
    queryGB: '800',
    incidentQueryGB: '800',
    spikeWindowHours: '24',
    spikeFactor: '5',
    spikeMode: 'sync'
  }),
  Object.freeze({
    id: 'signoz-floor-edge-122-5',
    label: '06 · SigNoz Floor Edge (122.5 GB)',
    ingestedGB: '122.5',
    indexedM: '122.5',
    committedM: '122.5',
    queryGB: '1225',
    incidentQueryGB: '1225',
    spikeWindowHours: '0',
    spikeFactor: '1',
    spikeMode: 'baseline'
  }),
  Object.freeze({
    id: 'ondemand-low-scan-3k',
    label: '07 · On-Demand Low Scan (Q=3k)',
    ingestedGB: '300',
    indexedM: '60',
    committedM: '0',
    queryGB: '3000',
    incidentQueryGB: '3000',
    spikeWindowHours: '0',
    spikeFactor: '1',
    spikeMode: 'baseline'
  }),
  Object.freeze({
    id: 'exact-crossover-4-5k',
    label: '08 · Exact Crossover (Q=4.5k, $255)',
    ingestedGB: '300',
    indexedM: '60',
    committedM: '0',
    queryGB: '4500',
    incidentQueryGB: '4500',
    spikeWindowHours: '0',
    spikeFactor: '1',
    spikeMode: 'baseline'
  }),
  Object.freeze({
    id: 'heavy-dashboard-scan-6k',
    label: '09 · Heavy Dashboard Scan (Q=6k)',
    ingestedGB: '300',
    indexedM: '60',
    committedM: '0',
    queryGB: '6000',
    incidentQueryGB: '6000',
    spikeWindowHours: '0',
    spikeFactor: '1',
    spikeMode: 'baseline'
  }),
  Object.freeze({
    id: 'oo-query-unknown-refused',
    label: '10 · OO Query Unknown (Refused)',
    ingestedGB: '300',
    indexedM: '300',
    committedM: '300',
    queryGB: null,
    incidentQueryGB: null,
    spikeWindowHours: '24',
    spikeFactor: '5',
    spikeMode: 'sync'
  }),
  Object.freeze({
    id: 'recommit-flip-30m-10kb',
    label: '11 · Re-Commit Flip (30M / 10KB)',
    ingestedGB: '300',
    indexedM: '30',
    committedM: '30',
    queryGB: '3000',
    incidentQueryGB: '3000',
    spikeWindowHours: '0',
    spikeFactor: '1',
    spikeMode: 'baseline'
  }),
  Object.freeze({
    id: 'high-volume-fleet-2400',
    label: '12 · High-Volume Fleet (2,400 GB)',
    ingestedGB: '2400',
    indexedM: '2400',
    committedM: '2000',
    queryGB: '24000',
    incidentQueryGB: '24000',
    spikeWindowHours: '24',
    spikeFactor: '5',
    spikeMode: 'sync'
  })
]);

export const STATUS_LABELS = Object.freeze({
  reproducible: '● Verified List',
  conditional: '◐ Assumed Contract',
  partial_only: '○ Partial · Refused',
  over_limit: '▲ Plan Cap Exceeded',
  invalid: '▲ Invalid Input'
});
