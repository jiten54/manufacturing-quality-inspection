import {
  BatchPerformance,
  CategorySummary,
  DefectCategory,
  DefectSeverity,
  FilterState,
  InspectionRecord,
  QualityKPIs,
  RecurringProblem,
  ShiftType,
} from '../types/quality';

export const DEFECT_CATEGORIES: Exclude<DefectCategory, 'None'>[] = [
  'Dimensional',
  'Surface',
  'Assembly',
  'Material',
  'Functional',
];

export function filterInspections(
  records: InspectionRecord[],
  filters: FilterState
): InspectionRecord[] {
  const q = filters.search.trim().toLowerCase();
  return records.filter((r) => {
    if (q) {
      const hay = `${r.inspection_id} ${r.product_id} ${r.product_name} ${r.production_batch} ${r.defect_category} ${r.defect_sub_type} ${r.production_line} ${r.notes}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    if (filters.productId !== 'All' && r.product_id !== filters.productId) return false;
    if (filters.batch !== 'All' && r.production_batch !== filters.batch) return false;
    if (filters.defectCategory !== 'All' && r.defect_category !== filters.defectCategory)
      return false;
    if (filters.severity !== 'All' && r.defect_severity !== filters.severity) return false;
    if (filters.status !== 'All' && r.inspection_status !== filters.status) return false;
    if (filters.line !== 'All' && r.production_line !== filters.line) return false;
    if (filters.shift !== 'All' && r.shift !== filters.shift) return false;
    if (filters.dateFrom && r.inspection_date < filters.dateFrom) return false;
    if (filters.dateTo && r.inspection_date > filters.dateTo) return false;
    return true;
  });
}

export function computeKPIs(records: InspectionRecord[]): QualityKPIs {
  const totalInspections = records.length;
  const totalInspectedUnits = records.reduce((s, r) => s + r.inspection_quantity, 0);
  const totalPassedUnits = records.reduce((s, r) => s + r.passed_units, 0);
  const totalRejectedUnits = records.reduce((s, r) => s + r.rejected_units, 0);

  const defectRatePct =
    totalInspectedUnits > 0 ? (totalRejectedUnits / totalInspectedUnits) * 100 : 0;
  const firstPassYieldPct =
    totalInspectedUnits > 0 ? (totalPassedUnits / totalInspectedUnits) * 100 : 0;
  const rejectionPct = defectRatePct;

  const passedLots = records.filter((r) => r.inspection_status === 'Passed').length;
  const lotPassRatePct = totalInspections > 0 ? (passedLots / totalInspections) * 100 : 0;
  const criticalIncidents = records.filter((r) => r.defect_severity === 'Critical').length;
  const batchesEvaluated = new Set(records.map((r) => r.production_batch)).size;

  return {
    totalInspections,
    totalInspectedUnits,
    totalPassedUnits,
    totalRejectedUnits,
    defectRatePct,
    firstPassYieldPct,
    rejectionPct,
    lotPassRatePct,
    criticalIncidents,
    batchesEvaluated,
  };
}

export function computeCategoryPareto(records: InspectionRecord[]): CategorySummary[] {
  const map = new Map<
    Exclude<DefectCategory, 'None'>,
    {
      incidentCount: number;
      rejectedUnits: number;
      criticalCount: number;
      majorCount: number;
      minorCount: number;
    }
  >();

  for (const cat of DEFECT_CATEGORIES) {
    map.set(cat, {
      incidentCount: 0,
      rejectedUnits: 0,
      criticalCount: 0,
      majorCount: 0,
      minorCount: 0,
    });
  }

  for (const r of records) {
    if (r.defect_category === 'None' || r.rejected_units === 0) continue;
    const entry = map.get(r.defect_category);
    if (!entry) continue;
    entry.incidentCount += 1;
    entry.rejectedUnits += r.rejected_units;
    if (r.defect_severity === 'Critical') entry.criticalCount += 1;
    else if (r.defect_severity === 'Major') entry.majorCount += 1;
    else if (r.defect_severity === 'Minor') entry.minorCount += 1;
  }

  const totalRejected = Array.from(map.values()).reduce((s, v) => s + v.rejectedUnits, 0);

  const sorted = Array.from(map.entries())
    .map(([category, v]) => ({
      category,
      ...v,
      sharePct: totalRejected > 0 ? (v.rejectedUnits / totalRejected) * 100 : 0,
      cumulativePct: 0,
    }))
    .sort((a, b) => b.rejectedUnits - a.rejectedUnits);

  let running = 0;
  for (const item of sorted) {
    running += item.sharePct;
    item.cumulativePct = Math.min(100, running);
  }

  return sorted;
}

export function computeBatchPerformance(records: InspectionRecord[]): BatchPerformance[] {
  const map = new Map<string, InspectionRecord[]>();
  for (const r of records) {
    const arr = map.get(r.production_batch) ?? [];
    arr.push(r);
    map.set(r.production_batch, arr);
  }

  const severityRank: Record<DefectSeverity, number> = {
    Critical: 3,
    Major: 2,
    Minor: 1,
    None: 0,
  };

  const results: BatchPerformance[] = [];
  for (const [batch, rows] of map.entries()) {
    const inspectedUnits = rows.reduce((s, r) => s + r.inspection_quantity, 0);
    const passedUnits = rows.reduce((s, r) => s + r.passed_units, 0);
    const rejectedUnits = rows.reduce((s, r) => s + r.rejected_units, 0);
    const fpyPct = inspectedUnits > 0 ? (passedUnits / inspectedUnits) * 100 : 100;
    const defectRatePct = inspectedUnits > 0 ? (rejectedUnits / inspectedUnits) * 100 : 0;

    // Dominant defect category by rejected units
    const catTotals = new Map<DefectCategory, number>();
    let highestSeverity: DefectSeverity = 'None';
    let latestDate = rows[0].inspection_date;

    for (const r of rows) {
      if (r.inspection_date > latestDate) latestDate = r.inspection_date;
      if (severityRank[r.defect_severity] > severityRank[highestSeverity]) {
        highestSeverity = r.defect_severity;
      }
      if (r.defect_category !== 'None') {
        catTotals.set(
          r.defect_category,
          (catTotals.get(r.defect_category) ?? 0) + r.rejected_units
        );
      }
    }

    let dominantDefect: DefectCategory = 'None';
    let maxUnits = 0;
    for (const [cat, units] of catTotals.entries()) {
      if (units > maxUnits) {
        maxUnits = units;
        dominantDefect = cat;
      }
    }

    let statusFlag: BatchPerformance['statusFlag'] = 'Nominal';
    if (fpyPct < 94.5 || highestSeverity === 'Critical') {
      statusFlag = 'Action Required';
    } else if (fpyPct < 97.0) {
      statusFlag = 'Watch';
    }

    results.push({
      production_batch: batch,
      product_id: rows[0].product_id,
      product_name: rows[0].product_name,
      production_line: rows[0].production_line,
      inspectionsCount: rows.length,
      inspectedUnits,
      passedUnits,
      rejectedUnits,
      fpyPct,
      defectRatePct,
      dominantDefect,
      highestSeverity,
      latestDate,
      statusFlag,
    });
  }

  return results.sort((a, b) => a.production_batch.localeCompare(b.production_batch));
}

export interface WeeklyTrendPoint {
  weekLabel: string;
  weekStart: string;
  inspectedUnits: number;
  rejectedUnits: number;
  fpyPct: number;
  defectRatePct: number;
}

export function computeWeeklyTrend(records: InspectionRecord[]): WeeklyTrendPoint[] {
  const weekMap = new Map<string, { inspected: number; rejected: number }>();

  for (const r of records) {
    const [y, m, d] = r.inspection_date.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d));
    const day = dt.getUTCDay();
    const diffToMon = (day + 6) % 7;
    const monday = new Date(Date.UTC(y, m - 1, d - diffToMon));
    const key = monday.toISOString().slice(0, 10);

    const prev = weekMap.get(key) ?? { inspected: 0, rejected: 0 };
    prev.inspected += r.inspection_quantity;
    prev.rejected += r.rejected_units;
    weekMap.set(key, prev);
  }

  return Array.from(weekMap.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([weekStart, val]) => {
      const fpyPct =
        val.inspected > 0 ? ((val.inspected - val.rejected) / val.inspected) * 100 : 100;
      const defectRatePct = val.inspected > 0 ? (val.rejected / val.inspected) * 100 : 0;
      return {
        weekLabel: weekStart.slice(5),
        weekStart,
        inspectedUnits: val.inspected,
        rejectedUnits: val.rejected,
        fpyPct,
        defectRatePct,
      };
    });
}

export interface ShiftPerformance {
  shift: ShiftType;
  inspections: number;
  inspectedUnits: number;
  rejectedUnits: number;
  defectRatePct: number;
  fpyPct: number;
}

export function computeShiftBreakdown(records: InspectionRecord[]): ShiftPerformance[] {
  const shifts: ShiftType[] = ['Day', 'Swing', 'Night'];
  return shifts.map((shift) => {
    const rows = records.filter((r) => r.shift === shift);
    const inspectedUnits = rows.reduce((s, r) => s + r.inspection_quantity, 0);
    const rejectedUnits = rows.reduce((s, r) => s + r.rejected_units, 0);
    const passedUnits = rows.reduce((s, r) => s + r.passed_units, 0);
    return {
      shift,
      inspections: rows.length,
      inspectedUnits,
      rejectedUnits,
      defectRatePct: inspectedUnits > 0 ? (rejectedUnits / inspectedUnits) * 100 : 0,
      fpyPct: inspectedUnits > 0 ? (passedUnits / inspectedUnits) * 100 : 100,
    };
  });
}

export function detectRecurringProblems(records: InspectionRecord[]): RecurringProblem[] {
  const totalRejectedAll = records.reduce((s, r) => s + r.rejected_units, 0);

  const configs: Array<{
    id: string;
    title: string;
    category: Exclude<DefectCategory, 'None'>;
    subTypes: string[];
    priority: RecurringProblem['priority'];
    hypothesis: string;
  }> = [
    {
      id: 'REC-DIM-01',
      title: 'CNC Bore Concentricity & Pitch Drift on Night Shifts',
      category: 'Dimensional',
      subTypes: ['Bore Concentricity Drift', 'Gear Tooth Pitch Variance'],
      priority: 'P1 - Immediate',
      hypothesis:
        'Tool flank wear beyond 350 spindle cycles on Line A & gear hobbing stations without automated Night-shift offset lockouts.',
    },
    {
      id: 'REC-SUR-02',
      title: 'Anodize Bath Pitting & WIP Handling Surface Scratches',
      category: 'Surface',
      subTypes: [
        'Anodize Pitting & Stains',
        'Handling Micro-Scratches',
        'Brazing Flux Residue & Scoring',
      ],
      priority: 'P2 - High',
      hypothesis:
        'Deionized rinse conductivity excursions and worn transfer tray dividers causing cosmetic rejection spikes.',
    },
    {
      id: 'REC-ASM-03',
      title: 'Fastener Torque Under-Spec & Press-Fit Misalignment',
      category: 'Assembly',
      subTypes: ['Gasket Pinch & Torque Under-Spec', 'Bearing Press-Fit Misalignment'],
      priority: 'P2 - High',
      hypothesis:
        'Pneumatic torque driver clutch variance and missing poka-yoke gasket alignment pins on Line C.',
    },
    {
      id: 'REC-MAT-04',
      title: 'Incoming Alloy Subsurface Porosity & Copper Delamination',
      category: 'Material',
      subTypes: ['Subsurface Alloy Porosity', 'Copper Clad Delamination'],
      priority: 'P2 - High',
      hypothesis:
        'Supplier raw heat lot #AL-884 voids and unverified plate surface oxidation escaping CoA-only receiving inspection.',
    },
    {
      id: 'REC-FUN-05',
      title: 'End-of-Line Pressure Decay Leaks & Stator Insulation Drops',
      category: 'Functional',
      subTypes: ['Pressure Decay Seal Leak', 'Insulation Resistance Drop'],
      priority: 'P1 - Immediate',
      hypothesis:
        'Micro-channel potting leaks and pre-cure moisture retention flagged during AQL functional testing.',
    },
  ];

  return configs
    .map((cfg) => {
      const matched = records.filter(
        (r) =>
          r.defect_category === cfg.category &&
          (cfg.subTypes.includes(r.defect_sub_type) || r.rejected_units > 0)
      );
      const exactSub = matched.filter((r) => cfg.subTypes.includes(r.defect_sub_type));
      const scope = exactSub.length >= 2 ? exactSub : matched;

      const totalRejectedUnits = scope.reduce((s, r) => s + r.rejected_units, 0);
      const affected_products = Array.from(new Set(scope.map((r) => r.product_id)));
      const affected_batches = Array.from(new Set(scope.map((r) => r.production_batch)));

      const lineCounts = new Map<string, number>();
      const shiftCounts = new Map<ShiftType, number>();
      let crit = 0;
      let maj = 0;
      let min = 0;

      for (const r of scope) {
        lineCounts.set(r.production_line, (lineCounts.get(r.production_line) ?? 0) + r.rejected_units);
        shiftCounts.set(r.shift, (shiftCounts.get(r.shift) ?? 0) + r.rejected_units);
        if (r.defect_severity === 'Critical') crit++;
        else if (r.defect_severity === 'Major') maj++;
        else if (r.defect_severity === 'Minor') min++;
      }

      const production_line =
        Array.from(lineCounts.entries()).sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'Multiple Lines';
      const topShift = Array.from(shiftCounts.entries()).sort((a, b) => b[1] - a[1])[0];
      const dominant_shift: RecurringProblem['dominant_shift'] =
        topShift && totalRejectedUnits > 0 && topShift[1] / totalRejectedUnits > 0.45
          ? topShift[0]
          : 'All Shifts';

      return {
        id: cfg.id,
        title: cfg.title,
        defect_category: cfg.category,
        defect_sub_type: cfg.subTypes[0],
        affected_products,
        affected_batches,
        production_line,
        dominant_shift,
        occurrenceCount: scope.length,
        totalRejectedUnits,
        shareOfDefectsPct:
          totalRejectedAll > 0 ? (totalRejectedUnits / totalRejectedAll) * 100 : 0,
        severityProfile: `${crit} Critical · ${maj} Major · ${min} Minor`,
        rootCauseHypothesis: cfg.hypothesis,
        priority: cfg.priority,
      };
    })
    .filter((p) => p.occurrenceCount > 0)
    .sort((a, b) => b.totalRejectedUnits - a.totalRejectedUnits);
}

export function inspectionsToCSV(records: InspectionRecord[]): string {
  const headers = [
    'inspection_id',
    'inspection_date',
    'product_id',
    'product_name',
    'production_batch',
    'production_line',
    'shift',
    'inspection_quantity',
    'passed_units',
    'rejected_units',
    'defect_rate_pct',
    'first_pass_yield_pct',
    'defect_category',
    'defect_sub_type',
    'defect_severity',
    'inspection_status',
    'inspector_id',
    'aql_level',
    'notes',
    'data_origin',
  ];

  const escape = (val: string | number) => {
    const str = String(val);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const lines = [headers.join(',')];
  for (const r of records) {
    const defectRate =
      r.inspection_quantity > 0
        ? ((r.rejected_units / r.inspection_quantity) * 100).toFixed(2)
        : '0.00';
    const fpy =
      r.inspection_quantity > 0
        ? ((r.passed_units / r.inspection_quantity) * 100).toFixed(2)
        : '100.00';

    lines.push(
      [
        r.inspection_id,
        r.inspection_date,
        r.product_id,
        r.product_name,
        r.production_batch,
        r.production_line,
        r.shift,
        r.inspection_quantity,
        r.passed_units,
        r.rejected_units,
        defectRate,
        fpy,
        r.defect_category,
        r.defect_sub_type,
        r.defect_severity,
        r.inspection_status,
        r.inspector_id,
        r.aql_level,
        r.notes,
        r.data_origin,
      ]
        .map(escape)
        .join(',')
    );
  }
  return lines.join('\n');
}
