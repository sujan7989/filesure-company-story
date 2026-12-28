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

const AVATAR_GRADIENTS = [
  'from-[#1D4ED8] to-[#0EA5E9]',
  'from-[#4F46E5] to-[#7C3AED]',
  'from-[#059669] to-[#14B8A6]',
  'from-[#D97706] to-[#F59E0B]',
];

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase() ?? '')
    .join('');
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

  const totalCap = metrics.incorporationCapitalInr + metrics.totalEquityRaisedInr;
  const incSharePct = totalCap > 0 ? Math.max(4, Math.round((metrics.incorporationCapitalInr / totalCap) * 100)) : 0;

  return (
    <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      {/* Board of Directors */}
      <div className="card-elevated overflow-hidden rounded-2xl">
        <div className="flex items-center justify-between border-b border-[#DDE4EE] bg-gradient-to-r from-[#EEF2FF] to-[#F8FAFF] px-5 py-3.5">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#4F46E5] text-white shadow-xs">
              <Users className="h-3.5 w-3.5" />
            </span>
            <h3 className="text-sm font-bold text-[#1E1B4B]">Board of Directors</h3>
          </div>
          <span className="rounded-full bg-white px-2 py-0.5 text-[10.5px] font-semibold text-[#4F46E5] ring-1 ring-[#C7D2FE]">
            {directors.filter((d) => d.isCurrent).length} active
          </span>
        </div>

        <div className="p-5">
          {directors.length === 0 ? (
            <p className="text-xs text-[#64748B]">No director records in this dataset.</p>
          ) : (
            <ul className="space-y-3">
              {directors.map((d, idx) => (
                <li
                  key={d.name}
                  className="flex items-center gap-3 rounded-xl border border-[#E2E8F0] bg-[#FAFBFD] p-3"
                >
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${
                      AVATAR_GRADIENTS[idx % AVATAR_GRADIENTS.length]
                    } text-xs font-bold text-white shadow-xs`}
                  >
                    {getInitials(d.name)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-[13px] font-bold text-[#0F172A]">
                        {d.name}
                      </span>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          d.isCurrent
                            ? 'bg-[#D1FAE5] text-[#065F46]'
                            : 'bg-[#E2E8F0] text-[#475569]'
                        }`}
                      >
                        {d.isCurrent ? 'Active' : 'Resigned'}
                      </span>
                    </div>
                    <div className="mt-0.5 flex items-center justify-between text-[11px] text-[#64748B]">
                      <span>
                        {d.joinedIso ? formatDisplayDate(d.joinedIso) : 'Unknown'} →{' '}
                        {d.isCurrent ? 'Present' : d.leftIso ? formatDisplayDate(d.leftIso) : 'Left'}
                      </span>
                      <span className="font-mono text-[10px] text-[#94A3B8]">
                        {d.sourceIds.join(', ')}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Equity & Shareholders */}
      <div className="card-elevated overflow-hidden rounded-2xl">
        <div className="flex items-center justify-between border-b border-[#DDE4EE] bg-gradient-to-r from-[#ECFDF5] to-[#F0FDFA] px-5 py-3.5">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#059669] text-white shadow-xs">
              <Banknote className="h-3.5 w-3.5" />
            </span>
            <h3 className="text-sm font-bold text-[#064E3B]">Equity & Shareholders</h3>
          </div>
          {metrics.activeShareholders !== null && (
            <span className="rounded-full bg-white px-2 py-0.5 text-[10.5px] font-semibold text-[#047857] ring-1 ring-[#A7F3D0]">
              {metrics.activeShareholders} members
            </span>
          )}
        </div>

        <div className="p-5">
          <dl className="space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <dt className="font-medium text-[#475569]">Incorporation capital</dt>
              <dd className="font-mono font-bold text-[#0F172A] tabular-nums">
                {formatInrCompact(metrics.incorporationCapitalInr, unitMode)}
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="font-medium text-[#475569]">Capital raised (allotments)</dt>
              <dd className="font-mono font-bold text-[#047857] tabular-nums">
                {metrics.totalEquityRaisedInr > 0
                  ? formatInrCompact(metrics.totalEquityRaisedInr, unitMode)
                  : '—'}
              </dd>
            </div>
            {totalCap > 0 && metrics.totalEquityRaisedInr > 0 && (
              <div className="pt-1">
                <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-[#D1FAE5]">
                  <div
                    className="h-full bg-[#0B2545]"
                    style={{ width: `${incSharePct}%` }}
                    title="Initial incorporation capital"
                  />
                  <div
                    className="h-full bg-gradient-to-r from-[#059669] to-[#34D399]"
                    style={{ width: `${100 - incSharePct}%` }}
                    title="Share allotments raised"
                  />
                </div>
                <div className="mt-1 flex justify-between text-[10px] text-[#64748B]">
                  <span>Seed ({incSharePct}%)</span>
                  <span>Allotment ({100 - incSharePct}%)</span>
                </div>
              </div>
            )}
            {metrics.impliedPricePerShareInr !== null && (
              <div className="flex items-center justify-between rounded-lg bg-[#F0FDFA] px-3 py-2 ring-1 ring-[#99F6E4]">
                <dt className="font-medium text-[#0F766E]">Implied issue price</dt>
                <dd className="font-mono font-bold text-[#115E59] tabular-nums">
                  ₹{metrics.impliedPricePerShareInr.toLocaleString('en-IN')} / share
                </dd>
              </div>
            )}
          </dl>

          <div className="mt-4 border-t border-[#E2E8F0] pt-3">
            <div className="mb-2 text-[11px] font-semibold text-[#475569]">
              Shareholders on Annual Return (MGT-7)
            </div>
            {shareholderHistory.length === 0 ? (
              <p className="text-[11px] text-[#94A3B8]">No Annual Return filings available.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {shareholderHistory.map((item) => (
                  <div
                    key={item.fy}
                    className="rounded-lg border border-[#A7F3D0] bg-[#ECFDF5] px-2.5 py-1.5 text-[11px]"
                  >
                    <span className="font-mono text-[#065F46]">FY {item.fy}:</span>{' '}
                    <span className="font-bold text-[#064E3B] tabular-nums">{item.count}</span>
                  </div>
                ))}
              </div>
            )}
            {metrics.missingAnnualReturnYears.length > 0 && (
              <p className="mt-2 rounded-md bg-[#FFFBEB] px-2.5 py-1.5 text-[11px] font-medium text-[#92400E] ring-1 ring-[#FDE68A]">
                {metrics.missingAnnualReturnYears.length} annual return
                {metrics.missingAnnualReturnYears.length > 1 ? 's' : ''} missing — intervening ownership shifts unrecorded.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Debt & Charges */}
      <div className="card-elevated overflow-hidden rounded-2xl">
        <div
          className={`flex items-center justify-between border-b border-[#DDE4EE] px-5 py-3.5 ${
            metrics.hasLoanConflict
              ? 'bg-gradient-to-r from-[#FEF2F2] to-[#FFF1F2]'
              : 'bg-gradient-to-r from-[#F5F3FF] to-[#FAF5FF]'
          }`}
        >
          <div className="flex items-center gap-2">
            <span
              className={`flex h-7 w-7 items-center justify-center rounded-lg text-white shadow-xs ${
                metrics.hasLoanConflict ? 'bg-[#DC2626]' : 'bg-[#7C3AED]'
              }`}
            >
              <Landmark className="h-3.5 w-3.5" />
            </span>
            <h3
              className={`text-sm font-bold ${
                metrics.hasLoanConflict ? 'text-[#7F1D1D]' : 'text-[#4C1D95]'
              }`}
            >
              Debt & Charges
            </h3>
          </div>
          {metrics.hasLoanConflict && (
            <span className="rounded-full bg-[#DC2626] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
              Conflict
            </span>
          )}
        </div>

        <div className="p-5">
          {loans.length === 0 ? (
            <p className="text-xs text-[#64748B]">No registered loans or charges in this dataset.</p>
          ) : (
            <div className="space-y-3">
              {loans.map((loan) => (
                <div
                  key={loan.key}
                  className={`rounded-xl border p-3.5 ${
                    loan.hasChronologyConflict
                      ? 'border-[#FCA5A5] bg-[#FEF2F2]/70'
                      : 'border-[#DDD6FE] bg-[#F5F3FF]/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[13.5px] font-bold text-[#0F172A]">{loan.lender}</span>
                    <span className="rounded-md bg-white px-2 py-0.5 font-mono text-[13px] font-bold text-[#0B2545] shadow-2xs ring-1 ring-[#E2E8F0] tabular-nums">
                      {formatInrCompact(loan.amountInr, unitMode)}
                    </span>
                  </div>
                  <div className="mt-3 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between rounded-lg bg-white px-2.5 py-1.5 ring-1 ring-[#E2E8F0]">
                      <span className="font-medium text-[#475569]">
                        Registered ({loan.registeredFiling?.id ?? '—'})
                      </span>
                      <span className="font-mono font-semibold text-[#0F172A]">
                        {formatDisplayDate(loan.registeredFiling?.filedIso)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between rounded-lg bg-white px-2.5 py-1.5 ring-1 ring-[#E2E8F0]">
                      <span className="font-medium text-[#475569]">
                        Repaid ({loan.repaidFiling?.id ?? '—'})
                      </span>
                      <span
                        className={`font-mono font-semibold ${
                          loan.hasChronologyConflict ? 'text-[#B91C1C]' : 'text-[#047857]'
                        }`}
                      >
                        {formatDisplayDate(loan.repaidFiling?.filedIso)}
                      </span>
                    </div>
                  </div>
                  {loan.hasChronologyConflict && loan.dayDifference !== null && (
                    <div className="mt-3 flex items-start gap-2 rounded-lg bg-[#DC2626] px-3 py-2 text-[11px] font-semibold text-white shadow-xs">
                      <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      <span>
                        Impossible chronology: repaid {Math.abs(loan.dayDifference)} days BEFORE registration.
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
