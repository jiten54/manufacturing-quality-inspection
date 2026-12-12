import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, FileCode2, FileSpreadsheet, FileText } from 'lucide-react';
import {
  buildDefectAnalysisReport,
  PYTHON_ANALYSIS_SCRIPT,
  PYTHON_DASHBOARD_CODE,
  PYTHON_REQUIREMENTS,
  README_CONTENT,
} from '../data/deliverablesContent';
import { BatchPerformance, CategorySummary, InspectionRecord, QualityKPIs } from '../types/quality';
import { inspectionsToCSV } from '../utils/analytics';

interface DeliverablesViewProps {
  allRecords: InspectionRecord[];
  kpis: QualityKPIs;
  pareto: CategorySummary[];
  batches: BatchPerformance[];
}

type DeliverableKey =
  | 'dashboard_py'
  | 'analysis_py'
  | 'dataset_csv'
  | 'report_md'
  | 'readme_md'
  | 'requirements_txt';

export const DeliverablesView: React.FC<DeliverablesViewProps> = ({
  allRecords,
  kpis,
  pareto,
  batches,
}) => {
  const [selectedKey, setSelectedKey] = useState<DeliverableKey>('dashboard_py');
  const [copied, setCopied] = useState(false);

  const csvContent = useMemo(() => inspectionsToCSV(allRecords), [allRecords]);

  const reportContent = useMemo(() => {
    const flagged = batches
      .filter((b) => b.statusFlag === 'Action Required')
      .map((b) => ({
        batch: b.production_batch,
        productId: b.product_id,
        fpyPct: b.fpyPct,
        defectRatePct: b.defectRatePct,
        dominantDefect: b.dominantDefect,
      }));
    return buildDefectAnalysisReport({
      totalLots: kpis.totalInspections,
      totalInspected: kpis.totalInspectedUnits,
      totalPassed: kpis.totalPassedUnits,
      totalRejected: kpis.totalRejectedUnits,
      fpyPct: kpis.firstPassYieldPct,
      defectRatePct: kpis.defectRatePct,
      lotPassRatePct: kpis.lotPassRatePct,
      criticalIncidents: kpis.criticalIncidents,
      paretoRows: pareto,
      flaggedBatches: flagged,
    });
  }, [batches, kpis, pareto]);

  const files: Array<{
    key: DeliverableKey;
    filename: string;
    label: string;
    mime: string;
    kind: 'python' | 'csv' | 'doc';
    description: string;
    content: string;
  }> = [
    {
      key: 'dashboard_py',
      filename: 'manufacturing_quality_dashboard.py',
      label: 'Python Streamlit Dashboard',
      mime: 'text/x-python;charset=utf-8',
      kind: 'python',
      description:
        'Interactive Streamlit + Plotly + Pandas dashboard with sidebar filters, KPI strip, Pareto chart, FPY trend, and batch charts.',
      content: PYTHON_DASHBOARD_CODE,
    },
    {
      key: 'analysis_py',
      filename: 'quality_analysis.py',
      label: 'Python Analysis CLI',
      mime: 'text/x-python;charset=utf-8',
      kind: 'python',
      description:
        'Standalone Python script computing FPY, defect rate, batch performance, shift breakdown, and Pareto rankings.',
      content: PYTHON_ANALYSIS_SCRIPT,
    },
    {
      key: 'dataset_csv',
      filename: 'simulated_quality_inspections.csv',
      label: 'Simulated CSV Dataset',
      mime: 'text/csv;charset=utf-8',
      kind: 'csv',
      description: `${allRecords.length} simulated inspection lots with all required quality attributes and calculated yields.`,
      content: csvContent,
    },
    {
      key: 'report_md',
      filename: 'defect_analysis_report.md',
      label: 'Defect Analysis Report',
      mime: 'text/markdown;charset=utf-8',
      kind: 'doc',
      description:
        'Executive quality engineering report summarizing Pareto findings, flagged batches, recurring defects, and CAPA actions.',
      content: reportContent,
    },
    {
      key: 'readme_md',
      filename: 'README.md',
      label: 'Portfolio README',
      mime: 'text/markdown;charset=utf-8',
      kind: 'doc',
      description:
        'Project documentation, data dictionary, local Python setup instructions, and simulated-data disclaimers.',
      content: README_CONTENT,
    },
    {
      key: 'requirements_txt',
      filename: 'requirements.txt',
      label: 'Python Dependencies',
      mime: 'text/plain;charset=utf-8',
      kind: 'python',
      description: 'Pinned package versions for running the Python Streamlit dashboard locally.',
      content: PYTHON_REQUIREMENTS,
    },
  ];

  const activeFile = files.find((f) => f.key === selectedKey) ?? files[0];

  const downloadFile = (filename: string, content: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked in some embedded contexts
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-lg p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-semibold text-slate-900">
            Portfolio Deliverables &amp; Python Source Package
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Inspect or download the Python Streamlit dashboard, standalone analyzer, simulated CSV dataset, Defect Analysis Report, and README.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            downloadFile(activeFile.filename, activeFile.content, activeFile.mime)
          }
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors whitespace-nowrap shrink-0"
        >
          <Download className="w-3.5 h-3.5" />
          Download {activeFile.filename}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-lg divide-y divide-slate-100">
          {files.map((f) => {
            const Icon =
              f.kind === 'python'
                ? FileCode2
                : f.kind === 'csv'
                  ? FileSpreadsheet
                  : FileText;
            const active = f.key === selectedKey;
            return (
              <div
                key={f.key}
                className={`p-4 transition-colors ${
                  active ? 'bg-blue-50/60' : 'hover:bg-slate-50'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setSelectedKey(f.key)}
                  className="w-full text-left flex items-start gap-3"
                >
                  <Icon
                    className={`w-4 h-4 mt-0.5 shrink-0 ${
                      active ? 'text-blue-700' : 'text-slate-400'
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold text-slate-900 truncate">
                      {f.label}
                    </div>
                    <div className="text-xs font-mono text-slate-500 truncate mt-0.5">
                      {f.filename}
                    </div>
                    <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                      {f.description}
                    </p>
                  </div>
                </button>
              </div>
            );
          })}
        </div>

        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between gap-3">
            <span className="text-xs font-mono font-medium text-slate-800 truncate">
              {activeFile.filename}
            </span>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-700" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copy
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() =>
                  downloadFile(activeFile.filename, activeFile.content, activeFile.mime)
                }
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                Download
              </button>
            </div>
          </div>
          <pre className="p-4 text-xs font-mono leading-relaxed text-slate-800 bg-slate-50/40 overflow-x-auto max-h-[600px] overflow-y-auto whitespace-pre">
            {activeFile.content}
          </pre>
        </div>
      </div>
    </div>
  );
};
