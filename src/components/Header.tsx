import { FileJson2, RefreshCw } from 'lucide-react';
import type { DataViewMode, DisplayUnitMode } from '../lib/pipeline/types';

interface HeaderProps {
  unitMode: DisplayUnitMode;
  onUnitModeChange: (mode: DisplayUnitMode) => void;
  dataViewMode: DataViewMode;
  onDataViewModeChange: (mode: DataViewMode) => void;
  hasUnitAnomaly: boolean;
  onOpenInputDrawer: () => void;
  onResetDefault: () => void;
  isCustomDataset: boolean;
}

export function Header({
  unitMode,
  onUnitModeChange,
  dataViewMode,
  onDataViewModeChange,
  hasUnitAnomaly,
  onOpenInputDrawer,
  onResetDefault,
  isCustomDataset,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#D5DFEC] bg-white/95 shadow-[0_1px_6px_rgba(11,37,69,0.05)] backdrop-blur supports-[backdrop-filter]:bg-white/88">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand Wordmark */}
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#0B2545] via-[#1D4ED8] to-[#0EA5E9] text-white shadow-sm ring-1 ring-white/20">
            <svg
              width="19"
              height="19"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path
                d="M5 4.5C5 3.67157 5.67157 3 6.5 3H14.5L19 7.5V19.5C19 20.3284 18.3284 21 17.5 21H6.5C5.67157 21 5 20.3284 5 19.5V4.5Z"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinejoin="round"
              />
              <path
                d="M8.5 11.5H15.5M8.5 15.5H12.5"
                stroke="#BAE6FD"
                strokeWidth="1.9"
                strokeLinecap="round"
              />
              <circle cx="15.5" cy="15.5" r="1.7" fill="#34D399" />
            </svg>
          </div>
          <div className="flex items-center gap-2.5">
            <span className="text-[16px] font-bold tracking-tight text-[#0B2545]">
              FileSure
            </span>
            <span className="hidden rounded-full bg-[#EFF6FF] px-2.5 py-0.5 text-[11px] font-semibold text-[#1D4ED8] ring-1 ring-[#BFDBFE] sm:inline-block">
              Company Story
            </span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
          {/* Unit toggle */}
          <div
            className="inline-flex items-center rounded-lg border border-[#CBD5E1] bg-[#F1F5F9] p-0.5 text-xs"
            role="group"
            aria-label="Currency display unit"
          >
            {([
              { key: 'auto', label: 'Auto' },
              { key: 'crores', label: '₹ Cr' },
              { key: 'lakhs', label: '₹ L' },
            ] as const).map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => onUnitModeChange(opt.key)}
                className={`rounded-md px-2.5 py-1 font-semibold transition-all cursor-pointer ${
                  unitMode === opt.key
                    ? 'bg-white text-[#1D4ED8] shadow-xs ring-1 ring-[#BFDBFE]'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Data interpretation mode toggle */}
          {hasUnitAnomaly && (
            <div
              className="inline-flex items-center rounded-lg border border-[#CBD5E1] bg-[#F1F5F9] p-0.5 text-xs"
              role="group"
              aria-label="Data interpretation mode"
            >
              <button
                type="button"
                onClick={() => onDataViewModeChange('normalized')}
                className={`rounded-md px-2.5 py-1 font-semibold transition-all cursor-pointer ${
                  dataViewMode === 'normalized'
                    ? 'bg-gradient-to-r from-[#0B2545] to-[#1D4ED8] text-white shadow-xs'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
                title="Applies heuristic unit correction for flagged anomalies (recommended)"
              >
                Normalized
              </button>
              <button
                type="button"
                onClick={() => onDataViewModeChange('as_filed')}
                className={`rounded-md px-2.5 py-1 font-semibold transition-all cursor-pointer ${
                  dataViewMode === 'as_filed'
                    ? 'bg-gradient-to-r from-[#B45309] to-[#D97706] text-white shadow-xs'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
                title="Displays literal figures strictly as stated in the raw JSON filing"
              >
                As Filed
              </button>
            </div>
          )}

          {isCustomDataset && (
            <button
              type="button"
              onClick={onResetDefault}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#334155] transition-colors hover:bg-[#F8FAFC] cursor-pointer"
              title="Return to Tarangini Packaging sample"
            >
              <RefreshCw className="h-3.5 w-3.5 text-[#1D4ED8]" />
              <span className="hidden md:inline">Reset sample</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenInputDrawer}
            className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#1D4ED8] to-[#0284C7] px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition-all hover:from-[#1E40AF] hover:to-[#0369A1] cursor-pointer"
          >
            <FileJson2 className="h-3.5 w-3.5" />
            <span>Load JSON</span>
          </button>
        </div>
      </div>
    </header>
  );
}
