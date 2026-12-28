import { useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Info,
  ShieldCheck,
} from 'lucide-react';
import type { AuditIssue, AuditResolution } from '../lib/pipeline/types';

interface AuditTrailSectionProps {
  issues: AuditIssue[];
}

type FilterKey = 'all' | AuditResolution;

function severityMeta(severity: AuditIssue['severity']) {
  switch (severity) {
    case 'critical':
      return {
        label: 'High Priority',
        icon: AlertCircle,
        cardBorder: 'border-[#FCA5A5] border-l-4 border-l-[#DC2626]',
        headerBg: 'bg-gradient-to-r from-[#FEF2F2] to-white',
        badge: 'bg-[#DC2626] text-white',
        iconBg: 'bg-[#FEE2E2] text-[#B91C1C]',
      };
    case 'warning':
      return {
        label: 'Data Gap',
        icon: AlertTriangle,
        cardBorder: 'border-[#FCD34D] border-l-4 border-l-[#D97706]',
        headerBg: 'bg-gradient-to-r from-[#FFFBEB] to-white',
        badge: 'bg-[#D97706] text-white',
        iconBg: 'bg-[#FEF3C7] text-[#B45309]',
      };
    case 'resolved':
      return {
        label: 'Auto-Handled',
        icon: CheckCircle2,
        cardBorder: 'border-[#6EE7B7] border-l-4 border-l-[#059669]',
        headerBg: 'bg-gradient-to-r from-[#ECFDF5] to-white',
        badge: 'bg-[#059669] text-white',
        iconBg: 'bg-[#D1FAE5] text-[#047857]',
      };
    default:
      return {
        label: 'Audit Note',
        icon: Info,
        cardBorder: 'border-[#BFDBFE] border-l-4 border-l-[#2563EB]',
        headerBg: 'bg-gradient-to-r from-[#EFF6FF] to-white',
        badge: 'bg-[#2563EB] text-white',
        iconBg: 'bg-[#DBEAFE] text-[#1D4ED8]',
      };
  }
}

export function AuditTrailSection({ issues }: AuditTrailSectionProps) {
  const [filter, setFilter] = useState<FilterKey>('all');

  if (issues.length === 0) {
    return (
      <section
        id="audit-trail"
        className="rounded-2xl border border-[#6EE7B7] bg-gradient-to-r from-[#ECFDF5] to-[#F0FDFA] p-5 shadow-xs"
      >
        <div className="flex items-center gap-2.5 text-sm font-semibold text-[#065F46]">
          <ShieldCheck className="h-5 w-5 text-[#059669]" />
          <span>No data quality issues, duplicates, or chronology conflicts detected.</span>
        </div>
      </section>
    );
  }

  const counts = {
    all: issues.length,
    needs_review: issues.filter((i) => i.resolution === 'needs_review').length,
    auto_handled: issues.filter((i) => i.resolution === 'auto_handled').length,
    missing_gap: issues.filter((i) => i.resolution === 'missing_gap').length,
  };

  const visible = filter === 'all' ? issues : issues.filter((i) => i.resolution === filter);

  return (
    <section
      id="audit-trail"
      className="card-elevated scroll-mt-20 overflow-hidden rounded-2xl"
    >
      <div className="flex flex-col gap-3 border-b border-[#DDE4EE] bg-gradient-to-r from-[#FFFBEB] via-white to-[#EFF6FF] px-5 py-4 lg:flex-row lg:items-center lg:justify-between sm:px-6">
        <div>
          <h2 className="text-base font-bold text-[#0B2545]">
            Data Problems Found & How We Handled Them
          </h2>
          <p className="mt-0.5 text-xs text-[#475569]">
            Every anomaly, duplicate, revision, date mismatch, and missing filing surfaced transparently.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          {([
            { key: 'all', label: `All (${counts.all})`, active: 'bg-[#0B2545] text-white border-[#0B2545]' },
            { key: 'needs_review', label: `Review (${counts.needs_review})`, active: 'bg-[#DC2626] text-white border-[#DC2626]' },
            { key: 'auto_handled', label: `Handled (${counts.auto_handled})`, active: 'bg-[#059669] text-white border-[#059669]' },
            { key: 'missing_gap', label: `Gaps (${counts.missing_gap})`, active: 'bg-[#D97706] text-white border-[#D97706]' },
          ] as const).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              className={`rounded-full border px-3 py-1 font-semibold transition-all cursor-pointer ${
                filter === tab.key
                  ? tab.active
                  : 'border-[#CBD5E1] bg-white text-[#334155] hover:border-[#94A3B8]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 p-5 lg:grid-cols-2 sm:p-6">
        {visible.map((issue) => {
          const meta = severityMeta(issue.severity);
          const Icon = meta.icon;

          return (
            <article
              key={issue.id}
              className={`flex flex-col overflow-hidden rounded-xl border ${meta.cardBorder} bg-white shadow-xs`}
            >
              <div className={`flex items-start justify-between gap-2 px-4 py-3 ${meta.headerBg}`}>
                <div className="flex items-start gap-2.5">
                  <span className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md ${meta.iconBg}`}>
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                  <h3 className="text-[13.5px] font-bold leading-snug text-[#0F172A]">
                    {issue.title}
                  </h3>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${meta.badge}`}
                >
                  {meta.label}
                </span>
              </div>

              <div className="flex flex-1 flex-col px-4 pb-4 pt-1">
                {issue.filingIds.length > 0 && (
                  <div className="mb-2 flex flex-wrap items-center gap-1.5">
                    {issue.filingIds.map((fid) => (
                      <span
                        key={fid}
                        className="rounded-md bg-[#0B2545]/6 px-1.5 py-0.5 font-mono text-[10.5px] font-semibold text-[#0B2545] ring-1 ring-[#CBD5E1]"
                      >
                        {fid}
                      </span>
                    ))}
                    {issue.financialYear && (
                      <span className="text-[11px] font-semibold text-[#64748B]">
                        · FY {issue.financialYear}
                      </span>
                    )}
                  </div>
                )}

                <p className="text-xs leading-relaxed text-[#334155]">
                  {issue.summary}
                </p>

                {(issue.beforeValue || issue.afterValue) && (
                  <div className="mt-3 flex flex-wrap items-center gap-2 rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-2 font-mono text-[11px]">
                    {issue.beforeValue && (
                      <span className="rounded bg-[#E2E8F0] px-1.5 py-0.5 text-[#475569]">
                        {issue.beforeValue}
                      </span>
                    )}
                    {issue.beforeValue && issue.afterValue && (
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#2563EB]" />
                    )}
                    {issue.afterValue && (
                      <span className="rounded bg-[#DBEAFE] px-1.5 py-0.5 font-bold text-[#1E3A8A]">
                        {issue.afterValue}
                      </span>
                    )}
                  </div>
                )}

                <div className="mt-3 space-y-1.5 border-t border-[#F1F5F9] pt-2.5 text-[11.5px] leading-relaxed">
                  <div>
                    <span className="font-bold text-[#0B2545]">How we handled it: </span>
                    <span className="text-[#334155]">{issue.whatWeDid}</span>
                  </div>
                  <div>
                    <span className="font-bold text-[#475569]">Verify: </span>
                    <span className="text-[#64748B]">{issue.recommendation}</span>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
