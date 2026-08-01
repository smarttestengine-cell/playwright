// Generic date/time validation utilities
// No external dependencies; uses built-in Date and Intl APIs.

type CompareOperator = 'before' | 'after' | 'equal';

export function parseISO(dateStr: string): Date | null {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  return isNaN(d.getTime()) ? null : d;
}

export function isValidDate(d: Date | null | undefined): boolean {
  return !!d && !isNaN(d.getTime());
}

export function parseUnix(epoch: number | string): Date | null {
  const n = typeof epoch === 'string' ? Number(epoch) : epoch;
  if (!isFinite(n)) return null;
  // handle seconds vs milliseconds: if < 1e12 assume seconds
  const ms = n < 1e12 ? n * 1000 : n;
  const d = new Date(ms);
  return isNaN(d.getTime()) ? null : d;
}

export function formatDateISO(d: Date | string | number, withTime = true): string {
  const dt = typeof d === 'string' || typeof d === 'number' ? new Date(d) : d;
  if (!isValidDate(dt)) throw new Error('Invalid date');
  if (withTime) return dt.toISOString();
  return dt.toISOString().slice(0, 10);
}

export function compareDates(a: Date, b: Date): CompareOperator | 'different' {
  if (!isValidDate(a) || !isValidDate(b)) throw new Error('Invalid date(s)');
  const ta = a.getTime();
  const tb = b.getTime();
  if (ta < tb) return 'before';
  if (ta > tb) return 'after';
  if (ta === tb) return 'equal';
  return 'different';
}

export function isBefore(a: Date, b: Date): boolean { return compareDates(a,b) === 'before'; }
export function isAfter(a: Date, b: Date): boolean { return compareDates(a,b) === 'after'; }
export function isEqual(a: Date, b: Date): boolean { return compareDates(a,b) === 'equal'; }

export function isBetween(target: Date, start: Date, end: Date, inclusive = true): boolean {
  if (!isValidDate(target) || !isValidDate(start) || !isValidDate(end)) throw new Error('Invalid date(s)');
  const t = target.getTime();
  const s = start.getTime();
  const e = end.getTime();
  if (s > e) return isBetween(target, end, start, inclusive);
  if (inclusive) return t >= s && t <= e;
  return t > s && t < e;
}

export function parseCommonFormats(input: string): Date | null {
  if (!input) return null;
  // Try ISO first
  const iso = parseISO(input);
  if (iso) return iso;

  // Common formats: YYYY-MM-DD, YYYY/MM/DD, DD-MM-YYYY, MM/DD/YYYY, with optional time
  const isoLike = input.replace(/\//g, '-');
  // yyyy-mm-dd and optional time
  const m1 = isoLike.match(/^(\d{4}-\d{2}-\d{2})(?:[ T](.*))?$/);
  if (m1) {
    const tryIso = new Date(m1[1] + (m1[2] ? 'T' + m1[2] : 'T00:00:00Z'));
    if (!isNaN(tryIso.getTime())) return tryIso;
  }

  // dd-mm-yyyy or mm-dd-yyyy heuristics
  const m2 = isoLike.match(/^(\d{1,2})-(\d{1,2})-(\d{4})(?:[ T](.*))?$/);
  if (m2) {
    const p1 = Number(m2[1]);
    const p2 = Number(m2[2]);
    const yyyy = Number(m2[3]);
    // if p1 > 12 assume day-month-year
    let mm = p2, dd = p1;
    if (p1 <= 12 && p2 > 12) { mm = p1; dd = p2; }
    const timePart = m2[4] ? 'T' + m2[4] : 'T00:00:00Z';
    const str = `${yyyy.toString().padStart(4,'0')}-${String(mm).padStart(2,'0')}-${String(dd).padStart(2,'0')}${timePart}`;
    const d = new Date(str);
    if (!isNaN(d.getTime())) return d;
  }

  // Unix epoch
  const n = Number(input);
  if (!isNaN(n)) return parseUnix(n);

  return null;
}

// Validation helpers
export function validateISOString(dateStr: string): boolean {
  return !!parseISO(dateStr);
}

export function validateWithinRangeISO(targetISO: string, startISO: string, endISO: string, inclusive = true): boolean {
  const t = parseISO(targetISO);
  const s = parseISO(startISO);
  const e = parseISO(endISO);
  if (!t || !s || !e) throw new Error('Invalid ISO date string(s)');
  return isBetween(t, s, e, inclusive);
}

export default {
  parseISO,
  parseUnix,
  parseCommonFormats,
  formatDateISO,
  isValidDate,
  isBefore,
  isAfter,
  isEqual,
  isBetween,
  validateISOString,
  validateWithinRangeISO
};
