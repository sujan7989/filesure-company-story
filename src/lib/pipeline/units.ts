import type { CurrencyUnit, DisplayUnitMode } from './types';

export const UNIT_TO_INR: Record<CurrencyUnit, number> = {
  rupees: 1,
  lakhs: 100_000,
  crores: 10_000_000,
};

export function normalizeUnit(raw: unknown): CurrencyUnit | null {
  if (typeof raw !== 'string') return null;
  const key = raw.trim().toLowerCase();
  if (key === 'rupees' || key === 'rupee' || key === 'inr' || key === 'rs' || key === 'rs.') {
    return 'rupees';
  }
  if (key === 'lakhs' || key === 'lakh' || key === 'lac' || key === 'lacs' || key === 'l') {
    return 'lakhs';
  }
  if (key === 'crores' || key === 'crore' || key === 'cr' || key === 'crs') {
    return 'crores';
  }
  return null;
}

export function convertToInr(value: number, unit: CurrencyUnit): number {
  return Math.round(value * UNIT_TO_INR[unit]);
}

export function unitLabel(unit: CurrencyUnit): string {
  if (unit === 'rupees') return 'Rupees';
  if (unit === 'lakhs') return 'Lakhs';
  return 'Crores';
}

export function formatExactInr(inr: number | null | undefined): string {
  if (inr === null || inr === undefined || !Number.isFinite(inr)) return '—';
  const sign = inr < 0 ? '−' : '';
  const abs = Math.abs(Math.round(inr));
  return `${sign}₹${abs.toLocaleString('en-IN')}`;
}

export function formatInrCompact(
  inr: number | null | undefined,
  mode: DisplayUnitMode = 'auto',
  decimals?: number
): string {
  if (inr === null || inr === undefined || !Number.isFinite(inr)) return '—';
  const sign = inr < 0 ? '−' : '';
  const abs = Math.abs(inr);

  if (mode === 'crores' || (mode === 'auto' && abs >= 10_000_000)) {
    const val = abs / 10_000_000;
    const d = decimals ?? (val >= 100 ? 1 : 2);
    return `${sign}₹${val.toFixed(d)} Cr`;
  }

  if (mode === 'lakhs' || (mode === 'auto' && abs >= 100_000)) {
    const val = abs / 100_000;
    const d = decimals ?? (val >= 100 ? 1 : 2);
    return `${sign}₹${val.toFixed(d)} L`;
  }

  if (abs >= 1_000) {
    return `${sign}₹${Math.round(abs).toLocaleString('en-IN')}`;
  }

  return `${sign}₹${abs.toFixed(0)}`;
}

export function formatAxisInr(inr: number, mode: DisplayUnitMode): string {
  if (!Number.isFinite(inr)) return '';
  if (inr === 0) return '₹0';
  const sign = inr < 0 ? '−' : '';
  const abs = Math.abs(inr);

  if (mode === 'crores' || (mode === 'auto' && abs >= 10_000_000)) {
    const v = abs / 10_000_000;
    return `${sign}₹${v >= 10 ? v.toFixed(0) : v.toFixed(1)} Cr`;
  }

  const v = abs / 100_000;
  return `${sign}₹${v >= 100 ? v.toFixed(0) : v.toFixed(v >= 10 ? 0 : 1)} L`;
}

export function formatRawReportedValue(value: number | null, unit: string | null): string {
  if (value === null || !Number.isFinite(value)) return '—';
  const norm = normalizeUnit(unit);
  const sign = value < 0 ? '−' : '';
  const abs = Math.abs(value);
  if (norm === 'rupees') return `${sign}₹${abs.toLocaleString('en-IN')}`;
  if (norm === 'lakhs') return `${sign}₹${abs} L`;
  if (norm === 'crores') return `${sign}₹${abs} Cr`;
  return `${sign}${abs} (${unit ?? 'no unit'})`;
}

export function formatSignedPct(pct: number | null | undefined, decimals = 1): string {
  if (pct === null || pct === undefined || !Number.isFinite(pct)) return '—';
  const sign = pct > 0 ? '+' : pct < 0 ? '−' : '';
  return `${sign}${Math.abs(pct).toFixed(decimals)}%`;
}
