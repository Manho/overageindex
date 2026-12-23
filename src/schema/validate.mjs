// Strict schema validator for pricing-schemas.json.
// Fails build immediately on unknown fields, missing source refs, invalid operators,
// duplicate IDs, negative rates, or malformed dates/URLs.

const ALLOWED_OPERATORS = new Set(['linear', 'commitOverage', 'floorSpend', 'sum']);
const ALLOWED_UNITS = new Set(['GB', 'millionEvents']);
const ALLOWED_STATUSES = new Set(['reproducible', 'conditional', 'partial_only', 'over_limit', 'invalid']);
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const NON_NEG_DEC_RE = /^(?:0|[1-9]\d*)(?:\.\d+)?$/;
const SHA256_DIGEST_RE = /^sha256:[0-9a-f]{64}$/;

function assertPlainObject(val, path, errors) {
  if (val === null || typeof val !== 'object' || Array.isArray(val)) {
    errors.push(`${path}: must be a plain object`);
    return false;
  }
  return true;
}

function assertAllowedKeys(obj, allowed, path, errors) {
  const allowedSet = new Set(allowed);
  for (const key of Object.keys(obj)) {
    if (!allowedSet.has(key)) {
      errors.push(`${path}: unexpected property "${key}"`);
    }
  }
  for (const key of allowed) {
    if (!(key in obj)) {
      errors.push(`${path}: missing required property "${key}"`);
    }
  }
}

function assertNonEmptyString(val, path, errors) {
  if (typeof val !== 'string' || val.trim().length === 0) {
    errors.push(`${path}: must be a non-empty string`);
  }
}

function assertNonNegDecimalString(val, path, errors) {
  if (typeof val !== 'string' || !NON_NEG_DEC_RE.test(val)) {
    errors.push(`${path}: must be a non-negative decimal string (got ${JSON.stringify(val)})`);
  }
}

function assertRefs(refs, sourceIds, path, errors) {
  if (!Array.isArray(refs) || refs.length === 0) {
    errors.push(`${path}: refs must be a non-empty array of source IDs`);
    return;
  }
  const seen = new Set();
  for (const ref of refs) {
    if (typeof ref !== 'string' || !sourceIds.has(ref)) {
      errors.push(`${path}: unknown source ref "${ref}"`);
    } else if (seen.has(ref)) {
      errors.push(`${path}: duplicate source ref "${ref}"`);
    }
    seen.add(ref);
  }
}

export function validatePricingSchema(doc) {
  const errors = [];
  if (!assertPlainObject(doc, '$', errors)) {
    return { valid: false, errors };
  }

  assertAllowedKeys(
    doc,
    [
      'schema',
      'revision',
      'engine',
      'currency',
      'domain',
      'verifiedAt',
      'scope',
      'sources',
      'plans',
      'drills',
      'regionalReferences',
      'coverageBoundaries',
      'revisionLog'
    ],
    '$',
    errors
  );

  if (doc.schema !== 1) errors.push('$.schema: must equal 1');
  assertNonEmptyString(doc.revision, '$.revision', errors);
  if (doc.engine !== '1') errors.push('$.engine: must equal "1"');
  if (doc.currency !== 'USD') errors.push('$.currency: must equal "USD"');
  if (doc.domain !== 'observability.logs') errors.push('$.domain: must equal "observability.logs"');
  if (typeof doc.verifiedAt !== 'string' || !ISO_DATE_RE.test(doc.verifiedAt)) {
    errors.push('$.verifiedAt: must be YYYY-MM-DD');
  }

  // Scope
  if (assertPlainObject(doc.scope, '$.scope', errors)) {
    assertAllowedKeys(
      doc.scope,
      ['region', 'channel', 'retentionDays', 'indexPct', 'billingDays', 'billingHours'],
      '$.scope',
      errors
    );
    if (doc.scope.region !== 'US') errors.push('$.scope.region: must equal "US"');
    if (doc.scope.channel !== 'direct') errors.push('$.scope.channel: must equal "direct"');
    if (doc.scope.retentionDays !== 30) errors.push('$.scope.retentionDays: must equal 30');
    if (doc.scope.indexPct !== 100) errors.push('$.scope.indexPct: must equal 100');
    if (doc.scope.billingDays !== 30) errors.push('$.scope.billingDays: must equal 30');
    if (doc.scope.billingHours !== 720) errors.push('$.scope.billingHours: must equal 720');
  }

  // Sources
  const sourceIds = new Set();
  if (assertPlainObject(doc.sources, '$.sources', errors)) {
    const entries = Object.entries(doc.sources);
    if (entries.length === 0) errors.push('$.sources: must not be empty');
    for (const [id, src] of entries) {
      const p = `$.sources.${id}`;
      sourceIds.add(id);
      if (!assertPlainObject(src, p, errors)) continue;
      assertAllowedKeys(
        src,
        ['vendor', 'url', 'section', 'checkedAt', 'effectiveAt', 'verifiedBy', 'contentDigest', 'diffNotes'],
        p,
        errors
      );
      assertNonEmptyString(src.vendor, `${p}.vendor`, errors);
      assertNonEmptyString(src.section, `${p}.section`, errors);
      assertNonEmptyString(src.verifiedBy, `${p}.verifiedBy`, errors);
      if (typeof src.contentDigest !== 'string' || !SHA256_DIGEST_RE.test(src.contentDigest)) {
        errors.push(`${p}.contentDigest: must match /^sha256:[0-9a-f]{64}$/ (got ${JSON.stringify(src.contentDigest)})`);
      }
      assertNonEmptyString(src.diffNotes, `${p}.diffNotes`, errors);
      if (typeof src.url !== 'string') {
        errors.push(`${p}.url: must be a string`);
      } else {
        try {
          const parsed = new URL(src.url);
          if (parsed.protocol !== 'https:') {
            errors.push(`${p}.url: must use https://`);
          }
        } catch {
          errors.push(`${p}.url: invalid URL "${src.url}"`);
        }
      }
      if (typeof src.checkedAt !== 'string' || !ISO_DATE_RE.test(src.checkedAt)) {
        errors.push(`${p}.checkedAt: must be YYYY-MM-DD`);
      }
      if (src.effectiveAt !== null && (typeof src.effectiveAt !== 'string' || !ISO_DATE_RE.test(src.effectiveAt))) {
        errors.push(`${p}.effectiveAt: must be null or YYYY-MM-DD`);
      }
    }
  }

  // Plans
  const planIds = new Set();
  if (!Array.isArray(doc.plans) || doc.plans.length === 0) {
    errors.push('$.plans: must be a non-empty array');
  } else {
    for (let i = 0; i < doc.plans.length; i++) {
      const plan = doc.plans[i];
      const p = `$.plans[${i}]`;
      if (!assertPlainObject(plan, p, errors)) continue;

      const allowedPlanKeys = [
        'id',
        'vendor',
        'displayName',
        'contractBasis',
        'defaultStatus',
        'requires',
        'lines',
        'total'
      ];
      if ('partialWhenMissing' in plan) allowedPlanKeys.push('partialWhenMissing');
      assertAllowedKeys(plan, allowedPlanKeys, p, errors);

      assertNonEmptyString(plan.id, `${p}.id`, errors);
      if (planIds.has(plan.id)) errors.push(`${p}.id: duplicate plan id "${plan.id}"`);
      planIds.add(plan.id);
      assertNonEmptyString(plan.vendor, `${p}.vendor`, errors);
      assertNonEmptyString(plan.displayName, `${p}.displayName`, errors);
      assertNonEmptyString(plan.contractBasis, `${p}.contractBasis`, errors);
      if (!ALLOWED_STATUSES.has(plan.defaultStatus)) {
        errors.push(`${p}.defaultStatus: invalid status "${plan.defaultStatus}"`);
      }
      if (!Array.isArray(plan.requires) || plan.requires.length === 0) {
        errors.push(`${p}.requires: must be a non-empty array`);
      }
      if ('partialWhenMissing' in plan) {
        if (!Array.isArray(plan.partialWhenMissing)) {
          errors.push(`${p}.partialWhenMissing: must be an array`);
        }
      }

      const lineIds = new Set();
      if (!Array.isArray(plan.lines) || plan.lines.length === 0) {
        errors.push(`${p}.lines: must be a non-empty array`);
      } else {
        for (let j = 0; j < plan.lines.length; j++) {
          const line = plan.lines[j];
          const lp = `${p}.lines[${j}]`;
          if (!assertPlainObject(line, lp, errors)) continue;

          if (!ALLOWED_OPERATORS.has(line.op)) {
            errors.push(`${lp}.op: disallowed operator "${line.op}"`);
            continue;
          }
          if (line.op === 'linear') {
            assertAllowedKeys(line, ['id', 'label', 'op', 'qty', 'unit', 'rate', 'refs'], lp, errors);
            assertNonNegDecimalString(line.rate, `${lp}.rate`, errors);
          } else if (line.op === 'commitOverage') {
            assertAllowedKeys(
              line,
              ['id', 'label', 'op', 'qty', 'commit', 'unit', 'committedRate', 'excessRate', 'refs'],
              lp,
              errors
            );
            assertNonEmptyString(line.commit, `${lp}.commit`, errors);
            assertNonNegDecimalString(line.committedRate, `${lp}.committedRate`, errors);
            assertNonNegDecimalString(line.excessRate, `${lp}.excessRate`, errors);
          } else {
            errors.push(`${lp}.op: operator "${line.op}" is only allowed on total`);
          }

          assertNonEmptyString(line.id, `${lp}.id`, errors);
          if (lineIds.has(line.id)) errors.push(`${lp}.id: duplicate line id "${line.id}"`);
          lineIds.add(line.id);
          assertNonEmptyString(line.label, `${lp}.label`, errors);
          assertNonEmptyString(line.qty, `${lp}.qty`, errors);
          if (!ALLOWED_UNITS.has(line.unit)) {
            errors.push(`${lp}.unit: disallowed unit "${line.unit}"`);
          }
          assertRefs(line.refs, sourceIds, `${lp}.refs`, errors);
        }
      }

      if (assertPlainObject(plan.total, `${p}.total`, errors)) {
        if (plan.total.op === 'sum') {
          assertAllowedKeys(plan.total, ['op', 'lines', 'refs'], `${p}.total`, errors);
        } else if (plan.total.op === 'floorSpend') {
          assertAllowedKeys(plan.total, ['op', 'lines', 'minimumUSD', 'refs'], `${p}.total`, errors);
          assertNonNegDecimalString(plan.total.minimumUSD, `${p}.total.minimumUSD`, errors);
        } else {
          errors.push(`${p}.total.op: disallowed total operator "${plan.total.op}"`);
        }
        if (!Array.isArray(plan.total.lines) || plan.total.lines.length === 0) {
          errors.push(`${p}.total.lines: must be a non-empty array`);
        } else {
          for (const lid of plan.total.lines) {
            if (!lineIds.has(lid)) {
              errors.push(`${p}.total.lines: unknown line id "${lid}"`);
            }
          }
        }
        assertRefs(plan.total.refs, sourceIds, `${p}.total.refs`, errors);
      }
    }
  }

  // Drills
  if (assertPlainObject(doc.drills, '$.drills', errors)) {
    assertAllowedKeys(doc.drills, ['newRelicSeats', 'grafanaDpm'], '$.drills', errors);

    const nr = doc.drills.newRelicSeats;
    if (assertPlainObject(nr, '$.drills.newRelicSeats', errors)) {
      assertAllowedKeys(nr, ['id', 'vendor', 'title', 'standard', 'pro'], '$.drills.newRelicSeats', errors);
      if (assertPlainObject(nr.standard, '$.drills.newRelicSeats.standard', errors)) {
        assertAllowedKeys(
          nr.standard,
          ['maxFullUsers', 'firstFullUSD', 'additionalFullUSD', 'coreUserUSD', 'basicUserUSD', 'refs'],
          '$.drills.newRelicSeats.standard',
          errors
        );
        if (!Number.isInteger(nr.standard.maxFullUsers) || nr.standard.maxFullUsers < 1) {
          errors.push('$.drills.newRelicSeats.standard.maxFullUsers: must be positive integer');
        }
        assertNonNegDecimalString(nr.standard.firstFullUSD, '$.drills.newRelicSeats.standard.firstFullUSD', errors);
        assertNonNegDecimalString(nr.standard.additionalFullUSD, '$.drills.newRelicSeats.standard.additionalFullUSD', errors);
        assertNonNegDecimalString(nr.standard.coreUserUSD, '$.drills.newRelicSeats.standard.coreUserUSD', errors);
        assertNonNegDecimalString(nr.standard.basicUserUSD, '$.drills.newRelicSeats.standard.basicUserUSD', errors);
        assertRefs(nr.standard.refs, sourceIds, '$.drills.newRelicSeats.standard.refs', errors);
      }
      if (assertPlainObject(nr.pro, '$.drills.newRelicSeats.pro', errors)) {
        assertAllowedKeys(
          nr.pro,
          ['annualMonthlyEquivUSD', 'monthlyBillingUSD', 'payAsYouGoUSD', 'coreUserUSD', 'basicUserUSD', 'refs'],
          '$.drills.newRelicSeats.pro',
          errors
        );
        assertNonNegDecimalString(nr.pro.annualMonthlyEquivUSD, '$.drills.newRelicSeats.pro.annualMonthlyEquivUSD', errors);
        assertNonNegDecimalString(nr.pro.monthlyBillingUSD, '$.drills.newRelicSeats.pro.monthlyBillingUSD', errors);
        assertNonNegDecimalString(nr.pro.payAsYouGoUSD, '$.drills.newRelicSeats.pro.payAsYouGoUSD', errors);
        assertNonNegDecimalString(nr.pro.coreUserUSD, '$.drills.newRelicSeats.pro.coreUserUSD', errors);
        assertNonNegDecimalString(nr.pro.basicUserUSD, '$.drills.newRelicSeats.pro.basicUserUSD', errors);
        assertRefs(nr.pro.refs, sourceIds, '$.drills.newRelicSeats.pro.refs', errors);
      }
    }

    const gf = doc.drills.grafanaDpm;
    if (assertPlainObject(gf, '$.drills.grafanaDpm', errors)) {
      assertAllowedKeys(
        gf,
        ['id', 'vendor', 'title', 'includedSeries', 'includedDpmPerSeries', 'firstTierRatePerThousandUSD', 'proPlatformFeeUSD', 'refs'],
        '$.drills.grafanaDpm',
        errors
      );
      assertNonNegDecimalString(gf.includedSeries, '$.drills.grafanaDpm.includedSeries', errors);
      assertNonNegDecimalString(gf.includedDpmPerSeries, '$.drills.grafanaDpm.includedDpmPerSeries', errors);
      assertNonNegDecimalString(gf.firstTierRatePerThousandUSD, '$.drills.grafanaDpm.firstTierRatePerThousandUSD', errors);
      assertNonNegDecimalString(gf.proPlatformFeeUSD, '$.drills.grafanaDpm.proPlatformFeeUSD', errors);
      assertRefs(gf.refs, sourceIds, '$.drills.grafanaDpm.refs', errors);
    }
  }

  // Regional References
  if (assertPlainObject(doc.regionalReferences, '$.regionalReferences', errors)) {
    assertAllowedKeys(doc.regionalReferences, ['betterStackTelemetry'], '$.regionalReferences', errors);
    const bs = doc.regionalReferences.betterStackTelemetry;
    if (assertPlainObject(bs, '$.regionalReferences.betterStackTelemetry', errors)) {
      assertAllowedKeys(
        bs,
        ['id', 'vendor', 'title', 'freeIngestGB', 'freeRetentionDays', 'retentionVerified', 'regions', 'refs'],
        '$.regionalReferences.betterStackTelemetry',
        errors
      );
      assertNonNegDecimalString(bs.freeIngestGB, '$.regionalReferences.betterStackTelemetry.freeIngestGB', errors);
      if (!Number.isInteger(bs.freeRetentionDays) || bs.freeRetentionDays < 0) {
        errors.push('$.regionalReferences.betterStackTelemetry.freeRetentionDays: must be non-negative integer');
      }
      if (typeof bs.retentionVerified !== 'boolean') {
        errors.push('$.regionalReferences.betterStackTelemetry.retentionVerified: must be boolean');
      }
      assertRefs(bs.refs, sourceIds, '$.regionalReferences.betterStackTelemetry.refs', errors);
      if (!Array.isArray(bs.regions) || bs.regions.length === 0) {
        errors.push('$.regionalReferences.betterStackTelemetry.regions: must be non-empty array');
      } else {
        const codes = new Set();
        for (let i = 0; i < bs.regions.length; i++) {
          const r = bs.regions[i];
          const rp = `$.regionalReferences.betterStackTelemetry.regions[${i}]`;
          if (!assertPlainObject(r, rp, errors)) continue;
          assertAllowedKeys(r, ['code', 'label', 'ingestPerGB', 'retentionPerGBMonth', 'refs'], rp, errors);
          assertNonEmptyString(r.code, `${rp}.code`, errors);
          if (codes.has(r.code)) errors.push(`${rp}.code: duplicate region "${r.code}"`);
          codes.add(r.code);
          assertNonEmptyString(r.label, `${rp}.label`, errors);
          assertNonNegDecimalString(r.ingestPerGB, `${rp}.ingestPerGB`, errors);
          assertNonNegDecimalString(r.retentionPerGBMonth, `${rp}.retentionPerGBMonth`, errors);
          assertRefs(r.refs, sourceIds, `${rp}.refs`, errors);
        }
      }
    }
  }

  // Coverage Boundaries
  if (!Array.isArray(doc.coverageBoundaries) || doc.coverageBoundaries.length === 0) {
    errors.push('$.coverageBoundaries: must be a non-empty array');
  } else {
    for (let i = 0; i < doc.coverageBoundaries.length; i++) {
      const cb = doc.coverageBoundaries[i];
      const cp = `$.coverageBoundaries[${i}]`;
      if (!assertPlainObject(cb, cp, errors)) continue;
      assertAllowedKeys(cb, ['vendor', 'placement', 'status', 'included', 'excluded', 'refs'], cp, errors);
      assertNonEmptyString(cb.vendor, `${cp}.vendor`, errors);
      assertNonEmptyString(cb.placement, `${cp}.placement`, errors);
      if (!ALLOWED_STATUSES.has(cb.status)) errors.push(`${cp}.status: invalid status "${cb.status}"`);
      assertNonEmptyString(cb.included, `${cp}.included`, errors);
      assertNonEmptyString(cb.excluded, `${cp}.excluded`, errors);
      assertRefs(cb.refs, sourceIds, `${cp}.refs`, errors);
    }
  }

  // Revision Log
  if (!Array.isArray(doc.revisionLog) || doc.revisionLog.length === 0) {
    errors.push('$.revisionLog: must be a non-empty array');
  } else {
    for (let i = 0; i < doc.revisionLog.length; i++) {
      const entry = doc.revisionLog[i];
      const ep = `$.revisionLog[${i}]`;
      if (!assertPlainObject(entry, ep, errors)) continue;
      assertAllowedKeys(
        entry,
        ['revision', 'discoveredAt', 'verifiedAt', 'vendorEffectiveAt', 'siteUpdatedAt', 'vendors', 'changeType', 'summary'],
        ep,
        errors
      );
      assertNonEmptyString(entry.revision, `${ep}.revision`, errors);
      if (!ISO_DATE_RE.test(entry.discoveredAt)) errors.push(`${ep}.discoveredAt: must be YYYY-MM-DD`);
      if (!ISO_DATE_RE.test(entry.verifiedAt)) errors.push(`${ep}.verifiedAt: must be YYYY-MM-DD`);
      if (entry.vendorEffectiveAt !== null && !ISO_DATE_RE.test(entry.vendorEffectiveAt)) {
        errors.push(`${ep}.vendorEffectiveAt: must be null or YYYY-MM-DD`);
      }
      if (!ISO_DATE_RE.test(entry.siteUpdatedAt)) errors.push(`${ep}.siteUpdatedAt: must be YYYY-MM-DD`);
      if (!Array.isArray(entry.vendors) || entry.vendors.length === 0) {
        errors.push(`${ep}.vendors: must be non-empty array`);
      }
      assertNonEmptyString(entry.changeType, `${ep}.changeType`, errors);
      assertNonEmptyString(entry.summary, `${ep}.summary`, errors);
    }
  }

  return { valid: errors.length === 0, errors };
}

export function assertValidPricingSchema(doc) {
  const res = validatePricingSchema(doc);
  if (!res.valid) {
    throw new Error(`Invalid pricing-schemas.json:\n- ${res.errors.join('\n- ')}`);
  }
  return doc;
}
