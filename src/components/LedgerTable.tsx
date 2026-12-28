import { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Download, Search } from 'lucide-react';
import { exportAuditCsv } from '../lib/pipeline/analyze';
import { formatInrCompact, formatRawReportedValue } from '../lib/pipeline/units';
import type { DisplayUnitMode, FilingStatus, NormalizedFiling, StoryResult } from '../lib/pipeline/types';

interface LedgerTableProps {
  result: StoryResult;
  unitMode: DisplayUnitMode;
}

const LEDGER_PAGE_SIZE = 30;

function statusBadge(status: FilingStatus) {
  switch (status) {
    case 'active':
      return { label: 'Active', cls: 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]' };
    case 'superseded':
      return { label: 'Superseded', cls: 'bg-[#F1F5F9] text-[#475569] border-[#CBD5E1]' };
    case 'duplicate_dropped':
      return { label: 'Duplicate dropped', cls: 'bg-[#F8FAFC] text-[#64748B] border-[#CBD5E1] line-through' };
    case 'unit_flagged':
      return { label: 'Unit flagged', cls: 'bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]' };
    case 'date_conflict':
      return { label: 'Date conflict', cls: 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]' };
    default:
      return { label: 'Invalid', cls: 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]' };
  }
}

export function LedgerTable({ result, unitMode }: LedgerTableProps) {
  const [expanded, setExpanded] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | FilingStatus>('all');
  const [visibleCount, setVisibleCount] = useState(LEDGER_PAGE_SIZE);

  const filtered: NormalizedFiling[] = useMemo(() => {
    const q = search.trim().toLowerCase();
    return result.rawFilings.filter((f) => {
      if (statusFilter !== 'all' && f.status !== statusFilter) return false;
      if (!q) return true;
      return (
        f.id.toLowerCase().includes(q) ||
        f.form.toLowerCase().includes(q) ||
        (f.financialYear ?? '').toLowerCase().includes(q) ||
        f.flags.some((fl) => fl.toLowerCase().includes(q))
      );
    });
  }, [result.rawFilings, search, statusFilter]);

  const displayed = filtered.slice(0, visibleCount);

  const handleDownloadCsv = () => {
    const csv = exportAuditCsv(result);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${result.companyName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-audit.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadJson = () => {
    const payload = {
      company: result.companyName,
      generatedAt: new Date().toISOString(),
      metrics: result.metrics.normalized,
      auditIssues: result.auditIssues,
      financialYears: result.financialYears.map((y) => ({
        fy: y.fy,
        isMissingAccounts: y.isMissingAccounts,
        revenueInrNormalized: y.revenueInrCorrected,
        profitInrNormalized: y.profitInrCorrected,
        revenueInrAsFiled: y.revenueInrLiteral,
        profitInrAsFiled: y.profitInrLiteral,
        unitSuspectedMislabel: y.unitSuspectedMislabel,
        filingId: y.accountsFiling?.id ?? null,
      })),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${result.companyName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-audit.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="card-elevated overflow-hidden rounded-2xl">
      <div className="flex flex-col gap-3 bg-gradient-to-r from-[#F8FAFF] via-white to-[#ECFDF5]/60 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="flex flex-1 items-center gap-2.5 text-left cursor-pointer"
          aria-expanded={expanded}
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569]">
            {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </span>
          <div>
            <h2 className="text-base font-semibold text-[#0B2545]">
              Source vs. Normalized Audit Ledger
            </h2>
            <p className="text-xs text-[#64748B]">
              Inspect every raw row ({result.rawFilings.length} total), normalized date, INR conversion, and audit status
            </p>
          </div>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadCsv}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#334155] transition-colors hover:bg-[#F8FAFC] cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={handleDownloadJson}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#334155] transition-colors hover:bg-[#F8FAFC] cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            Audit JSON
          </button>
        </div>
      </div>

      {expanded && (
        <div className="border-t border-[#E2E8F0]">
          {/* Controls */}
          <div className="flex flex-wrap items-center justify-between gap-2 bg-[#F8FAFC] px-5 py-3 sm:px-6">
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#94A3B8]" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setVisibleCount(LEDGER_PAGE_SIZE);
                }}
                placeholder="Filter by ID, form, FY, flag..."
                className="w-full rounded-lg border border-[#E2E8F0] bg-white py-1.5 pr-3 pl-8 text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#1D4ED8] focus:outline-none"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as 'all' | FilingStatus);
                setVisibleCount(LEDGER_PAGE_SIZE);
              }}
              aria-label="Filter ledger by status"
              className="rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs font-medium text-[#334155] focus:border-[#1D4ED8] focus:outline-none"
            >
              <option value="all">All statuses ({result.rawFilings.length})</option>
              <option value="active">Active</option>
              <option value="unit_flagged">Unit flagged</option>
              <option value="date_conflict">Date conflict</option>
              <option value="superseded">Superseded</option>
              <option value="duplicate_dropped">Duplicate dropped</option>
            </select>
          </div>

          {/* Horizontal scrollable table */}
          <div className="ledger-scroll overflow-x-auto">
            <table className="w-full min-w-[780px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-y border-[#E2E8F0] bg-white text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                  <th className="sticky left-0 z-10 bg-white px-4 py-2.5">ID</th>
                  <th className="px-3 py-2.5">Form</th>
                  <th className="px-3 py-2.5">Raw Date</th>
                  <th className="px-3 py-2.5">ISO Date</th>
                  <th className="px-3 py-2.5">FY</th>
                  <th className="px-3 py-2.5">As Reported</th>
                  <th className="px-3 py-2.5 text-right">Normalized Revenue</th>
                  <th className="px-3 py-2.5 text-right">Normalized Profit</th>
                  <th className="px-3 py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {displayed.map((row) => {
                  const badge = statusBadge(row.status);
                  const isDimmed =
                    row.status === 'duplicate_dropped' || row.status === 'superseded';

                  return (
                    <tr
                      key={row.uid}
                      className={`hover:bg-[#F8FAFC] ${isDimmed ? 'opacity-65' : ''}`}
                    >
                      <td className="sticky left-0 z-10 bg-white px-4 py-2.5 font-mono font-medium text-[#0B2545]">
                        {row.id}
                      </td>
                      <td className="px-3 py-2.5 font-medium text-[#0F172A]">
                        {row.form}
                        {row.note && (
                          <span className="ml-1.5 rounded bg-[#EFF6FF] px-1.5 py-0.5 text-[10px] font-medium text-[#1E40AF]">
                            {row.note}
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-2.5 font-mono text-[#64748B]">
                        {row.rawFiled || '—'}
                      </td>
                      <td className="px-3 py-2.5 font-mono text-[#334155]">
                        {row.filedIso ?? '—'}
                      </td>
                      <td className="px-3 py-2.5 font-mono text-[#475569]">
                        {row.financialYear ?? '—'}
                      </td>
                      <td className="px-3 py-2.5 font-mono text-[#64748B]">
                        {row.category === 'financial'
                          ? `${formatRawReportedValue(row.rawRevenue, row.rawUnit)} (${row.rawUnit ?? '?'})`
                          : row.raisedInr
                            ? `₹${row.raisedInr.toLocaleString('en-IN')}`
                            : row.amountInr
                              ? `₹${row.amountInr.toLocaleString('en-IN')}`
                              : row.capitalInr
                                ? `₹${row.capitalInr.toLocaleString('en-IN')}`
                                : '—'}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono font-medium text-[#0F172A] tabular-nums">
                        {row.revenueInrCorrected !== null
                          ? formatInrCompact(row.revenueInrCorrected, unitMode)
                          : '—'}
                      </td>
                      <td
                        className={`px-3 py-2.5 text-right font-mono font-medium tabular-nums ${
                          row.profitInrCorrected === null
                            ? 'text-[#94A3B8]'
                            : row.profitInrCorrected >= 0
                              ? 'text-[#047857]'
                              : 'text-[#B91C1C]'
                        }`}
                      >
                        {row.profitInrCorrected !== null
                          ? formatInrCompact(row.profitInrCorrected, unitMode)
                          : '—'}
                      </td>
                      <td className="px-3 py-2.5">
                        <span
                          className={`inline-block whitespace-nowrap rounded-full border px-2 py-0.5 text-[10px] font-semibold ${badge.cls}`}
                          title={row.flags.join(' | ')}
                        >
                          {badge.label}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {filtered.length > visibleCount && (
            <div className="flex justify-center border-t border-[#E2E8F0] bg-[#F8FAFC] p-3">
              <button
                type="button"
                onClick={() => setVisibleCount((c) => c + LEDGER_PAGE_SIZE)}
                className="rounded-lg border border-[#CBD5E1] bg-white px-4 py-1.5 text-xs font-medium text-[#0B2545] hover:bg-[#F1F5F9] cursor-pointer"
              >
                Load more rows ({filtered.length - visibleCount} remaining)
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
