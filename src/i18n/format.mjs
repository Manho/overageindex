// Zero-dependency deterministic template interpolation & engine error localizer.

export function fmt(template, vars = {}) {
  return String(template).replace(/\{(\w+)\}/g, (match, key) =>
    Object.prototype.hasOwnProperty.call(vars, key) ? String(vars[key]) : match
  );
}

export function localizeEngineError(rawMsg, dict) {
  const msg = String(rawMsg || '');
  const e = dict && dict.errors;
  if (!e || dict.meta.code === 'en') return msg;

  // Fragment parser fail-closed errors
  let m;
  if ((m = msg.match(/^Unsupported scenario engine version "([^"]+)"\. Expected v=(\S+)\./))) {
    return fmt(e.unsupportedVersion, { got: m[1], expected: m[2] });
  }
  if ((m = msg.match(/^Unavailable rate revision "([^"]+)"\. Loaded rate card is "([^"]+)"\./))) {
    return fmt(e.unavailableRevision, { got: m[1], expected: m[2] });
  }
  if ((m = msg.match(/^Disallowed fragment parameter: "([^"]+)"$/))) {
    return fmt(e.disallowedParam, { key: m[1] });
  }
  if ((m = msg.match(/^Duplicate fragment parameter: "([^"]+)"$/))) {
    return fmt(e.duplicateParam, { key: m[1] });
  }
  if ((m = msg.match(/^Malformed fragment segment: "([^"]+)"$/))) {
    return fmt(e.malformedSegment, { seg: m[1] });
  }
  if (msg.startsWith('Invalid percent-encoding')) {
    return e.invalidEncoding;
  }
  if (msg.startsWith('Duplicate incident query parameter')) {
    return e.duplicateIncQuery;
  }

  // Core / drill validation errors
  if ((m = msg.match(/^committedM: required/))) {
    return e.commitRequired;
  }
  if ((m = msg.match(/^(\w+): required integer$/))) {
    return fmt(e.fieldRequiredInt, { field: m[1] });
  }
  if ((m = msg.match(/^(\w+): must be a non-negative integer$/))) {
    return fmt(e.fieldNonNegInt, { field: m[1] });
  }
  if ((m = msg.match(/^(\w+): integer out of range$/))) {
    return fmt(e.fieldOutOfRange, { field: m[1] });
  }
  if ((m = msg.match(/^(\w+): required$/))) {
    return fmt(e.fieldRequired, { field: m[1] });
  }
  if ((m = msg.match(/^spikeWindowHours: cannot exceed (\d+)/))) {
    return fmt(e.windowExceeds, { max: m[1] });
  }
  if (msg.startsWith('spikeFactor: must be >= 1')) {
    return e.factorMin;
  }
  if (msg.startsWith('scrapeIntervalSec: must be > 0')) {
    return e.scrapePositive;
  }
  if ((m = msg.match(/^(\w+): Negative value not allowed/))) {
    return fmt(e.fieldNegative, { field: m[1] });
  }
  if ((m = msg.match(/^(\w+): (.+)$/))) {
    return fmt(e.fieldInvalid, { field: m[1], detail: m[2] });
  }
  return msg;
}
