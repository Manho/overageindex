import { Rat } from './decimal.mjs';

function parseNonNegInt(val, fieldName) {
  if (val === null || val === undefined || val === '') {
    return { ok: false, error: `${fieldName}: required integer` };
  }
  const str = String(val).trim();
  if (!/^(?:0|[1-9]\d*)$/.test(str)) {
    return { ok: false, error: `${fieldName}: must be a non-negative integer` };
  }
  const n = Number(str);
  if (!Number.isSafeInteger(n) || n > 1_000_000) {
    return { ok: false, error: `${fieldName}: integer out of range` };
  }
  return { ok: true, value: n };
}

// Drill A: New Relic 5 -> 6 Full User Seat Cliff (seats only; excludes data ingest fees)
export function evaluateNewRelicSeats(schema, { edition = 'standard', fullUsers = 5, coreUsers = 0 } = {}) {
  const cfg = schema.drills.newRelicSeats;
  const f = parseNonNegInt(fullUsers, 'fullUsers');
  const c = parseNonNegInt(coreUsers, 'coreUsers');
  if (!f.ok || !c.ok) {
    return {
      ok: false,
      status: 'invalid',
      errors: [f.error, c.error].filter(Boolean)
    };
  }
  if (!['standard', 'pro'].includes(edition)) {
    return {
      ok: false,
      status: 'invalid',
      errors: [`edition: must be "standard" or "pro" (got "${edition}")`]
    };
  }

  const fullCount = f.value;
  const coreCount = c.value;
  const coreRate = Rat.from(edition === 'standard' ? cfg.standard.coreUserUSD : cfg.pro.coreUserUSD);
  const coreTotal = coreRate.mul(Rat.from(coreCount));

  // Reference: 5 Standard Full + 1 Core = $455 (different permissions)
  const ref5Full1Core = Rat.from(cfg.standard.firstFullUSD)
    .add(Rat.from(cfg.standard.additionalFullUSD).mul(Rat.from(4)))
    .add(Rat.from(cfg.standard.coreUserUSD));

  if (edition === 'standard') {
    if (fullCount > cfg.standard.maxFullUsers) {
      return {
        ok: true,
        status: 'over_limit',
        edition: 'standard',
        fullUsers: fullCount,
        coreUsers: coreCount,
        maxFullUsers: cfg.standard.maxFullUsers,
        total: null,
        message: `Standard edition caps at ${cfg.standard.maxFullUsers} Full Users and accounts cannot mix Standard and Pro Full Users. Explicitly switch edition to Pro or reassign seats to Core ($49/seat, reduced permissions).`,
        comparison5Full1Core: ref5Full1Core,
        refs: cfg.standard.refs
      };
    }

    let fullTotal = Rat.ZERO;
    if (fullCount >= 1) {
      fullTotal = Rat.from(cfg.standard.firstFullUSD).add(
        Rat.from(cfg.standard.additionalFullUSD).mul(Rat.from(fullCount - 1))
      );
    }
    const total = fullTotal.add(coreTotal);
    return {
      ok: true,
      status: 'reproducible',
      edition: 'standard',
      fullUsers: fullCount,
      coreUsers: coreCount,
      maxFullUsers: cfg.standard.maxFullUsers,
      fullTotal,
      coreTotal,
      total,
      formulaText:
        fullCount === 0
          ? `${coreCount} Core × $49.00`
          : `1 Full × $10.00 + ${fullCount - 1} Full × $99.00${coreCount > 0 ? ` + ${coreCount} Core × $49.00` : ''}`,
      comparison5Full1Core: ref5Full1Core,
      refs: cfg.standard.refs
    };
  }

  // Explicit Pro edition selection — show all three official billing cadences
  const annualRate = Rat.from(cfg.pro.annualMonthlyEquivUSD);
  const monthlyRate = Rat.from(cfg.pro.monthlyBillingUSD);
  const paygRate = Rat.from(cfg.pro.payAsYouGoUSD);

  const proAnnualTotal = annualRate.mul(Rat.from(fullCount)).add(coreTotal);
  const proMonthlyTotal = monthlyRate.mul(Rat.from(fullCount)).add(coreTotal);
  const proPaygTotal = paygRate.mul(Rat.from(fullCount)).add(coreTotal);

  return {
    ok: true,
    status: 'reproducible',
    edition: 'pro',
    fullUsers: fullCount,
    coreUsers: coreCount,
    coreTotal,
    proOptions: {
      annualMonthlyEquiv: {
        label: 'Pro Annual Upfront (monthly equiv.)',
        ratePerFull: annualRate,
        total: proAnnualTotal
      },
      monthlyBilling: {
        label: 'Pro Monthly Billing',
        ratePerFull: monthlyRate,
        total: proMonthlyTotal
      },
      payAsYouGo: {
        label: 'Pro Pay-As-You-Go (On-Demand)',
        ratePerFull: paygRate,
        total: proPaygTotal
      }
    },
    comparison5Full1Core: ref5Full1Core,
    refs: cfg.pro.refs
  };
}

// Drill B: Grafana Cloud Scrape Interval (60s -> 15s) DPM Amplification
export function evaluateGrafanaDpm(schema, { activeSeries = '8000', scrapeIntervalSec = '60' } = {}) {
  const cfg = schema.drills.grafanaDpm;
  let series;
  let interval;
  try {
    series = Rat.from(activeSeries, { allowNegative: false });
    interval = Rat.from(scrapeIntervalSec, { allowNegative: false });
  } catch (err) {
    return { ok: false, status: 'invalid', errors: [err.message] };
  }
  if (interval.isZero()) {
    return { ok: false, status: 'invalid', errors: ['scrapeIntervalSec: must be > 0'] };
  }

  const includedSeries = Rat.from(cfg.includedSeries);
  const includedDpm = Rat.from(cfg.includedDpmPerSeries);
  const firstTierRatePerThousand = Rat.from(cfg.firstTierRatePerThousandUSD);

  // DPM per series = 60 / scrapeIntervalSec
  const dpmPerSeries = Rat.from(60).div(interval);
  const totalDpm = series.mul(dpmPerSeries);
  const dpmEquivalentSeries = totalDpm.div(includedDpm);

  // Official formula: max(P95(activeSeries), P95(totalDPM) / includedDPM)
  const billableSeries = Rat.max(series, dpmEquivalentSeries);
  const excessSeries = Rat.max(billableSeries.sub(includedSeries), Rat.ZERO);
  const illustrativeFirstTierUSD = excessSeries.div(Rat.from(1000)).mul(firstTierRatePerThousand);

  return {
    ok: true,
    status: 'conditional',
    activeSeries: series,
    scrapeIntervalSec: interval,
    dpmPerSeries,
    totalDpm,
    dpmEquivalentSeries,
    includedSeries,
    billableSeries,
    excessSeries,
    illustrativeFirstTierUSD,
    firstTierRatePerThousand,
    proPlatformFeeUSD: Rat.from(cfg.proPlatformFeeUSD),
    formulaText: `max(${series.formatNumber(0)}, ${totalDpm.formatNumber(0)} / ${includedDpm.formatNumber(0)}) − ${includedSeries.formatNumber(0)} = ${excessSeries.formatNumber(0)} excess series`,
    refs: cfg.refs
  };
}

// Regional Reference Table: Better Stack Telemetry (ingest only; retention & 30d total Unverified)
export function evaluateBetterStackRegional(schema, { ingestedGB = '303' } = {}) {
  const cfg = schema.regionalReferences.betterStackTelemetry;
  let gb;
  try {
    gb = Rat.from(ingestedGB, { allowNegative: false });
  } catch (err) {
    return { ok: false, status: 'invalid', errors: [err.message] };
  }

  const freeIngestGB = Rat.from(cfg.freeIngestGB);
  const billableIngestGB = Rat.max(gb.sub(freeIngestGB), Rat.ZERO);

  const regions = cfg.regions.map((r) => {
    const ingestRate = Rat.from(r.ingestPerGB);
    const retentionRate = Rat.from(r.retentionPerGBMonth);
    const ingestUSD = billableIngestGB.mul(ingestRate);
    return {
      code: r.code,
      label: r.label,
      ingestRate,
      retentionRate,
      billableIngestGB,
      ingestUSD,
      retentionStatus: 'unverified',
      retentionFeeUSD: null,
      total30dStatus: 'unverified',
      total30dUSD: null,
      refs: r.refs
    };
  });

  return {
    ok: true,
    status: 'partial_only',
    ingestedGB: gb,
    freeIngestGB,
    freeRetentionDays: cfg.freeRetentionDays,
    billableIngestGB,
    retentionVerified: cfg.retentionVerified,
    regions,
    unverifiedNote:
      'Retention fee and 30-day total are marked Unverified and refused: public docs do not provide invoice-verified proof for cross-month inventory rollover, first-month ramp, or partial-month retention proration.',
    refs: cfg.refs
  };
}
