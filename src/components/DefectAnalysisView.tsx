import React from 'react';
import { ArrowRight } from 'lucide-react';
import {
  CategorySummary,
  InspectionRecord,
  RecurringProblem,
} from '../types/quality';

interface DefectAnalysisViewProps {
  records: InspectionRecord[];
  pareto: CategorySummary[];
  recurringProblems: RecurringProblem[];
  onJumpToCAPA: (problemId: string) => void;
  onFilterByCategory: (cat: string) => void;
}

export const DefectAnalysisView: React.FC<DefectAnalysisViewProps> = ({
  records,
  pareto,
  recurringProblems,
  onJumpToCAPA,
  onFilterByCategory,
}) => {
  // Compute line-level summary
  const lineMap = new Map<
    string,
    { lots: number; inspected: number; rejected: number; critical: number }
  >();
  for (const r of records) {
    const prev = lineMap.get(r.production_line) ?? {
      lots: 0,
      inspected: 0,
      rejected: 0,
      critical: 0,
    };
    prev.lots += 1;
    prev.inspected += r.inspection_quantity;
    prev.rejected += r.rejected_units;
    if (r.defect_severity === 'Critical') prev.critical += 1;
    lineMap.set(r.production_line, prev);
  }
  const lines = Array.from(lineMap.entries()).map(([line, v]) => ({
    line,
    ...v,
    defectRate: v.inspected > 0 ? (v.rejected / v.inspected) * 100 : 0,
    fpy: v.inspected > 0 ? ((v.inspected - v.rejected) / v.inspected) * 100 : 100,
  }));

  return (
    <div className="space-y-6">
      {/* Category x Severity Matrix */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200">
          <h3 className="text-base font-semibold text-slate-900">
            Defect Classification &amp; Severity Frequency Matrix
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Frequency distribution across standard manufacturing defect taxonomies
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
                <th className="py-2.5 px-5">Defect Category</th>
                <th className="py-2.5 px-4 text-right">Defect Lots</th>
                <th className="py-2.5 px-4 text-right">Rejected Units</th>
                <th className="py-2.5 px-4 text-right">Share %</th>
                <th className="py-2.5 px-4 text-right">Cumulative %</th>
                <th className="py-2.5 px-4 text-right text-red-700">Critical</th>
                <th className="py-2.5 px-4 text-right text-amber-700">Major</th>
                <th className="py-2.5 px-4 text-right text-slate-700">Minor</th>
                <th className="py-2.5 px-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {pareto.map((row) => (
                <tr key={row.category} className="hover:bg-slate-50">
                  <td className="py-3 px-5 font-medium text-slate-900">
                    {row.category} Defects
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-xs tabular-nums text-slate-700">
                    {row.incidentCount}
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-xs tabular-nums font-semibold text-slate-900">
                    {row.rejectedUnits}
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-xs tabular-nums text-slate-700">
                    {row.sharePct.toFixed(1)}%
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-xs tabular-nums text-slate-700">
                    {row.cumulativePct.toFixed(1)}%
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-xs tabular-nums text-red-700 font-medium">
                    {row.criticalCount}
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-xs tabular-nums text-amber-700 font-medium">
                    {row.majorCount}
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-xs tabular-nums text-slate-600">
                    {row.minorCount}
                  </td>
                  <td className="py-3 px-5 text-right">
                    <button
                      type="button"
                      onClick={() => onFilterByCategory(row.category)}
                      className="text-xs font-medium text-blue-700 hover:underline whitespace-nowrap"
                    >
                      Inspect Lots
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Recurring Quality Problems Identified */}
      <section className="space-y-4">
        <div>
          <h3 className="text-base font-semibold text-slate-900">
            Recurring Quality Problems Identified
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Pattern clusters ranked by rejected unit impact, repeat batch recurrence, and shift concentration
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4">
          {recurringProblems.map((prob, idx) => (
            <div
              key={prob.id}
              className="bg-white border border-slate-200 rounded-lg p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
            >
              <div className="space-y-2 max-w-3xl">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="font-mono font-semibold text-slate-900">
                    0{idx + 1}.
                  </span>
                  <span
                    className={`font-semibold ${
                      prob.priority.startsWith('P1')
                        ? 'text-red-700'
                        : 'text-amber-700'
                    }`}
                  >
                    {prob.priority}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{prob.defect_category} Defects</span>
                  <span aria-hidden="true">·</span>
                  <span>{prob.production_line}</span>
                  <span aria-hidden="true">·</span>
                  <span>Concentration: {prob.dominant_shift}</span>
                </div>

                <h4 className="text-base font-semibold text-slate-900">
                  {prob.title}
                </h4>

                <p className="text-sm text-slate-600 leading-relaxed">
                  {prob.rootCauseHypothesis}
                </p>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 pt-1">
                  <span>
                    Products:{' '}
                    <span className="font-mono text-slate-800">
                      {prob.affected_products.join(', ')}
                    </span>
                  </span>
                  <span>
                    Batches:{' '}
                    <span className="font-mono text-slate-800">
                      {prob.affected_batches.slice(0, 4).join(', ')}
                      {prob.affected_batches.length > 4
                        ? ` +${prob.affected_batches.length - 4} more`
                        : ''}
                    </span>
                  </span>
                  <span>Severity: {prob.severityProfile}</span>
                </div>
              </div>

              <div className="flex lg:flex-col items-center lg:items-end justify-between gap-3 shrink-0 border-t lg:border-t-0 lg:border-l border-slate-100 pt-3 lg:pt-0 lg:pl-6">
                <div className="text-left lg:text-right">
                  <div className="text-xl font-semibold font-mono tabular-nums text-slate-900">
                    {prob.totalRejectedUnits} units
                  </div>
                  <div className="text-xs text-slate-500 font-mono tabular-nums">
                    {prob.shareOfDefectsPct.toFixed(1)}% of all defects · {prob.occurrenceCount} lots
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onJumpToCAPA(prob.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-blue-700 hover:text-blue-900 bg-blue-50 hover:bg-blue-100 rounded-md transition-colors whitespace-nowrap shrink-0"
                >
                  View Linked CAPA
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Production Line Summary */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200">
          <h3 className="text-base font-semibold text-slate-900">
            Production Line Quality Comparison
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Aggregated unit yield and critical excursion counts by manufacturing line
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-200">
          {lines.map((l) => (
            <div key={l.line} className="p-5 space-y-2">
              <div className="text-sm font-semibold text-slate-900">{l.line}</div>
              <div className="flex items-baseline justify-between">
                <span className="text-2xl font-semibold font-mono tabular-nums text-slate-900">
                  {l.fpy.toFixed(2)}%
                </span>
                <span className="text-xs font-mono tabular-nums text-slate-500">
                  {l.defectRate.toFixed(2)}% defect rate
                </span>
              </div>
              <div className="text-xs text-slate-500 font-mono tabular-nums">
                {l.lots} lots · {l.rejected} rejected of {l.inspected.toLocaleString()} ·{' '}
                <span className={l.critical > 0 ? 'text-red-700 font-medium' : ''}>
                  {l.critical} critical
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
