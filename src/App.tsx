import { useMemo, useState } from 'react';
import taranginiData from './data/tarangini.json';
import { analyzeFilings } from './lib/pipeline/analyze';
import type { DataViewMode, DisplayUnitMode } from './lib/pipeline/types';
import { AuditTrailSection } from './components/AuditTrailSection';
import { CorporateSnapshot } from './components/CorporateSnapshot';
import { DataInputDrawer } from './components/DataInputDrawer';
import { ExecutiveBrief } from './components/ExecutiveBrief';
import { FinancialsChart } from './components/FinancialsChart';
import { Header } from './components/Header';
import { LedgerTable } from './components/LedgerTable';
import { EmptyState, ErrorState } from './components/StateViews';
import { TimelineSection } from './components/TimelineSection';

const DEFAULT_JSON = JSON.stringify(taranginiData, null, 2);

export function App() {
  const [rawJson, setRawJson] = useState<string>(DEFAULT_JSON);
  const [isCustomDataset, setIsCustomDataset] = useState(false);
  const [unitMode, setUnitMode] = useState<DisplayUnitMode>('auto');
  const [dataViewMode, setDataViewMode] = useState<DataViewMode>('normalized');
  const [drawerOpen, setDrawerOpen] = useState(false);

  const result = useMemo(() => analyzeFilings(rawJson), [rawJson]);
  const hasUnitAnomaly = result.financialYears.some((y) => y.unitSuspectedMislabel);
  const effectiveViewMode: DataViewMode = hasUnitAnomaly ? dataViewMode : 'normalized';

  const handleApplyJson = (nextJson: string, label?: string) => {
    setRawJson(nextJson);
    setIsCustomDataset(Boolean(label));
    setDataViewMode('normalized');
  };

  const handleResetDefault = () => {
    setRawJson(DEFAULT_JSON);
    setIsCustomDataset(false);
    setDataViewMode('normalized');
  };

  const handleJumpToAudit = () => {
    document.getElementById('audit-trail')?.scrollIntoView({ behavior: 'smooth' });
  };

  const activeMetrics =
    effectiveViewMode === 'normalized' ? result.metrics.normalized : result.metrics.as_filed;
  const activeNarrative =
    effectiveViewMode === 'normalized' ? result.narrative.normalized : result.narrative.as_filed;

  return (
    <div className="min-h-screen bg-[#F6F8FB] text-[#0F172A]">
      <Header
        unitMode={unitMode}
        onUnitModeChange={setUnitMode}
        dataViewMode={effectiveViewMode}
        onDataViewModeChange={setDataViewMode}
        hasUnitAnomaly={hasUnitAnomaly}
        onOpenInputDrawer={() => setDrawerOpen(true)}
        onResetDefault={handleResetDefault}
        isCustomDataset={isCustomDataset}
      />

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {result.status === 'empty' && (
          <EmptyState
            companyName={result.companyName}
            onLoadSample={handleResetDefault}
            onOpenInputDrawer={() => setDrawerOpen(true)}
          />
        )}

        {result.status === 'error' && (
          <ErrorState
            errorMessage={result.errorMessage}
            validationIssues={result.validationIssues}
            onLoadSample={handleResetDefault}
            onOpenInputDrawer={() => setDrawerOpen(true)}
          />
        )}

        {result.status === 'ok' && (
          <>
            <ExecutiveBrief
              companyName={result.companyName}
              disclaimerNote={result.disclaimerNote}
              metrics={activeMetrics}
              narrative={activeNarrative}
              financialYears={result.financialYears}
              unitMode={unitMode}
              dataViewMode={effectiveViewMode}
              onJumpToAudit={handleJumpToAudit}
            />

            <FinancialsChart
              financialYears={result.financialYears}
              unitMode={unitMode}
              dataViewMode={effectiveViewMode}
            />

            <CorporateSnapshot
              directors={result.directors}
              loans={result.loans}
              metrics={activeMetrics}
              financialYears={result.financialYears}
              unitMode={unitMode}
            />

            <AuditTrailSection issues={result.auditIssues} />

            <TimelineSection events={result.timeline} />

            <LedgerTable result={result} unitMode={unitMode} />
          </>
        )}
      </main>

      <footer className="mt-8 border-t border-[#E2E8F0] bg-white">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-2 px-4 py-5 text-xs text-[#64748B] sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div>
            <span className="font-semibold text-[#0B2545]">FileSure</span> · Corporate filings normalized client-side with zero external transmission.
          </div>
          <div className="text-[11px] text-[#94A3B8]">
            Indian Financial Year (Apr–Mar) · INR / Lakhs / Crores
          </div>
        </div>
      </footer>

      <DataInputDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        currentRawJson={rawJson}
        onApplyJson={handleApplyJson}
      />
    </div>
  );
}

export default App;
