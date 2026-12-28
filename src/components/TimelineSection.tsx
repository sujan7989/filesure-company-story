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
        nodeBg: 'bg-gradient-to-br from-[#1D4ED8] to-[#0EA5E9] text-white',
        badge: 'bg-[#DBEAFE] text-[#1E40AF]',
        accent: 'border-l-4 border-l-[#2563EB]',
      };
    case 'governance':
      return {
        label: 'Board',
        icon: Users,
        nodeBg: 'bg-gradient-to-br from-[#4F46E5] to-[#6366F1] text-white',
        badge: 'bg-[#E0E7FF] text-[#3730A3]',
        accent: 'border-l-4 border-l-[#4F46E5]',
      };
    case 'capital':
      return {
        label: 'Equity',
        icon: Banknote,
        nodeBg: 'bg-gradient-to-br from-[#059669] to-[#14B8A6] text-white',
        badge: 'bg-[#D1FAE5] text-[#065F46]',
        accent: 'border-l-4 border-l-[#059669]',
      };
    case 'debt':
      return {
        label: 'Debt / Charge',
        icon: Landmark,
        nodeBg: 'bg-gradient-to-br from-[#7C3AED] to-[#A855F7] text-white',
        badge: 'bg-[#EDE9FE] text-[#5B21B6]',
        accent: 'border-l-4 border-l-[#7C3AED]',
      };
    case 'compliance':
      return {
        label: 'Annual Return',
        icon: Building2,
        nodeBg: 'bg-gradient-to-br from-[#0F766E] to-[#0D9488] text-white',
        badge: 'bg-[#CCFBF1] text-[#115E59]',
        accent: 'border-l-4 border-l-[#0D9488]',
      };
    case 'gap':
      return {
        label: 'Missing FY',
        icon: CalendarX2,
        nodeBg: 'bg-gradient-to-br from-[#D97706] to-[#F59E0B] text-white',
        badge: 'bg-[#FEF3C7] text-[#92400E]',
        accent: 'border-l-4 border-l-[#D97706]',
      };
    default:
      return {
        label: 'Filing',
        icon: Building2,
        nodeBg: 'bg-[#475569] text-white',
        badge: 'bg-[#F1F5F9] text-[#334155]',
        accent: 'border-l-4 border-l-[#64748B]',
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
    <section className="card-elevated overflow-hidden rounded-2xl">
      <div className="flex flex-col gap-3 border-b border-[#DDE4EE] bg-gradient-to-r from-[#F8FAFF] via-white to-[#F5F3FF] px-5 py-4 lg:flex-row lg:items-center lg:justify-between sm:px-6">
        <div>
          <h2 className="text-base font-bold text-[#0B2545]">
            Chronological Company Story
          </h2>
          <p className="mt-0.5 text-xs text-[#64748B]">
            Showing {displayed.length} of {filtered.length} event{filtered.length === 1 ? '' : 's'} sorted by normalized ISO date
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 sm:w-56 sm:flex-none">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#94A3B8]" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              placeholder="Search FY, SRN, director..."
              className="w-full rounded-lg border border-[#CBD5E1] bg-white py-1.5 pr-3 pl-8 text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
            />
          </div>
          <button
            type="button"
            onClick={() => setNewestFirst((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-semibold text-[#0B2545] transition-colors hover:bg-[#F1F5F9] cursor-pointer"
          >
            <ArrowDownUp className="h-3.5 w-3.5 text-[#1D4ED8]" />
            {newestFirst ? 'Newest first' : 'Oldest first'}
          </button>
        </div>
      </div>

      <div className="p-5 sm:p-6">
        {/* Category Filter Chips */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          {([
            { key: 'all', label: 'All events' },
            { key: 'financial', label: 'Accounts' },
            { key: 'governance', label: 'Board & Inc.' },
            { key: 'capital', label: 'Equity' },
            { key: 'debt', label: 'Loans' },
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
              className={`rounded-full border px-3 py-1 font-semibold transition-all cursor-pointer ${
                filter === chip.key
                  ? 'border-[#1D4ED8] bg-gradient-to-r from-[#1D4ED8] to-[#0284C7] text-white shadow-xs'
                  : 'border-[#CBD5E1] bg-white text-[#475569] hover:border-[#94A3B8] hover:text-[#0F172A]'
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
          <div className="relative mt-6 space-y-3.5 pl-10 before:absolute before:top-3 before:bottom-3 before:left-[15px] before:w-[2px] before:bg-gradient-to-b before:from-[#1D4ED8] before:via-[#4F46E5] before:to-[#059669] sm:pl-12 sm:before:left-[17px]">
            {displayed.map((event) => {
              const style = categoryStyle(event.category);
              const Icon = style.icon;
              const isGap = event.kind === 'missing_fy';
              const isCritical = event.severity === 'critical';

              return (
                <div key={event.uid} className="relative">
                  {/* Color-coded circular icon node */}
                  <span
                    className={`absolute top-3 -left-10 flex h-8 w-8 items-center justify-center rounded-full shadow-sm ring-4 ring-white sm:-left-12 sm:h-9 sm:w-9 ${
                      isCritical
                        ? 'bg-gradient-to-br from-[#DC2626] to-[#EF4444] text-white'
                        : style.nodeBg
                    }`}
                    aria-hidden="true"
                  >
                    <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  </span>

                  <div
                    className={`rounded-xl border p-3.5 transition-all sm:p-4 ${
                      isGap
                        ? 'border-dashed border-[#F59E0B] bg-gradient-to-r from-[#FFFBEB] to-[#FEF3C7]/40'
                        : isCritical
                          ? 'border-[#FCA5A5] border-l-4 border-l-[#DC2626] bg-[#FEF2F2]/40'
                          : `border-[#DDE4EE] ${style.accent} bg-white hover:shadow-sm`
                    }`}
                  >
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                              isCritical ? 'bg-[#FEE2E2] text-[#991B1B]' : style.badge
                            }`}
                          >
                            {style.label}
                          </span>
                          <span className="font-mono text-[11px] font-semibold text-[#475569]">
                            {isGap ? `FY ${event.fy}` : formatDisplayDate(event.dateIso)}
                          </span>
                          {event.filingIds.map((fid) => (
                            <span
                              key={fid}
                              className="rounded bg-[#F1F5F9] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#0B2545] ring-1 ring-[#E2E8F0]"
                            >
                              {fid}
                            </span>
                          ))}
                        </div>

                        <h3 className="text-[14px] font-bold text-[#0F172A]">
                          {event.title}
                        </h3>
                        <p className="text-xs leading-relaxed text-[#334155]">
                          {event.subtitle}
                        </p>

                        {event.flags.length > 0 && !isGap && (
                          <div className="flex flex-wrap items-center gap-1.5 pt-1">
                            {event.flags.slice(0, 2).map((flag, i) => (
                              <span
                                key={i}
                                className="inline-flex items-center gap-1 rounded-md border border-[#FCD34D] bg-[#FFFBEB] px-2 py-0.5 text-[10.5px] font-semibold text-[#92400E]"
                              >
                                <AlertTriangle className="h-3 w-3 shrink-0 text-[#D97706]" />
                                {flag}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      {!isGap && event.fy !== 'Unknown' && (
                        <div className="shrink-0 rounded-md bg-[#F1F5F9] px-2 py-0.5 text-right font-mono text-[11px] font-semibold text-[#475569]">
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
          <div className="mt-6 flex justify-center">
            <button
              type="button"
              onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
              className="rounded-lg bg-[#0B2545] px-5 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#1D4ED8] cursor-pointer"
            >
              Show more ({filtered.length - visibleCount} remaining)
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
