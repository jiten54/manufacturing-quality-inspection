export type DefectCategory =
  | 'Dimensional'
  | 'Surface'
  | 'Assembly'
  | 'Material'
  | 'Functional'
  | 'None';

export type DefectSeverity = 'Critical' | 'Major' | 'Minor' | 'None';

export type InspectionStatus =
  | 'Passed'
  | 'Conditional Hold'
  | 'Rework Required'
  | 'Rejected';

export type ShiftType = 'Day' | 'Swing' | 'Night';

export interface InspectionRecord {
  inspection_id: string;
  inspection_date: string;
  product_id: string;
  product_name: string;
  production_batch: string;
  production_line: string;
  shift: ShiftType;
  inspection_quantity: number;
  passed_units: number;
  rejected_units: number;
  defect_category: DefectCategory;
  defect_sub_type: string;
  defect_severity: DefectSeverity;
  inspection_status: InspectionStatus;
  inspector_id: string;
  aql_level: string;
  notes: string;
  data_origin: 'Simulated';
}

export interface ProductCatalogItem {
  product_id: string;
  product_name: string;
  process_type: string;
  default_line: string;
  target_fpy: number;
}

export interface QualityKPIs {
  totalInspections: number;
  totalInspectedUnits: number;
  totalPassedUnits: number;
  totalRejectedUnits: number;
  defectRatePct: number;
  firstPassYieldPct: number;
  rejectionPct: number;
  lotPassRatePct: number;
  criticalIncidents: number;
  batchesEvaluated: number;
}

export interface CategorySummary {
  category: Exclude<DefectCategory, 'None'>;
  incidentCount: number;
  rejectedUnits: number;
  sharePct: number;
  cumulativePct: number;
  criticalCount: number;
  majorCount: number;
  minorCount: number;
}

export interface BatchPerformance {
  production_batch: string;
  product_id: string;
  product_name: string;
  production_line: string;
  inspectionsCount: number;
  inspectedUnits: number;
  passedUnits: number;
  rejectedUnits: number;
  fpyPct: number;
  defectRatePct: number;
  dominantDefect: DefectCategory;
  highestSeverity: DefectSeverity;
  latestDate: string;
  statusFlag: 'Nominal' | 'Watch' | 'Action Required';
}

export interface RecurringProblem {
  id: string;
  title: string;
  defect_category: Exclude<DefectCategory, 'None'>;
  defect_sub_type: string;
  affected_products: string[];
  affected_batches: string[];
  production_line: string;
  dominant_shift: ShiftType | 'All Shifts';
  occurrenceCount: number;
  totalRejectedUnits: number;
  shareOfDefectsPct: number;
  severityProfile: string;
  rootCauseHypothesis: string;
  priority: 'P1 - Immediate' | 'P2 - High' | 'P3 - Moderate';
}

export interface CAPARecommendation {
  capa_id: string;
  linked_problem_id: string;
  title: string;
  defect_category: Exclude<DefectCategory, 'None'>;
  priority: 'P1 - Immediate' | 'P2 - High' | 'P3 - Moderate';
  containment_action: string;
  root_cause_method: string;
  root_cause_summary: string;
  corrective_action: string;
  preventive_action: string;
  owner_role: string;
  target_timeline: string;
  verification_metric: string;
  status: 'Open' | 'In Review' | 'Scheduled';
}

export interface FilterState {
  search: string;
  productId: string;
  batch: string;
  defectCategory: string;
  severity: string;
  status: string;
  line: string;
  shift: string;
  dateFrom: string;
  dateTo: string;
}
