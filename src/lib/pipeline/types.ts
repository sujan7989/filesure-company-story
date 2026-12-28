export type CurrencyUnit = 'rupees' | 'lakhs' | 'crores';
export type DisplayUnitMode = 'auto' | 'crores' | 'lakhs';
export type DataViewMode = 'normalized' | 'as_filed';

export interface RawFiling {
  id?: unknown;
  form?: unknown;
  filed?: unknown;
  financial_year?: unknown;
  unit?: unknown;
  revenue?: unknown;
  profit?: unknown;
  directors?: unknown;
  capital_inr?: unknown;
  shareholders?: unknown;
  shares?: unknown;
  raised_inr?: unknown;
  lender?: unknown;
  amount_inr?: unknown;
  name?: unknown;
  note?: unknown;
  [key: string]: unknown;
}

export interface RawPayload {
  note?: unknown;
  company?: unknown;
  filings?: unknown;
}

export type FilingStatus =
  | 'active'
  | 'superseded'
  | 'duplicate_dropped'
  | 'unit_flagged'
  | 'date_conflict'
  | 'invalid';

export type FilingCategory =
  | 'financial'
  | 'governance'
  | 'capital'
  | 'compliance'
  | 'debt'
  | 'other';

export interface NormalizedFiling {
  uid: string;
  rawIndex: number;
  id: string;
  form: string;
  category: FilingCategory;
  rawFiled: string;
  filedIso: string | null;
  dateFormatVariant: 'iso' | 'dmy_slash' | 'dmy_dash' | 'other' | 'invalid';
  financialYear: string | null;
  /** Financial year derived from filed date when financial_year is null */
  calendarFy: string | null;
  rawUnit: string | null;
  normalizedUnit: CurrencyUnit | null;
  rawRevenue: number | null;
  rawProfit: number | null;
  /** Literal value converted strictly using the stated unit */
  revenueInrLiteral: number | null;
  profitInrLiteral: number | null;
  /** Value after probable unit-mislabel correction (equals literal if no anomaly) */
  revenueInrCorrected: number | null;
  profitInrCorrected: number | null;
  unitSuspectedMislabel: boolean;
  unitSuspectedActual: CurrencyUnit | null;
  directors: string[];
  capitalInr: number | null;
  shareholders: number | null;
  shares: number | null;
  raisedInr: number | null;
  lender: string | null;
  amountInr: number | null;
  personName: string | null;
  note: string | null;
  status: FilingStatus;
  flags: string[];
  supersededById?: string;
  supersedesId?: string;
  duplicateOfUid?: string;
  conflictWithId?: string;
  raw: RawFiling;
}

export interface FinancialYearSummary {
  fy: string;
  startYear: number;
  isMissingAccounts: boolean;
  isMissingAnnualReturn: boolean;
  accountsFiling: NormalizedFiling | null;
  supersededAccounts: NormalizedFiling[];
  annualReturnFiling: NormalizedFiling | null;
  shareholders: number | null;
  revenueInrLiteral: number | null;
  profitInrLiteral: number | null;
  revenueInrCorrected: number | null;
  profitInrCorrected: number | null;
  marginLiteral: number | null;
  marginCorrected: number | null;
  yoyRevenueLiteral: number | null;
  yoyRevenueCorrected: number | null;
  unitSuspectedMislabel: boolean;
  hasRevision: boolean;
  isLateFiling: boolean;
  daysAfterOct31: number | null;
}

export type AuditSeverity = 'critical' | 'warning' | 'info' | 'resolved';
export type AuditResolution = 'needs_review' | 'auto_handled' | 'missing_gap';

export interface AuditIssue {
  id: string;
  code:
    | 'PROBABLE_UNIT_MISLABEL'
    | 'DATE_CHRONOLOGY_CONFLICT'
    | 'EXACT_DUPLICATE_DROPPED'
    | 'DATE_FORMAT_INCONSISTENT'
    | 'REVISED_FILING_RESOLVED'
    | 'MISSING_FY_ACCOUNTS'
    | 'MISSING_ANNUAL_RETURNS'
    | 'MIXED_CURRENCY_UNITS'
    | 'OUT_OF_ORDER_INPUT'
    | 'LATE_FILING'
    | 'UNEXPLAINED_EQUITY_JUMP'
    | 'INVALID_ROW';
  severity: AuditSeverity;
  resolution: AuditResolution;
  title: string;
  filingIds: string[];
  financialYear?: string;
  summary: string;
  whatWeDid: string;
  recommendation: string;
  beforeValue?: string;
  afterValue?: string;
  occurrenceCount?: number;
}

export interface DirectorTenure {
  name: string;
  joinedIso: string | null;
  leftIso: string | null;
  isCurrent: boolean;
  sourceIds: string[];
  note?: string;
}

export interface LoanRecord {
  key: string;
  lender: string;
  amountInr: number;
  registeredFiling: NormalizedFiling | null;
  repaidFiling: NormalizedFiling | null;
  hasChronologyConflict: boolean;
  dayDifference: number | null;
}

export interface TimelineEvent {
  uid: string;
  dateIso: string | null;
  fy: string;
  kind: 'filing' | 'board_handover' | 'missing_fy';
  title: string;
  subtitle: string;
  category: FilingCategory | 'gap';
  filingIds: string[];
  flags: string[];
  severity?: AuditSeverity;
  filing?: NormalizedFiling;
  secondaryFiling?: NormalizedFiling;
}

export interface ValidationIssue {
  level: 'error' | 'warning';
  path: string;
  message: string;
}

export interface CompanyMetrics {
  incorporationDateIso: string | null;
  yearsSpan: number;
  totalRawFilings: number;
  totalCleanFilings: number;
  duplicatesRemoved: number;
  revisionsSuperseded: number;
  latestFy: string | null;
  latestRevenueInr: number | null;
  latestProfitInr: number | null;
  latestMarginPct: number | null;
  latestYoyGrowthPct: number | null;
  firstFy: string | null;
  firstRevenueInr: number | null;
  revenueCagrPct: number | null;
  totalEquityRaisedInr: number;
  incorporationCapitalInr: number;
  shareAllotmentCount: number;
  impliedPricePerShareInr: number | null;
  activeShareholders: number | null;
  totalLoanAmountInr: number;
  hasLoanConflict: boolean;
  profitableYearsCount: number;
  reportedYearsCount: number;
  missingAccountsYears: string[];
  missingAnnualReturnYears: string[];
  needsReviewCount: number;
  autoHandledCount: number;
  missingGapCount: number;
}

export interface StoryResult {
  status: 'ok' | 'empty' | 'error';
  companyName: string;
  disclaimerNote: string | null;
  validationIssues: ValidationIssue[];
  errorMessage: string | null;
  rawFilings: NormalizedFiling[];
  cleanFilings: NormalizedFiling[];
  financialYears: FinancialYearSummary[];
  timeline: TimelineEvent[];
  auditIssues: AuditIssue[];
  directors: DirectorTenure[];
  loans: LoanRecord[];
  metrics: {
    normalized: CompanyMetrics;
    as_filed: CompanyMetrics;
  };
  narrative: {
    normalized: string[];
    as_filed: string[];
  };
}
