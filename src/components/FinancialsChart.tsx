import { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  CartesianGrid,
  Cell,
  ComposedChart,
  ReferenceArea,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AlertTriangle, BarChart3, TrendingUp } from 'lucide-react';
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
    <div className="w-64 overflow-hidden rounded-xl border border-[#CBD5E1] bg-white text-xs shadow-xl">
      <div className="flex items-center justify-between bg-[#0B2545] px-3.5 py-2 text-white">
        <span className="font-bold">FY {d.fy}</span>
        {d.filingId && (
          <span className="rounded bg-white/15 px-1.5 py-0.5 font-mono text-[10px] text-sky-100">
            {d.filingId}
          </span>
        )}
      </div>

      <div className="p-3.5">
        {d.isMissing ? (
          <div className="text-[#92400E]">
            <div className="font-bold">No accounts filing on record</div>
            <p className="mt-1 text-[11px] leading-snug text-[#78350F]">
              Explicitly left blank rather than interpolated or assumed zero.
            </p>
          </div>
        ) : (
          <div className="space-y-1.5 tabular-nums">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-[#475569]">
                <span className="h-2.5 w-2.5 rounded-xs bg-gradient-to-br from-[#1D4ED8] to-[#38BDF8]" />
                Revenue
              </span>
              <span className="font-mono font-bold text-[#0F172A]">
                {formatInrCompact(d.revenue, unitMode)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-[#475569]">
                <span
                  className={`h-2.5 w-2.5 rounded-xs ${
                    (d.profit ?? 0) >= 0 ? 'bg-[#059669]' : 'bg-[#DC2626]'
                  }`}
                />
                Net Profit
              </span>
              <span
                className={`font-mono font-bold ${
                  (d.profit ?? 0) >= 0 ? 'text-[#047857]' : 'text-[#B91C1C]'
                }`}
              >
                {formatInrCompact(d.profit, unitMode)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#475569]">Net Margin</span>
              <span className="rounded bg-[#EEF2FF] px-1.5 py-0.5 font-mono font-semibold text-[#3730A3]">
                {d.margin !== null ? `${d.margin.toFixed(1)}%` : '—'}
              </span>
            </div>
            {d.yoy !== null && chartTab === 'revenue_profit' && (
              <div className="flex items-center justify-between">
                <span className="text-[#475569]">Revenue YoY</span>
                <span
                  className={`font-mono font-semibold ${
                    d.yoy >= 0 ? 'text-[#047857]' : 'text-[#B91C1C]'
                  }`}
                >
                  {formatSignedPct(d.yoy)}
                </span>
              </div>
            )}

            {d.hasRevision && (
              <div className="mt-2 rounded-md border border-[#A7F3D0] bg-[#ECFDF5] px-2.5 py-1.5 text-[11px] text-[#065F46]">
                Uses <strong>Revised</strong> filing {d.filingId} (superseded {d.supersededIds.join(', ')}).
              </div>
            )}

            {d.unitSuspectedMislabel && (
              <div className="mt-2 rounded-md border border-[#F59E0B]/60 bg-[#FFFBEB] px-2.5 py-1.5 text-[11px] text-[#92400E]">
                <div className="font-bold">Probable unit mislabel</div>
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
    <section className="card-elevated overflow-hidden rounded-2xl">
      <div className="flex flex-col gap-3 border-b border-[#E2E8F0] bg-gradient-to-r from-[#F8FAFF] via-white to-[#F0FDFA] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <h2 className="text-base font-bold text-[#0B2545]">
            Revenue & Profit Performance
          </h2>
          <p className="mt-0.5 text-xs text-[#64748B]">
            Standardized to Indian Rupees
            {dataViewMode === 'normalized' ? ' (probable unit mislabel scaled to crores)' : ' (literal reported units)'}
            {missingLabels.length > 0 ? ` · Missing gap: ${missingLabels.join(', ')}` : ''}
          </p>
        </div>

        <div
          className="inline-flex w-fit items-center rounded-lg border border-[#CBD5E1] bg-[#F1F5F9] p-0.5 text-xs"
          role="tablist"
          aria-label="Chart view"
        >
          <button
            type="button"
            role="tab"
            aria-selected={chartTab === 'revenue_profit'}
            onClick={() => setChartTab('revenue_profit')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 font-semibold transition-all cursor-pointer ${
              chartTab === 'revenue_profit'
                ? 'bg-gradient-to-r from-[#1D4ED8] to-[#0284C7] text-white shadow-xs'
                : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            <BarChart3 className="h-3.5 w-3.5" />
            Revenue & Profit
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={chartTab === 'margin'}
            onClick={() => setChartTab('margin')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 font-semibold transition-all cursor-pointer ${
              chartTab === 'margin'
                ? 'bg-gradient-to-r from-[#4F46E5] to-[#7C3AED] text-white shadow-xs'
                : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            <TrendingUp className="h-3.5 w-3.5" />
            Net Margin %
          </button>
        </div>
      </div>

      <div className="p-5 sm:p-6">
        {/* Legend */}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[11.5px] font-medium text-[#334155]">
          {chartTab === 'revenue_profit' ? (
            <>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-xs bg-gradient-to-b from-[#1D4ED8] to-[#38BDF8]" />
                Revenue
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-xs bg-gradient-to-b from-[#047857] to-[#34D399]" />
                Net Profit
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-xs bg-gradient-to-b from-[#DC2626] to-[#F87171]" />
                Net Loss
              </span>
            </>
          ) : (
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1 w-5 rounded-full bg-gradient-to-r from-[#4F46E5] to-[#0EA5E9]" />
              Net Profit Margin (%)
            </span>
          )}
          {flaggedFy && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFFBEB] px-2 py-0.5 text-[#92400E] ring-1 ring-[#FDE68A]">
              <span className="h-2.5 w-2.5 rounded-xs border border-dashed border-[#B45309] bg-[#F59E0B]" />
              Probable mislabel (FY {flaggedFy.fy})
            </span>
          )}
          {missingLabels.length > 0 && (
            <span className="inline-flex items-center gap-1.5 text-[#92400E]">
              <span className="hatched-gap inline-block h-2.5 w-4 rounded-xs border border-[#F59E0B]/60" />
              No filing gap
            </span>
          )}
        </div>

        {/* Chart Container */}
        <div className="mt-4 h-[310px] w-full sm:h-[360px]">
          <ResponsiveContainer width="100%" height="100%">
            {chartTab === 'revenue_profit' ? (
              <ComposedChart
                data={data}
                margin={{ top: 18, right: 12, left: 4, bottom: 4 }}
                barGap={5}
              >
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#1D4ED8" stopOpacity={1} />
                    <stop offset="100%" stopColor="#38BDF8" stopOpacity={0.85} />
                  </linearGradient>
                  <linearGradient id="amberGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#D97706" stopOpacity={1} />
                    <stop offset="100%" stopColor="#FBBF24" stopOpacity={0.85} />
                  </linearGradient>
                  <linearGradient id="profitGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#047857" stopOpacity={1} />
                    <stop offset="100%" stopColor="#34D399" stopOpacity={0.85} />
                  </linearGradient>
                  <linearGradient id="lossGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#F87171" stopOpacity={0.9} />
                    <stop offset="100%" stopColor="#B91C1C" stopOpacity={1} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: '#334155', fontWeight: 500 }}
                  tickLine={false}
                  axisLine={{ stroke: '#CBD5E1' }}
                  interval="preserveStartEnd"
                />
                <YAxis
                  tick={{ fontSize: 11, fill: '#475569' }}
                  tickLine={false}
                  axisLine={false}
                  width={64}
                  tickFormatter={(v: number) => formatAxisInr(v, unitMode)}
                />
                <ReferenceLine y={0} stroke="#64748B" strokeWidth={1.2} />
                {missingLabels.map((lbl) => (
                  <ReferenceArea
                    key={lbl}
                    x1={lbl}
                    x2={lbl}
                    fill="#FEF3C7"
                    fillOpacity={0.55}
                    stroke="#F59E0B"
                    strokeDasharray="4 3"
                    label={{
                      value: 'NO FILING',
                      position: 'insideTop',
                      fill: '#B45309',
                      fontSize: 9,
                      fontWeight: 700,
                    }}
                  />
                ))}
                <Tooltip
                  cursor={{ fill: 'rgba(37, 99, 235, 0.05)' }}
                  content={
                    <ChartTooltip
                      unitMode={unitMode}
                      dataViewMode={dataViewMode}
                      chartTab={chartTab}
                    />
                  }
                />
                <Bar
                  dataKey="revenue"
                  name="Revenue"
                  maxBarSize={42}
                  radius={[6, 6, 0, 0]}
                >
                  {data.map((entry, idx) => (
                    <Cell
                      key={`rev-${idx}`}
                      fill={
                        entry.unitSuspectedMislabel
                          ? 'url(#amberGrad)'
                          : 'url(#revGrad)'
                      }
                      stroke={entry.unitSuspectedMislabel ? '#92400E' : undefined}
                      strokeWidth={entry.unitSuspectedMislabel ? 1.8 : 0}
                      strokeDasharray={entry.unitSuspectedMislabel ? '4 2' : undefined}
                    />
                  ))}
                </Bar>
                <Bar
                  dataKey="profit"
                  name="Net Profit"
                  maxBarSize={26}
                  radius={[4, 4, 0, 0]}
                >
                  {data.map((entry, idx) => (
                    <Cell
                      key={`prof-${idx}`}
                      fill={(entry.profit ?? 0) >= 0 ? 'url(#profitGrad)' : 'url(#lossGrad)'}
                    />
                  ))}
                </Bar>
              </ComposedChart>
            ) : (
              <AreaChart
                data={data}
                margin={{ top: 18, right: 12, left: 4, bottom: 4 }}
              >
                <defs>
                  <linearGradient id="marginAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#4F46E5" stopOpacity={0.28} />
                    <stop offset="100%" stopColor="#0EA5E9" stopOpacity={0.03} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: '#334155', fontWeight: 500 }}
                  tickLine={false}
                  axisLine={{ stroke: '#CBD5E1' }}
                  interval="preserveStartEnd"
                />
                <YAxis
                  tick={{ fontSize: 11, fill: '#475569' }}
                  tickLine={false}
                  axisLine={false}
                  width={56}
                  tickFormatter={(v: number) => `${v.toFixed(0)}%`}
                />
                <ReferenceLine y={0} stroke="#DC2626" strokeDasharray="4 4" strokeWidth={1.2} />
                {missingLabels.map((lbl) => (
                  <ReferenceArea
                    key={lbl}
                    x1={lbl}
                    x2={lbl}
                    fill="#FEF3C7"
                    fillOpacity={0.55}
                    stroke="#F59E0B"
                    strokeDasharray="4 3"
                  />
                ))}
                <Tooltip
                  cursor={{ stroke: '#4F46E5', strokeDasharray: '4 4' }}
                  content={
                    <ChartTooltip
                      unitMode={unitMode}
                      dataViewMode={dataViewMode}
                      chartTab={chartTab}
                    />
                  }
                />
                <Area
                  type="monotone"
                  dataKey="margin"
                  name="Net Margin %"
                  stroke="#4F46E5"
                  strokeWidth={2.8}
                  fill="url(#marginAreaGrad)"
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
                        ? '#DC2626'
                        : '#059669';
                    return (
                      <circle
                        key={`dot-${payload.fy}`}
                        cx={cx}
                        cy={cy}
                        r={payload.unitSuspectedMislabel ? 6.5 : 5}
                        fill={color}
                        stroke="#FFFFFF"
                        strokeWidth={2.2}
                      />
                    );
                  }}
                />
              </AreaChart>
            )}
          </ResponsiveContainer>
        </div>

        {/* Inline note for flagged anomaly */}
        {flaggedFy && (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#F59E0B]/50 bg-gradient-to-r from-[#FFFBEB] to-[#FEF3C7]/60 px-3.5 py-2.5 text-xs leading-relaxed text-[#78350F]">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" />
            <span>
              <strong>FY {flaggedFy.fy} ({flaggedFy.filingId}):</strong>{' '}
              {dataViewMode === 'normalized'
                ? `Reported as ${flaggedFy.rawRevFormatted} (lakhs), but plotted as ${formatInrCompact(flaggedFy.correctedRevInr, 'crores')} (crores) based on neighboring scale and margin continuity.`
                : `Currently plotted literally as ${flaggedFy.rawRevFormatted}. Switch to "Normalized" in the top bar to view the probable crores scale (${formatInrCompact(flaggedFy.correctedRevInr, 'crores')}).`}
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
