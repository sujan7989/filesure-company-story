import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  IndianRupee,
  Info,
  Landmark,
  ShieldAlert,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { formatDisplayDate } from '../lib/pipeline/dates';
import { formatInrCompact, formatSignedPct } from '../lib/pipeline/units';
import type {
  CompanyMetrics,
  DataViewMode,
  DisplayUnitMode,
  FinancialYearSummary,
} from '../lib/pipeline/types';

interface ExecutiveBriefProps {
  companyName: string;
  disclaimerNote: string | null;
  metrics: CompanyMetrics;
  narrative: string[];
  financialYears: FinancialYearSummary[];
  unitMode: DisplayUnitMode;
  dataViewMode: DataViewMode;
  onJumpToAudit: () => void;
}

function MiniSparkline({ values, color }: { values: number[]; color: string }) {
  if (values.length < 2) return null;
  const max = Math.max(...values);
  const min = Math.min(...values);
  const range = max - min || 1;
  const w = 72;
  const h = 24;
  const pts = values
    .map((v, i) => {
      const x = (i / (values.length - 1)) * w;
      const y = h - 3 - ((v - min) / range) * (h - 6);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="shrink-0 overflow-visible" aria-hidden="true">
      <polyline
        fill="none"
        stroke={color}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={pts}
      />
    </svg>
  );
}

export function ExecutiveBrief({
  companyName,
  disclaimerNote,
  metrics,
  narrative,
  financialYears,
  unitMode,
  dataViewMode,
  onJumpToAudit,
}: ExecutiveBriefProps) {
  const isPositiveProfit = (metrics.latestProfitInr ?? 0) >= 0;
  const isPositiveYoy = (metrics.latestYoyGrowthPct ?? 0) >= 0;

  const revSparkValues = financialYears
    .filter((y) => !y.isMissingAccounts)
    .map((y) => (dataViewMode === 'normalized' ? y.revenueInrCorrected : y.revenueInrLiteral))
    .filter((v): v is number => v !== null);

  const profSparkValues = financialYears
    .filter((y) => !y.isMissingAccounts)
    .map((y) => (dataViewMode === 'normalized' ? y.profitInrCorrected : y.profitInrLiteral))
    .filter((v): v is number => v !== null);

  const profitablePct =
    metrics.reportedYearsCount > 0
      ? Math.round((metrics.profitableYearsCount / metrics.reportedYearsCount) * 100)
      : 0;

  return (
    <section className="space-y-5">
      {/* Rich Dark Navy-to-Ocean Hero Banner */}
      <div className="hero-ledger-bg rounded-2xl p-6 text-white shadow-[0_10px_30px_-10px_rgba(7,25,54,0.35)] sm:p-8">
        <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-sky-200/90">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-0.5 ring-1 ring-white/15">
                <Building2 className="h-3 w-3 text-sky-300" />
                Corporate Filings Brief
              </span>
              <span className="text-white/40">•</span>
              <span>
                {metrics.yearsSpan > 0
                  ? `${metrics.yearsSpan}-Year Financial Span`
                  : `${metrics.totalRawFilings} Filings`}
              </span>
              {metrics.incorporationDateIso && (
                <>
                  <span className="text-white/40">•</span>
                  <span>Inc. {formatDisplayDate(metrics.incorporationDateIso)}</span>
                </>
              )}
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-4xl">
              {companyName}
            </h1>

            {disclaimerNote && (
              <div className="inline-flex items-center gap-2 rounded-lg bg-white/10 px-3 py-1.5 text-xs text-sky-100 ring-1 ring-white/15">
                <Info className="h-3.5 w-3.5 shrink-0 text-sky-300" />
                <span>{disclaimerNote}</span>
              </div>
            )}
          </div>

          {/* Right Status Pills */}
          <div className="flex flex-wrap items-center gap-2.5 lg:flex-col lg:items-end">
            <span className="inline-flex items-center gap-2 rounded-full bg-emerald-500/20 px-3.5 py-1.5 text-xs font-semibold text-emerald-100 ring-1 ring-emerald-400/40">
              <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34D399]" />
              {metrics.totalCleanFilings} unique active records
            </span>

            {metrics.needsReviewCount > 0 ? (
              <button
                type="button"
                onClick={onJumpToAudit}
                className="inline-flex items-center gap-2 rounded-full bg-amber-400 px-3.5 py-1.5 text-xs font-bold text-[#451A03] shadow-sm transition-transform hover:scale-[1.02] hover:bg-amber-300 cursor-pointer"
              >
                <ShieldAlert className="h-3.5 w-3.5" />
                {metrics.needsReviewCount} to review · {metrics.autoHandledCount} handled
              </button>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/25 px-3.5 py-1.5 text-xs font-semibold text-emerald-100 ring-1 ring-emerald-300/40">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Clean dataset
              </span>
            )}
          </div>
        </div>

        {/* Integrated Executive Narrative */}
        {narrative.length > 0 && (
          <div className="relative z-10 mt-6 rounded-xl bg-white p-5 text-[#1E293B] shadow-md sm:p-6">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
                <Sparkles className="h-3.5 w-3.5" />
                One-Minute Company Story
              </div>
              <span className="rounded-md bg-[#EFF6FF] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#1E40AF]">
                {metrics.firstFy && metrics.latestFy
                  ? `FY ${metrics.firstFy} → FY ${metrics.latestFy}`
                  : 'Executive Summary'}
              </span>
            </div>
            <div className="space-y-2.5 border-l-[3px] border-[#1D4ED8] pl-4 text-[14px] leading-relaxed text-[#334155] sm:text-[15px]">
              {narrative.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* As-filed warning callout */}
      {dataViewMode === 'as_filed' && (
        <div className="flex items-start gap-2.5 rounded-xl border border-[#F59E0B] bg-gradient-to-r from-[#FFFBEB] to-[#FEF3C7] px-4 py-3 text-xs text-[#78350F] shadow-xs">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" />
          <div>
            <span className="font-bold">Showing literal "As Filed" units.</span>{' '}
            Probable unit-label errors are not scaled. Growth percentages and chart heights reflect raw reported unit labels verbatim.
          </div>
        </div>
      )}

      {/* 5 Vibrant KPI Cards */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
        {/* KPI 1: Revenue (Royal Cobalt) */}
        <div className="card-elevated relative overflow-hidden rounded-xl p-4">
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#1D4ED8] to-[#38BDF8]" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#475569]">
              Revenue {metrics.latestFy ? `(FY ${metrics.latestFy.slice(2)})` : ''}
            </span>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#1D4ED8]">
              <IndianRupee className="h-3.5 w-3.5" />
            </span>
          </div>
          <div className="mt-2 flex items-end justify-between gap-2">
            <div className="font-mono text-xl font-bold tracking-tight text-[#0F172A] tabular-nums">
              {formatInrCompact(metrics.latestRevenueInr, unitMode)}
            </div>
            <MiniSparkline values={revSparkValues} color="#2563EB" />
          </div>
          <div className="mt-2 flex items-center gap-1 text-xs">
            {metrics.latestYoyGrowthPct !== null ? (
              <span
                className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums ${
                  isPositiveYoy
                    ? 'bg-[#ECFDF5] text-[#047857]'
                    : 'bg-[#FEF2F2] text-[#B91C1C]'
                }`}
              >
                {isPositiveYoy ? (
                  <ArrowUpRight className="mr-0.5 h-3 w-3" />
                ) : (
                  <ArrowDownRight className="mr-0.5 h-3 w-3" />
                )}
                {formatSignedPct(metrics.latestYoyGrowthPct)} YoY
              </span>
            ) : (
              <span className="text-[#94A3B8]">No prior consecutive FY</span>
            )}
          </div>
        </div>

        {/* KPI 2: Net Profit (Emerald / Crimson) */}
        <div className="card-elevated relative overflow-hidden rounded-xl p-4">
          <div
            className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${
              isPositiveProfit
                ? 'from-[#059669] to-[#34D399]'
                : 'from-[#DC2626] to-[#F87171]'
            }`}
          />
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#475569]">
              Net Profit {metrics.latestFy ? `(FY ${metrics.latestFy.slice(2)})` : ''}
            </span>
            <span
              className={`flex h-7 w-7 items-center justify-center rounded-lg ${
                isPositiveProfit
                  ? 'bg-[#ECFDF5] text-[#059669]'
                  : 'bg-[#FEF2F2] text-[#DC2626]'
              }`}
            >
              <TrendingUp className="h-3.5 w-3.5" />
            </span>
          </div>
          <div className="mt-2 flex items-end justify-between gap-2">
            <div
              className={`font-mono text-xl font-bold tracking-tight tabular-nums ${
                metrics.latestProfitInr === null
                  ? 'text-[#0F172A]'
                  : isPositiveProfit
                    ? 'text-[#047857]'
                    : 'text-[#B91C1C]'
              }`}
            >
              {formatInrCompact(metrics.latestProfitInr, unitMode)}
            </div>
            <MiniSparkline
              values={profSparkValues}
              color={isPositiveProfit ? '#059669' : '#DC2626'}
            />
          </div>
          <div className="mt-2 text-xs">
            <span className="rounded-full bg-[#F1F5F9] px-2 py-0.5 text-[11px] font-semibold text-[#334155] tabular-nums">
              {metrics.latestMarginPct !== null
                ? `${metrics.latestMarginPct.toFixed(1)}% net margin`
                : 'Margin unavailable'}
            </span>
          </div>
        </div>

        {/* KPI 3: Revenue CAGR (Indigo / Violet) */}
        <div className="card-elevated relative overflow-hidden rounded-xl p-4">
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#4F46E5] to-[#818CF8]" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#475569]">Growth (CAGR)</span>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#EEF2FF] text-[#4F46E5]">
              <Sparkles className="h-3.5 w-3.5" />
            </span>
          </div>
          <div className="mt-2 font-mono text-xl font-bold tracking-tight text-[#312E81] tabular-nums">
            {metrics.revenueCagrPct !== null ? `${metrics.revenueCagrPct.toFixed(1)}%` : '—'}
          </div>
          <div className="mt-2 space-y-1">
            <div className="flex items-center justify-between text-[11px] text-[#475569] tabular-nums">
              <span>{metrics.profitableYearsCount}/{metrics.reportedYearsCount} yrs profitable</span>
              <span className="font-semibold text-[#4F46E5]">{profitablePct}%</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E0E7FF]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#4F46E5] to-[#818CF8]"
                style={{ width: `${profitablePct}%` }}
              />
            </div>
          </div>
        </div>

        {/* KPI 4: Capital & Debt (Teal) */}
        <div className="card-elevated relative overflow-hidden rounded-xl p-4">
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#0D9488] to-[#2DD4BF]" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#475569]">Capital & Debt</span>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#F0FDFA] text-[#0D9488]">
              <Landmark className="h-3.5 w-3.5" />
            </span>
          </div>
          <div className="mt-2 font-mono text-xl font-bold tracking-tight text-[#0F172A] tabular-nums">
            {formatInrCompact(metrics.incorporationCapitalInr + metrics.totalEquityRaisedInr, unitMode)}
          </div>
          <div className="mt-2 text-xs tabular-nums">
            {metrics.totalLoanAmountInr > 0 ? (
              <span
                className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                  metrics.hasLoanConflict
                    ? 'bg-[#FEF2F2] text-[#B91C1C]'
                    : 'bg-[#F0FDFA] text-[#0F766E]'
                }`}
              >
                {formatInrCompact(metrics.totalLoanAmountInr, unitMode)} loan
                {metrics.hasLoanConflict ? ' · conflict' : ''}
              </span>
            ) : (
              <span className="text-[#64748B]">
                {metrics.activeShareholders ?? '—'} shareholders
              </span>
            )}
          </div>
        </div>

        {/* KPI 5: Audit Health (Amber) */}
        <button
          type="button"
          onClick={onJumpToAudit}
          className="card-elevated group relative overflow-hidden rounded-xl p-4 text-left transition-all hover:-translate-y-0.5 hover:border-[#F59E0B] hover:shadow-md cursor-pointer"
        >
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#D97706] to-[#FBBF24]" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#475569]">Data Audit</span>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#FFFBEB] text-[#D97706]">
              <ShieldAlert className="h-3.5 w-3.5" />
            </span>
          </div>
          <div className="mt-2 font-mono text-xl font-bold tracking-tight text-[#92400E] tabular-nums">
            {metrics.needsReviewCount + metrics.missingGapCount} flagged
          </div>
          <div className="mt-2 flex items-center justify-between text-[11px] text-[#64748B] tabular-nums">
            <span>{metrics.autoHandledCount} auto-cleaned</span>
            <span className="font-bold text-[#1D4ED8] transition-transform group-hover:translate-x-0.5">
              Review →
            </span>
          </div>
        </button>
      </div>
    </section>
  );
}
