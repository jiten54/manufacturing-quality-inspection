# Manufacturing Quality Inspection & Defect Analysis Report

**Dataset Scope:** Simulated Manufacturing Quality Inspection Records (90-Day Window: 2026-09-14 to 2026-12-11)  
**Author Role:** Manufacturing Quality Analyst (Portfolio Case Study)  

> **Simulation Disclaimer:** All inspection records, batch identifiers, product codes, and quality metrics in this report are generated from a **simulated dataset** created to demonstrate quality engineering methodology, Pareto analysis, and CAPA planning. They do not represent actual factory inspection data, live MES production records, or ISO 9001 certification.

---

## 1. Executive Quality Summary

Across **108 simulated inspection lots** covering **21,972 inspected units** across 5 precision product lines and 18 production batches:

- **First-Pass Yield (FPY):** 96.34% (21,168 passed units)
- **Overall Defect / Rejection Rate:** 3.66% (804 rejected units)
- **Lot Acceptance Rate:** 41.7% of lots passed without hold, rework, or rejection
- **Critical Severity Incidents:** 20 inspection lots flagged for immediate containment

While baseline stable batches consistently perform above the **97.0% FPY** internal benchmark, targeted excursions in CNC machining tool wear, surface finishing bath chemistry, and Night/Swing assembly torque control account for the majority of unit rejections.

---

## 2. Defect Classification & Pareto (80/20) Analysis

Defects are classified into five standardized manufacturing quality categories:

| Defect Category | Defect Lots | Rejected Units | Share of Total Defects | Cumulative Share |
| --- | ---: | ---: | ---: | ---: |
| Surface | 30 | 246 | 30.6% | 30.6% |
| Dimensional | 21 | 195 | 24.3% | 54.9% |
| Assembly | 17 | 126 | 15.7% | 70.5% |
| Material | 17 | 122 | 15.2% | 85.7% |
| Functional | 12 | 115 | 14.3% | 100.0% |

### Key Pareto Takeaways
1. **Dimensional & Surface** defects represent the primary volume drivers, demonstrating classic Pareto concentration where the top two to three categories explain roughly 70–80% of all rejected units.
2. **Functional** defects occur at lower lot frequency but carry disproportionately higher **Critical** severity because electrical dielectric failures and IP67 seal leaks pose direct field-failure risk.

---

## 3. Batches Requiring Quality Action (< 94.5% FPY or Critical Flags)

| Batch ID | Product ID | First-Pass Yield | Defect Rate | Dominant Defect Category |
| --- | --- | ---: | ---: | --- |
| B-2610-04 | PRD-1042 | 94.42% | 5.58% | Dimensional |
| B-2610-06 | PRD-2085 | 92.79% | 7.21% | Surface |
| B-2611-02 | PRD-1042 | 94.30% | 5.70% | Dimensional |
| B-2611-05 | PRD-4029 | 95.10% | 4.90% | Material |
| B-2611-08 | PRD-2085 | 95.93% | 4.07% | Functional |
| B-2611-13 | PRD-5074 | 95.95% | 4.05% | Functional |

---

## 4. Recurring Quality Problems Identified

1. **REC-DIM-01 — CNC Bore Concentricity & Pitch Drift (Night Shift Concentration):** Repeat out-of-tolerance bore runout on `PRD-1042` (batches `B-2610-04`, `B-2611-02`) and gear pitch variance on `PRD-3110` (`B-2611-09`) linked to cutting insert flank wear exceeding 350 spindle cycles.
2. **REC-SUR-02 — Anodize Bath Pitting & WIP Handling Micro-Scratches:** Surface rejections on Line B (`PRD-2085`, `PRD-4029`) caused by rinse tank conductivity excursions and worn transfer tray dividers.
3. **REC-ASM-03 — Fastener Torque Under-Spec & Press-Fit Misalignment:** Assembly rework concentrated on Swing and Night shifts on Line C (`PRD-5074`, `PRD-3110`) due to pneumatic clutch drift and manual gasket seating variation.
4. **REC-MAT-04 — Incoming Alloy Porosity & Copper Delamination:** Supplier lot variability (`B-2609-07`, `B-2611-05`) escaping Certificate-of-Analysis-only receiving checks.
5. **REC-FUN-05 — End-of-Line Seal Leaks & Insulation Resistance Drops:** Critical functional rejections on `PRD-2085` and `PRD-5074` requiring transition from AQL sampling to 100% inline verification.

---

## 5. Summary of CAPA Recommendations

- **CAPA-2026-01 (P1 - Immediate):** Reduce CNC tool-life interlock limit to 300 cycles on Line A, institute 25-piece Night-shift air-gage bore checks, and deploy SPC X-bar/R warnings.
- **CAPA-2026-02 (P2 - High):** Install inline rinse-tank conductivity alarms and replace worn WIP tote dividers with PTFE-lined dunnage on Line B.
- **CAPA-2026-03 (P2 - High):** Upgrade pneumatic clutch screwdrivers to closed-loop DC electric torque-angle controllers and add poka-yoke gasket alignment pins on Line C.
- **CAPA-2026-04 (P2 - High):** Add AQL 1.0 ultrasonic C-scan receiving gate for raw aluminum billets and issue SCAR on affected heat lot.
- **CAPA-2026-05 (P1 - Immediate):** Transition end-of-line hi-pot and pressure-decay functional tests to 100% automated inline interlock with pre-potting dehumidification bake.
