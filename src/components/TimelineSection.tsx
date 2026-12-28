import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDownUp,
  Banknote,
  Building2,
  CalendarX2,
  FileSpreadsheet,
  Landmark,
  Search,
  Users,
} from 'lucide-react';
import { formatDisplayDate } from '../lib/pipeline/dates';
import type { FilingCategory, TimelineEvent } from '../lib/pipeline/types';

interface TimelineSectionProps {
  events: TimelineEvent[];
}

type TimelineFilter = 'all' | FilingCategory | 'gap_or_flag';

const PAGE_SIZE = 25;

function categoryStyle(category: TimelineEvent['category']) {
  switch (category) {
    case 'financial':
      return {
        label: 'Accounts',
        icon: FileSpreadsheet,
        dot: 'bg-[#1D4ED8]',
        badge: 'bg-[#EFF6FF] text-[#1E40AF] border-[#BFDBFE]',
      };
    case 'governance':
      return {
        label: 'Board',
        icon: Users,
        dot: 'bg-[#0B2545]',
        badge: 'bg-[#F1F5F9] text-[#0B2545] border-[#CBD5E1]',
      };
    case 'capital':
      return {
        label: 'Equity',
        icon: Banknote,
        dot: 'bg-[#047857]',
        badge: 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]',
      };
    case 'debt':
      return {
        label: 'Debt / Charge',
        icon: Landmark,
        dot: 'bg-[#7C3AED]',
        badge: 'bg-[#F5F3FF] text-[#5B21B6] border-[#DDD6FE]',
      };
    case 'compliance':
      return {
        label: 'Annual Return',
        icon: Building2,
        dot: 'bg-[#475569]',
        badge: 'bg-[#F8FAFC] text-[#334155] border-[#CBD5E1]',
      };
    case 'gap':
      return {
        label: 'Missing FY',
        icon: CalendarX2,
        dot: 'bg-[#D97706]',
        badge: 'bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]',
      };
    default:
      return {
        label: 'Filing',
        icon: Building2,
        dot: 'bg-[#64748B]',
        badge: 'bg-[#F8FAFC] text-[#475569] border-[#E2E8F0]',
      };
  }
}

export function TimelineSection({ events }: TimelineSectionProps) {
  const [filter, setFilter] = useState<TimelineFilter>('all');
  const [query, setQuery] = useState('');
  const [newestFirst, setNewestFirst] = useState(false);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = events.filter((e) => {
      if (filter === 'gap_or_flag') {
        if (e.kind !== 'missing_fy' && e.flags.length === 0 && !e.severity) return false;
      } else if (filter !== 'all' && e.category !== filter) {
        return false;
      }
      if (!q) return true;
      return (
        e.title.toLowerCase().includes(q) ||
        e.subtitle.toLowerCase().includes(q) ||
        e.fy.toLowerCase().includes(q) ||
        e.filingIds.some((id) => id.toLowerCase().includes(q))
      );
    });
    return newestFirst ? [...list].reverse() : list;
  }, [events, filter, query, newestFirst]);

  const displayed = filtered.slice(0, visibleCount);
  const hasMore = filtered.length > visibleCount;

  return (
    <section className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] sm:p-6">
      <div className="flex flex-col gap-3 border-b border-[#E2E8F0] pb-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-base font-semibold text-[#0B2545]">
            Chronological Company Story
          </h2>
          <p className="mt-0.5 text-xs text-[#64748B]">
            Showing {displayed.length} of {filtered.length} event{filtered.length === 1 ? '' : 's'} sorted by normalized filing date
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 sm:w-52 sm:flex-none">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#94A3B8]" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              placeholder="Search FY, SRN, director..."
              className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] py-1.5 pr-3 pl-8 text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={() => setNewestFirst((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1.5 text-xs font-medium text-[#334155] transition-colors hover:bg-white cursor-pointer"
          >
            <ArrowDownUp className="h-3.5 w-3.5" />
            {newestFirst ? 'Newest first' : 'Oldest first'}
          </button>
        </div>
      </div>

      {/* Category Filter Chips */}
      <div className="mt-3.5 flex flex-wrap items-center gap-1.5 text-xs">
        {([
          { key: 'all', label: 'All events' },
          { key: 'financial', label: 'Accounts' },
          { key: 'governance', label: 'Board & Incorporation' },
          { key: 'capital', label: 'Equity' },
          { key: 'debt', label: 'Loans & Charges' },
          { key: 'compliance', label: 'Annual Returns' },
          { key: 'gap_or_flag', label: 'Gaps & Flags' },
        ] as const).map((chip) => (
          <button
            key={chip.key}
            type="button"
            onClick={() => {
              setFilter(chip.key);
              setVisibleCount(PAGE_SIZE);
            }}
            className={`rounded-full border px-3 py-1 font-medium transition-colors cursor-pointer ${
              filter === chip.key
                ? 'border-[#0B2545] bg-[#0B2545] text-white'
                : 'border-[#E2E8F0] bg-white text-[#475569] hover:border-[#CBD5E1]'
            }`}
          >
            {chip.label}
          </button>
        ))}
      </div>

      {/* Timeline list */}
      {displayed.length === 0 ? (
        <div className="py-10 text-center text-xs text-[#64748B]">
          No events match your current filter. Try clearing the search term.
        </div>
      ) : (
        <div className="relative mt-5 space-y-3 pl-5 before:absolute before:top-2 before:bottom-2 before:left-[7px] before:w-px before:bg-[#E2E8F0] sm:pl-6">
          {displayed.map((event) => {
            const style = categoryStyle(event.category);
            const Icon = style.icon;
            const isGap = event.kind === 'missing_fy';
            const isCritical = event.severity === 'critical';

            return (
              <div key={event.uid} className="relative">
                {/* Timeline dot */}
                <span
                  className={`absolute top-4 -left-5 h-3.5 w-3.5 rounded-full border-2 border-white shadow-xs sm:-left-6 ${
                    isCritical ? 'bg-[#B91C1C]' : style.dot
                  }`}
                  aria-hidden="true"
                />

                <div
                  className={`rounded-xl border p-3.5 transition-colors sm:p-4 ${
                    isGap
                      ? 'border-dashed border-[#F59E0B]/60 bg-[#FFFBEB]/60'
                      : isCritical
                        ? 'border-[#FECACA] bg-[#FEF2F2]/35'
                        : 'border-[#E2E8F0] bg-white hover:border-[#CBD5E1]'
                  }`}
                >
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${style.badge}`}
                        >
                          <Icon className="h-3 w-3" />
                          {style.label}
                        </span>
                        <span className="font-mono text-[11px] font-medium text-[#64748B]">
                          {isGap ? `FY ${event.fy}` : formatDisplayDate(event.dateIso)}
                        </span>
                        {event.filingIds.map((fid) => (
                          <span
                            key={fid}
                            className="rounded bg-[#F1F5F9] px-1.5 py-0.5 font-mono text-[10px] text-[#334155]"
                          >
                            {fid}
                          </span>
                        ))}
                      </div>

                      <h3 className="text-[13.5px] font-semibold text-[#0F172A]">
                        {event.title}
                      </h3>
                      <p className="text-xs leading-relaxed text-[#475569]">
                        {event.subtitle}
                      </p>

                      {event.flags.length > 0 && !isGap && (
                        <div className="flex flex-wrap items-center gap-1.5 pt-1">
                          {event.flags.slice(0, 2).map((flag, i) => (
                            <span
                              key={i}
                              className="inline-flex items-center gap-1 rounded-md border border-[#FDE68A] bg-[#FFFBEB] px-2 py-0.5 text-[10.5px] font-medium text-[#92400E]"
                            >
                              <AlertTriangle className="h-3 w-3 shrink-0" />
                              {flag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {!isGap && event.fy !== 'Unknown' && (
                      <div className="shrink-0 text-right font-mono text-[11px] text-[#94A3B8]">
                        FY {event.fy}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {hasMore && (
        <div className="mt-5 flex justify-center">
          <button
            type="button"
            onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
            className="rounded-lg border border-[#CBD5E1] bg-white px-4 py-2 text-xs font-semibold text-[#0B2545] transition-colors hover:bg-[#F8FAFC] cursor-pointer"
          >
            Show more ({filtered.length - visibleCount} remaining)
          </button>
        </div>
      )}
    </section>
  );
}
