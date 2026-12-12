import React from 'react';
import {
  BatchPerformance,
  CategorySummary,
  QualityKPIs,
} from '../types/quality';
import { ShiftPerformance, WeeklyTrendPoint } from '../utils/analytics';
import {
  BatchYieldBarChart,
  ParetoChart,
  WeeklyYieldTrendChart,
} from './QualityCharts';

interface OverviewViewProps {
  kpis: QualityKPIs;
  pareto: CategorySummary[];
  weeklyTrend: WeeklyTrendPoint[];
  batches: BatchPerformance[];
  shifts: ShiftPerformance[];
  activeCategory: string;
  onSelectCategory: (cat: string) => void;
  onSelectBatch: (batch: string) => void;
  onResetFilters: () => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  kpis,
  pareto,
  weeklyTrend,
  batches,
  shifts,
  activeCategory,
  onSelectCategory,
  onSelectBatch,
  onResetFilters,
}) => {
  if (kpis.totalInspections === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-lg p-12 text-center">
        <h3 className="text-base font-semibold text-slate-900">
          No inspection lots match the active filters
        </h3>
        <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
          Adjust the search query, shift selector, or batch dropdown to view quality metrics.
        </p>
        <button
          type="button"
          onClick={onResetFilters}
          className="mt-4 px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors"
        >
          Reset All Filters
        </button>
      </div>
    );
  }

  const fpyHealthy = kpis.firstPassYieldPct >= 97.0;
  const fpyStatus = fpyHealthy
    ? 'On Target (>=97.0%)'
    : kpis.firstPassYieldPct >= 95.0
      ? 'Below Target'
      : 'Action Threshold';

  return (
    <div className="space-y-6">
      {/* KPI Grid */}
      <section
        aria-label="Summary quality indicators"
        className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4"
      >
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="text-xs text-slate-500">First-Pass Yield</div>
          <div className="mt-1.5 text-2xl font-semibold text-slate-900 font-mono tabular-nums">
            {kpis.firstPassYieldPct.toFixed(2)}%
          </div>
          <div
            className={`mt-1 text-xs font-medium ${
              fpyHealthy
                ? 'text-emerald-700'
                : kpis.firstPassYieldPct >= 95.0
                  ? 'text-amber-700'
                  : 'text-red-700'
            }`}
          >
            {fpyStatus}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="text-xs text-slate-500">Defect / Rejection Rate</div>
          <div className="mt-1.5 text-2xl font-semibold text-slate-900 font-mono tabular-nums">
            {kpis.defectRatePct.toFixed(2)}%
          </div>
          <div className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
            {kpis.totalRejectedUnits.toLocaleString()} rejected units
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="text-xs text-slate-500">Total Inspected Units</div>
          <div className="mt-1.5 text-2xl font-semibold text-slate-900 font-mono tabular-nums">
            {kpis.totalInspectedUnits.toLocaleString()}
          </div>
          <div className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
            {kpis.totalInspections} inspection lots
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="text-xs text-slate-500">Passed Units</div>
          <div className="mt-1.5 text-2xl font-semibold text-slate-900 font-mono tabular-nums">
            {kpis.totalPassedUnits.toLocaleString()}
          </div>
          <div className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
            {kpis.batchesEvaluated} batches evaluated
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="text-xs text-slate-500">Lot Acceptance Rate</div>
          <div className="mt-1.5 text-2xl font-semibold text-slate-900 font-mono tabular-nums">
            {kpis.lotPassRatePct.toFixed(1)}%
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Lots cleared without hold
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="text-xs text-slate-500">Critical Incidents</div>
          <div
            className={`mt-1.5 text-2xl font-semibold font-mono tabular-nums ${
              kpis.criticalIncidents > 0 ? 'text-red-700' : 'text-slate-900'
            }`}
          >
            {kpis.criticalIncidents}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {kpis.criticalIncidents > 0 ? 'Containment review active' : 'Zero critical flags'}
          </div>
        </div>
      </section>

      {/* Primary Charts Split */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        <ParetoChart
          data={pareto}
          activeCategory={activeCategory}
          onSelectCategory={onSelectCategory}
        />
        <WeeklyYieldTrendChart data={weeklyTrend} />
      </div>

      {/* Batch Comparison Chart */}
      <BatchYieldBarChart batches={batches} onSelectBatch={onSelectBatch} />

      {/* Batch Performance Table & Shift Summary */}
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6 items-start">
        <div className="xl:col-span-3 bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                Batch-Wise Quality Performance
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Yield, defect rate, dominant failure mode, and disposition status per production batch
              </p>
            </div>
            <span className="text-xs font-mono tabular-nums text-slate-500 whitespace-nowrap">
              {batches.length} batches
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
                  <th className="py-2.5 px-4 whitespace-nowrap">Batch ID</th>
                  <th className="py-2.5 px-4 whitespace-nowrap">Product</th>
                  <th className="py-2.5 px-4 text-right whitespace-nowrap">Inspected</th>
                  <th className="py-2.5 px-4 text-right whitespace-nowrap">Rejected</th>
                  <th className="py-2.5 px-4 text-right whitespace-nowrap">FPY %</th>
                  <th className="py-2.5 px-4 text-right whitespace-nowrap">Defect %</th>
                  <th className="py-2.5 px-4 whitespace-nowrap">Top Category</th>
                  <th className="py-2.5 px-4 whitespace-nowrap">Assessment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {batches.map((b) => (
                  <tr
                    key={b.production_batch}
                    onClick={() => onSelectBatch(b.production_batch)}
                    className="hover:bg-slate-50 cursor-pointer transition-colors"
                  >
                    <td className="py-2.5 px-4 font-mono text-xs font-medium text-blue-700 whitespace-nowrap">
                      {b.production_batch}
                    </td>
                    <td className="py-2.5 px-4 text-xs text-slate-700 whitespace-nowrap">
                      <span className="font-mono text-slate-900">{b.product_id}</span>
                      <span className="text-slate-400 mx-1.5">·</span>
                      <span>{b.product_name}</span>
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono text-xs tabular-nums text-slate-700">
                      {b.inspectedUnits.toLocaleString()}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono text-xs tabular-nums text-slate-700">
                      {b.rejectedUnits}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono text-xs tabular-nums font-medium text-slate-900">
                      {b.fpyPct.toFixed(2)}%
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono text-xs tabular-nums text-slate-700">
                      {b.defectRatePct.toFixed(2)}%
                    </td>
                    <td className="py-2.5 px-4 text-xs text-slate-700 whitespace-nowrap">
                      {b.dominantDefect}
                    </td>
                    <td className="py-2.5 px-4 text-xs font-medium whitespace-nowrap">
                      <span
                        className={
                          b.statusFlag === 'Action Required'
                            ? 'text-red-700'
                            : b.statusFlag === 'Watch'
                              ? 'text-amber-700'
                              : 'text-emerald-700'
                        }
                      >
                        {b.statusFlag}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Shift Performance Summary */}
        <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Shift Quality Variance
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Defect rate and yield across operational shifts
            </p>
          </div>

          <div className="divide-y divide-slate-100">
            {shifts.map((s) => (
              <div key={s.shift} className="py-3 first:pt-1 last:pb-1">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-900">{s.shift} Shift</span>
                  <span className="font-mono text-xs tabular-nums font-semibold text-slate-900">
                    {s.fpyPct.toFixed(2)}% FPY
                  </span>
                </div>
                <div className="mt-2 h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      s.defectRatePct >= 3.5
                        ? 'bg-red-600'
                        : s.defectRatePct >= 2.5
                          ? 'bg-amber-500'
                          : 'bg-blue-700'
                    }`}
                    style={{ width: `${Math.min(100, s.defectRatePct * 14)}%` }}
                  />
                </div>
                <div className="mt-1.5 flex items-center justify-between text-xs text-slate-500 font-mono tabular-nums">
                  <span>{s.defectRatePct.toFixed(2)}% defect rate</span>
                  <span>{s.rejectedUnits} / {s.inspectedUnits}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
