import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  ClipboardCheck,
  Download,
  FileCode2,
  Menu,
  Table2,
  X,
} from 'lucide-react';
import { CAPAView } from './components/CAPAView';
import { DefectAnalysisView } from './components/DefectAnalysisView';
import { DeliverablesView } from './components/DeliverablesView';
import { FilterBar } from './components/FilterBar';
import { InspectionLedgerView } from './components/InspectionLedgerView';
import { OverviewView } from './components/OverviewView';
import { CAPA_REGISTER, INITIAL_INSPECTIONS } from './data/qualityData';
import {
  CAPARecommendation,
  FilterState,
  InspectionRecord,
} from './types/quality';
import {
  computeBatchPerformance,
  computeCategoryPareto,
  computeKPIs,
  computeShiftBreakdown,
  computeWeeklyTrend,
  detectRecurringProblems,
  filterInspections,
  inspectionsToCSV,
} from './utils/analytics';

type NavTab = 'overview' | 'defects' | 'capa' | 'ledger' | 'deliverables';

const INITIAL_FILTERS: FilterState = {
  search: '',
  productId: 'All',
  batch: 'All',
  defectCategory: 'All',
  severity: 'All',
  status: 'All',
  line: 'All',
  shift: 'All',
  dateFrom: '',
  dateTo: '',
};

const NAV_ITEMS: Array<{
  id: NavTab;
  label: string;
  icon: React.FC<{ className?: string }>;
}> = [
  { id: 'overview', label: 'Overview & KPIs', icon: BarChart3 },
  { id: 'defects', label: 'Defect Analysis', icon: AlertTriangle },
  { id: 'capa', label: 'CAPA Plan', icon: ClipboardCheck },
  { id: 'ledger', label: 'Inspection Ledger', icon: Table2 },
  { id: 'deliverables', label: 'Python & Docs', icon: FileCode2 },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [records, setRecords] = useState<InspectionRecord[]>(INITIAL_INSPECTIONS);
  const [filters, setFilters] = useState<FilterState>(INITIAL_FILTERS);
  const [capaItems, setCapaItems] = useState<CAPARecommendation[]>(CAPA_REGISTER);
  const [highlightedProblemId, setHighlightedProblemId] = useState<string | null>(null);

  const uniqueBatches = useMemo(
    () => Array.from(new Set(records.map((r) => r.production_batch))).sort(),
    [records]
  );

  const uniqueLines = useMemo(
    () => Array.from(new Set(records.map((r) => r.production_line))).sort(),
    [records]
  );

  const filteredRecords = useMemo(
    () => filterInspections(records, filters),
    [records, filters]
  );

  const kpis = useMemo(() => computeKPIs(filteredRecords), [filteredRecords]);
  const pareto = useMemo(() => computeCategoryPareto(filteredRecords), [filteredRecords]);
  const batches = useMemo(() => computeBatchPerformance(filteredRecords), [filteredRecords]);
  const weeklyTrend = useMemo(() => computeWeeklyTrend(filteredRecords), [filteredRecords]);
  const shifts = useMemo(() => computeShiftBreakdown(filteredRecords), [filteredRecords]);
  const recurringProblems = useMemo(
    () => detectRecurringProblems(filteredRecords),
    [filteredRecords]
  );

  // Full-dataset analytics for the formal deliverables report
  const fullKpis = useMemo(() => computeKPIs(records), [records]);
  const fullPareto = useMemo(() => computeCategoryPareto(records), [records]);
  const fullBatches = useMemo(() => computeBatchPerformance(records), [records]);

  const handleExportFilteredCSV = () => {
    const csv = inspectionsToCSV(filteredRecords);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'simulated_quality_inspections.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSelectBatch = (batch: string) => {
    setFilters((prev) => ({
      ...prev,
      batch: prev.batch === batch ? 'All' : batch,
    }));
  };

  const handleJumpToCAPA = (problemId: string) => {
    setHighlightedProblemId(problemId);
    setActiveTab('capa');
  };

  const handleFilterCategoryAndInspect = (cat: string) => {
    setFilters((prev) => ({ ...prev, defectCategory: cat }));
    setActiveTab('ledger');
  };

  const handleUpdateCapaStatus = (
    capaId: string,
    status: CAPARecommendation['status']
  ) => {
    setCapaItems((prev) =>
      prev.map((item) => (item.capa_id === capaId ? { ...item, status } : item))
    );
  };

  const handleAddSimulatedRecord = (newRec: InspectionRecord) => {
    setRecords((prev) => [newRec, ...prev]);
  };

  const activeNavLabel =
    NAV_ITEMS.find((n) => n.id === activeTab)?.label ?? 'Overview & KPIs';

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 bg-white border-r border-slate-200">
        <div className="px-5 py-5 border-b border-slate-200">
          <div className="text-base font-bold tracking-tight text-slate-900">
            Quality Analytics Lab
          </div>
          <div className="text-xs text-slate-500 mt-1">
            Simulated Inspection System
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  if (item.id !== 'capa') setHighlightedProblemId(null);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-blue-50 text-blue-800'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 text-xs text-slate-500 space-y-1.5">
          <div className="font-semibold text-slate-700">Simulated Data Notice</div>
          <p className="leading-relaxed">
            Synthetic records only. Does not represent live factory MES data or ISO certification.
          </p>
        </div>
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-64 max-w-full bg-white border-r border-slate-200 flex flex-col z-10">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <span className="text-base font-bold text-slate-900">
                Quality Analytics Lab
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1 text-slate-500 hover:text-slate-900"
                aria-label="Close navigation"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-md ${
                      active
                        ? 'bg-blue-50 text-blue-800'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="bg-white border-b border-slate-200 px-4 sm:px-8 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900 rounded-md"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm truncate">
              <span className="text-slate-500 hidden sm:inline">
                Quality Inspection &amp; Defect Analysis
              </span>
              <span className="text-slate-300 hidden sm:inline">/</span>
              <h1 className="font-semibold text-slate-900 truncate">
                {activeNavLabel}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleExportFilteredCSV}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </button>
          </div>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 px-4 sm:px-8 py-6 max-w-[1440px] w-full mx-auto space-y-6">
          {/* Simulated Context Banner (Clean, hairline bordered, no thick left bar) */}
          <div className="bg-white border border-slate-200 rounded-lg px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
            <div>
              <span className="font-semibold text-slate-900">
                Simulated Manufacturing Quality Dataset
              </span>
              <span className="mx-2 text-slate-300">·</span>
              <span>
                108+ synthetic inspection lots (Sep–Dec 2026) demonstrating AQL sampling, defect classification, yield metrics, and CAPA planning. Not real factory data or ISO certification.
              </span>
            </div>
            <span className="font-mono tabular-nums text-slate-500 whitespace-nowrap">
              {records.length} total records
            </span>
          </div>

          {/* Filter Bar (shown on analytical & ledger tabs) */}
          {activeTab !== 'capa' && activeTab !== 'deliverables' && (
            <FilterBar
              filters={filters}
              batches={uniqueBatches}
              lines={uniqueLines}
              onChange={setFilters}
              onReset={() => setFilters(INITIAL_FILTERS)}
              resultCount={filteredRecords.length}
              totalCount={records.length}
            />
          )}

          {activeTab === 'overview' && (
            <OverviewView
              kpis={kpis}
              pareto={pareto}
              weeklyTrend={weeklyTrend}
              batches={batches}
              shifts={shifts}
              activeCategory={filters.defectCategory}
              onSelectCategory={(cat) =>
                setFilters((prev) => ({ ...prev, defectCategory: cat }))
              }
              onSelectBatch={handleSelectBatch}
              onResetFilters={() => setFilters(INITIAL_FILTERS)}
            />
          )}

          {activeTab === 'defects' && (
            <DefectAnalysisView
              records={filteredRecords}
              pareto={pareto}
              recurringProblems={recurringProblems}
              onJumpToCAPA={handleJumpToCAPA}
              onFilterByCategory={handleFilterCategoryAndInspect}
            />
          )}

          {activeTab === 'capa' && (
            <CAPAView
              items={capaItems}
              highlightedProblemId={highlightedProblemId}
              onUpdateStatus={handleUpdateCapaStatus}
            />
          )}

          {activeTab === 'ledger' && (
            <InspectionLedgerView
              records={filteredRecords}
              onAddRecord={handleAddSimulatedRecord}
            />
          )}

          {activeTab === 'deliverables' && (
            <DeliverablesView
              allRecords={records}
              kpis={fullKpis}
              pareto={fullPareto}
              batches={fullBatches}
            />
          )}
        </main>
      </div>
    </div>
  );
}
