import { AlertCircle, Banknote, Landmark, Users } from 'lucide-react';
import { formatDisplayDate } from '../lib/pipeline/dates';
import { formatInrCompact } from '../lib/pipeline/units';
import type {
  CompanyMetrics,
  DirectorTenure,
  DisplayUnitMode,
  FinancialYearSummary,
  LoanRecord,
} from '../lib/pipeline/types';

interface CorporateSnapshotProps {
  directors: DirectorTenure[];
  loans: LoanRecord[];
  metrics: CompanyMetrics;
  financialYears: FinancialYearSummary[];
  unitMode: DisplayUnitMode;
}

export function CorporateSnapshot({
  directors,
  loans,
  metrics,
  financialYears,
  unitMode,
}: CorporateSnapshotProps) {
  const shareholderHistory = financialYears
    .filter((y) => y.shareholders !== null)
    .map((y) => ({ fy: y.fy, count: y.shareholders! }));

  return (
    <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      {/* Board of Directors */}
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
        <div className="flex items-center gap-2 border-b border-[#F1F5F9] pb-3">
          <Users className="h-4 w-4 text-[#0B2545]" />
          <h3 className="text-sm font-semibold text-[#0B2545]">Board of Directors</h3>
        </div>
        {directors.length === 0 ? (
          <p className="mt-4 text-xs text-[#64748B]">No director records in this dataset.</p>
        ) : (
          <ul className="mt-3 divide-y divide-[#F1F5F9]">
            {directors.map((d) => (
              <li key={d.name} className="py-2.5 first:pt-1 last:pb-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13px] font-semibold text-[#0F172A]">{d.name}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      d.isCurrent
                        ? 'bg-[#ECFDF5] text-[#065F46]'
                        : 'bg-[#F1F5F9] text-[#475569]'
                    }`}
                  >
                    {d.isCurrent ? 'Active' : 'Resigned'}
                  </span>
                </div>
                <div className="mt-1 flex items-center justify-between text-[11px] text-[#64748B]">
                  <span>
                    {d.joinedIso ? formatDisplayDate(d.joinedIso) : 'Unknown'} →{' '}
                    {d.isCurrent ? 'Present' : d.leftIso ? formatDisplayDate(d.leftIso) : 'Left'}
                  </span>
                  <span className="font-mono text-[10px] text-[#94A3B8]">
                    {d.sourceIds.join(', ')}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Equity & Shareholders */}
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
        <div className="flex items-center gap-2 border-b border-[#F1F5F9] pb-3">
          <Banknote className="h-4 w-4 text-[#047857]" />
          <h3 className="text-sm font-semibold text-[#0B2545]">Equity & Shareholders</h3>
        </div>

        <dl className="mt-3 space-y-2.5 text-xs">
          <div className="flex items-center justify-between">
            <dt className="text-[#64748B]">Incorporation capital</dt>
            <dd className="font-mono font-semibold text-[#0F172A] tabular-nums">
              {formatInrCompact(metrics.incorporationCapitalInr, unitMode)}
            </dd>
          </div>
          <div className="flex items-center justify-between">
            <dt className="text-[#64748B]">Capital raised (allotments)</dt>
            <dd className="font-mono font-semibold text-[#047857] tabular-nums">
              {metrics.totalEquityRaisedInr > 0
                ? formatInrCompact(metrics.totalEquityRaisedInr, unitMode)
                : '—'}
            </dd>
          </div>
          {metrics.impliedPricePerShareInr !== null && (
            <div className="flex items-center justify-between">
              <dt className="text-[#64748B]">Implied issue price</dt>
              <dd className="font-mono font-medium text-[#334155] tabular-nums">
                ₹{metrics.impliedPricePerShareInr.toLocaleString('en-IN')} / share
              </dd>
            </div>
          )}
        </dl>

        <div className="mt-4 border-t border-[#F1F5F9] pt-3">
          <div className="mb-2 text-[11px] font-medium text-[#64748B]">
            Shareholders on Annual Return (MGT-7)
          </div>
          {shareholderHistory.length === 0 ? (
            <p className="text-[11px] text-[#94A3B8]">No Annual Return filings available.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {shareholderHistory.map((item) => (
                <div
                  key={item.fy}
                  className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1.5 text-[11px]"
                >
                  <span className="font-mono text-[#64748B]">FY {item.fy}:</span>{' '}
                  <span className="font-semibold text-[#0B2545] tabular-nums">{item.count}</span>
                </div>
              ))}
            </div>
          )}
          {metrics.missingAnnualReturnYears.length > 0 && (
            <p className="mt-2 text-[11px] text-[#92400E]">
              Missing {metrics.missingAnnualReturnYears.length} annual return
              {metrics.missingAnnualReturnYears.length > 1 ? 's' : ''} — intervening ownership changes unrecorded.
            </p>
          )}
        </div>
      </div>

      {/* Debt & Charges */}
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
        <div className="flex items-center gap-2 border-b border-[#F1F5F9] pb-3">
          <Landmark className="h-4 w-4 text-[#7C3AED]" />
          <h3 className="text-sm font-semibold text-[#0B2545]">Debt & Charges</h3>
        </div>

        {loans.length === 0 ? (
          <p className="mt-4 text-xs text-[#64748B]">No registered loans or charges in this dataset.</p>
        ) : (
          <div className="mt-3 space-y-3">
            {loans.map((loan) => (
              <div
                key={loan.key}
                className={`rounded-lg border p-3 ${
                  loan.hasChronologyConflict
                    ? 'border-[#FECACA] bg-[#FEF2F2]/50'
                    : 'border-[#E2E8F0] bg-[#F8FAFC]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13px] font-semibold text-[#0F172A]">{loan.lender}</span>
                  <span className="font-mono text-[13px] font-semibold text-[#0B2545] tabular-nums">
                    {formatInrCompact(loan.amountInr, unitMode)}
                  </span>
                </div>
                <div className="mt-2 space-y-1 text-[11px] text-[#475569]">
                  <div className="flex items-center justify-between">
                    <span>Registered ({loan.registeredFiling?.id ?? '—'})</span>
                    <span className="font-mono">
                      {formatDisplayDate(loan.registeredFiling?.filedIso)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Repaid ({loan.repaidFiling?.id ?? '—'})</span>
                    <span className="font-mono">
                      {formatDisplayDate(loan.repaidFiling?.filedIso)}
                    </span>
                  </div>
                </div>
                {loan.hasChronologyConflict && loan.dayDifference !== null && (
                  <div className="mt-2.5 flex items-start gap-1.5 rounded-md border border-[#FECACA] bg-white px-2.5 py-1.5 text-[11px] font-medium text-[#991B1B]">
                    <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B91C1C]" />
                    <span>
                      Chronology conflict: repaid {Math.abs(loan.dayDifference)} days before registration.
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
