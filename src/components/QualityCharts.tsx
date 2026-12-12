import React, { useRef, useState } from 'react';
import { Camera } from 'lucide-react';
import { BatchPerformance, CategorySummary } from '../types/quality';
import { WeeklyTrendPoint } from '../utils/analytics';

export function exportSvgToPng(svgEl: SVGSVGElement | null, filename: string) {
  if (!svgEl) return;
  const serializer = new XMLSerializer();
  const clone = svgEl.cloneNode(true) as SVGSVGElement;
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');

  const rect = svgEl.getBoundingClientRect();
  const width = Math.max(800, Math.round(rect.width * 2));
  const height = Math.max(400, Math.round(rect.height * 2));
  clone.setAttribute('width', String(width));
  clone.setAttribute('height', String(height));

  const svgStr = serializer.serializeToString(clone);
  const blob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const img = new Image();
  img.onload = () => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0, width, height);
      const pngUrl = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = pngUrl;
      a.download = filename;
      a.click();
    }
    URL.revokeObjectURL(url);
  };
  img.src = url;
}

interface ParetoChartProps {
  data: CategorySummary[];
  activeCategory: string;
  onSelectCategory: (cat: string) => void;
}

export const ParetoChart: React.FC<ParetoChartProps> = ({
  data,
  activeCategory,
  onSelectCategory,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const width = 620;
  const height = 290;
  const pad = { top: 24, right: 48, bottom: 44, left: 48 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const maxUnits = Math.max(10, ...data.map((d) => d.rejectedUnits));
  const yMax = Math.ceil(maxUnits / 20) * 20;

  const barStep = data.length > 0 ? plotW / data.length : plotW;
  const barWidth = Math.min(54, barStep * 0.56);

  const linePoints = data
    .map((d, i) => {
      const cx = pad.left + i * barStep + barStep / 2;
      const cy = pad.top + plotH - (d.cumulativePct / 100) * plotH;
      return `${cx},${cy}`;
    })
    .join(' ');

  const y80 = pad.top + plotH - 0.8 * plotH;

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-5 flex flex-col justify-between h-full">
      <div className="flex items-start justify-between gap-4 mb-3">
        <div>
          <h3 className="text-base font-semibold text-slate-900">
            Pareto Defect Distribution
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Rejected units by category and cumulative share · Click bar to filter
          </p>
        </div>
        <button
          type="button"
          onClick={() => exportSvgToPng(svgRef.current, 'pareto_defect_chart.png')}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 border border-slate-200 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          title="Save chart as PNG screenshot"
        >
          <Camera className="w-3.5 h-3.5" />
          PNG
        </button>
      </div>

      <div className="relative w-full">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto overflow-visible"
          role="img"
          aria-label="Pareto chart of rejected units by defect category"
        >
          {/* Horizontal gridlines */}
          {[0, 0.25, 0.5, 0.75, 1].map((t) => {
            const y = pad.top + plotH - t * plotH;
            const val = Math.round(t * yMax);
            const pct = Math.round(t * 100);
            return (
              <g key={t}>
                <line
                  x1={pad.left}
                  y1={y}
                  x2={width - pad.right}
                  y2={y}
                  stroke="#E2E8F0"
                  strokeWidth={1}
                />
                <text
                  x={pad.left - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-slate-500 text-[10px] font-mono tabular-nums"
                >
                  {val}
                </text>
                <text
                  x={width - pad.right + 8}
                  y={y + 4}
                  textAnchor="start"
                  className="fill-slate-500 text-[10px] font-mono tabular-nums"
                >
                  {pct}%
                </text>
              </g>
            );
          })}

          {/* 80% Pareto threshold line */}
          <line
            x1={pad.left}
            y1={y80}
            x2={width - pad.right}
            y2={y80}
            stroke="#D97706"
            strokeWidth={1}
            strokeDasharray="4 4"
          />
          <text
            x={width - pad.right - 4}
            y={y80 - 5}
            textAnchor="end"
            className="fill-amber-700 text-[10px] font-medium"
          >
            80% Threshold
          </text>

          {/* Bars */}
          {data.map((d, i) => {
            const barH = yMax > 0 ? (d.rejectedUnits / yMax) * plotH : 0;
            const x = pad.left + i * barStep + (barStep - barWidth) / 2;
            const y = pad.top + plotH - barH;
            const isSelected = activeCategory === d.category;
            const isHovered = hoveredIdx === i;

            return (
              <g
                key={d.category}
                className="cursor-pointer"
                onMouseEnter={() => setHoveredIdx(i)}
                onMouseLeave={() => setHoveredIdx(null)}
                onClick={() =>
                  onSelectCategory(activeCategory === d.category ? 'All' : d.category)
                }
              >
                <rect
                  x={x}
                  y={y}
                  width={barWidth}
                  height={Math.max(2, barH)}
                  rx={3}
                  fill={isSelected ? '#1E3A8A' : isHovered ? '#2563EB' : '#1D4ED8'}
                  opacity={
                    activeCategory !== 'All' && !isSelected ? 0.35 : 0.92
                  }
                />
                <text
                  x={x + barWidth / 2}
                  y={Math.max(pad.top + 10, y - 6)}
                  textAnchor="middle"
                  className="fill-slate-800 text-[11px] font-mono font-medium tabular-nums"
                >
                  {d.rejectedUnits}
                </text>
                <text
                  x={x + barWidth / 2}
                  y={height - 20}
                  textAnchor="middle"
                  className="fill-slate-700 text-[11px] font-medium"
                >
                  {d.category}
                </text>
                <text
                  x={x + barWidth / 2}
                  y={height - 6}
                  textAnchor="middle"
                  className="fill-slate-500 text-[10px] font-mono tabular-nums"
                >
                  {d.sharePct.toFixed(1)}%
                </text>
              </g>
            );
          })}

          {/* Cumulative line */}
          {data.length > 1 && (
            <polyline
              fill="none"
              stroke="#0F172A"
              strokeWidth={2}
              points={linePoints}
            />
          )}
          {data.map((d, i) => {
            const cx = pad.left + i * barStep + barStep / 2;
            const cy = pad.top + plotH - (d.cumulativePct / 100) * plotH;
            return (
              <g key={`pt-${d.category}`}>
                <circle
                  cx={cx}
                  cy={cy}
                  r={4}
                  fill="#FFFFFF"
                  stroke="#0F172A"
                  strokeWidth={2}
                />
                {hoveredIdx === i && (
                  <g>
                    <rect
                      x={Math.min(width - 155, Math.max(pad.left, cx - 72))}
                      y={Math.max(4, cy - 42)}
                      width={144}
                      height={32}
                      rx={4}
                      fill="#0F172A"
                    />
                    <text
                      x={Math.min(width - 155, Math.max(pad.left, cx - 72)) + 72}
                      y={Math.max(4, cy - 42) + 20}
                      textAnchor="middle"
                      className="fill-white text-[10px] font-mono tabular-nums"
                    >
                      {d.rejectedUnits} units · Cum {d.cumulativePct.toFixed(1)}%
                    </text>
                  </g>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100 mt-2">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-blue-700 inline-block" />
            Rejected Units
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-slate-900 inline-block" />
            Cumulative %
          </span>
        </div>
        {activeCategory !== 'All' && (
          <button
            type="button"
            onClick={() => onSelectCategory('All')}
            className="text-blue-700 hover:underline font-medium"
          >
            Clear category filter ({activeCategory})
          </button>
        )}
      </div>
    </div>
  );
};

interface WeeklyYieldTrendChartProps {
  data: WeeklyTrendPoint[];
}

export const WeeklyYieldTrendChart: React.FC<WeeklyYieldTrendChartProps> = ({ data }) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const width = 620;
  const height = 290;
  const pad = { top: 24, right: 24, bottom: 44, left: 48 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const minFpy = Math.max(
    82,
    Math.floor((Math.min(94, ...data.map((d) => d.fpyPct)) - 1) / 2) * 2
  );
  const maxFpy = 100;
  const range = maxFpy - minFpy || 10;

  const xFor = (i: number) =>
    data.length > 1 ? pad.left + (i / (data.length - 1)) * plotW : pad.left + plotW / 2;
  const yFor = (val: number) => pad.top + plotH - ((val - minFpy) / range) * plotH;

  const targetY = yFor(97.0);
  const pathPoints = data.map((d, i) => `${xFor(i)},${yFor(d.fpyPct)}`).join(' ');

  const areaPoints =
    data.length > 0
      ? `${xFor(0)},${pad.top + plotH} ${pathPoints} ${xFor(data.length - 1)},${pad.top + plotH}`
      : '';

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-5 flex flex-col justify-between h-full">
      <div className="flex items-start justify-between gap-4 mb-3">
        <div>
          <h3 className="text-base font-semibold text-slate-900">
            Weekly First-Pass Yield Trend
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Lot-aggregated unit pass rate vs. 97.0% target benchmark
          </p>
        </div>
        <button
          type="button"
          onClick={() => exportSvgToPng(svgRef.current, 'weekly_fpy_trend.png')}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 border border-slate-200 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          title="Save chart as PNG screenshot"
        >
          <Camera className="w-3.5 h-3.5" />
          PNG
        </button>
      </div>

      <div className="relative w-full">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto overflow-visible"
          role="img"
          aria-label="Weekly First-Pass Yield line chart"
        >
          {[0, 0.25, 0.5, 0.75, 1].map((t) => {
            const val = minFpy + t * range;
            const y = pad.top + plotH - t * plotH;
            return (
              <g key={t}>
                <line
                  x1={pad.left}
                  y1={y}
                  x2={width - pad.right}
                  y2={y}
                  stroke="#E2E8F0"
                  strokeWidth={1}
                />
                <text
                  x={pad.left - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-slate-500 text-[10px] font-mono tabular-nums"
                >
                  {val.toFixed(1)}%
                </text>
              </g>
            );
          })}

          {/* 97% target line */}
          <line
            x1={pad.left}
            y1={targetY}
            x2={width - pad.right}
            y2={targetY}
            stroke="#16A34A"
            strokeWidth={1.2}
            strokeDasharray="4 4"
          />
          <text
            x={pad.left + 6}
            y={targetY - 5}
            textAnchor="start"
            className="fill-emerald-700 text-[10px] font-medium"
          >
            Target 97.0% FPY
          </text>

          {data.length > 1 && (
            <>
              <polygon points={areaPoints} fill="#1D4ED8" opacity={0.07} />
              <polyline
                fill="none"
                stroke="#1D4ED8"
                strokeWidth={2.2}
                points={pathPoints}
              />
            </>
          )}

          {data.map((d, i) => {
            const cx = xFor(i);
            const cy = yFor(d.fpyPct);
            const belowTarget = d.fpyPct < 95.0;
            return (
              <g
                key={d.weekStart}
                onMouseEnter={() => setHoveredIdx(i)}
                onMouseLeave={() => setHoveredIdx(null)}
                className="cursor-pointer"
              >
                <circle
                  cx={cx}
                  cy={cy}
                  r={hoveredIdx === i ? 5.5 : 4}
                  fill={belowTarget ? '#DC2626' : '#FFFFFF'}
                  stroke={belowTarget ? '#DC2626' : '#1D4ED8'}
                  strokeWidth={2}
                />
                {(i % 2 === 0 || data.length <= 8) && (
                  <text
                    x={cx}
                    y={height - 18}
                    textAnchor="middle"
                    className="fill-slate-500 text-[10px] font-mono tabular-nums"
                  >
                    {d.weekLabel}
                  </text>
                )}
                {hoveredIdx === i && (
                  <g>
                    <rect
                      x={Math.min(width - 178, Math.max(pad.left, cx - 84))}
                      y={Math.max(4, cy - 42)}
                      width={168}
                      height={32}
                      rx={4}
                      fill="#0F172A"
                    />
                    <text
                      x={Math.min(width - 178, Math.max(pad.left, cx - 84)) + 84}
                      y={Math.max(4, cy - 42) + 20}
                      textAnchor="middle"
                      className="fill-white text-[10px] font-mono tabular-nums"
                    >
                      Wk {d.weekLabel}: {d.fpyPct.toFixed(2)}% ({d.rejectedUnits} rej)
                    </text>
                  </g>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100 mt-2">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full border-2 border-blue-700 bg-white inline-block" />
            Weekly FPY
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-red-600 inline-block" />
            Below 95.0% Excursion
          </span>
        </div>
        <span className="font-mono tabular-nums">
          {data.length} weeks tracked
        </span>
      </div>
    </div>
  );
};

interface BatchYieldBarChartProps {
  batches: BatchPerformance[];
  onSelectBatch: (batch: string) => void;
}

export const BatchYieldBarChart: React.FC<BatchYieldBarChartProps> = ({
  batches,
  onSelectBatch,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const width = 960;
  const height = 230;
  const pad = { top: 20, right: 20, bottom: 52, left: 48 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const maxRate = Math.max(6, ...batches.map((b) => b.defectRatePct));
  const yMax = Math.ceil(maxRate / 2) * 2;
  const step = batches.length > 0 ? plotW / batches.length : plotW;
  const barW = Math.min(34, step * 0.62);

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-5">
      <div className="flex items-start justify-between gap-4 mb-3">
        <div>
          <h3 className="text-base font-semibold text-slate-900">
            Batch-Wise Defect Rate Comparison
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Rejection rate (%) across production batches · Threshold at 3.0% triggers Watch/CAPA review
          </p>
        </div>
        <button
          type="button"
          onClick={() => exportSvgToPng(svgRef.current, 'batch_defect_rates.png')}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 border border-slate-200 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
        >
          <Camera className="w-3.5 h-3.5" />
          PNG
        </button>
      </div>

      <svg
        ref={svgRef}
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto overflow-visible"
        role="img"
        aria-label="Batch-wise defect rate bar chart"
      >
        {[0, 0.25, 0.5, 0.75, 1].map((t) => {
          const y = pad.top + plotH - t * plotH;
          const val = (t * yMax).toFixed(1);
          return (
            <g key={t}>
              <line
                x1={pad.left}
                y1={y}
                x2={width - pad.right}
                y2={y}
                stroke="#E2E8F0"
                strokeWidth={1}
              />
              <text
                x={pad.left - 8}
                y={y + 4}
                textAnchor="end"
                className="fill-slate-500 text-[10px] font-mono tabular-nums"
              >
                {val}%
              </text>
            </g>
          );
        })}

        {/* 3.0% control limit */}
        {yMax >= 3 && (
          <>
            <line
              x1={pad.left}
              y1={pad.top + plotH - (3 / yMax) * plotH}
              x2={width - pad.right}
              y2={pad.top + plotH - (3 / yMax) * plotH}
              stroke="#D97706"
              strokeWidth={1.2}
              strokeDasharray="4 4"
            />
            <text
              x={width - pad.right - 4}
              y={pad.top + plotH - (3 / yMax) * plotH - 5}
              textAnchor="end"
              className="fill-amber-700 text-[10px] font-medium"
            >
              3.0% Action Limit
            </text>
          </>
        )}

        {batches.map((b, i) => {
          const h = yMax > 0 ? (b.defectRatePct / yMax) * plotH : 0;
          const x = pad.left + i * step + (step - barW) / 2;
          const y = pad.top + plotH - h;
          const fill =
            b.statusFlag === 'Action Required'
              ? '#DC2626'
              : b.statusFlag === 'Watch'
                ? '#D97706'
                : '#1D4ED8';

          return (
            <g
              key={b.production_batch}
              className="cursor-pointer"
              onMouseEnter={() => setHoveredIdx(i)}
              onMouseLeave={() => setHoveredIdx(null)}
              onClick={() => onSelectBatch(b.production_batch)}
            >
              <rect
                x={x}
                y={y}
                width={barW}
                height={Math.max(2, h)}
                rx={2}
                fill={fill}
                opacity={hoveredIdx === i ? 1 : 0.88}
              />
              <text
                x={x + barW / 2}
                y={height - 28}
                textAnchor="end"
                transform={`rotate(-35 ${x + barW / 2} ${height - 28})`}
                className="fill-slate-600 text-[10px] font-mono tabular-nums"
              >
                {b.production_batch}
              </text>
              {hoveredIdx === i && (
                <g>
                  <rect
                    x={Math.min(width - 210, Math.max(pad.left, x - 80))}
                    y={Math.max(2, y - 38)}
                    width={205}
                    height={30}
                    rx={4}
                    fill="#0F172A"
                  />
                  <text
                    x={Math.min(width - 210, Math.max(pad.left, x - 80)) + 102}
                    y={Math.max(2, y - 38) + 19}
                    textAnchor="middle"
                    className="fill-white text-[10px] font-mono tabular-nums"
                  >
                    {b.production_batch}: {b.defectRatePct.toFixed(2)}% · FPY {b.fpyPct.toFixed(1)}%
                  </text>
                </g>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
};
