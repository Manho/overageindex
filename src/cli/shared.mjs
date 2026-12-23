// Shared offline deterministic calculation helpers for OverageIndex CLI & Local Stdio MCP server.
// Reuses the exact locked BigInt engine and pricing-schemas.json with zero network calls.

import { readFileSync } from 'node:fs';
import { assertValidPricingSchema } from '../schema/validate.mjs';
import {
  LEGAL_DISCLAIMER,
  simulateHotLogs
} from '../engine/core.mjs';
import {
  evaluateNewRelicSeats,
  evaluateGrafanaDpm,
  evaluateBetterStackRegional
} from '../engine/drills.mjs';
import { serializeFragment } from '../engine/fragment.mjs';
import { buildMarkdownReconciliation } from '../engine/markdown.mjs';
import { WORKLOAD_SCENARIOS } from '../site/scenarios.mjs';

export const CANONICAL_ORIGIN = 'https://overageindex.com';
export const VERIFY_URL = `${CANONICAL_ORIGIN}/methodology/`;

let cachedSchema = null;
let cachedPkg = null;

export function loadPricingSchema() {
  if (!cachedSchema) {
    const raw = readFileSync(new URL('../../data/pricing-schemas.json', import.meta.url), 'utf8');
    cachedSchema = assertValidPricingSchema(JSON.parse(raw));
  }
  return cachedSchema;
}

export function loadPackageMeta() {
  if (!cachedPkg) {
    const raw = readFileSync(new URL('../../package.json', import.meta.url), 'utf8');
    cachedPkg = JSON.parse(raw);
  }
  return cachedPkg;
}

export function freshnessMeta(schema) {
  return {
    schemaVersion: schema.revision,
    engineVersion: schema.engine,
    pricingVerifiedAt: schema.verifiedAt,
    verifyUrl: VERIFY_URL,
    offline: true
  };
}

export function resolveScenario(spec) {
  if (typeof spec !== 'string') {
    return { ok: false, error: 'scenario: must be a string ("01".."12" or scenario id)' };
  }
  const str = spec.trim();
  if (str === '') {
    return { ok: false, error: 'scenario: expected a number 01..12 or scenario id' };
  }
  if (/^(?:0?[1-9]|1[0-2])$/.test(str)) {
    const idx = Number(str) - 1;
    return { ok: true, index: idx, number: String(idx + 1).padStart(2, '0'), scenario: WORKLOAD_SCENARIOS[idx] };
  }
  const idx = WORKLOAD_SCENARIOS.findIndex((s) => s.id === str);
  if (idx >= 0) {
    return { ok: true, index: idx, number: String(idx + 1).padStart(2, '0'), scenario: WORKLOAD_SCENARIOS[idx] };
  }
  return {
    ok: false,
    error: `scenario: unknown scenario "${str}". Valid values are 01..12 or a scenario id (e.g. retry-storm-24h-sync)`
  };
}

function formatRationalTrimmed(rat, maxDecimals = 12) {
  const raw = rat.toFixed(maxDecimals);
  return raw.replace(/(\.\d*?[1-9])0+$/, '$1').replace(/\.0+$/, '');
}

function normalizeScalar(val, fieldName, { allowNull = false } = {}) {
  if (val === undefined) return { ok: true, provided: false, value: undefined };
  if (val === null) {
    if (allowNull) return { ok: true, provided: true, value: null };
    return { ok: false, error: `${fieldName}: cannot be null` };
  }
  if (typeof val === 'number') {
    if (!Number.isFinite(val)) return { ok: false, error: `${fieldName}: must be a finite number` };
    return { ok: true, provided: true, value: String(val) };
  }
  if (typeof val === 'string') {
    const trimmed = val.trim();
    if (trimmed === '') {
      if (allowNull) return { ok: true, provided: true, value: null };
      return { ok: false, error: `${fieldName}: must not be empty` };
    }
    if (allowNull && trimmed.toLowerCase() === 'unknown') {
      return { ok: true, provided: true, value: null };
    }
    return { ok: true, provided: true, value: trimmed };
  }
  return { ok: false, error: `${fieldName}: must be a number or numeric string` };
}

function collectRefs(schema, refIds) {
  const unique = [...new Set(refIds)].sort();
  return unique
    .map((id) => {
      const s = schema.sources[id];
      if (!s) return null;
      return {
        id,
        vendor: s.vendor,
        section: s.section,
        url: s.url,
        checkedAt: s.checkedAt
      };
    })
    .filter(Boolean);
}

function formatLineResult(line) {
  return {
    id: line.id,
    label: line.label,
    op: line.op,
    unit: line.unit,
    missing: line.missing,
    amountUSD: line.missing || !line.amount ? null : line.amount.formatUSD(),
    amountFixed: line.missing || !line.amount ? null : line.amount.toFixed(2),
    amountCents: line.missing || !line.amount ? null : Number(line.amount.toCents()),
    formulaText: line.formulaText
  };
}

export function buildFreshMarkdown(sim, schema, { shareUrl = null } = {}) {
  const baseMd = buildMarkdownReconciliation(sim, schema);
  const metaLines = [
    '',
    '## Verification Metadata',
    '',
    `- **schemaVersion**: \`${schema.revision}\``,
    `- **pricingVerifiedAt**: \`${schema.verifiedAt}\``,
    `- **verifyUrl**: ${VERIFY_URL}`,
    '- **offline**: `true` (100% local BigInt calculation, zero network calls)'
  ];
  if (shareUrl) {
    metaLines.push(`- **shareUrl**: ${shareUrl}`);
  }
  return `${baseMd}\n${metaLines.join('\n')}`;
}

export function runAudit(schema, rawOpts = {}, { defaultQueryUnknown = false } = {}) {
  const errors = [];
  let baseScenario = WORKLOAD_SCENARIOS[0];
  let selectedScenarioId = null;

  if (rawOpts.scenario !== undefined) {
    const resolved = resolveScenario(rawOpts.scenario);
    if (!resolved.ok) {
      return { ok: false, errors: [resolved.error] };
    }
    baseScenario = resolved.scenario;
    selectedScenarioId = baseScenario.id;
  }

  const gb = normalizeScalar(rawOpts.baselineGb, 'baselineGb');
  const eventsM = normalizeScalar(rawOpts.baselineEventsM, 'baselineEventsM');
  const commitM = normalizeScalar(rawOpts.commitM, 'commitM');
  const queryGb = normalizeScalar(rawOpts.queryGb, 'queryGb', { allowNull: true });
  const incQueryGb = normalizeScalar(rawOpts.incidentQueryGb, 'incidentQueryGb', { allowNull: true });
  const spikeHours = normalizeScalar(rawOpts.spikeHours, 'spikeHours');
  const spikeMult = normalizeScalar(rawOpts.spikeMultiplier, 'spikeMultiplier');

  for (const r of [gb, eventsM, commitM, queryGb, incQueryGb, spikeHours, spikeMult]) {
    if (!r.ok) errors.push(r.error);
  }

  let resolvedSpikeMode = baseScenario.spikeMode;
  if (rawOpts.spikeMode !== undefined) {
    if (typeof rawOpts.spikeMode !== 'string') {
      errors.push('spikeMode: must be one of sync, payload, baseline');
    } else {
      const trimmedMode = rawOpts.spikeMode.trim();
      if (!['sync', 'payload', 'baseline'].includes(trimmedMode)) {
        errors.push(`spikeMode: must be one of sync, payload, baseline (got "${trimmedMode}")`);
      } else {
        resolvedSpikeMode = trimmedMode;
      }
    }
  }

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  const useUnknownQueryDefault =
    defaultQueryUnknown && rawOpts.scenario === undefined && !queryGb.provided;

  const resolvedQueryGB = queryGb.provided
    ? queryGb.value
    : useUnknownQueryDefault
      ? null
      : baseScenario.queryGB;

  const resolvedIncidentQueryGB = incQueryGb.provided
    ? incQueryGb.value
    : queryGb.provided
      ? queryGb.value
      : useUnknownQueryDefault
        ? null
        : baseScenario.incidentQueryGB;

  const scenarioInput = {
    ingestedGB: gb.provided ? gb.value : baseScenario.ingestedGB,
    indexedM: eventsM.provided ? eventsM.value : baseScenario.indexedM,
    committedM: commitM.provided ? commitM.value : baseScenario.committedM,
    queryGB: resolvedQueryGB,
    incidentQueryGB: resolvedIncidentQueryGB,
    spikeWindowHours: spikeHours.provided ? spikeHours.value : baseScenario.spikeWindowHours,
    spikeFactor: spikeMult.provided ? spikeMult.value : baseScenario.spikeFactor,
    spikeMode: resolvedSpikeMode
  };

  const sim = simulateHotLogs(schema, scenarioInput);
  if (!sim.ok) {
    return { ok: false, errors: sim.errors };
  }

  // Compute sync vs payload divergence on exact unrounded spike window/factor (or 24h 5x reference for baseline)
  const cmpWin =
    sim.inputs.spikeMode === 'baseline' ? '24' : scenarioInput.spikeWindowHours;
  const cmpFactor =
    sim.inputs.spikeMode === 'baseline' ? '5' : scenarioInput.spikeFactor;

  const syncCmp = simulateHotLogs(schema, {
    ...scenarioInput,
    spikeWindowHours: cmpWin,
    spikeFactor: cmpFactor,
    spikeMode: 'sync'
  });
  const payloadCmp = simulateHotLogs(schema, {
    ...scenarioInput,
    spikeWindowHours: cmpWin,
    spikeFactor: cmpFactor,
    spikeMode: 'payload'
  });

  const ddSync = syncCmp.ok ? syncCmp.rows.find((r) => r.vendor === 'Datadog') : null;
  const ddPayload = payloadCmp.ok ? payloadCmp.rows.find((r) => r.vendor === 'Datadog') : null;

  let datadogDivergence = null;
  if (ddSync && ddPayload && ddSync.delta !== null && ddPayload.delta !== null) {
    const ratio = ddPayload.delta.isZero()
      ? '1.0x'
      : `${ddSync.delta.div(ddPayload.delta).toFixed(1)}x`;
    datadogDivergence = {
      spikeHours: cmpWin,
      spikeMultiplier: cmpFactor,
      extraGb: syncCmp.expanded.delta.extraGB.toFixed(2),
      extraEventsMOnSync: syncCmp.expanded.delta.extraIndexedM.toFixed(2),
      syncIncidentUSD: ddSync.incident.total.formatUSD(),
      syncIncidentFixed: ddSync.incident.total.toFixed(2),
      syncIncidentCents: Number(ddSync.incident.total.toCents()),
      syncDeltaUSD: ddSync.delta.formatUSD({ signed: true }),
      syncDeltaFixed: ddSync.delta.toFixed(2),
      syncDeltaCents: Number(ddSync.delta.toCents()),
      syncIndexOverageDeltaUSD: ddSync.indexOverageDelta.formatUSD({ signed: true }),
      syncIndexOverageDeltaCents: Number(ddSync.indexOverageDelta.toCents()),
      payloadIncidentUSD: ddPayload.incident.total.formatUSD(),
      payloadIncidentFixed: ddPayload.incident.total.toFixed(2),
      payloadIncidentCents: Number(ddPayload.incident.total.toCents()),
      payloadDeltaUSD: ddPayload.delta.formatUSD({ signed: true }),
      payloadDeltaFixed: ddPayload.delta.toFixed(2),
      payloadDeltaCents: Number(ddPayload.delta.toCents()),
      syncVsPayloadRatio: ratio
    };
  }

  const shareFragment = serializeFragment(scenarioInput, {
    revision: schema.revision,
    roundNumbers: Boolean(rawOpts.roundShare)
  });
  const shareUrl = `${CANONICAL_ORIGIN}/${shareFragment}`;

  const vendors = sim.rows.map((r) => {
    const refIds = [
      ...r.incident.refs,
      ...r.incident.lines.flatMap((l) => l.refs)
    ];
    const refused = r.baseline.total === null || r.incident.total === null;
    return {
      planId: r.planId,
      vendor: r.vendor,
      displayName: r.displayName,
      contractBasis: r.contractBasis,
      status: r.status,
      refused,
      refusalReason: refused
        ? r.incident.total === null
          ? r.incident.totalFormulaText
          : r.baseline.totalFormulaText
        : null,
      baselineUSD: r.baseline.total ? r.baseline.total.formatUSD() : null,
      baselineFixed: r.baseline.total ? r.baseline.total.toFixed(2) : null,
      baselineCents: r.baseline.total ? Number(r.baseline.total.toCents()) : null,
      incidentUSD: r.incident.total ? r.incident.total.formatUSD() : null,
      incidentFixed: r.incident.total ? r.incident.total.toFixed(2) : null,
      incidentCents: r.incident.total ? Number(r.incident.total.toCents()) : null,
      deltaUSD: r.delta ? r.delta.formatUSD({ signed: true }) : null,
      deltaFixed: r.delta ? r.delta.toFixed(2) : null,
      deltaCents: r.delta ? Number(r.delta.toCents()) : null,
      indexOverageDeltaUSD: r.indexOverageDelta ? r.indexOverageDelta.formatUSD({ signed: true }) : null,
      indexOverageDeltaCents: r.indexOverageDelta ? Number(r.indexOverageDelta.toCents()) : null,
      lines: {
        baseline: r.baseline.lines.map(formatLineResult),
        incident: r.incident.lines.map(formatLineResult)
      },
      sources: collectRefs(schema, refIds)
    };
  });

  const markdown = buildFreshMarkdown(sim, schema, { shareUrl });

  return {
    ok: true,
    sim,
    data: {
      ...freshnessMeta(schema),
      currency: schema.currency,
      scope: schema.scope,
      scenarioId: selectedScenarioId,
      inputs: {
        baselineGb: sim.inputs.ingestedGB.toFixed(2),
        baselineEventsM: sim.inputs.indexedM.toFixed(2),
        commitM: sim.inputs.committedM.toFixed(2),
        queryGb: sim.inputs.queryGB ? sim.inputs.queryGB.toFixed(2) : null,
        incidentQueryGb: sim.expanded.incident.queryGB ? sim.expanded.incident.queryGB.toFixed(2) : null,
        spikeHours: sim.inputs.spikeWindowHours.toFixed(2),
        spikeMultiplier: sim.inputs.spikeFactor.toFixed(2),
        spikeMode: sim.inputs.spikeMode
      },
      expanded: {
        incidentGb: sim.expanded.incident.ingestedGB.toFixed(2),
        incidentEventsM: sim.expanded.incident.indexedM.toFixed(2),
        extraGb: sim.expanded.delta.extraGB.toFixed(2),
        extraEventsM: sim.expanded.delta.extraIndexedM.toFixed(2),
        avgBytesPerEventBaseline: sim.derived.avgBytesBaseline ? sim.derived.avgBytesBaseline.toFixed(0) : null,
        avgBytesPerEventIncident: sim.derived.avgBytesIncident ? sim.derived.avgBytesIncident.toFixed(0) : null
      },
      datadogDivergence,
      vendors,
      shareFragment,
      shareUrl,
      markdown,
      disclaimer: LEGAL_DISCLAIMER
    }
  };
}

const BILLING_MAP = {
  annual: 'annualMonthlyEquiv',
  monthly: 'monthlyBilling',
  payg: 'payAsYouGo'
};

export function runDrillNewRelic(schema, rawOpts = {}) {
  const errors = [];

  let edition = 'standard';
  if (rawOpts.edition !== undefined) {
    if (typeof rawOpts.edition !== 'string') {
      errors.push('edition: must be a string ("standard" or "pro")');
    } else {
      edition = rawOpts.edition.trim();
    }
  }

  let billing = null;
  if (rawOpts.billing !== undefined) {
    if (typeof rawOpts.billing !== 'string') {
      errors.push('billing: must be a string ("annual", "monthly", or "payg")');
    } else {
      const trimmedBilling = rawOpts.billing.trim();
      if (!Object.prototype.hasOwnProperty.call(BILLING_MAP, trimmedBilling)) {
        errors.push(`billing: must be one of annual, monthly, payg (got "${trimmedBilling}")`);
      } else {
        billing = trimmedBilling;
      }
    }
  }

  const checkIntArg = (val, name, fallback) => {
    if (val === undefined) return fallback;
    if (typeof val === 'number') {
      if (!Number.isSafeInteger(val) || val < 0) {
        errors.push(`${name}: must be a non-negative integer`);
        return fallback;
      }
      return val;
    }
    if (typeof val === 'string') {
      const trimmed = val.trim();
      if (trimmed === '') {
        errors.push(`${name}: must not be empty`);
        return fallback;
      }
      return trimmed;
    }
    errors.push(`${name}: must be a non-negative integer`);
    return fallback;
  };

  const fullUsers = checkIntArg(rawOpts.fullUsers, 'fullUsers', 5);
  const coreUsers = checkIntArg(rawOpts.coreUsers, 'coreUsers', 0);

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  const res = evaluateNewRelicSeats(schema, { edition, fullUsers, coreUsers });
  if (!res.ok) {
    return { ok: false, errors: res.errors };
  }

  const base5 = evaluateNewRelicSeats(schema, { edition: 'standard', fullUsers: 5, coreUsers: 0 }).total;

  const basePayload = {
    ...freshnessMeta(schema),
    currency: schema.currency,
    drill: 'new-relic',
    edition: res.edition,
    fullUsers: res.fullUsers,
    coreUsers: res.coreUsers,
    status: res.status,
    comparison5Full1CoreUSD: res.comparison5Full1Core.formatUSD(),
    comparison5Full1CoreCents: Number(res.comparison5Full1Core.toCents()),
    sources: collectRefs(schema, res.refs),
    disclaimer: LEGAL_DISCLAIMER
  };

  if (res.status === 'over_limit') {
    return {
      ok: true,
      data: {
        ...basePayload,
        refused: true,
        maxFullUsers: res.maxFullUsers,
        totalUSD: null,
        totalCents: null,
        message: res.message
      }
    };
  }

  if (res.edition === 'standard') {
    return {
      ok: true,
      data: {
        ...basePayload,
        refused: false,
        maxFullUsers: res.maxFullUsers,
        fullTotalUSD: res.fullTotal.formatUSD(),
        fullTotalCents: Number(res.fullTotal.toCents()),
        coreTotalUSD: res.coreTotal.formatUSD(),
        coreTotalCents: Number(res.coreTotal.toCents()),
        totalUSD: res.total.formatUSD(),
        totalFixed: res.total.toFixed(2),
        totalCents: Number(res.total.toCents()),
        formulaText: res.formulaText
      }
    };
  }

  const formatProOption = (opt) => {
    const diff = opt.total.sub(base5);
    return {
      label: opt.label,
      ratePerFullUSD: opt.ratePerFull.formatUSD(),
      ratePerFullCents: Number(opt.ratePerFull.toCents()),
      totalUSD: opt.total.formatUSD(),
      totalFixed: opt.total.toFixed(2),
      totalCents: Number(opt.total.toCents()),
      deltaVs5StandardUSD: diff.formatUSD({ signed: true }),
      deltaVs5StandardCents: Number(diff.toCents())
    };
  };

  const proOptions = {
    annual: formatProOption(res.proOptions.annualMonthlyEquiv),
    monthly: formatProOption(res.proOptions.monthlyBilling),
    payg: formatProOption(res.proOptions.payAsYouGo)
  };

  const selected = billing ? proOptions[billing] : null;

  return {
    ok: true,
    data: {
      ...basePayload,
      refused: false,
      coreTotalUSD: res.coreTotal.formatUSD(),
      coreTotalCents: Number(res.coreTotal.toCents()),
      selectedBilling: billing,
      selectedTotalUSD: selected ? selected.totalUSD : null,
      selectedTotalCents: selected ? selected.totalCents : null,
      proOptions
    }
  };
}

export function runDrillGrafana(schema, rawOpts = {}) {
  const active = normalizeScalar(rawOpts.activeSeries, 'activeSeries');
  const interval = normalizeScalar(rawOpts.scrapeIntervalSec, 'scrapeIntervalSec');
  const errs = [active, interval].filter((r) => !r.ok).map((r) => r.error);
  if (errs.length > 0) return { ok: false, errors: errs };

  const res = evaluateGrafanaDpm(schema, {
    activeSeries: active.provided ? active.value : '8000',
    scrapeIntervalSec: interval.provided ? interval.value : '60'
  });
  if (!res.ok) return { ok: false, errors: res.errors };

  return {
    ok: true,
    data: {
      ...freshnessMeta(schema),
      currency: schema.currency,
      drill: 'grafana',
      status: res.status,
      activeSeries: res.activeSeries.toFixed(0),
      scrapeIntervalSec: formatRationalTrimmed(res.scrapeIntervalSec, 12),
      dpmPerSeries: formatRationalTrimmed(res.dpmPerSeries, 6),
      totalDpm: res.totalDpm.toFixed(0),
      includedSeries: res.includedSeries.toFixed(0),
      billableSeries: res.billableSeries.toFixed(0),
      excessSeries: res.excessSeries.toFixed(0),
      firstTierRatePerThousandUSD: res.firstTierRatePerThousand.formatUSD(),
      illustrativeFirstTierUSD: res.illustrativeFirstTierUSD.formatUSD(),
      illustrativeFirstTierFixed: res.illustrativeFirstTierUSD.toFixed(2),
      illustrativeFirstTierCents: Number(res.illustrativeFirstTierUSD.toCents()),
      proPlatformFeeUSD: res.proPlatformFeeUSD.formatUSD(),
      proPlatformFeeCents: Number(res.proPlatformFeeUSD.toCents()),
      formulaText: res.formulaText,
      sources: collectRefs(schema, res.refs),
      disclaimer: LEGAL_DISCLAIMER
    }
  };
}

export function runDrillBetterStack(schema, rawOpts = {}) {
  const gb = normalizeScalar(rawOpts.monthlyGb, 'monthlyGb');
  if (!gb.ok) return { ok: false, errors: [gb.error] };

  const res = evaluateBetterStackRegional(schema, {
    ingestedGB: gb.provided ? gb.value : '303'
  });
  if (!res.ok) return { ok: false, errors: res.errors };

  return {
    ok: true,
    data: {
      ...freshnessMeta(schema),
      currency: schema.currency,
      drill: 'better-stack',
      status: res.status,
      ingestedGb: res.ingestedGB.toFixed(2),
      freeIngestGb: res.freeIngestGB.toFixed(0),
      freeRetentionDays: res.freeRetentionDays,
      billableIngestGb: res.billableIngestGB.toFixed(2),
      retentionVerified: res.retentionVerified,
      regions: res.regions.map((r) => ({
        code: r.code,
        label: r.label,
        ingestRateUSD: r.ingestRate.formatUSD(),
        retentionListRateUSD: r.retentionRate.formatUSD(),
        billableIngestGb: r.billableIngestGB.toFixed(2),
        ingestUSD: r.ingestUSD.formatUSD(),
        ingestFixed: r.ingestUSD.toFixed(2),
        ingestCents: Number(r.ingestUSD.toCents()),
        retentionStatus: 'Unverified',
        retentionFeeUSD: null,
        total30dStatus: 'Unverified',
        total30dUSD: null
      })),
      unverifiedBoundary: res.unverifiedNote,
      sources: collectRefs(schema, res.refs),
      disclaimer: LEGAL_DISCLAIMER
    }
  };
}

export function buildSchemasReport(schema, { monthlyGbForBetterStack = '303' } = {}) {
  const bs = runDrillBetterStack(schema, { monthlyGb: monthlyGbForBetterStack });
  if (!bs.ok) return { ok: false, errors: bs.errors };

  return {
    ok: true,
    data: {
      ...freshnessMeta(schema),
      currency: schema.currency,
      domain: schema.domain,
      scope: schema.scope,
      plans: schema.plans,
      drills: schema.drills,
      regionalReferences: {
        betterStackTelemetry: {
          ...schema.regionalReferences.betterStackTelemetry,
          sampleEvaluation: {
            ingestedGb: bs.data.ingestedGb,
            billableIngestGb: bs.data.billableIngestGb,
            regions: bs.data.regions,
            unverifiedBoundary: bs.data.unverifiedBoundary
          }
        }
      },
      unverifiedBoundaries: [
        {
          vendor: 'Better Stack',
          boundary: 'Retention fee and 30-day total',
          status: 'Unverified',
          reason: bs.data.unverifiedBoundary
        },
        {
          vendor: 'Honeycomb',
          boundary: 'Dollar estimates above published base tier',
          status: 'Unverified',
          reason: 'Intermediate Pro tiers and overage terms are unpublished; $3/M linear extrapolation is prohibited.'
        },
        {
          vendor: 'Axiom',
          boundary: '30-day hot log main table inclusion',
          status: 'Unverified',
          reason: 'Query metering uses compute GB-hours, which cannot be derived from scanned GB or ingest volume.'
        },
        {
          vendor: 'ClickHouse Observability',
          boundary: 'GA list pricing and standard search quota',
          status: 'Unverified',
          reason: 'Deferred until post-beta GA rates and search quota boundaries are finalized.'
        }
      ],
      coverageBoundaries: schema.coverageBoundaries,
      sources: schema.sources,
      revisionLog: schema.revisionLog,
      scenarios: WORKLOAD_SCENARIOS.map((sc, i) => ({
        number: String(i + 1).padStart(2, '0'),
        id: sc.id,
        label: sc.label,
        ingestedGB: sc.ingestedGB,
        indexedM: sc.indexedM,
        committedM: sc.committedM,
        queryGB: sc.queryGB,
        spikeWindowHours: sc.spikeWindowHours,
        spikeFactor: sc.spikeFactor,
        spikeMode: sc.spikeMode
      })),
      disclaimer: LEGAL_DISCLAIMER
    }
  };
}
