import { useEffect, useRef, useState } from 'react';
import { Upload, X } from 'lucide-react';
import { DATASET_PRESETS, type PresetKey } from '../data/presets';

interface DataInputDrawerProps {
  open: boolean;
  onClose: () => void;
  currentRawJson: string;
  onApplyJson: (raw: string, label?: string) => void;
}

export function DataInputDrawer({
  open,
  onClose,
  currentRawJson,
  onApplyJson,
}: DataInputDrawerProps) {
  const [draft, setDraft] = useState(currentRawJson);
  const [isDragging, setIsDragging] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setDraft(currentRawJson);
      setFileError(null);
    }
  }, [open, currentRawJson]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleFile = (file: File) => {
    setFileError(null);
    if (!file.name.toLowerCase().endsWith('.json') && file.type && !file.type.includes('json')) {
      setFileError('Please select a .json file containing company filings.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      setDraft(text);
      onApplyJson(text, file.name);
      onClose();
    };
    reader.onerror = () => setFileError('Could not read the selected file.');
    reader.readAsText(file);
  };

  const applyPreset = (key: PresetKey) => {
    const preset = DATASET_PRESETS[key];
    const json = preset.getJson();
    setDraft(json);
    onApplyJson(json, key === 'tarangini' ? undefined : preset.label);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Load filings JSON"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#0B2545]/35 backdrop-blur-[1px]"
        onClick={onClose}
      />

      {/* Panel */}
      <div className="relative z-10 flex h-full w-full max-w-xl flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-4">
          <div>
            <h2 className="text-base font-semibold text-[#0B2545]">Load Filings JSON</h2>
            <p className="text-xs text-[#64748B]">
              Paste data, upload a `.json` file, or test an edge-case preset
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#64748B] transition-colors hover:bg-[#F1F5F9] hover:text-[#0F172A] cursor-pointer"
            aria-label="Close panel"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          {/* Quick Presets */}
          <div>
            <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#64748B]">
              Quick Test Datasets
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {(Object.keys(DATASET_PRESETS) as PresetKey[]).map((key) => {
                const preset = DATASET_PRESETS[key];
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => applyPreset(key)}
                    className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-left transition-colors hover:border-[#1D4ED8]/50 hover:bg-[#EFF6FF]/40 cursor-pointer"
                  >
                    <div className="text-xs font-semibold text-[#0B2545]">
                      {preset.label}
                    </div>
                    <div className="mt-0.5 text-[11px] text-[#64748B]">
                      {preset.description}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Drag & Drop File Upload */}
          <div>
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                const file = e.dataTransfer.files?.[0];
                if (file) handleFile(file);
              }}
              onClick={() => fileInputRef.current?.click()}
              className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-5 text-center transition-colors ${
                isDragging
                  ? 'border-[#1D4ED8] bg-[#EFF6FF]'
                  : 'border-[#CBD5E1] bg-[#F8FAFC] hover:border-[#94A3B8]'
              }`}
            >
              <Upload className="h-5 w-5 text-[#475569]" />
              <div className="mt-1.5 text-xs font-medium text-[#0F172A]">
                Drop a filings `.json` file here, or click to browse
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFile(file);
                }}
              />
            </div>
            {fileError && (
              <p className="mt-1.5 text-xs text-[#B91C1C]">{fileError}</p>
            )}
          </div>

          {/* Raw JSON Editor */}
          <div className="flex flex-col">
            <label
              htmlFor="raw-json-editor"
              className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-[#64748B]"
            >
              Raw JSON Payload
            </label>
            <textarea
              id="raw-json-editor"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              spellCheck={false}
              rows={13}
              placeholder='Paste JSON here: { "company": "...", "filings": [...] }'
              className="w-full rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] p-3 font-mono text-[11.5px] leading-relaxed text-[#0F172A] focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-[#E2E8F0] bg-[#F8FAFC] px-5 py-3.5">
          <button
            type="button"
            onClick={() => setDraft('')}
            className="rounded-lg px-3 py-1.5 text-xs font-medium text-[#64748B] hover:text-[#0F172A] cursor-pointer"
          >
            Clear
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-1.5 text-xs font-medium text-[#334155] hover:bg-[#F1F5F9] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                onApplyJson(draft, 'Custom JSON');
                onClose();
              }}
              className="rounded-lg bg-[#0B2545] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#133863] cursor-pointer"
            >
              Analyze Filings
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
