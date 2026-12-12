import React, { useState } from 'react';
import { Download } from 'lucide-react';
import { CAPARecommendation } from '../types/quality';

interface CAPAViewProps {
  items: CAPARecommendation[];
  highlightedProblemId: string | null;
  onUpdateStatus: (capaId: string, status: CAPARecommendation['status']) => void;
}

export const CAPAView: React.FC<CAPAViewProps> = ({
  items,
  highlightedProblemId,
  onUpdateStatus,
}) => {
  const [priorityFilter, setPriorityFilter] = useState<string>('All');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');

  const filtered = items.filter((item) => {
    if (priorityFilter !== 'All' && item.priority !== priorityFilter) return false;
    if (categoryFilter !== 'All' && item.defect_category !== categoryFilter) return false;
    return true;
  });

  const exportCapaMarkdown = () => {
    const lines = [
      '# Corrective and Preventive Action (CAPA) Plan — Simulated Dataset',
      '',
      '> Note: Recommendations derived from simulated manufacturing quality inspection records.',
      '',
      ...filtered.flatMap((c) => [
        `## ${c.capa_id}: ${c.title}`,
        `- **Priority:** ${c.priority} | **Category:** ${c.defect_category} | **Status:** ${c.status}`,
        `- **Owner Role:** ${c.owner_role} | **Target Timeline:** ${c.target_timeline}`,
        `- **Containment Action:** ${c.containment_action}`,
        `- **Root Cause Analysis (${c.root_cause_method}):** ${c.root_cause_summary}`,
        `- **Corrective Action:** ${c.corrective_action}`,
        `- **Preventive Action:** ${c.preventive_action}`,
        `- **Verification Metric:** ${c.verification_metric}`,
        '',
      ]),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'capa_recommendations_plan.md';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-lg p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-md">
            {['All', 'P1 - Immediate', 'P2 - High'].map((prio) => (
              <button
                key={prio}
                type="button"
                onClick={() => setPriorityFilter(prio)}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                  priorityFilter === prio
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {prio === 'All' ? 'All Priorities' : prio}
              </button>
            ))}
          </div>

          <select
            aria-label="Filter CAPA by category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-md text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            <option value="All">All Categories</option>
            <option value="Dimensional">Dimensional</option>
            <option value="Surface">Surface</option>
            <option value="Assembly">Assembly</option>
            <option value="Material">Material</option>
            <option value="Functional">Functional</option>
          </select>
        </div>

        <button
          type="button"
          onClick={exportCapaMarkdown}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 hover:text-slate-900 border border-slate-200 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
        >
          <Download className="w-3.5 h-3.5" />
          Export CAPA Plan (.md)
        </button>
      </div>

      <div className="space-y-4">
        {filtered.map((capa) => {
          const isHighlighted = highlightedProblemId === capa.linked_problem_id;
          return (
            <article
              key={capa.capa_id}
              className={`bg-white border rounded-lg p-6 transition-colors ${
                isHighlighted ? 'border-blue-600 ring-1 ring-blue-600' : 'border-slate-200'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-100">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono font-semibold text-slate-900">
                      {capa.capa_id}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={`font-semibold ${
                        capa.priority.startsWith('P1')
                          ? 'text-red-700'
                          : 'text-amber-700'
                      }`}
                    >
                      {capa.priority}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{capa.defect_category} Defects</span>
                    <span aria-hidden="true">·</span>
                    <span>Method: {capa.root_cause_method}</span>
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900">{capa.title}</h3>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <label
                    htmlFor={`status-${capa.capa_id}`}
                    className="text-xs text-slate-500"
                  >
                    Workflow:
                  </label>
                  <select
                    id={`status-${capa.capa_id}`}
                    value={capa.status}
                    onChange={(e) =>
                      onUpdateStatus(
                        capa.capa_id,
                        e.target.value as CAPARecommendation['status']
                      )
                    }
                    className="px-2.5 py-1.5 text-xs font-medium bg-slate-50 border border-slate-200 rounded-md text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  >
                    <option value="Open">Open</option>
                    <option value="In Review">In Review</option>
                    <option value="Scheduled">Scheduled</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 text-sm">
                <div className="space-y-3">
                  <div>
                    <div className="text-xs font-semibold text-slate-500">
                      Immediate Containment Action
                    </div>
                    <p className="mt-1 text-slate-700 leading-relaxed">
                      {capa.containment_action}
                    </p>
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-slate-500">
                      Root Cause Analysis ({capa.root_cause_method})
                    </div>
                    <p className="mt-1 text-slate-700 leading-relaxed">
                      {capa.root_cause_summary}
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <div className="text-xs font-semibold text-slate-500">
                      Corrective Action
                    </div>
                    <p className="mt-1 text-slate-700 leading-relaxed">
                      {capa.corrective_action}
                    </p>
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-slate-500">
                      Preventive Action (Systemic Control)
                    </div>
                    <p className="mt-1 text-slate-700 leading-relaxed">
                      {capa.preventive_action}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-600">
                <div>
                  Owner: <span className="font-medium text-slate-900">{capa.owner_role}</span>
                  <span className="mx-2 text-slate-300">·</span>
                  Timeline:{' '}
                  <span className="font-medium text-slate-900">{capa.target_timeline}</span>
                </div>
                <div>
                  Verification:{' '}
                  <span className="font-medium text-slate-900">
                    {capa.verification_metric}
                  </span>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
