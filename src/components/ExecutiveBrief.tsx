import { AlertTriangle, ArrowDownRight, ArrowUpRight, CheckCircle2, Info, ShieldAlert } from 'lucide-react';
import { formatDisplayDate } from '../lib/pipeline/dates';
import { formatInrCompact, formatSignedPct } from '../lib/pipeline/units';
import type { CompanyMetrics, DataViewMode, DisplayUnitMode } from '../lib/pipeline/types';

interface ExecutiveBriefProps {
  companyName: string;
  disclaimerNote: string | null;
  metrics: CompanyMetrics;
  narrative: string[];
  unitMode: DisplayUnitMode;
  dataViewMode: DataViewMode;
  onJumpToAudit: () => void;
}

export function ExecutiveBrief({
  companyName,
  disclaimerNote,
  metrics,
  narrative,
  unitMode,
  dataViewMode,
  onJumpToAudit,
}: ExecutiveBriefProps) {
  const isPositiveProfit = (metrics.latestProfitInr ?? 0) >= 0;
  const isPositiveYoy = (metrics.latestYoyGrowthPct ?? 0) >= 0;

  return (
    <section className="space-y-5">
      {/* Sample data disclaimer banner when JSON carries a note */}
      {disclaimerNote && (
        <div className="flex items-start gap-2.5 rounded-lg border border-[#CBD5E1]/70 bg-white px-3.5 py-2.5 text-xs text-[#475569]">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#64748B]" />
          <span>
            <strong className="font-semibold text-[#334155]">Dataset notice:</strong>{' '}
            {disclaimerNote}
          </span>
        </div>
      )}

      {/* Company Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium uppercase tracking-wider text-[#64748B]">
            <span>Corporate Filings Summary</span>
            <span className="text-[#CBD5E1]">•</span>
            <span>
              {metrics.yearsSpan > 0
                ? `${metrics.yearsSpan}-Year Financial Span`
                : `${metrics.totalRawFilings} Filings`}
            </span>
            {metrics.incorporationDateIso && (
              <>
                <span className="text-[#CBD5E1]">•</span>
                <span>Inc. {formatDisplayDate(metrics.incorporationDateIso)}</span>
              </>
            )}
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0B2545] sm:text-3xl">
            {companyName}
          </h1>
        </div>

        {/* Status pills */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-white px-3 py-1 text-xs font-medium text-[#334155]">
            <span className="h-2 w-2 rounded-full bg-[#047857]" />
            {metrics.totalCleanFilings} unique active records
          </span>
          {metrics.needsReviewCount > 0 ? (
            <button
              type="button"
              onClick={onJumpToAudit}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#F59E0B]/40 bg-[#FFFBEB] px-3 py-1 text-xs font-semibold text-[#92400E] transition-colors hover:bg-[#FEF3C7] cursor-pointer"
            >
              <ShieldAlert className="h-3.5 w-3.5 text-[#B45309]" />
              {metrics.needsReviewCount} to review · {metrics.autoHandledCount} handled
            </button>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-3 py-1 text-xs font-medium text-[#065F46]">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Clean dataset
            </span>
          )}
        </div>
      </div>

      {/* As-filed mode callout */}
      {dataViewMode === 'as_filed' && (
        <div className="flex items-start gap-2.5 rounded-lg border border-[#F59E0B]/50 bg-[#FFFBEB] px-4 py-3 text-xs text-[#92400E]">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]" />
          <div>
            <span className="font-semibold">Showing literal "As Filed" units.</span>{' '}
            Probable unit-label errors are not scaled. Growth percentages and chart proportions reflect raw reported labels verbatim.
          </div>
        </div>
      )}

      {/* One-Minute Executive Narrative */}
      {narrative.length > 0 && (
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] sm:p-6">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
              One-Minute Story
            </h2>
            <span className="font-mono text-[11px] text-[#94A3B8]">
              {metrics.firstFy && metrics.latestFy ? `FY ${metrics.firstFy} → FY ${metrics.latestFy}` : 'Summary'}
            </span>
          </div>
          <div className="space-y-2.5 border-l-2 border-[#0B2545] pl-4 text-[14px] leading-relaxed text-[#334155] sm:text-[15px]">
            {narrative.map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
          </div>
        </div>
      )}

      {/* 5 Tabular KPI Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {/* KPI 1: Latest Revenue */}
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.02)]">
          <div className="text-xs font-medium text-[#64748B]">
            Revenue {metrics.latestFy ? `(FY ${metrics.latestFy})` : ''}
          </div>
          <div className="mt-1.5 font-mono text-xl font-semibold tracking-tight text-[#0F172A] tabular-nums">
            {formatInrCompact(metrics.latestRevenueInr, unitMode)}
          </div>
          <div className="mt-1.5 flex items-center gap-1 text-xs">
            {metrics.latestYoyGrowthPct !== null ? (
              <span
                className={`inline-flex items-center font-medium tabular-nums ${
                  isPositiveYoy ? 'text-[#047857]' : 'text-[#B91C1C]'
                }`}
              >
                {isPositiveYoy ? (
                  <ArrowUpRight className="mr-0.5 h-3.5 w-3.5" />
                ) : (
                  <ArrowDownRight className="mr-0.5 h-3.5 w-3.5" />
                )}
                {formatSignedPct(metrics.latestYoyGrowthPct)} YoY
              </span>
            ) : (
              <span className="text-[#94A3B8]">No prior consecutive FY</span>
            )}
          </div>
        </div>

        {/* KPI 2: Latest Profit */}
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.02)]">
          <div className="text-xs font-medium text-[#64748B]">
            Net Profit {metrics.latestFy ? `(FY ${metrics.latestFy})` : ''}
          </div>
          <div
            className={`mt-1.5 font-mono text-xl font-semibold tracking-tight tabular-nums ${
              metrics.latestProfitInr === null
                ? 'text-[#0F172A]'
                : isPositiveProfit
                  ? 'text-[#047857]'
                  : 'text-[#B91C1C]'
            }`}
          >
            {formatInrCompact(metrics.latestProfitInr, unitMode)}
          </div>
          <div className="mt-1.5 text-xs text-[#64748B] tabular-nums">
            {metrics.latestMarginPct !== null
              ? `${metrics.latestMarginPct.toFixed(1)}% net margin`
              : 'Margin unavailable'}
          </div>
        </div>

        {/* KPI 3: Revenue CAGR */}
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.02)]">
          <div className="text-xs font-medium text-[#64748B]">
            Revenue Growth (CAGR)
          </div>
          <div className="mt-1.5 font-mono text-xl font-semibold tracking-tight text-[#0F172A] tabular-nums">
            {metrics.revenueCagrPct !== null ? `${metrics.revenueCagrPct.toFixed(1)}%` : '—'}
          </div>
          <div className="mt-1.5 text-xs text-[#64748B] tabular-nums">
            {metrics.profitableYearsCount} of {metrics.reportedYearsCount} reported FYs profitable
          </div>
        </div>

        {/* KPI 4: Equity & Loans */}
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.02)]">
          <div className="text-xs font-medium text-[#64748B]">
            Capital & Debt
          </div>
          <div className="mt-1.5 font-mono text-xl font-semibold tracking-tight text-[#0F172A] tabular-nums">
            {formatInrCompact(metrics.incorporationCapitalInr + metrics.totalEquityRaisedInr, unitMode)}
          </div>
          <div className="mt-1.5 text-xs text-[#64748B] tabular-nums">
            {metrics.totalLoanAmountInr > 0
              ? `${formatInrCompact(metrics.totalLoanAmountInr, unitMode)} loan${metrics.hasLoanConflict ? ' (conflict)' : ''}`
              : `${metrics.activeShareholders ?? '—'} shareholders`}
          </div>
        </div>

        {/* KPI 5: Audit Health */}
        <button
          type="button"
          onClick={onJumpToAudit}
          className="rounded-xl border border-[#E2E8F0] bg-white p-4 text-left shadow-[0_1px_2px_rgba(15,23,42,0.02)] transition-colors hover:border-[#94A3B8] hover:bg-[#FAFBFD] cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs font-medium text-[#64748B]">
            <span>Data Quality Audit</span>
            <span className="text-[11px] font-semibold text-[#1D4ED8]">View →</span>
          </div>
          <div className="mt-1.5 font-mono text-xl font-semibold tracking-tight text-[#0F172A] tabular-nums">
            {metrics.needsReviewCount + metrics.missingGapCount} flagged
          </div>
          <div className="mt-1.5 text-xs text-[#64748B] tabular-nums">
            {metrics.autoHandledCount} cleaned · {metrics.duplicatesRemoved} dup · {metrics.revisionsSuperseded} rev
          </div>
        </button>
      </div>
    </section>
  );
}
