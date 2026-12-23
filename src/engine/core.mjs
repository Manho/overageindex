import { Rat } from './decimal.mjs';

export const ENGINE_VERSION = '1';
export const BILLING_HOURS = 720;

export const LEGAL_DISCLAIMER =
  'Independent estimate; not affiliated with or endorsed by any listed vendor. Calculated from public list prices for the stated region, contract basis, volume, and verification date, covering listed line items only. Excludes private discounts, credits, taxes, migration labor, and unlisted services. Vendor metering and rounding may differ; refer to official order forms and invoices for actual charges.';

function isUnknown(val) {
  return val === null || val === undefined || (typeof val === 'string' && val.trim() === '');
}

function parseNonNeg(val, fieldName) {
  if (isUnknown(val)) return { ok: true, unknown: true, value: null };
  try {
    return { ok: true, unknown: false, value: Rat.from(val, { allowNegative: false }) };
  } catch (err) {
    return { ok: false, error: `${fieldName}: ${err.message}` };
  }
}

function evalLineOp(line, inputs) {
  const qtyVal = inputs[line.qty];
  if (qtyVal === null || qtyVal === undefined) {
    return {
      id: line.id,
      label: line.label,
      op: line.op,
      unit: line.unit,
      missing: true,
      missingFields: [line.qty],
      amount: null,
      formulaText: `${line.qty} is unknown`,
      refs: line.refs
    };
  }

  if (line.op === 'linear') {
    const rate = Rat.from(line.rate);
    const amount = qtyVal.mul(rate);
    return {
      id: line.id,
      label: line.label,
      op: line.op,
      unit: line.unit,
      missing: false,
      qty: qtyVal,
      rate,
      amount,
      formulaText: `${qtyVal.formatNumber(2)} ${line.unit} × $${rate.toFixed(2)}`,
      refs: line.refs
    };
  }

  if (line.op === 'commitOverage') {
    const commitVal = inputs[line.commit];
    if (commitVal === null || commitVal === undefined) {
      return {
        id: line.id,
        label: line.label,
        op: line.op,
        unit: line.unit,
        missing: true,
        missingFields: [line.commit],
        amount: null,
        formulaText: `${line.commit} is unknown`,
        refs: line.refs
      };
    }
    const committedRate = Rat.from(line.committedRate);
    const excessRate = Rat.from(line.excessRate);
    const overageQty = Rat.max(qtyVal.sub(commitVal), Rat.ZERO);
    const committedAmount = commitVal.mul(committedRate);
    const overageAmount = overageQty.mul(excessRate);
    const amount = committedAmount.add(overageAmount);
    return {
      id: line.id,
      label: line.label,
      op: line.op,
      unit: line.unit,
      missing: false,
      qty: qtyVal,
      commit: commitVal,
      overageQty,
      committedRate,
      excessRate,
      committedAmount,
      overageAmount,
      amount,
      formulaText: `${commitVal.formatNumber(2)}M × $${committedRate.toFixed(2)} + max(${qtyVal.formatNumber(2)}M − ${commitVal.formatNumber(2)}M, 0) × $${excessRate.toFixed(2)}`,
      refs: line.refs
    };
  }

  throw new Error(`Unsupported line operator: ${line.op}`);
}

function evalTotalOp(totalSpec, lineMap) {
  const targetLines = totalSpec.lines.map((id) => lineMap.get(id));
  const missing = targetLines.filter((l) => !l || l.missing);
  if (missing.length > 0) {
    return { missing: true, amount: null, floorApplied: false };
  }

  let sum = Rat.ZERO;
  for (const l of targetLines) {
    sum = sum.add(l.amount);
  }

  if (totalSpec.op === 'sum') {
    return {
      missing: false,
      amount: sum,
      rawSum: sum,
      floorApplied: false,
      formulaText: targetLines.map((l) => l.amount.formatUSD()).join(' + ')
    };
  }

  if (totalSpec.op === 'floorSpend') {
    const minimum = Rat.from(totalSpec.minimumUSD);
    const amount = Rat.max(minimum, sum);
    const floorApplied = sum.cmp(minimum) < 0;
    return {
      missing: false,
      amount,
      rawSum: sum,
      minimum,
      floorApplied,
      formulaText: `max($${minimum.toFixed(2)}, ${sum.formatUSD()})`
    };
  }

  throw new Error(`Unsupported total operator: ${totalSpec.op}`);
}

export function evaluatePlan(plan, rawInputs) {
  const missingRequired = [];
  const lineResults = [];
  const lineMap = new Map();

  for (const line of plan.lines) {
    const res = evalLineOp(line, rawInputs);
    lineResults.push(res);
    lineMap.set(line.id, res);
    if (res.missing && res.missingFields) {
      for (const f of res.missingFields) missingRequired.push(f);
    }
  }

  const totalRes = evalTotalOp(plan.total, lineMap);
  const partialAllowed = new Set(plan.partialWhenMissing || []);

  if (missingRequired.length > 0) {
    const allPartialAllowed = missingRequired.every((f) => partialAllowed.has(f));
    const knownLines = lineResults.filter((l) => !l.missing);
    return {
      planId: plan.id,
      vendor: plan.vendor,
      displayName: plan.displayName,
      contractBasis: plan.contractBasis,
      status: allPartialAllowed && knownLines.length > 0 ? 'partial_only' : 'invalid',
      missingFields: [...new Set(missingRequired)],
      lines: lineResults,
      total: null,
      totalFormulaText: `Total refused: missing ${[...new Set(missingRequired)].join(', ')}`,
      floorApplied: false,
      refs: plan.total.refs
    };
  }

  return {
    planId: plan.id,
    vendor: plan.vendor,
    displayName: plan.displayName,
    contractBasis: plan.contractBasis,
    status: plan.defaultStatus,
    missingFields: [],
    lines: lineResults,
    total: totalRes.amount,
    rawSum: totalRes.rawSum,
    minimum: totalRes.minimum || null,
    floorApplied: totalRes.floorApplied,
    totalFormulaText: totalRes.formulaText,
    refs: plan.total.refs
  };
}

export function validateScenarioInputs(raw) {
  const errors = [];
  if (!raw || typeof raw !== 'object') {
    return { ok: false, errors: ['Scenario input must be an object'] };
  }

  if (raw.retentionDays !== undefined && Number(raw.retentionDays) !== 30) {
    errors.push(`retentionDays: only 30-day retention is supported in v1 (got ${raw.retentionDays})`);
  }

  const gb = parseNonNeg(raw.ingestedGB, 'ingestedGB');
  const indexed = parseNonNeg(raw.indexedM, 'indexedM');
  const commit = parseNonNeg(raw.committedM, 'committedM');
  const query = parseNonNeg(raw.queryGB, 'queryGB');
  const incidentQuery =
    raw.incidentQueryGB !== undefined ? parseNonNeg(raw.incidentQueryGB, 'incidentQueryGB') : query;
  const windowH =
    raw.spikeWindowHours !== undefined ? parseNonNeg(raw.spikeWindowHours, 'spikeWindowHours') : { ok: true, unknown: false, value: Rat.ZERO };
  const factor =
    raw.spikeFactor !== undefined ? parseNonNeg(raw.spikeFactor, 'spikeFactor') : { ok: true, unknown: false, value: Rat.ONE };

  for (const r of [gb, indexed, commit, query, incidentQuery, windowH, factor]) {
    if (!r.ok) errors.push(r.error);
  }

  if (gb.ok && gb.unknown) errors.push('ingestedGB: required');
  if (indexed.ok && indexed.unknown) errors.push('indexedM: required');
  if (commit.ok && commit.unknown) errors.push('committedM: required (explicitly pass 0 for pure on-demand)');

  if (windowH.ok && !windowH.unknown && windowH.value.cmp(Rat.from(BILLING_HOURS)) > 0) {
    errors.push(`spikeWindowHours: cannot exceed ${BILLING_HOURS} hours in a 30-day period`);
  }
  if (factor.ok && !factor.unknown && factor.value.cmp(Rat.ONE) < 0) {
    errors.push('spikeFactor: must be >= 1');
  }

  const mode = raw.spikeMode || 'baseline';
  if (!['baseline', 'sync', 'payload'].includes(mode)) {
    errors.push(`spikeMode: must be one of baseline, sync, payload (got ${mode})`);
  }

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    inputs: {
      ingestedGB: gb.value,
      indexedM: indexed.value,
      committedM: commit.value,
      queryGB: query.unknown ? null : query.value,
      incidentQueryGB: incidentQuery.unknown ? null : incidentQuery.value,
      spikeWindowHours: windowH.unknown ? Rat.ZERO : windowH.value,
      spikeFactor: factor.unknown ? Rat.ONE : factor.value,
      spikeMode: mode
    }
  };
}

export function applySpike(inputs) {
  const { ingestedGB, indexedM, committedM, queryGB, incidentQueryGB, spikeWindowHours, spikeFactor, spikeMode } = inputs;
  const effectiveWindow = spikeMode === 'baseline' ? Rat.ZERO : spikeWindowHours;
  const effectiveFactor = spikeMode === 'baseline' ? Rat.ONE : spikeFactor;

  // extra = baseline * (factor - 1) * windowH / 720
  const multiplierDelta = effectiveFactor.sub(Rat.ONE).mul(effectiveWindow).div(Rat.from(BILLING_HOURS));
  const extraGB = ingestedGB.mul(multiplierDelta);
  const incidentGB = ingestedGB.add(extraGB);

  const extraIndexedM = spikeMode === 'sync' ? indexedM.mul(multiplierDelta) : Rat.ZERO;
  const incidentIndexedM = indexedM.add(extraIndexedM);

  return {
    baseline: {
      ingestedGB,
      indexedM,
      committedM, // Locked!
      queryGB
    },
    incident: {
      ingestedGB: incidentGB,
      indexedM: incidentIndexedM,
      committedM, // Strictly locked — never altered by incident spike
      queryGB: incidentQueryGB
    },
    delta: {
      extraGB,
      extraIndexedM
    }
  };
}

export function simulateHotLogs(schema, rawScenario) {
  if (!schema || schema.schema !== 1 || schema.engine !== ENGINE_VERSION) {
    return {
      ok: false,
      status: 'invalid',
      errors: ['Unsupported schema or engine version']
    };
  }

  const validated = validateScenarioInputs(rawScenario);
  if (!validated.ok) {
    return {
      ok: false,
      status: 'invalid',
      errors: validated.errors
    };
  }

  const expanded = applySpike(validated.inputs);

  // Fixed alphabetical order by vendor name — never sorted by price
  const orderedPlans = [...schema.plans].sort((a, b) => a.vendor.localeCompare(b.vendor, 'en'));

  const rows = orderedPlans.map((plan) => {
    const baseline = evaluatePlan(plan, expanded.baseline);
    const incident = evaluatePlan(plan, expanded.incident);
    const canDelta = baseline.total !== null && incident.total !== null;
    const delta = canDelta ? incident.total.sub(baseline.total) : null;

    // Extract Datadog on-demand index overage delta specifically for callout
    let indexOverageDelta = null;
    const baseIndex = baseline.lines.find((l) => l.op === 'commitOverage');
    const incIndex = incident.lines.find((l) => l.op === 'commitOverage');
    if (baseIndex && incIndex && !baseIndex.missing && !incIndex.missing) {
      indexOverageDelta = incIndex.overageAmount.sub(baseIndex.overageAmount);
    }

    return {
      planId: plan.id,
      vendor: plan.vendor,
      displayName: plan.displayName,
      contractBasis: plan.contractBasis,
      status: incident.status === 'reproducible' ? baseline.status : incident.status,
      baseline,
      incident,
      delta,
      indexOverageDelta
    };
  });

  // Compute average bytes/event for transparency (derived metric only)
  const avgBytesBaseline =
    validated.inputs.indexedM.isZero()
      ? null
      : validated.inputs.ingestedGB.mul(Rat.from(1000)).div(validated.inputs.indexedM);
  const avgBytesIncident =
    expanded.incident.indexedM.isZero()
      ? null
      : expanded.incident.ingestedGB.mul(Rat.from(1000)).div(expanded.incident.indexedM);

  return {
    ok: true,
    revision: schema.revision,
    engine: schema.engine,
    verifiedAt: schema.verifiedAt,
    currency: schema.currency,
    scope: schema.scope,
    inputs: validated.inputs,
    expanded,
    derived: {
      avgBytesBaseline,
      avgBytesIncident
    },
    rows
  };
}

export function computeSigNozIncremental({ priorUsageUSD, addedLogUSD, minimumUSD = '49.00' }) {
  const prior = Rat.from(priorUsageUSD, { allowNegative: false });
  const added = Rat.from(addedLogUSD, { allowNegative: false });
  const floor = Rat.from(minimumUSD, { allowNegative: false });
  const before = Rat.max(floor, prior);
  const after = Rat.max(floor, prior.add(added));
  return {
    before,
    after,
    incremental: after.sub(before)
  };
}

export function computeNextMonthRecommit(schema, { ingestedGB, indexedM, lockedCommittedM = null }) {
  const gb = Rat.from(ingestedGB, { allowNegative: false });
  const idx = Rat.from(indexedM, { allowNegative: false });
  const ddPlan = schema.plans.find((p) => p.id === 'dd.logs.standard.monthly');
  const szPlan = schema.plans.find((p) => p.id === 'signoz.teams.monthly.logsOnly');

  const ddRecommit = evaluatePlan(ddPlan, {
    ingestedGB: gb,
    indexedM: idx,
    committedM: idx
  });
  const szStandalone = evaluatePlan(szPlan, {
    ingestedGB: gb
  });

  // Flip point where 0.10*G + 3*I = max(49, 0.40*G) => I = (szTotal - 0.10*G) / 3
  const ddIngestOnly = gb.mul(Rat.from('0.10'));
  const flipEventsM = szStandalone.total.sub(ddIngestOnly).div(Rat.from('3.00'));
  const flipAvgBytes = flipEventsM.isZero() ? null : gb.mul(Rat.from(1000)).div(flipEventsM);

  let ddLocked = null;
  if (!isUnknown(lockedCommittedM)) {
    ddLocked = evaluatePlan(ddPlan, {
      ingestedGB: gb,
      indexedM: idx,
      committedM: Rat.from(lockedCommittedM, { allowNegative: false })
    });
  }

  return {
    status: 'conditional',
    ingestedGB: gb,
    indexedM: idx,
    datadogRecommit: ddRecommit,
    signozStandalone: szStandalone,
    datadogLocked: ddLocked,
    flipEventsM,
    flipAvgBytes
  };
}

export function computeQueryCrossover(schema, { ingestedGB = '300', indexedM = '60', queryPoints = ['3000', '4500', '6000'] } = {}) {
  const gb = Rat.from(ingestedGB, { allowNegative: false });
  const idx = Rat.from(indexedM, { allowNegative: false });
  const ddPlan = schema.plans.find((p) => p.id === 'dd.logs.standard.monthly');
  const ooPlan = schema.plans.find((p) => p.id === 'oo.cloud.ondemand');
  const szPlan = schema.plans.find((p) => p.id === 'signoz.teams.monthly.logsOnly');

  const ddOnDemand = evaluatePlan(ddPlan, {
    ingestedGB: gb,
    indexedM: idx,
    committedM: Rat.ZERO
  });
  const szStandalone = evaluatePlan(szPlan, {
    ingestedGB: gb
  });

  const points = queryPoints.map((qStr) => {
    const q = Rat.from(qStr, { allowNegative: false });
    const oo = evaluatePlan(ooPlan, { ingestedGB: gb, queryGB: q });
    const diffVsDatadog = oo.total.sub(ddOnDemand.total);
    return {
      queryGB: q,
      openObserve: oo,
      datadogOnDemand: ddOnDemand,
      signozStandalone: szStandalone,
      diffVsDatadog
    };
  });

  return {
    ingestedGB: gb,
    indexedM: idx,
    datadogOnDemand: ddOnDemand,
    signozStandalone: szStandalone,
    points
  };
}
