import React from 'react';
import { RotateCcw, Search } from 'lucide-react';
import { PRODUCT_CATALOG } from '../data/qualityData';
import { FilterState } from '../types/quality';
import { DEFECT_CATEGORIES } from '../utils/analytics';

interface FilterBarProps {
  filters: FilterState;
  batches: string[];
  lines: string[];
  onChange: (next: FilterState) => void;
  onReset: () => void;
  resultCount: number;
  totalCount: number;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  filters,
  batches,
  lines,
  onChange,
  onReset,
  resultCount,
  totalCount,
}) => {
  const hasActiveFilter =
    filters.search !== '' ||
    filters.productId !== 'All' ||
    filters.batch !== 'All' ||
    filters.defectCategory !== 'All' ||
    filters.severity !== 'All' ||
    filters.status !== 'All' ||
    filters.line !== 'All' ||
    filters.shift !== 'All' ||
    filters.dateFrom !== '' ||
    filters.dateTo !== '';

  return (
    <section
      aria-label="Inspection filters"
      className="bg-white border border-slate-200 rounded-lg p-4 space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => onChange({ ...filters, search: e.target.value })}
            placeholder="Search batch, product, defect, or notes..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-md">
            {(['All', 'Day', 'Swing', 'Night'] as const).map((shift) => (
              <button
                key={shift}
                type="button"
                onClick={() => onChange({ ...filters, shift })}
                className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                  filters.shift === shift
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {shift === 'All' ? 'All Shifts' : `${shift} Shift`}
              </button>
            ))}
          </div>

          <span className="text-xs text-slate-500 font-mono tabular-nums px-2 whitespace-nowrap">
            Showing {resultCount} / {totalCount} lots
          </span>

          {hasActiveFilter && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 hover:text-slate-900 border border-slate-200 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        <select
          aria-label="Filter by product"
          value={filters.productId}
          onChange={(e) => onChange({ ...filters, productId: e.target.value })}
          className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-md text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-600"
        >
          <option value="All">All Products</option>
          {PRODUCT_CATALOG.map((p) => (
            <option key={p.product_id} value={p.product_id}>
              {p.product_id} · {p.product_name}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by batch"
          value={filters.batch}
          onChange={(e) => onChange({ ...filters, batch: e.target.value })}
          className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-md text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-600"
        >
          <option value="All">All Batches</option>
          {batches.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by defect category"
          value={filters.defectCategory}
          onChange={(e) => onChange({ ...filters, defectCategory: e.target.value })}
          className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-md text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-600"
        >
          <option value="All">All Defect Categories</option>
          {DEFECT_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
          <option value="None">None (Zero Defects)</option>
        </select>

        <select
          aria-label="Filter by defect severity"
          value={filters.severity}
          onChange={(e) => onChange({ ...filters, severity: e.target.value })}
          className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-md text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-600"
        >
          <option value="All">All Severities</option>
          <option value="Critical">Critical</option>
          <option value="Major">Major</option>
          <option value="Minor">Minor</option>
          <option value="None">None</option>
        </select>

        <select
          aria-label="Filter by inspection status"
          value={filters.status}
          onChange={(e) => onChange({ ...filters, status: e.target.value })}
          className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-md text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-600"
        >
          <option value="All">All Statuses</option>
          <option value="Passed">Passed</option>
          <option value="Conditional Hold">Conditional Hold</option>
          <option value="Rework Required">Rework Required</option>
          <option value="Rejected">Rejected</option>
        </select>

        <select
          aria-label="Filter by production line"
          value={filters.line}
          onChange={(e) => onChange({ ...filters, line: e.target.value })}
          className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-md text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-600"
        >
          <option value="All">All Production Lines</option>
          {lines.map((l) => (
            <option key={l} value={l}>
              {l}
            </option>
          ))}
        </select>
      </div>
    </section>
  );
};
