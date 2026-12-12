import React, { useMemo, useState } from 'react';
import { ArrowUpDown, Plus, X } from 'lucide-react';
import { PRODUCT_CATALOG } from '../data/qualityData';
import {
  DefectCategory,
  DefectSeverity,
  InspectionRecord,
  InspectionStatus,
  ShiftType,
} from '../types/quality';
import { DEFECT_CATEGORIES } from '../utils/analytics';

interface InspectionLedgerViewProps {
  records: InspectionRecord[];
  onAddRecord: (record: InspectionRecord) => void;
}

type SortKey =
  | 'inspection_date'
  | 'product_id'
  | 'production_batch'
  | 'inspection_quantity'
  | 'rejected_units'
  | 'defect_rate';

export const InspectionLedgerView: React.FC<InspectionLedgerViewProps> = ({
  records,
  onAddRecord,
}) => {
  const [sortKey, setSortKey] = useState<SortKey>('inspection_date');
  const [sortAsc, setSortAsc] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<InspectionRecord | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);

  // Add simulated inspection form state
  const [formDate, setFormDate] = useState('2026-12-11');
  const [formProductId, setFormProductId] = useState('PRD-1042');
  const [formBatch, setFormBatch] = useState('B-2612-09');
  const [formShift, setFormShift] = useState<ShiftType>('Day');
  const [formQty, setFormQty] = useState(200);
  const [formRejected, setFormRejected] = useState(5);
  const [formCategory, setFormCategory] = useState<DefectCategory>('Dimensional');
  const [formSeverity, setFormSeverity] = useState<DefectSeverity>('Major');
  const [formSubType, setFormSubType] = useState('Bore Concentricity Drift');
  const [formNotes, setFormNotes] = useState(
    'Simulated lot entry added for quality trend verification.'
  );

  const sortedRecords = useMemo(() => {
    const copy = [...records];
    copy.sort((a, b) => {
      let cmp = 0;
      if (sortKey === 'inspection_date') {
        cmp = a.inspection_date.localeCompare(b.inspection_date);
      } else if (sortKey === 'product_id') {
        cmp = a.product_id.localeCompare(b.product_id);
      } else if (sortKey === 'production_batch') {
        cmp = a.production_batch.localeCompare(b.production_batch);
      } else if (sortKey === 'inspection_quantity') {
        cmp = a.inspection_quantity - b.inspection_quantity;
      } else if (sortKey === 'rejected_units') {
        cmp = a.rejected_units - b.rejected_units;
      } else if (sortKey === 'defect_rate') {
        const ra = a.inspection_quantity > 0 ? a.rejected_units / a.inspection_quantity : 0;
        const rb = b.inspection_quantity > 0 ? b.rejected_units / b.inspection_quantity : 0;
        cmp = ra - rb;
      }
      return sortAsc ? cmp : -cmp;
    });
    return copy;
  }, [records, sortKey, sortAsc]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortAsc(!sortAsc);
    else {
      setSortKey(key);
      setSortAsc(false);
    }
  };

  const handleCreateRecord = (e: React.FormEvent) => {
    e.preventDefault();
    const product = PRODUCT_CATALOG.find((p) => p.product_id === formProductId)!;
    const qty = Math.max(10, Number(formQty) || 100);
    const rej = Math.min(qty, Math.max(0, Number(formRejected) || 0));
    const passed = qty - rej;

    const category: DefectCategory = rej === 0 ? 'None' : formCategory === 'None' ? 'Dimensional' : formCategory;
    const severity: DefectSeverity = rej === 0 ? 'None' : formSeverity === 'None' ? 'Minor' : formSeverity;
    const rejPct = (rej / qty) * 100;

    let status: InspectionStatus = 'Passed';
    if (rej > 0) {
      if (severity === 'Critical' || rejPct >= 6.5) status = 'Rejected';
      else if (severity === 'Major' && rejPct >= 3.2) status = 'Conditional Hold';
      else if (rejPct >= 2.2) status = 'Rework Required';
    }

    const newRec: InspectionRecord = {
      inspection_id: `INS-SIM-${String(records.length + 101).padStart(3, '0')}`,
      inspection_date: formDate,
      product_id: product.product_id,
      product_name: product.product_name,
      production_batch: formBatch.trim() || 'B-2612-09',
      production_line: product.default_line,
      shift: formShift,
      inspection_quantity: qty,
      passed_units: passed,
      rejected_units: rej,
      defect_category: category,
      defect_sub_type: rej === 0 ? 'No Defects Observed' : formSubType,
      defect_severity: severity,
      inspection_status: status,
      inspector_id: 'QA-SIM',
      aql_level: category === 'Functional' ? 'AQL 1.0' : 'AQL 1.5',
      notes: formNotes,
      data_origin: 'Simulated',
    };

    onAddRecord(newRec);
    setShowAddModal(false);
  };

  return (
    <div className="space-y-4">
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Simulated Quality Inspection Ledger
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Click any inspection lot row to inspect full defect notes and sampling metadata
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            Log Simulated Inspection
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
                <th className="py-2.5 px-4 whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => toggleSort('inspection_date')}
                    className="inline-flex items-center gap-1 hover:text-slate-900"
                  >
                    Date
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-2.5 px-4 whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => toggleSort('product_id')}
                    className="inline-flex items-center gap-1 hover:text-slate-900"
                  >
                    Product ID
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-2.5 px-4 whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => toggleSort('production_batch')}
                    className="inline-flex items-center gap-1 hover:text-slate-900"
                  >
                    Batch
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-2.5 px-3 text-right whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => toggleSort('inspection_quantity')}
                    className="inline-flex items-center gap-1 hover:text-slate-900"
                  >
                    Qty
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-2.5 px-3 text-right whitespace-nowrap">Passed</th>
                <th className="py-2.5 px-3 text-right whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => toggleSort('rejected_units')}
                    className="inline-flex items-center gap-1 hover:text-slate-900"
                  >
                    Rejected
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-2.5 px-3 text-right whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => toggleSort('defect_rate')}
                    className="inline-flex items-center gap-1 hover:text-slate-900"
                  >
                    Defect %
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-2.5 px-4 whitespace-nowrap">Category</th>
                <th className="py-2.5 px-4 whitespace-nowrap">Severity</th>
                <th className="py-2.5 px-4 whitespace-nowrap">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {sortedRecords.map((r) => {
                const defectRate =
                  r.inspection_quantity > 0
                    ? (r.rejected_units / r.inspection_quantity) * 100
                    : 0;
                return (
                  <tr
                    key={r.inspection_id}
                    onClick={() => setSelectedRecord(r)}
                    className="hover:bg-slate-50 cursor-pointer transition-colors"
                  >
                    <td className="py-2.5 px-4 font-mono tabular-nums text-slate-700 whitespace-nowrap">
                      {r.inspection_date}
                    </td>
                    <td className="py-2.5 px-4 whitespace-nowrap">
                      <span className="font-mono font-medium text-slate-900">
                        {r.product_id}
                      </span>
                      <span className="text-slate-400 mx-1.5">·</span>
                      <span className="text-slate-600">{r.product_name}</span>
                    </td>
                    <td className="py-2.5 px-4 font-mono text-slate-800 whitespace-nowrap">
                      {r.production_batch}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-700">
                      {r.inspection_quantity}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-700">
                      {r.passed_units}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums font-medium text-slate-900">
                      {r.rejected_units}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-700">
                      {defectRate.toFixed(2)}%
                    </td>
                    <td className="py-2.5 px-4 text-slate-700 whitespace-nowrap">
                      {r.defect_category}
                    </td>
                    <td className="py-2.5 px-4 whitespace-nowrap font-medium">
                      <span
                        className={
                          r.defect_severity === 'Critical'
                            ? 'text-red-700'
                            : r.defect_severity === 'Major'
                              ? 'text-amber-700'
                              : 'text-slate-600'
                        }
                      >
                        {r.defect_severity}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 whitespace-nowrap font-medium">
                      <span
                        className={
                          r.inspection_status === 'Rejected'
                            ? 'text-red-700'
                            : r.inspection_status === 'Conditional Hold' ||
                                r.inspection_status === 'Rework Required'
                              ? 'text-amber-700'
                              : 'text-emerald-700'
                        }
                      >
                        {r.inspection_status}
                      </span>
                    </td>
                  </tr>
                );
              })}
              {sortedRecords.length === 0 && (
                <tr>
                  <td colSpan={10} className="py-10 text-center text-sm text-slate-500">
                    No simulated inspection lots match the current filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Lot Detail Modal */}
      {selectedRecord && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Inspection lot details"
        >
          <div className="bg-white border border-slate-200 rounded-lg max-w-lg w-full p-6 space-y-4 shadow-lg">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-3">
              <div>
                <div className="text-xs font-mono text-slate-500">
                  {selectedRecord.inspection_id} · {selectedRecord.data_origin} Record
                </div>
                <h4 className="text-lg font-semibold text-slate-900 mt-0.5">
                  {selectedRecord.product_id} · {selectedRecord.product_name}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRecord(null)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded"
                aria-label="Close inspection detail"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-xs">
              <div>
                <dt className="text-slate-500">Inspection Date</dt>
                <dd className="font-mono text-slate-900 mt-0.5">
                  {selectedRecord.inspection_date}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Production Batch</dt>
                <dd className="font-mono text-slate-900 mt-0.5">
                  {selectedRecord.production_batch}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Line &amp; Shift</dt>
                <dd className="text-slate-900 mt-0.5">
                  {selectedRecord.production_line} · {selectedRecord.shift}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Inspector &amp; Sampling Plan</dt>
                <dd className="font-mono text-slate-900 mt-0.5">
                  {selectedRecord.inspector_id} · {selectedRecord.aql_level}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Units (Passed / Rejected / Total)</dt>
                <dd className="font-mono tabular-nums text-slate-900 mt-0.5">
                  {selectedRecord.passed_units} / {selectedRecord.rejected_units} /{' '}
                  {selectedRecord.inspection_quantity}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Classification &amp; Severity</dt>
                <dd className="text-slate-900 mt-0.5">
                  {selectedRecord.defect_category} ({selectedRecord.defect_severity})
                </dd>
              </div>
            </dl>

            <div className="pt-2 border-t border-slate-100 text-xs">
              <div className="text-slate-500">Defect Sub-Type &amp; Analyst Notes</div>
              <div className="font-medium text-slate-900 mt-1">
                {selectedRecord.defect_sub_type}
              </div>
              <p className="text-slate-600 mt-1 leading-relaxed">{selectedRecord.notes}</p>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setSelectedRecord(null)}
                className="px-4 py-2 text-xs font-medium text-slate-700 border border-slate-200 rounded-md hover:bg-slate-50"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Simulated Inspection Modal */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Log simulated inspection record"
        >
          <form
            onSubmit={handleCreateRecord}
            className="bg-white border border-slate-200 rounded-lg max-w-lg w-full p-6 space-y-4 shadow-lg"
          >
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <h4 className="text-base font-semibold text-slate-900">
                  Log Simulated Inspection Lot
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  Appends a synthetic test record to evaluate KPI &amp; Pareto response
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <label className="space-y-1">
                <span className="text-slate-600 font-medium">Inspection Date</span>
                <input
                  type="date"
                  required
                  value={formDate}
                  onChange={(e) => setFormDate(e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-slate-200 rounded-md"
                />
              </label>

              <label className="space-y-1">
                <span className="text-slate-600 font-medium">Product ID</span>
                <select
                  value={formProductId}
                  onChange={(e) => setFormProductId(e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-slate-200 rounded-md"
                >
                  {PRODUCT_CATALOG.map((p) => (
                    <option key={p.product_id} value={p.product_id}>
                      {p.product_id} · {p.product_name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1">
                <span className="text-slate-600 font-medium">Production Batch</span>
                <input
                  type="text"
                  required
                  value={formBatch}
                  onChange={(e) => setFormBatch(e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-slate-200 rounded-md font-mono"
                />
              </label>

              <label className="space-y-1">
                <span className="text-slate-600 font-medium">Shift</span>
                <select
                  value={formShift}
                  onChange={(e) => setFormShift(e.target.value as ShiftType)}
                  className="w-full px-2.5 py-1.5 border border-slate-200 rounded-md"
                >
                  <option value="Day">Day</option>
                  <option value="Swing">Swing</option>
                  <option value="Night">Night</option>
                </select>
              </label>

              <label className="space-y-1">
                <span className="text-slate-600 font-medium">Inspection Quantity</span>
                <input
                  type="number"
                  min={10}
                  max={5000}
                  required
                  value={formQty}
                  onChange={(e) => setFormQty(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 border border-slate-200 rounded-md font-mono"
                />
              </label>

              <label className="space-y-1">
                <span className="text-slate-600 font-medium">Rejected Units</span>
                <input
                  type="number"
                  min={0}
                  max={formQty}
                  required
                  value={formRejected}
                  onChange={(e) => setFormRejected(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 border border-slate-200 rounded-md font-mono"
                />
              </label>

              <label className="space-y-1">
                <span className="text-slate-600 font-medium">Defect Category</span>
                <select
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value as DefectCategory)}
                  disabled={formRejected === 0}
                  className="w-full px-2.5 py-1.5 border border-slate-200 rounded-md disabled:bg-slate-100"
                >
                  {DEFECT_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1">
                <span className="text-slate-600 font-medium">Severity</span>
                <select
                  value={formSeverity}
                  onChange={(e) => setFormSeverity(e.target.value as DefectSeverity)}
                  disabled={formRejected === 0}
                  className="w-full px-2.5 py-1.5 border border-slate-200 rounded-md disabled:bg-slate-100"
                >
                  <option value="Minor">Minor</option>
                  <option value="Major">Major</option>
                  <option value="Critical">Critical</option>
                </select>
              </label>
            </div>

            <label className="block space-y-1 text-xs">
              <span className="text-slate-600 font-medium">Defect Sub-Type</span>
              <input
                type="text"
                value={formSubType}
                disabled={formRejected === 0}
                onChange={(e) => setFormSubType(e.target.value)}
                className="w-full px-2.5 py-1.5 border border-slate-200 rounded-md disabled:bg-slate-100"
              />
            </label>

            <label className="block space-y-1 text-xs">
              <span className="text-slate-600 font-medium">Inspection Notes</span>
              <textarea
                rows={2}
                value={formNotes}
                onChange={(e) => setFormNotes(e.target.value)}
                className="w-full px-2.5 py-1.5 border border-slate-200 rounded-md"
              />
            </label>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="px-3.5 py-2 text-xs font-medium text-slate-700 border border-slate-200 rounded-md hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md"
              >
                Add Simulated Lot
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
