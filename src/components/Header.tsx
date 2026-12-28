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
    <header className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand Wordmark */}
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0B2545] text-white shadow-xs">
            <svg
              width="18"
              height="18"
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
                stroke="#93C5FD"
                strokeWidth="1.9"
                strokeLinecap="round"
              />
              <circle cx="15.5" cy="15.5" r="1.5" fill="#34D399" />
            </svg>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-[15px] font-bold tracking-tight text-[#0B2545]">
              FileSure
            </span>
            <span className="hidden h-3.5 w-px bg-[#CBD5E1] sm:inline-block" aria-hidden="true" />
            <span className="hidden text-xs font-medium text-[#64748B] sm:inline-block">
              Company Story
            </span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
          {/* Unit toggle */}
          <div
            className="inline-flex items-center rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-0.5 text-xs"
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
                className={`rounded-md px-2.5 py-1 font-medium transition-colors cursor-pointer ${
                  unitMode === opt.key
                    ? 'bg-white text-[#0B2545] shadow-xs ring-1 ring-[#E2E8F0]'
                    : 'text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Data interpretation mode toggle */}
          {hasUnitAnomaly && (
            <div
              className="inline-flex items-center rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-0.5 text-xs"
              role="group"
              aria-label="Data interpretation mode"
            >
              <button
                type="button"
                onClick={() => onDataViewModeChange('normalized')}
                className={`rounded-md px-2.5 py-1 font-medium transition-colors cursor-pointer ${
                  dataViewMode === 'normalized'
                    ? 'bg-[#0B2545] text-white shadow-xs'
                    : 'text-[#64748B] hover:text-[#0F172A]'
                }`}
                title="Applies heuristic unit correction for flagged anomalies (recommended)"
              >
                Normalized
              </button>
              <button
                type="button"
                onClick={() => onDataViewModeChange('as_filed')}
                className={`rounded-md px-2.5 py-1 font-medium transition-colors cursor-pointer ${
                  dataViewMode === 'as_filed'
                    ? 'bg-[#B45309] text-white shadow-xs'
                    : 'text-[#64748B] hover:text-[#0F172A]'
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
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs font-medium text-[#334155] transition-colors hover:bg-[#F8FAFC] cursor-pointer"
              title="Return to Tarangini Packaging sample"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Reset sample</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenInputDrawer}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#0B2545]/15 bg-[#0B2545] px-3 py-1.5 text-xs font-medium text-white shadow-xs transition-colors hover:bg-[#133863] cursor-pointer"
          >
            <FileJson2 className="h-3.5 w-3.5" />
            <span>Load JSON</span>
          </button>
        </div>
      </div>
    </header>
  );
}
