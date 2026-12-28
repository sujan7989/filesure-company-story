import { useMemo, useState } from 'react';
import {
  Bar,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  ReferenceArea,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AlertTriangle } from 'lucide-react';
import { formatAxisInr, formatInrCompact, formatRawReportedValue, formatSignedPct } from '../lib/pipeline/units';
import type { DataViewMode, DisplayUnitMode, FinancialYearSummary } from '../lib/pipeline/types';

interface FinancialsChartProps {
  financialYears: FinancialYearSummary[];
  unitMode: DisplayUnitMode;
  dataViewMode: DataViewMode;
}

interface ChartDatum {
  fy: string;
  label: string;
  revenue: number | null;
  profit: number | null;
  margin: number | null;
  yoy: number | null;
  isMissing: boolean;
  unitSuspectedMislabel: boolean;
  hasRevision: boolean;
  filingId: string | null;
  supersededIds: string[];
  rawRevFormatted: string;
  rawProfFormatted: string;
  correctedRevInr: number | null;
  literalRevInr: number | null;
}

type ChartViewTab = 'revenue_profit' | 'margin';

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: ChartDatum }>;
  unitMode: DisplayUnitMode;
  dataViewMode: DataViewMode;
  chartTab: ChartViewTab;
}

function ChartTooltip({ active, payload, unitMode, dataViewMode, chartTab }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const d = payload[0].payload;

  return (
    <div className="w-64 rounded-xl border border-[#CBD5E1] bg-white p-3.5 text-xs shadow-lg">
      <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2">
        <span className="font-semibold text-[#0B2545]">FY {d.fy}</span>
        {d.filingId && (
          <span className="rounded bg-[#F1F5F9] px-1.5 py-0.5 font-mono text-[10px] text-[#475569]">
            {d.filingId}
          </span>
        )}
      </div>

      {d.isMissing ? (
        <div className="pt-2.5 text-[#92400E]">
          <div className="font-semibold">No accounts filing on record</div>
          <p className="mt-1 text-[11px] leading-snug text-[#78350F]">
            Explicitly left blank rather than interpolated or assumed to be zero.
          </p>
        </div>
      ) : (
        <div className="mt-2.5 space-y-1.5 tabular-nums">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-[#64748B]">
              <span className="h-2 w-2 rounded-xs bg-[#1D4ED8]" />
              Revenue
            </span>
            <span className="font-mono font-semibold text-[#0F172A]">
              {formatInrCompact(d.revenue, unitMode)}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-[#64748B]">
              <span
                className={`h-2 w-2 rounded-xs ${
                  (d.profit ?? 0) >= 0 ? 'bg-[#047857]' : 'bg-[#B91C1C]'
                }`}
              />
              Net Profit
            </span>
            <span
              className={`font-mono font-semibold ${
                (d.profit ?? 0) >= 0 ? 'text-[#047857]' : 'text-[#B91C1C]'
              }`}
            >
              {formatInrCompact(d.profit, unitMode)}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[#64748B]">Net Margin</span>
            <span className="font-mono font-medium text-[#334155]">
              {d.margin !== null ? `${d.margin.toFixed(1)}%` : '—'}
            </span>
          </div>
          {d.yoy !== null && chartTab === 'revenue_profit' && (
            <div className="flex items-center justify-between">
              <span className="text-[#64748B]">Revenue YoY</span>
              <span
                className={`font-mono font-medium ${
                  d.yoy >= 0 ? 'text-[#047857]' : 'text-[#B91C1C]'
                }`}
              >
                {formatSignedPct(d.yoy)}
              </span>
            </div>
          )}

          {d.hasRevision && (
            <div className="mt-2 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-1.5 text-[11px] text-[#475569]">
              Using <strong>Revised</strong> filing {d.filingId} (superseded {d.supersededIds.join(', ')}).
            </div>
          )}

          {d.unitSuspectedMislabel && (
            <div className="mt-2 rounded-md border border-[#F59E0B]/40 bg-[#FFFBEB] px-2 py-1.5 text-[11px] text-[#92400E]">
              <div className="font-semibold">Probable unit mislabel</div>
              <div className="mt-0.5">
                Reported: {d.rawRevFormatted} / {d.rawProfFormatted}
              </div>
              {dataViewMode === 'normalized' ? (
                <div>Scaled ×100 to crores for continuity.</div>
              ) : (
                <div>Probable value: {formatInrCompact(d.correctedRevInr, 'crores')}</div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function FinancialsChart({
  financialYears,
  unitMode,
  dataViewMode,
}: FinancialsChartProps) {
  const [chartTab, setChartTab] = useState<ChartViewTab>('revenue_profit');

  const data: ChartDatum[] = useMemo(() => {
    return financialYears.map((y) => {
      const revenue = dataViewMode === 'normalized' ? y.revenueInrCorrected : y.revenueInrLiteral;
      const profit = dataViewMode === 'normalized' ? y.profitInrCorrected : y.profitInrLiteral;
      const margin = dataViewMode === 'normalized' ? y.marginCorrected : y.marginLiteral;
      const yoy = dataViewMode === 'normalized' ? y.yoyRevenueCorrected : y.yoyRevenueLiteral;

      return {
        fy: y.fy,
        label: `FY${y.fy.slice(2, 4)}–${y.fy.slice(5)}`,
        revenue: y.isMissingAccounts ? null : revenue,
        profit: y.isMissingAccounts ? null : profit,
        margin: y.isMissingAccounts ? null : margin,
        yoy,
        isMissing: y.isMissingAccounts,
        unitSuspectedMislabel: y.unitSuspectedMislabel,
        hasRevision: y.hasRevision,
        filingId: y.accountsFiling?.id ?? null,
        supersededIds: y.supersededAccounts.map((s) => s.id),
        rawRevFormatted: formatRawReportedValue(
          y.accountsFiling?.rawRevenue ?? null,
          y.accountsFiling?.rawUnit ?? null
        ),
        rawProfFormatted: formatRawReportedValue(
          y.accountsFiling?.rawProfit ?? null,
          y.accountsFiling?.rawUnit ?? null
        ),
        correctedRevInr: y.revenueInrCorrected,
        literalRevInr: y.revenueInrLiteral,
      };
    });
  }, [financialYears, dataViewMode]);

  const missingLabels = data.filter((d) => d.isMissing).map((d) => d.label);
  const flaggedFy = data.find((d) => d.unitSuspectedMislabel);
  const hasAnyFinancials = data.some((d) => !d.isMissing);

  if (!hasAnyFinancials) return null;

  return (
    <section className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-[#0B2545]">
            Revenue & Profit Performance
          </h2>
          <p className="mt-0.5 text-xs text-[#64748B]">
            All figures standardized to Indian Rupees
            {dataViewMode === 'normalized' ? ' (probable unit mislabel scaled for continuity)' : ' (literal reported units)'}
            {missingLabels.length > 0 ? ` · Gap shown for ${missingLabels.join(', ')}` : ''}
          </p>
        </div>

        <div
          className="inline-flex w-fit items-center rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-0.5 text-xs"
          role="tablist"
          aria-label="Chart view"
        >
          <button
            type="button"
            role="tab"
            aria-selected={chartTab === 'revenue_profit'}
            onClick={() => setChartTab('revenue_profit')}
            className={`rounded-md px-3 py-1.5 font-medium transition-colors cursor-pointer ${
              chartTab === 'revenue_profit'
                ? 'bg-white text-[#0B2545] shadow-xs ring-1 ring-[#E2E8F0]'
                : 'text-[#64748B] hover:text-[#0F172A]'
            }`}
          >
            Revenue & Profit
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={chartTab === 'margin'}
            onClick={() => setChartTab('margin')}
            className={`rounded-md px-3 py-1.5 font-medium transition-colors cursor-pointer ${
              chartTab === 'margin'
                ? 'bg-white text-[#0B2545] shadow-xs ring-1 ring-[#E2E8F0]'
                : 'text-[#64748B] hover:text-[#0F172A]'
            }`}
          >
            Net Margin %
          </button>
        </div>
      </div>

      {/* Legend */}
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-[#475569]">
        {chartTab === 'revenue_profit' ? (
          <>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-[#1D4ED8]" />
              Revenue
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-[#047857]" />
              Net Profit
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-[#B91C1C]" />
              Net Loss
            </span>
          </>
        ) : (
          <span className="inline-flex items-center gap-1.5">
            <span className="h-0.5 w-4 bg-[#0B2545]" />
            Net Profit Margin (%)
          </span>
        )}
        {flaggedFy && (
          <span className="inline-flex items-center gap-1.5 text-[#92400E]">
            <span className="h-2.5 w-2.5 rounded-xs border border-dashed border-[#B45309] bg-[#F59E0B]/70" />
            Probable unit mislabel (FY {flaggedFy.fy})
          </span>
        )}
        {missingLabels.length > 0 && (
          <span className="inline-flex items-center gap-1.5 text-[#64748B]">
            <span className="hatched-gap inline-block h-2.5 w-4 rounded-xs border border-[#CBD5E1]" />
            No filing
          </span>
        )}
      </div>

      {/* Chart Container */}
      <div className="mt-4 h-[300px] w-full sm:h-[340px]">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={data}
            margin={{ top: 14, right: 12, left: 4, bottom: 4 }}
            barGap={4}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 11, fill: '#475569' }}
              tickLine={false}
              axisLine={{ stroke: '#CBD5E1' }}
              interval="preserveStartEnd"
            />
            <YAxis
              tick={{ fontSize: 11, fill: '#64748B' }}
              tickLine={false}
              axisLine={false}
              width={62}
              tickFormatter={(v: number) =>
                chartTab === 'margin' ? `${v.toFixed(0)}%` : formatAxisInr(v, unitMode)
              }
            />
            <ReferenceLine y={0} stroke="#94A3B8" strokeWidth={1} />
            {missingLabels.map((lbl) => (
              <ReferenceArea
                key={lbl}
                x1={lbl}
                x2={lbl}
                fill="#F1F5F9"
                fillOpacity={0.9}
                stroke="#CBD5E1"
                strokeDasharray="3 3"
              />
            ))}
            <Tooltip
              cursor={{ fill: '#F8FAFC' }}
              content={
                <ChartTooltip
                  unitMode={unitMode}
                  dataViewMode={dataViewMode}
                  chartTab={chartTab}
                />
              }
            />

            {chartTab === 'revenue_profit' ? (
              <>
                <Bar
                  dataKey="revenue"
                  name="Revenue"
                  maxBarSize={38}
                  radius={[4, 4, 0, 0]}
                >
                  {data.map((entry, idx) => (
                    <Cell
                      key={`rev-${idx}`}
                      fill={
                        entry.unitSuspectedMislabel
                          ? '#D97706'
                          : '#1D4ED8'
                      }
                      fillOpacity={entry.unitSuspectedMislabel ? 0.85 : 0.92}
                      stroke={entry.unitSuspectedMislabel ? '#92400E' : undefined}
                      strokeWidth={entry.unitSuspectedMislabel ? 1.5 : 0}
                      strokeDasharray={entry.unitSuspectedMislabel ? '4 2' : undefined}
                    />
                  ))}
                </Bar>
                <Bar
                  dataKey="profit"
                  name="Net Profit"
                  maxBarSize={24}
                  radius={[3, 3, 0, 0]}
                >
                  {data.map((entry, idx) => (
                    <Cell
                      key={`prof-${idx}`}
                      fill={(entry.profit ?? 0) >= 0 ? '#047857' : '#B91C1C'}
                    />
                  ))}
                </Bar>
              </>
            ) : (
              <Line
                type="monotone"
                dataKey="margin"
                name="Net Margin %"
                stroke="#0B2545"
                strokeWidth={2.5}
                connectNulls={false}
                dot={(props) => {
                  const { cx, cy, payload } = props as {
                    cx?: number;
                    cy?: number;
                    payload?: ChartDatum;
                  };
                  if (cx === undefined || cy === undefined || !payload || payload.margin === null) {
                    return <g key={`empty-${cx}`} />;
                  }
                  const color = payload.unitSuspectedMislabel
                    ? '#D97706'
                    : payload.margin < 0
                      ? '#B91C1C'
                      : '#047857';
                  return (
                    <circle
                      key={`dot-${payload.fy}`}
                      cx={cx}
                      cy={cy}
                      r={payload.unitSuspectedMislabel ? 5.5 : 4}
                      fill={color}
                      stroke="#FFFFFF"
                      strokeWidth={2}
                    />
                  );
                }}
              />
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Inline note for flagged anomaly */}
      {flaggedFy && (
        <div className="mt-3 flex items-start gap-2 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] px-3 py-2 text-[11px] leading-relaxed text-[#92400E]">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B45309]" />
          <span>
            <strong>FY {flaggedFy.fy} ({flaggedFy.filingId}):</strong>{' '}
            {dataViewMode === 'normalized'
              ? `Reported as ${flaggedFy.rawRevFormatted} (lakhs), but plotted as ${formatInrCompact(flaggedFy.correctedRevInr, 'crores')} (crores) based on neighboring scale and margin continuity.`
              : `Currently plotted literally as ${flaggedFy.rawRevFormatted}. Switch to "Normalized" in the top bar to compare against the probable crores scale (${formatInrCompact(flaggedFy.correctedRevInr, 'crores')}).`}
          </span>
        </div>
      )}
    </section>
  );
}
