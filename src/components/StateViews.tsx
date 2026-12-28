import { AlertOctagon, FileJson2, Inbox, RotateCcw } from 'lucide-react';
import type { ValidationIssue } from '../lib/pipeline/types';

interface EmptyStateProps {
  companyName: string;
  onLoadSample: () => void;
  onOpenInputDrawer: () => void;
}

export function EmptyState({ companyName, onLoadSample, onOpenInputDrawer }: EmptyStateProps) {
  return (
    <div className="mx-auto my-12 max-w-2xl rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center shadow-xs sm:p-12">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#F1F5F9] text-[#475569]">
        <Inbox className="h-6 w-6" />
      </div>
      <h1 className="mt-4 text-xl font-semibold text-[#0B2545]">
        No filings to tell a story yet
      </h1>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#64748B]">
        {companyName !== 'No dataset loaded' && companyName !== 'Empty Dataset'
          ? `"${companyName}" contains an empty filings array.`
          : 'The loaded dataset is empty.'}{' '}
        Upload or paste a company’s JSON filings to generate the year-by-year financial story and audit report.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={onLoadSample}
          className="inline-flex items-center gap-2 rounded-lg bg-[#0B2545] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#133863] cursor-pointer"
        >
          <RotateCcw className="h-4 w-4" />
          Load Tarangini sample
        </button>
        <button
          type="button"
          onClick={onOpenInputDrawer}
          className="inline-flex items-center gap-2 rounded-lg border border-[#CBD5E1] bg-white px-4 py-2 text-sm font-medium text-[#334155] transition-colors hover:bg-[#F8FAFC] cursor-pointer"
        >
          <FileJson2 className="h-4 w-4" />
          Paste or upload JSON
        </button>
      </div>
    </div>
  );
}

interface ErrorStateProps {
  errorMessage: string | null;
  validationIssues: ValidationIssue[];
  onLoadSample: () => void;
  onOpenInputDrawer: () => void;
}

export function ErrorState({
  errorMessage,
  validationIssues,
  onLoadSample,
  onOpenInputDrawer,
}: ErrorStateProps) {
  return (
    <div className="mx-auto my-12 max-w-2xl rounded-2xl border border-[#FECACA] bg-white p-6 shadow-xs sm:p-8">
      <div className="flex items-start gap-3.5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FEF2F2] text-[#B91C1C]">
          <AlertOctagon className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="text-lg font-semibold text-[#0F172A]">
            Could not read filings JSON
          </h1>
          <p className="mt-1 text-sm leading-relaxed text-[#475569]">
            {errorMessage ?? 'The provided input does not match the expected filings JSON format.'}
          </p>
        </div>
      </div>

      {validationIssues.length > 0 && (
        <div className="mt-5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
          <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#64748B]">
            Validation details
          </div>
          <ul className="space-y-1.5 text-xs text-[#334155]">
            {validationIssues.slice(0, 10).map((issue, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="mt-0.5 font-mono text-[11px] font-semibold text-[#B91C1C]">
                  {issue.path}
                </span>
                <span>{issue.message}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-5 rounded-xl border border-[#E2E8F0] bg-white p-4">
        <div className="mb-1.5 text-xs font-semibold text-[#334155]">Expected structure</div>
        <pre className="overflow-x-auto font-mono text-[11px] leading-relaxed text-[#475569]">
{`{
  "company": "Example Private Limited",
  "filings": [
    {
      "id": "S1001",
      "form": "Accounts",
      "filed": "2024-10-30",
      "financial_year": "2023-24",
      "unit": "lakhs",
      "revenue": 250.5,
      "profit": 22.1
    }
  ]
}`}
        </pre>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={onOpenInputDrawer}
          className="inline-flex items-center gap-2 rounded-lg bg-[#0B2545] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#133863] cursor-pointer"
        >
          <FileJson2 className="h-4 w-4" />
          Edit JSON input
        </button>
        <button
          type="button"
          onClick={onLoadSample}
          className="inline-flex items-center gap-2 rounded-lg border border-[#CBD5E1] bg-white px-4 py-2 text-sm font-medium text-[#334155] transition-colors hover:bg-[#F8FAFC] cursor-pointer"
        >
          <RotateCcw className="h-4 w-4" />
          Restore Tarangini sample
        </button>
      </div>
    </div>
  );
}
