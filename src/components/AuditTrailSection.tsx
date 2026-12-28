import { useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Info,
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
        border: 'border-[#FECACA]',
        badge: 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]',
        iconColor: 'text-[#B91C1C]',
      };
    case 'warning':
      return {
        label: 'Data Gap',
        icon: AlertTriangle,
        border: 'border-[#FDE68A]',
        badge: 'bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]',
        iconColor: 'text-[#B45309]',
      };
    case 'resolved':
      return {
        label: 'Auto-Handled',
        icon: CheckCircle2,
        border: 'border-[#A7F3D0]',
        badge: 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]',
        iconColor: 'text-[#047857]',
      };
    default:
      return {
        label: 'Audit Note',
        icon: Info,
        border: 'border-[#E2E8F0]',
        badge: 'bg-[#F1F5F9] text-[#334155] border-[#CBD5E1]',
        iconColor: 'text-[#475569]',
      };
  }
}

export function AuditTrailSection({ issues }: AuditTrailSectionProps) {
  const [filter, setFilter] = useState<FilterKey>('all');

  if (issues.length === 0) {
    return (
      <section
        id="audit-trail"
        className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5]/60 p-5"
      >
        <div className="flex items-center gap-2.5 text-sm font-medium text-[#065F46]">
          <CheckCircle2 className="h-5 w-5 text-[#047857]" />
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
      className="scroll-mt-20 rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] sm:p-6"
    >
      <div className="flex flex-col gap-3 border-b border-[#E2E8F0] pb-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-base font-semibold text-[#0B2545]">
            Data Problems Found & How We Handled Them
          </h2>
          <p className="mt-0.5 text-xs text-[#64748B]">
            Every anomaly, duplicate, revision, date mismatch, and missing filing surfaced transparently for review.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          {([
            { key: 'all', label: `All (${counts.all})` },
            { key: 'needs_review', label: `Needs review (${counts.needs_review})` },
            { key: 'auto_handled', label: `Auto-handled (${counts.auto_handled})` },
            { key: 'missing_gap', label: `Missing gaps (${counts.missing_gap})` },
          ] as const).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              className={`rounded-lg border px-2.5 py-1 font-medium transition-colors cursor-pointer ${
                filter === tab.key
                  ? 'border-[#0B2545] bg-[#0B2545] text-white'
                  : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:border-[#CBD5E1] hover:text-[#0F172A]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3.5 lg:grid-cols-2">
        {visible.map((issue) => {
          const meta = severityMeta(issue.severity);
          const Icon = meta.icon;

          return (
            <article
              key={issue.id}
              className={`flex flex-col rounded-xl border ${meta.border} bg-[#FFFFFF] p-4`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2.5">
                  <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${meta.iconColor}`} />
                  <h3 className="text-[13.5px] font-semibold leading-snug text-[#0F172A]">
                    {issue.title}
                  </h3>
                </div>
                <span
                  className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${meta.badge}`}
                >
                  {meta.label}
                </span>
              </div>

              {issue.filingIds.length > 0 && (
                <div className="mt-2 flex flex-wrap items-center gap-1.5 pl-6">
                  {issue.filingIds.map((fid) => (
                    <span
                      key={fid}
                      className="rounded border border-[#E2E8F0] bg-[#F8FAFC] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#334155]"
                    >
                      {fid}
                    </span>
                  ))}
                  {issue.financialYear && (
                    <span className="text-[10px] font-medium text-[#64748B]">
                      · FY {issue.financialYear}
                    </span>
                  )}
                </div>
              )}

              <p className="mt-2.5 pl-6 text-xs leading-relaxed text-[#475569]">
                {issue.summary}
              </p>

              {(issue.beforeValue || issue.afterValue) && (
                <div className="mt-2.5 ml-6 flex flex-wrap items-center gap-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 font-mono text-[11px] text-[#334155]">
                  {issue.beforeValue && (
                    <span className="text-[#64748B]">{issue.beforeValue}</span>
                  )}
                  {issue.beforeValue && issue.afterValue && (
                    <ArrowRight className="h-3 w-3 shrink-0 text-[#94A3B8]" />
                  )}
                  {issue.afterValue && (
                    <span className="font-semibold text-[#0B2545]">{issue.afterValue}</span>
                  )}
                </div>
              )}

              <div className="mt-3 space-y-1.5 border-t border-[#F1F5F9] pt-2.5 pl-6 text-[11.5px] leading-relaxed">
                <div>
                  <span className="font-semibold text-[#334155]">How we handled it: </span>
                  <span className="text-[#475569]">{issue.whatWeDid}</span>
                </div>
                <div>
                  <span className="font-semibold text-[#334155]">Verify: </span>
                  <span className="text-[#64748B]">{issue.recommendation}</span>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
