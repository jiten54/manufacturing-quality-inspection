import {
  CAPARecommendation,
  DefectCategory,
  DefectSeverity,
  InspectionRecord,
  InspectionStatus,
  ProductCatalogItem,
  ShiftType,
} from '../types/quality';

export const PRODUCT_CATALOG: ProductCatalogItem[] = [
  {
    product_id: 'PRD-1042',
    product_name: 'Hydraulic Valve Body',
    process_type: '5-Axis CNC Machining',
    default_line: 'Line A - CNC Machining',
    target_fpy: 97.0,
  },
  {
    product_id: 'PRD-2085',
    product_name: 'Drive Stator Housing',
    process_type: 'Die-Cast & Anodizing',
    default_line: 'Line B - Surface & Finishing',
    target_fpy: 96.5,
  },
  {
    product_id: 'PRD-3110',
    product_name: 'Precision Gear Assembly',
    process_type: 'Hobbing & Press-Fit Assembly',
    default_line: 'Line C - Final Assembly',
    target_fpy: 97.5,
  },
  {
    product_id: 'PRD-4029',
    product_name: 'Thermal Manifold Plate',
    process_type: 'Vacuum Brazing & Milling',
    default_line: 'Line B - Surface & Finishing',
    target_fpy: 96.0,
  },
  {
    product_id: 'PRD-5074',
    product_name: 'Sensor Enclosure Module',
    process_type: 'Overmolding & Final Test',
    default_line: 'Line C - Final Assembly',
    target_fpy: 98.0,
  },
];

function mulberry32(seed: number) {
  let a = seed;
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface BatchSpec {
  batch: string;
  productId: string;
  startDate: string;
  endOffsetDays: number;
  baseQty: number;
  defectBias?: {
    category: Exclude<DefectCategory, 'None'>;
    subType: string;
    severity: Exclude<DefectSeverity, 'None'>;
    rateMultiplier: number;
    shiftBias?: ShiftType;
    note: string;
  };
}

const BATCH_SPECS: BatchSpec[] = [
  {
    batch: 'B-2609-01',
    productId: 'PRD-1042',
    startDate: '2026-09-14',
    endOffsetDays: 5,
    baseQty: 200,
  },
  {
    batch: 'B-2609-02',
    productId: 'PRD-2085',
    startDate: '2026-09-16',
    endOffsetDays: 6,
    baseQty: 180,
  },
  {
    batch: 'B-2609-04',
    productId: 'PRD-3110',
    startDate: '2026-09-21',
    endOffsetDays: 6,
    baseQty: 150,
  },
  {
    batch: 'B-2609-07',
    productId: 'PRD-4029',
    startDate: '2026-09-25',
    endOffsetDays: 6,
    baseQty: 160,
    defectBias: {
      category: 'Material',
      subType: 'Subsurface Alloy Porosity',
      severity: 'Major',
      rateMultiplier: 3.1,
      note: 'Elevated ultrasonic void readings linked to incoming billet heat lot #AL-884.',
    },
  },
  {
    batch: 'B-2610-01',
    productId: 'PRD-5074',
    startDate: '2026-10-02',
    endOffsetDays: 5,
    baseQty: 240,
  },
  {
    batch: 'B-2610-04',
    productId: 'PRD-1042',
    startDate: '2026-10-07',
    endOffsetDays: 7,
    baseQty: 220,
    defectBias: {
      category: 'Dimensional',
      subType: 'Bore Concentricity Drift',
      severity: 'Major',
      rateMultiplier: 4.2,
      shiftBias: 'Night',
      note: 'CMM check detected +0.028mm bore runout above tolerance after 380 spindle cycles.',
    },
  },
  {
    batch: 'B-2610-06',
    productId: 'PRD-2085',
    startDate: '2026-10-14',
    endOffsetDays: 6,
    baseQty: 200,
    defectBias: {
      category: 'Surface',
      subType: 'Anodize Pitting & Stains',
      severity: 'Minor',
      rateMultiplier: 3.6,
      note: 'Cosmetic surface pitting observed near mounting flange following rinse tank cycle.',
    },
  },
  {
    batch: 'B-2610-09',
    productId: 'PRD-3110',
    startDate: '2026-10-20',
    endOffsetDays: 6,
    baseQty: 160,
    defectBias: {
      category: 'Assembly',
      subType: 'Bearing Press-Fit Misalignment',
      severity: 'Major',
      rateMultiplier: 2.8,
      shiftBias: 'Swing',
      note: 'Axial seating depth out of spec on fixture #C2; manual re-press required.',
    },
  },
  {
    batch: 'B-2610-12',
    productId: 'PRD-5074',
    startDate: '2026-10-25',
    endOffsetDays: 6,
    baseQty: 250,
    defectBias: {
      category: 'Assembly',
      subType: 'Gasket Pinch & Torque Under-Spec',
      severity: 'Major',
      rateMultiplier: 3.4,
      shiftBias: 'Night',
      note: 'Automated torque driver #3 flagged intermittent under-torque on cover fasteners.',
    },
  },
  {
    batch: 'B-2611-02',
    productId: 'PRD-1042',
    startDate: '2026-11-02',
    endOffsetDays: 7,
    baseQty: 220,
    defectBias: {
      category: 'Dimensional',
      subType: 'Bore Concentricity Drift',
      severity: 'Critical',
      rateMultiplier: 4.5,
      shiftBias: 'Night',
      note: 'Repeat bore drift on Line A Spindle 2 during Night shift; tool insert fracture found.',
    },
  },
  {
    batch: 'B-2611-05',
    productId: 'PRD-4029',
    startDate: '2026-11-08',
    endOffsetDays: 6,
    baseQty: 180,
    defectBias: {
      category: 'Material',
      subType: 'Copper Clad Delamination',
      severity: 'Critical',
      rateMultiplier: 3.2,
      note: 'Localized braze voiding traced to oxide contamination on supplier plate lot.',
    },
  },
  {
    batch: 'B-2611-08',
    productId: 'PRD-2085',
    startDate: '2026-11-14',
    endOffsetDays: 6,
    baseQty: 210,
    defectBias: {
      category: 'Functional',
      subType: 'Insulation Resistance Drop',
      severity: 'Critical',
      rateMultiplier: 2.7,
      note: 'Hi-pot dielectric test failed on 4 stator slots; moisture ingress suspected.',
    },
  },
  {
    batch: 'B-2611-09',
    productId: 'PRD-3110',
    startDate: '2026-11-19',
    endOffsetDays: 6,
    baseQty: 175,
    defectBias: {
      category: 'Dimensional',
      subType: 'Gear Tooth Pitch Variance',
      severity: 'Major',
      rateMultiplier: 3.4,
      shiftBias: 'Night',
      note: 'Profile analyzer flagged involute pitch error exceeding DIN Class 7 bounds.',
    },
  },
  {
    batch: 'B-2611-13',
    productId: 'PRD-5074',
    startDate: '2026-11-24',
    endOffsetDays: 6,
    baseQty: 260,
    defectBias: {
      category: 'Functional',
      subType: 'Pressure Decay Seal Leak',
      severity: 'Critical',
      rateMultiplier: 2.9,
      shiftBias: 'Swing',
      note: 'IP67 pneumatic pressure-decay test rejected enclosures with micro-channel leak.',
    },
  },
  {
    batch: 'B-2612-01',
    productId: 'PRD-4029',
    startDate: '2026-12-01',
    endOffsetDays: 5,
    baseQty: 190,
    defectBias: {
      category: 'Surface',
      subType: 'Brazing Flux Residue & Scoring',
      severity: 'Minor',
      rateMultiplier: 3.0,
      note: 'Post-braze ultrasonic wash left residual flux film on manifold port faces.',
    },
  },
  {
    batch: 'B-2612-03',
    productId: 'PRD-1042',
    startDate: '2026-12-04',
    endOffsetDays: 5,
    baseQty: 210,
  },
  {
    batch: 'B-2612-05',
    productId: 'PRD-2085',
    startDate: '2026-12-06',
    endOffsetDays: 4,
    baseQty: 200,
    defectBias: {
      category: 'Surface',
      subType: 'Handling Micro-Scratches',
      severity: 'Minor',
      rateMultiplier: 2.6,
      note: 'Transfer tray dividers worn; minor scuffing detected under 500-lux visual check.',
    },
  },
  {
    batch: 'B-2612-07',
    productId: 'PRD-5074',
    startDate: '2026-12-08',
    endOffsetDays: 3,
    baseQty: 240,
  },
];

const DEFECT_SUBTYPES: Record<Exclude<DefectCategory, 'None'>, string[]> = {
  Dimensional: [
    'Bore Concentricity Drift',
    'Flange Thickness Out-of-Spec',
    'Gear Tooth Pitch Variance',
    'Thread Pitch Go/No-Go Fail',
  ],
  Surface: [
    'Anodize Pitting & Stains',
    'Handling Micro-Scratches',
    'Brazing Flux Residue & Scoring',
    'Machining Chatter Marks',
  ],
  Assembly: [
    'Gasket Pinch & Torque Under-Spec',
    'Bearing Press-Fit Misalignment',
    'Retaining Clip Unseated',
    'Harness Pin Back-Out',
  ],
  Material: [
    'Subsurface Alloy Porosity',
    'Copper Clad Delamination',
    'Raw Hardness Below 58 HRC',
    'Polymer Resin Splay Marks',
  ],
  Functional: [
    'Pressure Decay Seal Leak',
    'Insulation Resistance Drop',
    'Flow Rate Calibration Drift',
    'Acoustic Vibration Threshold Fail',
  ],
};

const INSPECTORS = ['QA-104', 'QA-108', 'QA-112', 'QA-119', 'QA-124'];
const SHIFTS: ShiftType[] = ['Day', 'Swing', 'Night'];

function addDays(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
}

export function generateSimulatedInspections(): InspectionRecord[] {
  const rand = mulberry32(20261211);
  const records: InspectionRecord[] = [];
  let seq = 1;

  for (const spec of BATCH_SPECS) {
    const product = PRODUCT_CATALOG.find((p) => p.product_id === spec.productId)!;
    // 6 inspection lots per batch => 18 * 6 = 108 inspection records
    for (let lotIdx = 0; lotIdx < 6; lotIdx++) {
      const dayOffset = Math.min(
        spec.endOffsetDays,
        Math.floor((lotIdx / 5) * spec.endOffsetDays)
      );
      const inspectionDate = addDays(spec.startDate, dayOffset);
      const shift = SHIFTS[(lotIdx + seq) % SHIFTS.length];
      const inspector = INSPECTORS[(lotIdx + seq * 2) % INSPECTORS.length];

      const qtyJitter = Math.round((rand() - 0.5) * 30);
      const inspectionQty = Math.max(80, spec.baseQty + qtyJitter);

      // Base defect rate ~1.4% to 2.2%, elevated during biased batches/shifts
      let baseRate = 0.008 + rand() * 0.016;
      const isBiasedLot =
        spec.defectBias &&
        (!spec.defectBias.shiftBias || spec.defectBias.shiftBias === shift || lotIdx >= 3);

      if (isBiasedLot && spec.defectBias) {
        baseRate *= spec.defectBias.rateMultiplier;
      }

      // ~26% of normal lots have 0 defects
      let rejectedUnits =
        !isBiasedLot && rand() < 0.28 ? 0 : Math.round(inspectionQty * baseRate);

      if (isBiasedLot && rejectedUnits < 4) {
        rejectedUnits = 4 + Math.floor(rand() * 6);
      }
      rejectedUnits = Math.min(rejectedUnits, Math.floor(inspectionQty * 0.18));
      const passedUnits = inspectionQty - rejectedUnits;

      let defectCategory: DefectCategory = 'None';
      let defectSubType = 'No Defects Observed';
      let defectSeverity: DefectSeverity = 'None';
      let inspectionStatus: InspectionStatus = 'Passed';
      let notes = 'Sample lot passed AQL visual and dimensional verification.';

      if (rejectedUnits > 0) {
        if (isBiasedLot && spec.defectBias) {
          defectCategory = spec.defectBias.category;
          defectSubType = spec.defectBias.subType;
          defectSeverity = spec.defectBias.severity;
          notes = spec.defectBias.note;
        } else {
          // Weighted baseline distribution
          const r = rand();
          if (r < 0.34) defectCategory = 'Dimensional';
          else if (r < 0.62) defectCategory = 'Surface';
          else if (r < 0.80) defectCategory = 'Assembly';
          else if (r < 0.91) defectCategory = 'Material';
          else defectCategory = 'Functional';

          const subList = DEFECT_SUBTYPES[defectCategory];
          defectSubType = subList[Math.floor(rand() * subList.length)];

          const rejPct = (rejectedUnits / inspectionQty) * 100;
          if (defectCategory === 'Functional' && rejPct > 2.5) {
            defectSeverity = 'Critical';
          } else if (rejPct > 3.2 || rand() < 0.42) {
            defectSeverity = 'Major';
          } else {
            defectSeverity = 'Minor';
          }
          notes = `Isolated ${defectSubType.toLowerCase()} flagged during in-process sampling.`;
        }

        const rejPct = (rejectedUnits / inspectionQty) * 100;
        if (defectSeverity === 'Critical' || rejPct >= 6.5) {
          inspectionStatus = 'Rejected';
        } else if (defectSeverity === 'Major' && rejPct >= 3.2) {
          inspectionStatus =
            defectCategory === 'Assembly' || defectCategory === 'Surface'
              ? 'Rework Required'
              : 'Conditional Hold';
        } else if (rejPct >= 2.2) {
          inspectionStatus = 'Rework Required';
        } else {
          inspectionStatus = 'Passed';
        }
      }

      records.push({
        inspection_id: `INS-${inspectionDate.slice(2, 4)}${inspectionDate.slice(5, 7)}-${String(seq).padStart(3, '0')}`,
        inspection_date: inspectionDate,
        product_id: product.product_id,
        product_name: product.product_name,
        production_batch: spec.batch,
        production_line: product.default_line,
        shift,
        inspection_quantity: inspectionQty,
        passed_units: passedUnits,
        rejected_units: rejectedUnits,
        defect_category: defectCategory,
        defect_sub_type: defectSubType,
        defect_severity: defectSeverity,
        inspection_status: inspectionStatus,
        inspector_id: inspector,
        aql_level: defectCategory === 'Functional' ? 'AQL 1.0' : 'AQL 1.5',
        notes,
        data_origin: 'Simulated',
      });

      seq++;
    }
  }

  return records.sort((a, b) => b.inspection_date.localeCompare(a.inspection_date));
}

export const INITIAL_INSPECTIONS: InspectionRecord[] = generateSimulatedInspections();

export const CAPA_REGISTER: CAPARecommendation[] = [
  {
    capa_id: 'CAPA-2026-01',
    linked_problem_id: 'REC-DIM-01',
    title: 'CNC Tool-Wear Offset Drift & Night-Shift Bore Concentricity Control',
    defect_category: 'Dimensional',
    priority: 'P1 - Immediate',
    containment_action:
      'Quarantine all unshipped units from batches B-2610-04, B-2611-02, and B-2611-09 for 100% CMM bore concentricity screening before release.',
    root_cause_method: '5-Why + Gage R&R Study',
    root_cause_summary:
      'Carbide boring bar inserts on Line A Spindle 2 exceeded the 350-cycle flank wear threshold during Night shifts without automated tool-life interlock or mid-shift offset verification.',
    corrective_action:
      'Reduce PLC tool-life counter limit from 450 to 300 cycles with hard spindle lockout; mandate first-article and every-25th-piece air-gage bore verification on Night shift.',
    preventive_action:
      'Deploy automated SPC X-bar/R control charts at Line A HMI triggering predictive tool change alerts at +/-75% tolerance band across all CNC workcenters.',
    owner_role: 'Manufacturing Engineering Lead',
    target_timeline: '14 Days (Containment: 24 Hours)',
    verification_metric: 'Dimensional FPY >= 98.5% and zero Critical bore runout lots over 4 consecutive weeks',
    status: 'Open',
  },
  {
    capa_id: 'CAPA-2026-02',
    linked_problem_id: 'REC-SUR-02',
    title: 'Anodize Bath Filtration & Post-Braze Surface Handling Protection',
    defect_category: 'Surface',
    priority: 'P2 - High',
    containment_action:
      'Sort affected Drive Stator Housing and Thermal Manifold batches under 500-lux inspection station; route reworkable cosmetic scuffs to light buffing cell.',
    root_cause_method: 'Fishbone (Ishikawa) Analysis',
    root_cause_summary:
      'Deionized rinse tank conductivity drifted above 45 uS/cm causing anodize pitting, compounded by worn elastomer dividers in WIP transfer trays causing micro-scratches.',
    corrective_action:
      'Replace rinse tank filtration cartridges and install inline conductivity alarm; replace all worn WIP tote dividers with non-marring PTFE-lined dunnage.',
    preventive_action:
      'Establish weekly preventive maintenance checklist for Line B chemical bath titration and quarterly dunnage wear audits.',
    owner_role: 'Process Quality Engineer',
    target_timeline: '21 Days',
    verification_metric: 'Surface defect rejection rate reduced below 0.8% across Line B batches',
    status: 'In Review',
  },
  {
    capa_id: 'CAPA-2026-03',
    linked_problem_id: 'REC-ASM-03',
    title: 'Torque Driver Calibration Lock & Poka-Yoke Gasket Seating Fixture',
    defect_category: 'Assembly',
    priority: 'P2 - High',
    containment_action:
      'Place Conditional Hold on Sensor Enclosure batch B-2610-12 and Gear Assembly batch B-2610-09; perform 100% torque audit and seal integrity re-test.',
    root_cause_method: 'Process FMEA (PFMEA) Review',
    root_cause_summary:
      'Intermittent slip in pneumatic clutch on torque driver #3 and lack of optical gasket presence/seating verification allowed pinched O-rings during Swing/Night assembly.',
    corrective_action:
      'Swap pneumatic driver for closed-loop DC electric transducer screwdriver with torque-angle controller lockout; retrofit Line C fixture with alignment pins.',
    preventive_action:
      'Standardize daily start-of-shift torque rundown verification puck test and operator visual standard work cards at all Line C stations.',
    owner_role: 'Assembly Operations Supervisor',
    target_timeline: '30 Days',
    verification_metric: 'Zero torque under-spec or gasket pinch escapes over next 3,000 assembled units',
    status: 'Scheduled',
  },
  {
    capa_id: 'CAPA-2026-04',
    linked_problem_id: 'REC-MAT-04',
    title: 'Incoming Billet Ultrasonic Screening & Supplier Lot Traceability Gate',
    defect_category: 'Material',
    priority: 'P2 - High',
    containment_action:
      'Segregate remaining raw alloy bar and copper-clad plate from supplier heat lot #AL-884; issue Supplier Corrective Action Request (SCAR).',
    root_cause_method: '8D Supplier Quality Investigation',
    root_cause_summary:
      'Incoming receiving inspection relied solely on paper Certificate of Analysis (CoA) without periodic ultrasonic porosity sampling or surface oxide wipe checks.',
    corrective_action:
      'Implement AQL 1.0 ultrasonic C-scan receiving gate for aluminum billets and dyne-pen surface cleanliness check on copper brazing plates prior to line release.',
    preventive_action:
      'Update Supplier Quality Manual requiring automated melt degassing logs per heat lot and bi-annual supplier process audits.',
    owner_role: 'Supplier Quality Assurance Lead',
    target_timeline: '30 Days',
    verification_metric: 'Material-driven lot holds reduced to < 0.3% of inspected volume',
    status: 'Open',
  },
  {
    capa_id: 'CAPA-2026-05',
    linked_problem_id: 'REC-FUN-05',
    title: '100% End-of-Line Pressure-Decay & Hi-Pot Dielectric Interlock',
    defect_category: 'Functional',
    priority: 'P1 - Immediate',
    containment_action:
      'Hold batches B-2611-08 and B-2611-13; execute 100% re-verification of hi-pot dielectric breakdown and IP67 pressure-decay seal test with serialized pass/fail logging.',
    root_cause_method: 'Fault Tree Analysis (FTA)',
    root_cause_summary:
      'Sample-based end-of-line functional testing missed intermittent micro-channel potting leaks and moisture-related stator insulation drops before pack-out.',
    corrective_action:
      'Transition Functional testing for PRD-2085 and PRD-5074 from AQL sampling to 100% automated inline test fixture with barcode-linked pass interlock.',
    preventive_action:
      'Add pre-potting dehumidification bake step (60C, 45 min) and automated fixture seal-ring calibration checks every 4 hours.',
    owner_role: 'Test & Reliability Engineering Lead',
    target_timeline: '14 Days',
    verification_metric: '100% functional test coverage with zero critical functional escapes',
    status: 'In Review',
  },
];
