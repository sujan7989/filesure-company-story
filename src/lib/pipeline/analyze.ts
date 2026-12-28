import {
  daysAfterUsualAccountsCycle,
  daysBetweenIso,
  formatDisplayDate,
  formatFyFromStartYear,
  getIndianFyFromDate,
  parseFilingDate,
  parseFyStartYear,
} from './dates';
import {
  convertToInr,
  formatInrCompact,
  formatRawReportedValue,
  formatSignedPct,
  normalizeUnit,
  unitLabel,
} from './units';
import { parseAndValidateInput } from './validate';
import type {
  AuditIssue,
  CompanyMetrics,
  CurrencyUnit,
  DirectorTenure,
  FilingCategory,
  FinancialYearSummary,
  LoanRecord,
  NormalizedFiling,
  RawFiling,
  RawPayload,
  StoryResult,
  TimelineEvent,
} from './types';

function classifyForm(form: string): FilingCategory {
  const f = form.trim().toLowerCase();
  if (f.includes('account') || f.includes('financial') || f.includes('aoc-4')) return 'financial';
  if (f.includes('director') || f.includes('incorporat') || f.includes('board')) return 'governance';
  if (f.includes('share') || f.includes('allot') || f.includes('capital')) return 'capital';
  if (f.includes('loan') || f.includes('charge') || f.includes('debt')) return 'debt';
  if (f.includes('annual return') || f.includes('mgt-7')) return 'compliance';
  return 'other';
}

function asFiniteNumber(val: unknown): number | null {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  return null;
}

function asCleanString(val: unknown): string | null {
  if (typeof val === 'string' && val.trim()) return val.trim();
  return null;
}

function makeDuplicateSignature(f: NormalizedFiling): string {
  return [
    f.id.toLowerCase(),
    f.form.toLowerCase(),
    f.filedIso ?? f.rawFiled,
    f.financialYear ?? '',
    f.revenueInrLiteral ?? '',
    f.profitInrLiteral ?? '',
    f.capitalInr ?? '',
    f.raisedInr ?? '',
    f.amountInr ?? '',
    f.shareholders ?? '',
    f.personName ?? '',
  ].join('|');
}

function emptyMetrics(): CompanyMetrics {
  return {
    incorporationDateIso: null,
    yearsSpan: 0,
    totalRawFilings: 0,
    totalCleanFilings: 0,
    duplicatesRemoved: 0,
    revisionsSuperseded: 0,
    latestFy: null,
    latestRevenueInr: null,
    latestProfitInr: null,
    latestMarginPct: null,
    latestYoyGrowthPct: null,
    firstFy: null,
    firstRevenueInr: null,
    revenueCagrPct: null,
    totalEquityRaisedInr: 0,
    incorporationCapitalInr: 0,
    shareAllotmentCount: 0,
    impliedPricePerShareInr: null,
    activeShareholders: null,
    totalLoanAmountInr: 0,
    hasLoanConflict: false,
    profitableYearsCount: 0,
    reportedYearsCount: 0,
    missingAccountsYears: [],
    missingAnnualReturnYears: [],
    needsReviewCount: 0,
    autoHandledCount: 0,
    missingGapCount: 0,
  };
}

function buildNarrative(
  companyName: string,
  fys: FinancialYearSummary[],
  metrics: CompanyMetrics,
  directors: DirectorTenure[],
  loans: LoanRecord[],
  mode: 'normalized' | 'as_filed'
): string[] {
  const sentences: string[] = [];
  const reported = fys.filter((y) => !y.isMissingAccounts);
  const getRev = (y: FinancialYearSummary) =>
    mode === 'normalized' ? y.revenueInrCorrected : y.revenueInrLiteral;
  const getProf = (y: FinancialYearSummary) =>
    mode === 'normalized' ? y.profitInrCorrected : y.profitInrLiteral;

  // Paragraph 1: Origin & Growth arc
  const incDate = metrics.incorporationDateIso
    ? formatDisplayDate(metrics.incorporationDateIso)
    : null;
  if (reported.length >= 2) {
    const first = reported[0];
    const latest = reported[reported.length - 1];
    const fRev = getRev(first);
    const lRev = getRev(latest);
    const lProf = getProf(latest);
    const startPart = incDate
      ? `${companyName} was incorporated on ${incDate}${metrics.incorporationCapitalInr > 0 ? ` with ${formatInrCompact(metrics.incorporationCapitalInr, 'auto')} initial capital` : ''}.`
      : `${companyName} has ${reported.length} financial years of filed accounts on record.`;
    if (fRev !== null && lRev !== null && fRev > 0) {
      const multiple = lRev / fRev;
      const multText = multiple >= 2 ? ` (${multiple.toFixed(1)}× growth)` : '';
      const profText =
        lProf !== null
          ? lProf >= 0
            ? `, delivering a net profit of ${formatInrCompact(lProf, 'auto')} (${((lProf / lRev) * 100).toFixed(1)}% margin)`
            : `, recording a net loss of ${formatInrCompact(Math.abs(lProf), 'auto')}`
          : '';
      sentences.push(
        `${startPart} Annual revenue scaled from ${formatInrCompact(fRev, 'auto')} in FY ${first.fy} to ${formatInrCompact(lRev, 'auto')} in FY ${latest.fy}${multText}${profText}.`
      );
    } else {
      sentences.push(startPart);
    }
  } else if (incDate) {
    sentences.push(
      `${companyName} was incorporated on ${incDate}. There are not yet enough account filings to establish a multi-year revenue trend.`
    );
  }

  // Paragraph 2: Profitability & Inflections
  const lossYears = reported.filter((y) => {
    const p = getProf(y);
    return p !== null && p < 0;
  });
  const firstProfitYear = reported.find((y) => {
    const p = getProf(y);
    return p !== null && p > 0;
  });
  if (reported.length > 0 && lossYears.length > 0 && firstProfitYear) {
    const lossList = lossYears.map((y) => `FY ${y.fy}`).join(' and ');
    const isLatestProfit = (getProf(reported[reported.length - 1]) ?? 0) > 0;
    sentences.push(
      `The company recorded losses in ${lossList}, first turned profitable in FY ${firstProfitYear.fy}, and ${isLatestProfit ? `remained profitable in ${metrics.profitableYearsCount} of ${metrics.reportedYearsCount} reported years.` : `was profitable in ${metrics.profitableYearsCount} of ${metrics.reportedYearsCount} reported years.`}`
    );
  }

  // Paragraph 3: Capital, Governance & Debt
  const milestoneParts: string[] = [];
  if (metrics.shareAllotmentCount > 0 && metrics.totalEquityRaisedInr > 0) {
    milestoneParts.push(
      `raised ${formatInrCompact(metrics.totalEquityRaisedInr, 'auto')} via ${metrics.shareAllotmentCount === 1 ? 'a share allotment' : `${metrics.shareAllotmentCount} share allotments`}`
    );
  }
  const formerDirs = directors.filter((d) => !d.isCurrent);
  const currentDirs = directors.filter((d) => d.isCurrent);
  if (formerDirs.length > 0 && currentDirs.length > 0) {
    milestoneParts.push(
      `saw a board transition (${formerDirs.map((d) => d.name).join(', ')} departed; ${currentDirs.map((d) => d.name).join(', ')} currently serve)`
    );
  }
  const conflictLoan = loans.find((l) => l.hasChronologyConflict);
  if (conflictLoan) {
    milestoneParts.push(
      `recorded a ${formatInrCompact(conflictLoan.amountInr, 'auto')} ${conflictLoan.lender} charge whose repayment date precedes registration`
    );
  }
  if (milestoneParts.length > 0) {
    sentences.push(`Key corporate events: the company ${milestoneParts.join('; ')}.`);
  }

  // Paragraph 4: Data caveats
  const caveatParts: string[] = [];
  if (metrics.missingAccountsYears.length > 0) {
    caveatParts.push(
      `missing accounts for ${metrics.missingAccountsYears.map((y) => `FY ${y}`).join(', ')}`
    );
  }
  const flaggedUnitYear = reported.find((y) => y.unitSuspectedMislabel);
  if (flaggedUnitYear) {
    caveatParts.push(
      mode === 'normalized'
        ? `FY ${flaggedUnitYear.fy} appears mislabelled in lakhs and is shown scaled to crores for continuity (toggle "As Filed" to inspect literal values)`
        : `FY ${flaggedUnitYear.fy} is currently plotted literally as lakhs, creating a sharp anomaly vs neighboring years`
    );
  }
  if (metrics.revisionsSuperseded > 0) {
    caveatParts.push(
      `${metrics.revisionsSuperseded} revised account filing${metrics.revisionsSuperseded > 1 ? 's' : ''} superseded earlier submissions`
    );
  }
  if (metrics.duplicatesRemoved > 0) {
    caveatParts.push(
      `${metrics.duplicatesRemoved} exact duplicate${metrics.duplicatesRemoved > 1 ? 's' : ''} removed`
    );
  }
  if (caveatParts.length > 0) {
    sentences.push(`Data audit note: ${caveatParts.join('; ')}.`);
  }

  return sentences;
}

export function analyzeFilings(input: string | RawPayload | null | undefined): StoryResult {
  const validation = parseAndValidateInput(input);

  if (!validation.ok && !validation.empty) {
    return {
      status: 'error',
      companyName: validation.companyName,
      disclaimerNote: validation.disclaimerNote,
      validationIssues: validation.issues,
      errorMessage: validation.fatalError,
      rawFilings: [],
      cleanFilings: [],
      financialYears: [],
      timeline: [],
      auditIssues: [],
      directors: [],
      loans: [],
      metrics: { normalized: emptyMetrics(), as_filed: emptyMetrics() },
      narrative: { normalized: [], as_filed: [] },
    };
  }

  if (validation.empty) {
    return {
      status: 'empty',
      companyName: validation.companyName,
      disclaimerNote: validation.disclaimerNote,
      validationIssues: validation.issues,
      errorMessage: null,
      rawFilings: [],
      cleanFilings: [],
      financialYears: [],
      timeline: [],
      auditIssues: [],
      directors: [],
      loans: [],
      metrics: { normalized: emptyMetrics(), as_filed: emptyMetrics() },
      narrative: { normalized: [], as_filed: [] },
    };
  }

  const auditIssues: AuditIssue[] = [];

  // Step 1: Parse & Normalize every raw filing
  const rawFilings: NormalizedFiling[] = validation.filings.map((row: RawFiling, index: number) => {
    const id = asCleanString(row.id) ?? `ROW-${index + 1}`;
    const form = asCleanString(row.form) ?? 'Unknown';
    const category = classifyForm(form);
    const rawFiled = typeof row.filed === 'string' ? row.filed.trim() : String(row.filed ?? '');
    const parsedDate = parseFilingDate(row.filed);
    const explicitFy = asCleanString(row.financial_year);
    const calendarFy = getIndianFyFromDate(parsedDate.iso);

    const rawUnit = asCleanString(row.unit);
    const normalizedUnit = normalizeUnit(rawUnit);
    const rawRevenue = asFiniteNumber(row.revenue);
    const rawProfit = asFiniteNumber(row.profit);

    const revenueInrLiteral =
      rawRevenue !== null && normalizedUnit !== null
        ? convertToInr(rawRevenue, normalizedUnit)
        : null;
    const profitInrLiteral =
      rawProfit !== null && normalizedUnit !== null
        ? convertToInr(rawProfit, normalizedUnit)
        : null;

    const directors = Array.isArray(row.directors)
      ? row.directors.filter((d): d is string => typeof d === 'string' && d.trim().length > 0).map((d) => d.trim())
      : [];

    const flags: string[] = [];
    if (parsedDate.format !== 'iso' && parsedDate.format !== 'invalid') {
      flags.push(`Non-ISO date normalized (${rawFiled})`);
    }
    if (parsedDate.format === 'invalid') {
      flags.push('Invalid filing date');
    }

    return {
      uid: `${id}-${index}`,
      rawIndex: index,
      id,
      form,
      category,
      rawFiled,
      filedIso: parsedDate.iso,
      dateFormatVariant: parsedDate.format,
      financialYear: explicitFy,
      calendarFy,
      rawUnit,
      normalizedUnit,
      rawRevenue,
      rawProfit,
      revenueInrLiteral,
      profitInrLiteral,
      revenueInrCorrected: revenueInrLiteral,
      profitInrCorrected: profitInrLiteral,
      unitSuspectedMislabel: false,
      unitSuspectedActual: null,
      directors,
      capitalInr: asFiniteNumber(row.capital_inr),
      shareholders: asFiniteNumber(row.shareholders),
      shares: asFiniteNumber(row.shares),
      raisedInr: asFiniteNumber(row.raised_inr),
      lender: asCleanString(row.lender),
      amountInr: asFiniteNumber(row.amount_inr),
      personName: asCleanString(row.name),
      note: asCleanString(row.note),
      status: parsedDate.iso ? 'active' : 'invalid',
      flags,
      raw: row,
    };
  });

  // Check for out-of-order source input
  let outOfOrderPairs: { prevId: string; prevDate: string; currId: string; currDate: string }[] = [];
  for (let i = 1; i < rawFilings.length; i++) {
    const prev = rawFilings[i - 1];
    const curr = rawFilings[i];
    if (prev.filedIso && curr.filedIso && curr.filedIso < prev.filedIso) {
      outOfOrderPairs.push({
        prevId: prev.id,
        prevDate: prev.filedIso,
        currId: curr.id,
        currDate: curr.filedIso,
      });
    }
  }
  if (outOfOrderPairs.length > 0) {
    const sample = outOfOrderPairs[0];
    auditIssues.push({
      id: 'issue-out-of-order',
      code: 'OUT_OF_ORDER_INPUT',
      severity: 'info',
      resolution: 'auto_handled',
      title: `Source filings not sorted chronologically (${outOfOrderPairs.length} inversion${outOfOrderPairs.length > 1 ? 's' : ''})`,
      filingIds: Array.from(new Set(outOfOrderPairs.slice(0, 6).flatMap((p) => [p.currId, p.prevId]))),
      summary: `Input array places ${sample.currId} (${formatDisplayDate(sample.currDate)}) after ${sample.prevId} (${formatDisplayDate(sample.prevDate)}).`,
      whatWeDid: 'Sorted all timeline events and financial-year aggregations chronologically by normalized ISO date while preserving original row index for ledger audit.',
      recommendation: 'Downstream consumers should always sort by normalized filing date rather than assuming array order reflects chronology.',
      occurrenceCount: outOfOrderPairs.length,
    });
  }

  // Check date format inconsistencies
  const nonIsoFilings = rawFilings.filter(
    (f) => f.dateFormatVariant !== 'iso' && f.dateFormatVariant !== 'invalid'
  );
  if (nonIsoFilings.length > 0) {
    const sample = nonIsoFilings[0];
    auditIssues.push({
      id: 'issue-date-formats',
      code: 'DATE_FORMAT_INCONSISTENT',
      severity: 'info',
      resolution: 'auto_handled',
      title: `Mixed date format detected (${nonIsoFilings.length} filing${nonIsoFilings.length > 1 ? 's' : ''})`,
      filingIds: Array.from(new Set(nonIsoFilings.slice(0, 8).map((f) => f.id))),
      summary: `Non-ISO date string "${sample.rawFiled}" found alongside ISO YYYY-MM-DD dates (e.g. filing ${sample.id}).`,
      whatWeDid: 'Parsed DD/MM/YYYY, DD-MM-YYYY, and ISO formats into canonical YYYY-MM-DD strings prior to sorting and deduplication.',
      recommendation: 'Standardize upstream ingestion pipelines to emit ISO-8601 dates to prevent locale ambiguity (DD/MM vs MM/DD).',
      beforeValue: sample.rawFiled,
      afterValue: sample.filedIso ?? undefined,
      occurrenceCount: nonIsoFilings.length,
    });
  }

  // Step 2: Deduplicate exact duplicates (preferring ISO-formatted original if present)
  const seenMap = new Map<string, NormalizedFiling>();
  let duplicatesRemoved = 0;
  const duplicatePairs: { kept: NormalizedFiling; dropped: NormalizedFiling }[] = [];

  for (const f of rawFilings) {
    const sig = makeDuplicateSignature(f);
    const existing = seenMap.get(sig);
    if (!existing) {
      seenMap.set(sig, f);
    } else {
      duplicatesRemoved++;
      // Prefer ISO date format as the canonical kept record
      if (existing.dateFormatVariant !== 'iso' && f.dateFormatVariant === 'iso') {
        existing.status = 'duplicate_dropped';
        existing.duplicateOfUid = f.uid;
        existing.flags.push(`Exact duplicate of ${f.id} (dropped; date format differed: "${existing.rawFiled}" vs "${f.rawFiled}")`);
        seenMap.set(sig, f);
        duplicatePairs.push({ kept: f, dropped: existing });
      } else {
        f.status = 'duplicate_dropped';
        f.duplicateOfUid = existing.uid;
        f.flags.push(`Exact duplicate of ${existing.id} (dropped)`);
        duplicatePairs.push({ kept: existing, dropped: f });
      }
    }
  }

  if (duplicatePairs.length > 0) {
    const sample = duplicatePairs[0];
    const diffDateNote =
      sample.dropped.rawFiled !== sample.kept.rawFiled
        ? ` The duplicate used a different date format ("${sample.dropped.rawFiled}" vs "${sample.kept.rawFiled}").`
        : '';
    auditIssues.push({
      id: 'issue-duplicates',
      code: 'EXACT_DUPLICATE_DROPPED',
      severity: 'resolved',
      resolution: 'auto_handled',
      title: `${duplicatesRemoved} exact duplicate filing${duplicatesRemoved > 1 ? 's' : ''} deduplicated`,
      filingIds: Array.from(new Set(duplicatePairs.slice(0, 8).map((p) => p.kept.id))),
      financialYear: sample.kept.financialYear ?? undefined,
      summary: `Filing ${sample.kept.id} (${sample.kept.form}${sample.kept.financialYear ? `, FY ${sample.kept.financialYear}` : ''}) appeared twice with identical figures.${diffDateNote}`,
      whatWeDid: `Normalized dates before generating the deduplication fingerprint, kept the ISO-formatted record (${sample.kept.rawFiled}), and excluded the duplicate from all totals and charts.`,
      recommendation: 'Ensure ingestion deduplicates on normalized (ID + form + ISO date + payload hash) rather than raw date string equality.',
      beforeValue: `${sample.dropped.id} (${sample.dropped.rawFiled})`,
      afterValue: `1 unique record (${sample.kept.filedIso})`,
      occurrenceCount: duplicatesRemoved,
    });
  }

  const dedupedFilings = rawFilings.filter((f) => f.status !== 'duplicate_dropped');

  // Step 3: Check mixed currency units across Accounts filings
  const accountFilingsAll = dedupedFilings.filter((f) => f.category === 'financial');
  const unitsUsed = new Set<CurrencyUnit>();
  for (const af of accountFilingsAll) {
    if (af.normalizedUnit) unitsUsed.add(af.normalizedUnit);
  }
  if (unitsUsed.size > 1) {
    const unitSummary = Array.from(unitsUsed)
      .map((u) => {
        const count = accountFilingsAll.filter((f) => f.normalizedUnit === u).length;
        return `${unitLabel(u)} (${count})`;
      })
      .join(', ');
    auditIssues.push({
      id: 'issue-mixed-units',
      code: 'MIXED_CURRENCY_UNITS',
      severity: 'info',
      resolution: 'auto_handled',
      title: `Mixed currency units across ${accountFilingsAll.length} account filings`,
      filingIds: [],
      summary: `Financial statements switch units between years: ${unitSummary}. Comparing raw numbers directly would severely distort growth trends.`,
      whatWeDid: 'Converted every monetary figure into canonical Indian Rupees (INR) before computing growth, margins, or charts, with a header toggle for Auto / ₹ Cr / ₹ L display.',
      recommendation: 'Always verify the reporting unit printed on page 1 of AOC-4 / Balance Sheet PDFs before aggregating multi-year ratios.',
    });
  }

  // Step 4: Group Accounts by Financial Year & resolve Revisions
  const accountsByFy = new Map<string, NormalizedFiling[]>();
  for (const f of accountFilingsAll) {
    const fy = f.financialYear ?? f.calendarFy;
    if (!fy) continue;
    const list = accountsByFy.get(fy) ?? [];
    list.push(f);
    accountsByFy.set(fy, list);
  }

  let revisionsSuperseded = 0;
  const activeAccountsByFy = new Map<string, NormalizedFiling>();
  const supersededByFy = new Map<string, NormalizedFiling[]>();

  for (const [fy, group] of accountsByFy.entries()) {
    if (group.length === 1) {
      activeAccountsByFy.set(fy, group[0]);
      supersededByFy.set(fy, []);
      continue;
    }

    // Sort so latest / "Revised" filing is last (authoritative)
    const sorted = [...group].sort((a, b) => {
      const aRev = a.note?.toLowerCase().includes('revised') ? 1 : 0;
      const bRev = b.note?.toLowerCase().includes('revised') ? 1 : 0;
      const dateCmp = (a.filedIso ?? '').localeCompare(b.filedIso ?? '');
      if (dateCmp !== 0) return dateCmp;
      if (aRev !== bRev) return aRev - bRev;
      return a.rawIndex - b.rawIndex;
    });

    const winner = sorted[sorted.length - 1];
    const losers = sorted.slice(0, -1);
    activeAccountsByFy.set(fy, winner);
    supersededByFy.set(fy, losers);

    for (const loser of losers) {
      revisionsSuperseded++;
      loser.status = 'superseded';
      loser.supersededById = winner.id;
      loser.flags.push(`Superseded by revised filing ${winner.id} (${formatDisplayDate(winner.filedIso)})`);
      winner.supersedesId = loser.id;
      winner.flags.push(`Revised filing superseding ${loser.id}`);

      const revDiff =
        winner.revenueInrLiteral !== null && loser.revenueInrLiteral !== null
          ? winner.revenueInrLiteral - loser.revenueInrLiteral
          : null;
      const profDiff =
        winner.profitInrLiteral !== null && loser.profitInrLiteral !== null
          ? winner.profitInrLiteral - loser.profitInrLiteral
          : null;
      const deltaParts: string[] = [];
      if (revDiff !== null) {
        deltaParts.push(`Revenue ${revDiff >= 0 ? '+' : '−'}${formatInrCompact(Math.abs(revDiff), 'lakhs')}`);
      }
      if (profDiff !== null) {
        deltaParts.push(`Profit ${profDiff >= 0 ? '+' : '−'}${formatInrCompact(Math.abs(profDiff), 'lakhs')}`);
      }

      auditIssues.push({
        id: `issue-revision-${fy}-${loser.id}`,
        code: 'REVISED_FILING_RESOLVED',
        severity: 'resolved',
        resolution: 'auto_handled',
        title: `Revised FY ${fy} accounts superseded original filing`,
        filingIds: [loser.id, winner.id],
        financialYear: fy,
        summary: `Two account filings exist for FY ${fy}: ${loser.id} (${formatDisplayDate(loser.filedIso)}) and ${winner.id} (${formatDisplayDate(winner.filedIso)}${winner.note ? `, marked "${winner.note}"` : ''}). Changes: ${deltaParts.join(', ') || 'figures updated'}.`,
        whatWeDid: `Selected ${winner.id} as the authoritative figure for FY ${fy} charts and KPIs, and preserved ${loser.id} in the audit trail as "Superseded" so nothing is silently discarded.`,
        recommendation: 'Review the revision note and Board resolution attached to the later AOC-4 filing to understand why net profit moved.',
        beforeValue: `${loser.id}: Rev ${formatInrCompact(loser.revenueInrLiteral, 'lakhs')}, Profit ${formatInrCompact(loser.profitInrLiteral, 'lakhs')}`,
        afterValue: `${winner.id}: Rev ${formatInrCompact(winner.revenueInrLiteral, 'lakhs')}, Profit ${formatInrCompact(winner.profitInrLiteral, 'lakhs')}`,
      });
    }
  }

  // Step 5: Heuristic detection for probable unit mislabel (e.g. Crores entered as Lakhs in S1239)
  const orderedAccountYears = Array.from(activeAccountsByFy.entries())
    .map(([fy, filing]) => ({ fy, startYear: parseFyStartYear(fy) ?? 0, filing }))
    .sort((a, b) => a.startYear - b.startYear);

  for (let i = 0; i < orderedAccountYears.length; i++) {
    const curr = orderedAccountYears[i].filing;
    if (
      curr.normalizedUnit !== 'lakhs' ||
      curr.revenueInrLiteral === null ||
      curr.revenueInrLiteral <= 0
    ) {
      continue;
    }

    const prev = i > 0 ? orderedAccountYears[i - 1].filing : null;
    const next = i < orderedAccountYears.length - 1 ? orderedAccountYears[i + 1].filing : null;

    const prevRev = prev?.revenueInrCorrected ?? prev?.revenueInrLiteral ?? null;
    const nextRev = next?.revenueInrLiteral ?? null;

    if (prevRev !== null && nextRev !== null && prevRev > 0 && nextRev > 0) {
      const dropFromPrev = prevRev / curr.revenueInrLiteral;
      const jumpToNext = nextRev / curr.revenueInrLiteral;

      // Test ×100 hypothesis (lakhs -> crores)
      const hypRev = curr.revenueInrLiteral * 100;
      const fitsBetween = hypRev >= prevRev * 0.5 && hypRev <= nextRev * 2.0;

      // Extra confidence from profit margin continuity
      const currMargin =
        curr.profitInrLiteral !== null ? (curr.profitInrLiteral / curr.revenueInrLiteral) * 100 : null;
      const prevMargin =
        prev && prev.profitInrLiteral !== null && prevRev > 0
          ? (prev.profitInrLiteral / prevRev) * 100
          : null;
      const nextMargin =
        next && next.profitInrLiteral !== null && nextRev > 0
          ? (next.profitInrLiteral / nextRev) * 100
          : null;
      const marginClose =
        currMargin !== null &&
        ((prevMargin !== null && Math.abs(currMargin - prevMargin) <= 3.5) ||
          (nextMargin !== null && Math.abs(currMargin - nextMargin) <= 3.5));

      if (dropFromPrev >= 10 && jumpToNext >= 10 && fitsBetween) {
        curr.unitSuspectedMislabel = true;
        curr.unitSuspectedActual = 'crores';
        curr.revenueInrCorrected = curr.rawRevenue !== null ? convertToInr(curr.rawRevenue, 'crores') : null;
        curr.profitInrCorrected = curr.rawProfit !== null ? convertToInr(curr.rawProfit, 'crores') : null;
        curr.status = 'unit_flagged';
        curr.flags.push(
          `Probable unit mislabel: reported as "${curr.rawUnit}" (${formatRawReportedValue(curr.rawRevenue, curr.rawUnit)}), but scale matches crores (${formatInrCompact(curr.revenueInrCorrected, 'crores')})`
        );

        const marginNote =
          marginClose && currMargin !== null
            ? ` Its net margin (${currMargin.toFixed(1)}%) closely tracks FY ${prev?.financialYear} (${prevMargin?.toFixed(1)}%) and FY ${next?.financialYear} (${nextMargin?.toFixed(1)}%), strongly indicating a unit label error rather than a real collapse.`
            : '';

        auditIssues.push({
          id: `issue-unit-mislabel-${curr.id}`,
          code: 'PROBABLE_UNIT_MISLABEL',
          severity: 'critical',
          resolution: 'needs_review',
          title: `FY ${orderedAccountYears[i].fy} likely mislabelled in lakhs instead of crores`,
          filingIds: [curr.id],
          financialYear: orderedAccountYears[i].fy,
          summary: `Filing ${curr.id} reports revenue of ${formatRawReportedValue(curr.rawRevenue, curr.rawUnit)} and profit of ${formatRawReportedValue(curr.rawProfit, curr.rawUnit)}. Taken literally, revenue would plunge ${((1 - curr.revenueInrLiteral / prevRev) * 100).toFixed(1)}% from ${formatInrCompact(prevRev, 'crores')} and rebound ${Math.round(jumpToNext)}× to ${formatInrCompact(nextRev, 'crores')}.${marginNote}`,
          whatWeDid: `Flagged this record prominently without silently overwriting the official input. Default "Normalized" view scales ${curr.id} from lakhs to crores (${formatInrCompact(curr.revenueInrCorrected, 'crores')}); switch to "As Filed" in the top bar anytime to inspect the literal reported figure.`,
          recommendation: `Open the original PDF for filing ${curr.id} and confirm whether the Schedule III unit header reads "in Crores" instead of "in Lakhs".`,
          beforeValue: `${formatRawReportedValue(curr.rawRevenue, curr.rawUnit)} rev / ${formatRawReportedValue(curr.rawProfit, curr.rawUnit)} profit (as filed)`,
          afterValue: `${formatInrCompact(curr.revenueInrCorrected, 'crores')} rev / ${formatInrCompact(curr.profitInrCorrected, 'crores')} profit (probable)`,
        });
      }
    }
  }

  // Step 6: Annual Return mapping & Missing FY detection
  const annualReturnsByFy = new Map<string, NormalizedFiling>();
  for (const f of dedupedFilings) {
    if (f.category === 'compliance' && (f.financialYear ?? f.calendarFy)) {
      const fy = f.financialYear ?? f.calendarFy!;
      annualReturnsByFy.set(fy, f);
    }
  }

  const allFyStartYears: number[] = [];
  for (const y of orderedAccountYears) {
    if (y.startYear > 1900) allFyStartYears.push(y.startYear);
  }
  for (const fy of annualReturnsByFy.keys()) {
    const sy = parseFyStartYear(fy);
    if (sy && sy > 1900) allFyStartYears.push(sy);
  }

  const minFyStart = allFyStartYears.length > 0 ? Math.min(...allFyStartYears) : null;
  const maxFyStart = allFyStartYears.length > 0 ? Math.max(...allFyStartYears) : null;

  const financialYears: FinancialYearSummary[] = [];
  const missingAccountsYears: string[] = [];
  const missingAnnualReturnYears: string[] = [];

  if (minFyStart !== null && maxFyStart !== null) {
    for (let sy = minFyStart; sy <= maxFyStart; sy++) {
      const fy = formatFyFromStartYear(sy);
      const acct = activeAccountsByFy.get(fy) ?? null;
      const ar = annualReturnsByFy.get(fy) ?? null;
      const superseded = supersededByFy.get(fy) ?? [];

      if (!acct) missingAccountsYears.push(fy);
      if (!ar) missingAnnualReturnYears.push(fy);

      const daysAfter = acct?.filedIso ? daysAfterUsualAccountsCycle(fy, acct.filedIso) : null;
      const isLateFiling = daysAfter !== null && daysAfter > 45;

      if (isLateFiling && acct && daysAfter !== null) {
        acct.flags.push(`Filed ${daysAfter} days after typical Oct 31 cycle`);
        const isCovidFy = fy === '2019-20';
        auditIssues.push({
          id: `issue-late-filing-${acct.id}`,
          code: 'LATE_FILING',
          severity: 'info',
          resolution: 'needs_review',
          title: `FY ${fy} accounts filed later than usual cycle`,
          filingIds: [acct.id],
          financialYear: fy,
          summary: `Filing ${acct.id} was submitted on ${formatDisplayDate(acct.filedIso)}, approximately ${daysAfter} days after the typical Oct 31 filing window.${isCovidFy ? ' Note: MCA issued COVID-19 extensions for FY 2019-20, so this may still have been within the extended due date.' : ''}`,
          whatWeDid: 'Recorded the exact filing date in the timeline and flagged the timing variance without marking it as a confirmed default.',
          recommendation: isCovidFy
            ? 'Verify whether the company availed the RoC FY 2019-20 AGM/AOC-4 extension notification.'
            : 'Confirm whether additional late-filing fees (₹100/day) were paid or an AGM extension was approved.',
        });
      }

      const revLit = acct?.revenueInrLiteral ?? null;
      const profLit = acct?.profitInrLiteral ?? null;
      const revCor = acct?.revenueInrCorrected ?? null;
      const profCor = acct?.profitInrCorrected ?? null;

      financialYears.push({
        fy,
        startYear: sy,
        isMissingAccounts: !acct,
        isMissingAnnualReturn: !ar,
        accountsFiling: acct,
        supersededAccounts: superseded,
        annualReturnFiling: ar,
        shareholders: ar?.shareholders ?? null,
        revenueInrLiteral: revLit,
        profitInrLiteral: profLit,
        revenueInrCorrected: revCor,
        profitInrCorrected: profCor,
        marginLiteral: revLit && revLit > 0 && profLit !== null ? (profLit / revLit) * 100 : null,
        marginCorrected: revCor && revCor > 0 && profCor !== null ? (profCor / revCor) * 100 : null,
        yoyRevenueLiteral: null,
        yoyRevenueCorrected: null,
        unitSuspectedMislabel: acct?.unitSuspectedMislabel ?? false,
        hasRevision: superseded.length > 0,
        isLateFiling,
        daysAfterOct31: daysAfter,
      });
    }
  }

  // Compute YoY revenue growth only between consecutive reported years (never jump over a missing FY silently!)
  for (let i = 1; i < financialYears.length; i++) {
    const prev = financialYears[i - 1];
    const curr = financialYears[i];
    if (!prev.isMissingAccounts && !curr.isMissingAccounts) {
      if (prev.revenueInrLiteral && prev.revenueInrLiteral > 0 && curr.revenueInrLiteral !== null) {
        curr.yoyRevenueLiteral =
          ((curr.revenueInrLiteral - prev.revenueInrLiteral) / prev.revenueInrLiteral) * 100;
      }
      if (prev.revenueInrCorrected && prev.revenueInrCorrected > 0 && curr.revenueInrCorrected !== null) {
        curr.yoyRevenueCorrected =
          ((curr.revenueInrCorrected - prev.revenueInrCorrected) / prev.revenueInrCorrected) * 100;
      }
    }
  }

  if (missingAccountsYears.length > 0) {
    auditIssues.push({
      id: 'issue-missing-accounts',
      code: 'MISSING_FY_ACCOUNTS',
      severity: 'warning',
      resolution: 'missing_gap',
      title: `Missing Accounts filing for ${missingAccountsYears.map((y) => `FY ${y}`).join(', ')}`,
      filingIds: [],
      financialYear: missingAccountsYears[0],
      summary: `No financial statements (AOC-4 / Accounts) were found for ${missingAccountsYears.map((y) => `FY ${y}`).join(', ')} in the continuous span FY ${financialYears[0]?.fy} to FY ${financialYears[financialYears.length - 1]?.fy}.`,
      whatWeDid: 'Left an explicit gap on the revenue chart and timeline rather than interpolating missing values or assuming zero revenue. YoY growth is not calculated across a gap year.',
      recommendation: `Check the MCA public filing portal for whether ${missingAccountsYears.map((y) => `FY ${y}`).join(', ')} accounts were filed under a different SRN, delayed, or remain pending.`,
      occurrenceCount: missingAccountsYears.length,
    });
  }

  if (missingAnnualReturnYears.length > 0) {
    const arShareholders = financialYears
      .filter((y) => y.shareholders !== null)
      .map((y) => `${y.shareholders} in FY ${y.fy}`);
    const shareholderNote =
      arShareholders.length >= 2
        ? ` Recorded shareholder count changed across this gap (${arShareholders.join(' → ')}).`
        : '';
    auditIssues.push({
      id: 'issue-missing-ar',
      code: 'MISSING_ANNUAL_RETURNS',
      severity: 'warning',
      resolution: 'missing_gap',
      title: `Annual Return absent for ${missingAnnualReturnYears.length} of ${financialYears.length} financial years`,
      filingIds: [],
      summary: `No Annual Return (MGT-7) record is present for ${missingAnnualReturnYears.map((y) => `FY ${y}`).join(', ')}.${shareholderNote}`,
      whatWeDid: 'Displayed shareholder counts only for years with an actual Annual Return filing instead of carrying forward unverified figures.',
      recommendation: 'Retrieve missing MGT-7 / MGT-7A filings to trace exact year-by-year shareholding dilution and director remuneration history.',
      occurrenceCount: missingAnnualReturnYears.length,
    });
  }

  // Step 7: Loan registration vs repayment chronology validation
  const loanMap = new Map<string, LoanRecord>();
  for (const f of dedupedFilings) {
    if (f.category !== 'debt') continue;
    const lender = f.lender ?? 'Unknown Lender';
    const amount = f.amountInr ?? 0;
    const key = `${lender.toLowerCase()}|${amount}`;
    const existing: LoanRecord = loanMap.get(key) ?? {
      key,
      lender,
      amountInr: amount,
      registeredFiling: null,
      repaidFiling: null,
      hasChronologyConflict: false,
      dayDifference: null,
    };
    const fl = f.form.toLowerCase();
    if (fl.includes('repaid') || fl.includes('satisf')) {
      existing.repaidFiling = f;
    } else {
      existing.registeredFiling = f;
    }
    loanMap.set(key, existing);
  }

  const loans = Array.from(loanMap.values());
  for (const loan of loans) {
    if (loan.registeredFiling?.filedIso && loan.repaidFiling?.filedIso) {
      const diff = daysBetweenIso(loan.registeredFiling.filedIso, loan.repaidFiling.filedIso);
      loan.dayDifference = diff;
      if (diff < 0) {
        loan.hasChronologyConflict = true;
        loan.registeredFiling.status = 'date_conflict';
        loan.repaidFiling.status = 'date_conflict';
        loan.registeredFiling.conflictWithId = loan.repaidFiling.id;
        loan.repaidFiling.conflictWithId = loan.registeredFiling.id;
        loan.registeredFiling.flags.push(
          `Date conflict: repaid filing ${loan.repaidFiling.id} is dated ${Math.abs(diff)} days earlier`
        );
        loan.repaidFiling.flags.push(
          `Impossible chronology: ${Math.abs(diff)} days BEFORE loan registration ${loan.registeredFiling.id}`
        );

        auditIssues.push({
          id: `issue-loan-conflict-${loan.repaidFiling.id}`,
          code: 'DATE_CHRONOLOGY_CONFLICT',
          severity: 'critical',
          resolution: 'needs_review',
          title: `Loan repaid ${Math.abs(diff)} days before it was registered`,
          filingIds: [loan.registeredFiling.id, loan.repaidFiling.id],
          summary: `${loan.lender} charge of ${formatInrCompact(loan.amountInr, 'crores')} shows registration on ${formatDisplayDate(loan.registeredFiling.filedIso)} (${loan.registeredFiling.id}), yet repayment is dated ${formatDisplayDate(loan.repaidFiling.filedIso)} (${loan.repaidFiling.id}) — ${Math.abs(diff)} days earlier.`,
          whatWeDid: 'Preserved both records on the timeline with red conflict indicators instead of auto-shifting the year or marking the loan as cleanly closed.',
          recommendation: `Inspect original CHG-1 (registration) and CHG-4 (satisfaction) PDFs to check for a year transcription error (e.g. 2019 vs 2021) or delayed charge registration.`,
          beforeValue: `Registered: ${loan.registeredFiling.filedIso} (${loan.registeredFiling.id})`,
          afterValue: `Repaid: ${loan.repaidFiling.filedIso} (${loan.repaidFiling.id})`,
        });
      }
    }
  }

  // Step 8: Directors & Tenure tracking
  const directorMap = new Map<string, DirectorTenure>();
  const sortedClean = [...dedupedFilings].sort((a, b) => {
    const dCmp = (a.filedIso ?? '9999-99-99').localeCompare(b.filedIso ?? '9999-99-99');
    if (dCmp !== 0) return dCmp;
    return a.rawIndex - b.rawIndex;
  });

  let incorporationDateIso: string | null = null;
  let incorporationCapitalInr = 0;
  let totalEquityRaisedInr = 0;
  let shareAllotmentCount = 0;
  let totalSharesAllotted = 0;

  for (const f of sortedClean) {
    const fl = f.form.toLowerCase();
    if (fl.includes('incorporat')) {
      if (!incorporationDateIso && f.filedIso) incorporationDateIso = f.filedIso;
      if (f.capitalInr) incorporationCapitalInr += f.capitalInr;
      for (const name of f.directors) {
        if (!directorMap.has(name)) {
          directorMap.set(name, {
            name,
            joinedIso: f.filedIso,
            leftIso: null,
            isCurrent: true,
            sourceIds: [f.id],
            note: 'Founding director',
          });
        }
      }
    } else if (fl.includes('director joined') && f.personName) {
      const existing = directorMap.get(f.personName);
      if (existing) {
        existing.isCurrent = true;
        existing.leftIso = null;
        existing.sourceIds.push(f.id);
      } else {
        directorMap.set(f.personName, {
          name: f.personName,
          joinedIso: f.filedIso,
          leftIso: null,
          isCurrent: true,
          sourceIds: [f.id],
        });
      }
    } else if (fl.includes('director left') && f.personName) {
      const existing = directorMap.get(f.personName);
      if (existing) {
        existing.leftIso = f.filedIso;
        existing.isCurrent = false;
        existing.sourceIds.push(f.id);
      } else {
        directorMap.set(f.personName, {
          name: f.personName,
          joinedIso: null,
          leftIso: f.filedIso,
          isCurrent: false,
          sourceIds: [f.id],
        });
      }
    } else if (f.category === 'capital') {
      if (f.raisedInr) {
        totalEquityRaisedInr += f.raisedInr;
        shareAllotmentCount++;
      }
      if (f.shares) {
        totalSharesAllotted += f.shares;
      }
    }
  }

  const impliedPricePerShareInr =
    totalSharesAllotted > 0 && totalEquityRaisedInr > 0
      ? Math.round(totalEquityRaisedInr / totalSharesAllotted)
      : null;

  // Step 9: Flag large equity infusion context when face value / premium split is not given
  if (
    incorporationCapitalInr > 0 &&
    totalEquityRaisedInr >= incorporationCapitalInr * 10
  ) {
    const allot = sortedClean.find((f) => f.category === 'capital');
    if (allot && impliedPricePerShareInr !== null) {
      auditIssues.push({
        id: `issue-equity-context-${allot.id}`,
        code: 'UNEXPLAINED_EQUITY_JUMP',
        severity: 'info',
        resolution: 'needs_review',
        title: `Capital raise implies ₹${impliedPricePerShareInr.toLocaleString('en-IN')}/share (premium not split)`,
        filingIds: [allot.id],
        summary: `Incorporation capital was ${formatInrCompact(incorporationCapitalInr, 'lakhs')}, followed by a ${formatInrCompact(totalEquityRaisedInr, 'lakhs')} allotment (${allot.shares?.toLocaleString('en-IN')} shares). The filing does not separate face value vs. securities premium.`,
        whatWeDid: 'Displayed the implied issue price per share as a derived indicator without assuming standard ₹10 face value.',
        recommendation: `Check form PAS-3 (${allot.id}) to confirm face value, securities premium, and identity of incoming allottees.`,
      });
    }
  }

  // Step 10: Build Timeline (grouping same-day director handovers & inserting explicit Missing FY gaps)
  const timeline: TimelineEvent[] = [];
  const usedUids = new Set<string>();

  const activeForTimeline = sortedClean.filter((f) => f.status !== 'superseded');
  for (let i = 0; i < activeForTimeline.length; i++) {
    const f = activeForTimeline[i];
    if (usedUids.has(f.uid)) continue;

    // Group same-day director exit + join into one crisp board handover event
    if (f.form.toLowerCase().includes('director left') && f.filedIso) {
      const pair = activeForTimeline.find(
        (other) =>
          !usedUids.has(other.uid) &&
          other.uid !== f.uid &&
          other.filedIso === f.filedIso &&
          other.form.toLowerCase().includes('director joined')
      );
      if (pair) {
        usedUids.add(f.uid);
        usedUids.add(pair.uid);
        timeline.push({
          uid: `handover-${f.uid}-${pair.uid}`,
          dateIso: f.filedIso,
          fy: f.financialYear ?? f.calendarFy ?? 'Unknown',
          kind: 'board_handover',
          title: `Board handover: ${f.personName} → ${pair.personName}`,
          subtitle: `${f.personName} resigned and ${pair.personName} was appointed on the same day.`,
          category: 'governance',
          filingIds: [f.id, pair.id],
          flags: [],
          filing: f,
          secondaryFiling: pair,
        });
        continue;
      }
    }

    usedUids.add(f.uid);
    const fy = f.financialYear ?? f.calendarFy ?? 'Unknown';
    let title = f.form;
    let subtitle = '';
    let severity: AuditIssue['severity'] | undefined;

    if (f.form.toLowerCase().includes('incorporat')) {
      title = 'Company incorporated';
      subtitle = `Initial capital ${formatInrCompact(f.capitalInr, 'lakhs')}${f.directors.length > 0 ? ` · Founders: ${f.directors.join(', ')}` : ''}`;
    } else if (f.category === 'financial') {
      title = `Accounts filed — FY ${fy}${f.supersedesId ? ' (Revised)' : ''}`;
      subtitle = `Revenue ${formatInrCompact(f.revenueInrCorrected, 'auto')} · Net profit ${formatInrCompact(f.profitInrCorrected, 'auto')}`;
      if (f.unitSuspectedMislabel) {
        severity = 'critical';
        subtitle = `Probable mislabel: reported as ${formatRawReportedValue(f.rawRevenue, f.rawUnit)}, scaled to ${formatInrCompact(f.revenueInrCorrected, 'crores')}`;
      }
    } else if (f.category === 'compliance') {
      title = `Annual return — FY ${fy}`;
      subtitle = `${f.shareholders ?? '—'} shareholder${f.shareholders === 1 ? '' : 's'} on record`;
    } else if (f.category === 'capital') {
      title = `Share allotment — ${formatInrCompact(f.raisedInr, 'lakhs')} raised`;
      subtitle = `${f.shares?.toLocaleString('en-IN') ?? '—'} shares allotted${f.shares && f.raisedInr ? ` (~₹${Math.round(f.raisedInr / f.shares)}/share)` : ''}`;
    } else if (f.category === 'debt') {
      const isRepaid = f.form.toLowerCase().includes('repaid');
      title = `${f.form} — ${f.lender ?? 'Lender'}`;
      subtitle = `${formatInrCompact(f.amountInr, 'crores')}${f.status === 'date_conflict' ? (isRepaid ? ' · Date conflict: precedes registration' : ' · Date conflict: repaid date is earlier') : ''}`;
      if (f.status === 'date_conflict') severity = 'critical';
    } else if (f.category === 'governance') {
      title = `${f.form}${f.personName ? ` — ${f.personName}` : ''}`;
      subtitle = f.form.toLowerCase().includes('left') ? 'Ceased to be a director' : 'Appointed as director';
    } else {
      subtitle = f.note ?? '';
    }

    timeline.push({
      uid: `evt-${f.uid}`,
      dateIso: f.filedIso,
      fy,
      kind: 'filing',
      title,
      subtitle,
      category: f.category,
      filingIds: [f.id],
      flags: f.flags,
      severity,
      filing: f,
    });
  }

  // Insert explicit Missing FY gap events into timeline
  for (const missingFy of missingAccountsYears) {
    const sy = parseFyStartYear(missingFy);
    const placeholderDate = sy ? `${sy + 1}-03-31` : null;
    timeline.push({
      uid: `gap-${missingFy}`,
      dateIso: placeholderDate,
      fy: missingFy,
      kind: 'missing_fy',
      title: `No Accounts filed for FY ${missingFy}`,
      subtitle: 'Missing financial statements and annual return for this year. Chart displays an explicit gap instead of interpolating.',
      category: 'gap',
      filingIds: [],
      flags: [`Missing Accounts for FY ${missingFy}`],
      severity: 'warning',
    });
  }

  // Sort timeline chronologically
  timeline.sort((a, b) => (a.dateIso ?? '9999-99-99').localeCompare(b.dateIso ?? '9999-99-99'));

  // Sort audit issues: critical -> warning -> resolved -> info
  const sevOrder: Record<AuditIssue['severity'], number> = {
    critical: 0,
    warning: 1,
    resolved: 2,
    info: 3,
  };
  auditIssues.sort((a, b) => sevOrder[a.severity] - sevOrder[b.severity]);

  // Step 11: Compute Metrics for both views
  const computeMetrics = (mode: 'normalized' | 'as_filed'): CompanyMetrics => {
    const reported = financialYears.filter((y) => !y.isMissingAccounts);
    const latest = reported[reported.length - 1] ?? null;
    const first = reported[0] ?? null;
    const getRev = (y: FinancialYearSummary | null) =>
      y ? (mode === 'normalized' ? y.revenueInrCorrected : y.revenueInrLiteral) : null;
    const getProf = (y: FinancialYearSummary | null) =>
      y ? (mode === 'normalized' ? y.profitInrCorrected : y.profitInrLiteral) : null;

    const latestRev = getRev(latest);
    const latestProf = getProf(latest);
    const firstRev = getRev(first);
    const latestMargin =
      latestRev && latestRev > 0 && latestProf !== null ? (latestProf / latestRev) * 100 : null;
    const latestYoy = latest
      ? mode === 'normalized'
        ? latest.yoyRevenueCorrected
        : latest.yoyRevenueLiteral
      : null;

    let cagr: number | null = null;
    if (first && latest && first.startYear < latest.startYear && firstRev && firstRev > 0 && latestRev && latestRev > 0) {
      const years = latest.startYear - first.startYear;
      cagr = (Math.pow(latestRev / firstRev, 1 / years) - 1) * 100;
    }

    const latestSh = [...financialYears].reverse().find((y) => y.shareholders !== null)?.shareholders ?? null;
    const profitableCount = reported.filter((y) => (getProf(y) ?? 0) > 0).length;
    const maxLoan = loans.reduce((acc, l) => Math.max(acc, l.amountInr), 0);

    return {
      incorporationDateIso,
      yearsSpan: financialYears.length,
      totalRawFilings: rawFilings.length,
      totalCleanFilings: dedupedFilings.filter((f) => f.status !== 'superseded').length,
      duplicatesRemoved,
      revisionsSuperseded,
      latestFy: latest?.fy ?? null,
      latestRevenueInr: latestRev,
      latestProfitInr: latestProf,
      latestMarginPct: latestMargin,
      latestYoyGrowthPct: latestYoy,
      firstFy: first?.fy ?? null,
      firstRevenueInr: firstRev,
      revenueCagrPct: cagr,
      totalEquityRaisedInr,
      incorporationCapitalInr,
      shareAllotmentCount,
      impliedPricePerShareInr,
      activeShareholders: latestSh,
      totalLoanAmountInr: maxLoan,
      hasLoanConflict: loans.some((l) => l.hasChronologyConflict),
      profitableYearsCount: profitableCount,
      reportedYearsCount: reported.length,
      missingAccountsYears,
      missingAnnualReturnYears,
      needsReviewCount: auditIssues.filter((i) => i.resolution === 'needs_review').length,
      autoHandledCount: auditIssues.filter((i) => i.resolution === 'auto_handled').length,
      missingGapCount: auditIssues.filter((i) => i.resolution === 'missing_gap').length,
    };
  };

  const normalizedMetrics = computeMetrics('normalized');
  const asFiledMetrics = computeMetrics('as_filed');
  const directors = Array.from(directorMap.values());

  return {
    status: 'ok',
    companyName: validation.companyName,
    disclaimerNote: validation.disclaimerNote,
    validationIssues: validation.issues,
    errorMessage: null,
    rawFilings,
    cleanFilings: sortedClean,
    financialYears,
    timeline,
    auditIssues,
    directors,
    loans,
    metrics: {
      normalized: normalizedMetrics,
      as_filed: asFiledMetrics,
    },
    narrative: {
      normalized: buildNarrative(validation.companyName, financialYears, normalizedMetrics, directors, loans, 'normalized'),
      as_filed: buildNarrative(validation.companyName, financialYears, asFiledMetrics, directors, loans, 'as_filed'),
    },
  };
}

export function exportAuditCsv(result: StoryResult): string {
  const headers = [
    'Raw Index',
    'Filing ID',
    'Form',
    'Raw Date',
    'Normalized ISO Date',
    'Financial Year',
    'Reported Unit',
    'Reported Revenue',
    'Reported Profit',
    'Normalized Revenue (INR)',
    'Normalized Profit (INR)',
    'Status',
    'Audit Flags',
  ];
  const esc = (v: unknown) => {
    const s = String(v ?? '');
    if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
    return s;
  };
  const rows = result.rawFilings.map((f) =>
    [
      f.rawIndex + 1,
      f.id,
      f.form,
      f.rawFiled,
      f.filedIso ?? '',
      f.financialYear ?? '',
      f.rawUnit ?? '',
      f.rawRevenue ?? '',
      f.rawProfit ?? '',
      f.revenueInrCorrected ?? '',
      f.profitInrCorrected ?? '',
      f.status,
      f.flags.join('; '),
    ]
      .map(esc)
      .join(',')
  );
  return [headers.map(esc).join(','), ...rows].join('\n');
}

export function getDisplayYoyNote(pct: number | null, isGapPrior: boolean): string {
  if (isGapPrior) return 'N/A (prior FY missing)';
  if (pct === null) return '—';
  return `${formatSignedPct(pct)} YoY`;
}
