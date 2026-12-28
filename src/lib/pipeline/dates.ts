export interface ParsedDate {
  iso: string | null;
  format: 'iso' | 'dmy_slash' | 'dmy_dash' | 'other' | 'invalid';
}

const MONTH_NAMES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

function isValidCalendarDate(year: number, month: number, day: number): boolean {
  if (year < 1850 || year > 2100 || month < 1 || month > 12 || day < 1 || day > 31) {
    return false;
  }
  const d = new Date(Date.UTC(year, month - 1, day));
  return (
    d.getUTCFullYear() === year &&
    d.getUTCMonth() === month - 1 &&
    d.getUTCDate() === day
  );
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function parseFilingDate(raw: unknown): ParsedDate {
  if (typeof raw !== 'string') {
    return { iso: null, format: 'invalid' };
  }
  const trimmed = raw.trim();
  if (!trimmed) {
    return { iso: null, format: 'invalid' };
  }

  // ISO YYYY-MM-DD (optionally with time component)
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})(?:T.*)?$/.exec(trimmed);
  if (isoMatch) {
    const y = Number(isoMatch[1]);
    const m = Number(isoMatch[2]);
    const d = Number(isoMatch[3]);
    if (isValidCalendarDate(y, m, d)) {
      return { iso: `${y}-${pad2(m)}-${pad2(d)}`, format: 'iso' };
    }
    return { iso: null, format: 'invalid' };
  }

  // DD/MM/YYYY
  const slashMatch = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(trimmed);
  if (slashMatch) {
    const d = Number(slashMatch[1]);
    const m = Number(slashMatch[2]);
    const y = Number(slashMatch[3]);
    if (isValidCalendarDate(y, m, d)) {
      return { iso: `${y}-${pad2(m)}-${pad2(d)}`, format: 'dmy_slash' };
    }
    return { iso: null, format: 'invalid' };
  }

  // DD-MM-YYYY
  const dashMatch = /^(\d{1,2})-(\d{1,2})-(\d{4})$/.exec(trimmed);
  if (dashMatch) {
    const d = Number(dashMatch[1]);
    const m = Number(dashMatch[2]);
    const y = Number(dashMatch[3]);
    if (isValidCalendarDate(y, m, d)) {
      return { iso: `${y}-${pad2(m)}-${pad2(d)}`, format: 'dmy_dash' };
    }
    return { iso: null, format: 'invalid' };
  }

  // Fallback JS Date parse
  const parsed = Date.parse(trimmed);
  if (!Number.isNaN(parsed)) {
    const dt = new Date(parsed);
    const y = dt.getUTCFullYear();
    const m = dt.getUTCMonth() + 1;
    const d = dt.getUTCDate();
    if (isValidCalendarDate(y, m, d)) {
      return { iso: `${y}-${pad2(m)}-${pad2(d)}`, format: 'other' };
    }
  }

  return { iso: null, format: 'invalid' };
}

export function formatDisplayDate(iso: string | null | undefined): string {
  if (!iso) return 'Unknown date';
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return iso;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  return `${day} ${MONTH_NAMES[month - 1] ?? ''} ${year}`;
}

export function daysBetweenIso(fromIso: string, toIso: string): number {
  const from = Date.parse(`${fromIso}T00:00:00Z`);
  const to = Date.parse(`${toIso}T00:00:00Z`);
  return Math.round((to - from) / (1000 * 60 * 60 * 24));
}

/**
 * Indian Financial Year runs 1 April to 31 March.
 * E.g. 2016-07-11 -> "2016-17", 2019-02-15 -> "2018-19"
 */
export function getIndianFyFromDate(iso: string | null): string | null {
  if (!iso) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const startYear = month >= 4 ? year : year - 1;
  const endTwoDigits = String(startYear + 1).slice(-2);
  return `${startYear}-${endTwoDigits}`;
}

export function parseFyStartYear(fy: string | null | undefined): number | null {
  if (!fy) return null;
  const match = /^(\d{4})-(\d{2}|\d{4})$/.exec(fy.trim());
  if (!match) return null;
  return Number(match[1]);
}

export function formatFyFromStartYear(startYear: number): string {
  return `${startYear}-${String(startYear + 1).slice(-2)}`;
}

/**
 * Typical MCA AOC-4 Accounts deadline for non-extended FYs is ~30 Oct of the following calendar year.
 * Returns days after 31 Oct of (startYear + 1). Positive means filed later than usual cycle.
 */
export function daysAfterUsualAccountsCycle(fy: string, filedIso: string): number | null {
  const startYear = parseFyStartYear(fy);
  if (startYear === null) return null;
  const typicalCutoff = `${startYear + 1}-10-31`;
  return daysBetweenIso(typicalCutoff, filedIso);
}
