// Exact BigInt rational arithmetic for deterministic, zero-drift pricing calculations.
// No intermediate rounding occurs; rounding half-up to cents happens only at final display.

const MAX_ABS_VALUE = 1_000_000_000_000n; // 1e12 hard upper bound against overflow/abuse
const DEC_RE = /^(-)?(?:(\d+)(?:\.(\d+))?|\.(\d+))$/;

function absBig(n) {
  return n < 0n ? -n : n;
}

function gcd(a, b) {
  let x = absBig(a);
  let y = absBig(b);
  while (y !== 0n) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x === 0n ? 1n : x;
}

export class Rat {
  constructor(num, den = 1n) {
    if (den === 0n) throw new RangeError('Division by zero');
    if (den < 0n) {
      num = -num;
      den = -den;
    }
    const g = gcd(num, den);
    this.n = num / g;
    this.d = den / g;
    Object.freeze(this);
  }

  static ZERO = new Rat(0n, 1n);
  static ONE = new Rat(1n, 1n);

  static from(input, opts = {}) {
    const { allowNegative = false, maxValue = MAX_ABS_VALUE } = opts;
    if (input instanceof Rat) {
      if (!allowNegative && input.n < 0n) throw new RangeError('Value cannot be negative');
      return input;
    }
    if (typeof input === 'bigint') {
      if (!allowNegative && input < 0n) throw new RangeError('Value cannot be negative');
      if (absBig(input) > maxValue) throw new RangeError('Value exceeds safe range');
      return new Rat(input, 1n);
    }
    if (typeof input === 'number') {
      if (!Number.isFinite(input)) throw new RangeError('Value must be a finite number');
      if (Math.abs(input) > Number(maxValue)) throw new RangeError('Value exceeds safe range');
      // Convert clean finite number without scientific notation drift
      const str = Number.isInteger(input) ? String(input) : input.toFixed(10).replace(/\.?0+$/, '');
      return Rat.from(str, opts);
    }
    if (typeof input === 'string') {
      const trimmed = input.trim();
      if (!trimmed) throw new RangeError('Empty numeric string');
      const m = DEC_RE.exec(trimmed);
      if (!m) throw new RangeError(`Invalid decimal number: "${input}"`);
      const neg = Boolean(m[1]);
      if (neg && !allowNegative) throw new RangeError(`Negative value not allowed: "${input}"`);
      const intPart = m[2] || '0';
      const fracPart = m[3] || m[4] || '';
      if (intPart.length > 15 || fracPart.length > 12) {
        throw new RangeError(`Number precision/magnitude out of bounds: "${input}"`);
      }
      const scale = 10n ** BigInt(fracPart.length);
      let num = BigInt(intPart) * scale + BigInt(fracPart || '0');
      if (neg) num = -num;
      if (absBig(num) > maxValue * scale) {
        throw new RangeError(`Value exceeds safe range: "${input}"`);
      }
      return new Rat(num, scale);
    }
    throw new TypeError(`Unsupported numeric type: ${typeof input}`);
  }

  add(other) {
    const o = Rat.from(other, { allowNegative: true });
    return new Rat(this.n * o.d + o.n * this.d, this.d * o.d);
  }

  sub(other) {
    const o = Rat.from(other, { allowNegative: true });
    return new Rat(this.n * o.d - o.n * this.d, this.d * o.d);
  }

  mul(other) {
    const o = Rat.from(other, { allowNegative: true });
    return new Rat(this.n * o.n, this.d * o.d);
  }

  div(other) {
    const o = Rat.from(other, { allowNegative: true });
    if (o.n === 0n) throw new RangeError('Division by zero');
    return new Rat(this.n * o.d, this.d * o.n);
  }

  cmp(other) {
    const o = Rat.from(other, { allowNegative: true });
    const diff = this.n * o.d - o.n * this.d;
    return diff < 0n ? -1 : diff > 0n ? 1 : 0;
  }

  eq(other) {
    return this.cmp(other) === 0;
  }

  isZero() {
    return this.n === 0n;
  }

  isNegative() {
    return this.n < 0n;
  }

  static max(a, b) {
    return a.cmp(b) >= 0 ? a : b;
  }

  static min(a, b) {
    return a.cmp(b) <= 0 ? a : b;
  }

  // Round half-up (away from zero on exact .5) to integer units of 10^-decimals
  toScaledInt(decimals = 2) {
    const factor = 10n ** BigInt(decimals);
    const neg = this.n < 0n;
    const absNum = absBig(this.n) * factor;
    const q = absNum / this.d;
    const r = absNum % this.d;
    const rounded = r * 2n >= this.d ? q + 1n : q;
    return neg ? -rounded : rounded;
  }

  toCents() {
    return this.toScaledInt(2);
  }

  toFixed(decimals = 2) {
    const scaled = this.toScaledInt(decimals);
    const neg = scaled < 0n;
    const absScaled = absBig(scaled);
    if (decimals === 0) return (neg ? '-' : '') + absScaled.toString();
    const s = absScaled.toString().padStart(decimals + 1, '0');
    const intPart = s.slice(0, -decimals);
    const fracPart = s.slice(-decimals);
    return `${neg ? '-' : ''}${intPart}.${fracPart}`;
  }

  formatUSD({ trimWholeCents = false, signed = false } = {}) {
    const cents = this.toCents();
    const neg = cents < 0n;
    const absCents = absBig(cents);
    const dollars = absCents / 100n;
    const rem = absCents % 100n;
    const intFormatted = dollars.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    const sign = neg ? '-' : signed && cents > 0n ? '+' : '';
    if (trimWholeCents && rem === 0n) {
      return `${sign}$${intFormatted}`;
    }
    return `${sign}$${intFormatted}.${rem.toString().padStart(2, '0')}`;
  }

  formatNumber(maxDecimals = 2) {
    const raw = this.toFixed(maxDecimals);
    const [iPart, fPart] = raw.split('.');
    const neg = iPart.startsWith('-');
    const cleanInt = (neg ? iPart.slice(1) : iPart).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    if (!fPart) return `${neg ? '-' : ''}${cleanInt}`;
    const trimmedFrac = fPart.replace(/0+$/, '');
    return trimmedFrac ? `${neg ? '-' : ''}${cleanInt}.${trimmedFrac}` : `${neg ? '-' : ''}${cleanInt}`;
  }
}
