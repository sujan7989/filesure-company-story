import { describe, expect, it } from 'vitest';
import taranginiData from '../../data/tarangini.json';
import { analyzeFilings } from './analyze';
import { parseFilingDate } from './dates';
import { convertToInr, formatInrCompact } from './units';

describe('dates parser', () => {
  it('normalizes ISO and DD/MM/YYYY dates to ISO', () => {
    expect(parseFilingDate('2019-10-29')).toEqual({ iso: '2019-10-29', format: 'iso' });
    expect(parseFilingDate('29/10/2019')).toEqual({ iso: '2019-10-29', format: 'dmy_slash' });
    expect(parseFilingDate('02-12-2020')).toEqual({ iso: '2020-12-02', format: 'dmy_dash' });
    expect(parseFilingDate('2023-02-30').iso).toBeNull();
  });
});

describe('units conversion & formatting', () => {
  it('converts rupees, lakhs, and crores to INR accurately', () => {
    expect(convertToInr(1840000, 'rupees')).toBe(1_840_000);
    expect(convertToInr(96.4, 'lakhs')).toBe(9_640_000);
    expect(convertToInr(6.38, 'crores')).toBe(63_800_000);
    expect(formatInrCompact(112_460_000, 'crores')).toBe('₹11.25 Cr');
    expect(formatInrCompact(1_840_000, 'lakhs')).toBe('₹18.40 L');
  });
});

describe('analyzeFilings — Tarangini Packaging dataset', () => {
  const result = analyzeFilings(taranginiData);

  it('parses cleanly with company name and disclaimer note', () => {
    expect(result.status).toBe('ok');
    expect(result.companyName).toBe('Tarangini Packaging Private Limited');
    expect(result.disclaimerNote).toBe('This company and every figure are made up.');
  });

  it('deduplicates S1081 despite mixed date format (29/10/2019 vs 2019-10-29)', () => {
    expect(result.metrics.normalized.duplicatesRemoved).toBe(1);
    const dupIssue = result.auditIssues.find((i) => i.code === 'EXACT_DUPLICATE_DROPPED');
    expect(dupIssue).toBeDefined();
    expect(dupIssue?.filingIds).toContain('S1081');
    const dateIssue = result.auditIssues.find((i) => i.code === 'DATE_FORMAT_INCONSISTENT');
    expect(dateIssue).toBeDefined();
  });

  it('resolves FY 2021-22 revised filing S1171 over S1166', () => {
    expect(result.metrics.normalized.revisionsSuperseded).toBe(1);
    const fy21 = result.financialYears.find((y) => y.fy === '2021-22');
    expect(fy21?.accountsFiling?.id).toBe('S1171');
    expect(fy21?.revenueInrLiteral).toBe(41_290_000);
    expect(fy21?.profitInrLiteral).toBe(2_980_000);
    expect(fy21?.supersededAccounts.map((s) => s.id)).toEqual(['S1166']);
  });

  it('detects probable unit mislabel in FY 2023-24 (S1239: lakhs -> crores)', () => {
    const fy23 = result.financialYears.find((y) => y.fy === '2023-24');
    expect(fy23?.unitSuspectedMislabel).toBe(true);
    expect(fy23?.revenueInrLiteral).toBe(891_000);
    expect(fy23?.revenueInrCorrected).toBe(89_100_000);
    expect(fy23?.profitInrCorrected).toBe(7_700_000);
    const unitIssue = result.auditIssues.find((i) => i.code === 'PROBABLE_UNIT_MISLABEL');
    expect(unitIssue).toBeDefined();
    expect(unitIssue?.severity).toBe('critical');
  });

  it('detects loan repayment before registration (S1190 vs S1102 = -204 days)', () => {
    const loan = result.loans[0];
    expect(loan.hasChronologyConflict).toBe(true);
    expect(loan.dayDifference).toBe(-204);
    const issue = result.auditIssues.find((i) => i.code === 'DATE_CHRONOLOGY_CONFLICT');
    expect(issue).toBeDefined();
  });

  it('detects missing FY 2020-21 accounts and 6 missing annual returns', () => {
    expect(result.metrics.normalized.missingAccountsYears).toEqual(['2020-21']);
    expect(result.metrics.normalized.missingAnnualReturnYears).toHaveLength(6);
    expect(result.timeline.some((e) => e.kind === 'missing_fy' && e.fy === '2020-21')).toBe(true);
  });

  it('tracks out-of-order source input and director handover on same day', () => {
    expect(result.auditIssues.some((i) => i.code === 'OUT_OF_ORDER_INPUT')).toBe(true);
    expect(result.timeline.some((e) => e.kind === 'board_handover')).toBe(true);
    expect(result.directors.find((d) => d.name === 'Arvind Rao')?.isCurrent).toBe(false);
    expect(result.directors.find((d) => d.name === 'Farah Khan')?.isCurrent).toBe(true);
    expect(result.directors.find((d) => d.name === 'Meera Joshi')?.isCurrent).toBe(true);
  });

  it('computes accurate latest YoY growth in normalized vs as_filed mode', () => {
    expect(result.metrics.normalized.latestFy).toBe('2024-25');
    expect(result.metrics.normalized.latestRevenueInr).toBe(112_460_000);
    // (1124.6 - 891) / 891 ≈ 26.2%
    expect(result.metrics.normalized.latestYoyGrowthPct).toBeCloseTo(26.22, 1);
    // Literal (as filed): (1124.6 - 8.91) / 8.91 ≈ 12521.8%
    expect(result.metrics.as_filed.latestYoyGrowthPct).toBeGreaterThan(10000);
  });
});

describe('analyzeFilings — edge cases', () => {
  it('handles empty string and empty filings array gracefully', () => {
    expect(analyzeFilings('').status).toBe('empty');
    expect(analyzeFilings('{}').status).toBe('empty');
    expect(analyzeFilings({ company: 'Empty Co', filings: [] }).status).toBe('empty');
  });

  it('handles malformed JSON and wrong schema gracefully', () => {
    const badJson = analyzeFilings('{ company: "broken", ');
    expect(badJson.status).toBe('error');
    expect(badJson.errorMessage).toBeTruthy();

    const arrRoot = analyzeFilings('[{"id":"1"}]');
    expect(arrRoot.status).toBe('error');
    expect(arrRoot.validationIssues.length).toBeGreaterThan(0);

    const wrongFilings = analyzeFilings('{"company":"X","filings":"nope"}');
    expect(wrongFilings.status).toBe('error');
  });

  it('handles very long datasets (650+ filings) quickly without crashing', () => {
    const filings = [];
    for (let i = 0; i < 650; i++) {
      const year = 2010 + (i % 15);
      const month = String((i % 12) + 1).padStart(2, '0');
      const day = String((i % 27) + 1).padStart(2, '0');
      filings.push({
        id: `S${10000 + i}`,
        form: i % 10 === 0 ? 'Accounts' : i % 12 === 0 ? 'Annual return' : 'Compliance update',
        filed: `${year}-${month}-${day}`,
        financial_year: i % 10 === 0 || i % 12 === 0 ? `${year - 1}-${String(year).slice(-2)}` : null,
        unit: 'lakhs',
        revenue: i % 10 === 0 ? 150 + (year - 2010) * 85 : undefined,
        profit: i % 10 === 0 ? 12 + (year - 2010) * 9 : undefined,
        shareholders: i % 12 === 0 ? 4 + (i % 5) : undefined,
      });
    }
    const start = performance.now();
    const res = analyzeFilings({ company: 'High Volume Corp Ltd', filings });
    const elapsed = performance.now() - start;
    expect(res.status).toBe('ok');
    expect(res.rawFilings.length).toBe(650);
    expect(elapsed).toBeLessThan(1000);
  });
});
