# Manufacturing Quality Inspection & Defect Analysis System
<img width="1888" height="821" alt="Screenshot 2026-12-12 123929" src="https://github.com/user-attachments/assets/eb5ccdcb-d15d-4f51-a73c-e1516f6cdbeb" />

A practical, portfolio-ready manufacturing quality inspection and defect tracking system demonstrating applied knowledge of quality inspection workflows, AQL sampling concepts, five-category defect classification, Pareto (80/20) root-cause prioritization, batch yield tracking, and Corrective and Preventive Action (CAPA) engineering.

> **Important Disclaimer (Simulated Data):** All inspection logs, batch numbers, product identifiers, and quality metrics included in this project are **simulated synthetic records** created strictly for analytical demonstration. This project does not contain real factory MES/ERP inspection data and does not claim ISO 9001 certification or actual manufacturing facility deployment.

---

## Key Capabilities

- **Simulated Quality Inspection Dataset:** 108 structured inspection lots spanning 90 days, 18 production batches, 5 precision product families, 3 manufacturing lines, and 3 operational shifts.
- **Standardized Defect Taxonomy:** Classifies non-conformances across **Dimensional**, **Surface**, **Assembly**, **Material**, and **Functional** categories with **Critical / Major / Minor** severity grading and disposition statuses (`Passed`, `Conditional Hold`, `Rework Required`, `Rejected`).
- **Core Quality Engineering KPIs:**
  - **Defect Rate / Rejection Percentage** = `(Rejected Units / Inspection Quantity) * 100`
  - **First-Pass Yield (FPY)** = `(Passed Units / Inspection Quantity) * 100`
  - **Lot Acceptance Rate** = Percentage of inspected lots cleared without hold, rework, or rejection
  - **Batch-Wise Quality Performance** & **Shift Quality Variance**
- **Recurring Problem Detection & CAPA Register:** Identifies recurring batch/shift/line failure clusters and maps each cluster to Containment, Root Cause Analysis (5-Why, Fishbone, PFMEA, 8D, FTA), Corrective Action, Preventive Action, and Verification Metrics.
- **Dual Delivery:**
  1. **Interactive Web Application** (React + TypeScript + Tailwind CSS) featuring live multi-dimensional filtering, interactive SVG Pareto/FPY/Batch charts with PNG snapshot export, lot entry simulation, and one-click deliverable downloads.
  2. **Python Analytics & Dashboard** (`deliverables/manufacturing_quality_dashboard.py` using Streamlit, Pandas, and Plotly + `deliverables/quality_analysis.py` CLI script).

---

## Project Structure

```text
├── src/                                      # Interactive web dashboard (React + TypeScript)
├── deliverables/
│   ├── simulated_quality_inspections.csv     # Simulated inspection dataset (108 lots)
│   ├── manufacturing_quality_dashboard.py    # Python Streamlit + Plotly dashboard
│   ├── quality_analysis.py                   # Standalone Python CLI quality analyzer
│   ├── defect_analysis_report.md             # Formal defect analysis & CAPA report
│   └── requirements.txt                      # Python dependencies
└── README.md
```

---

## Running the Python Dashboard Locally

```bash
cd deliverables
python -m venv .venv
source .venv/bin/activate   # On Windows: .venv\Scripts\activate
pip install -r requirements.txt

# Run standalone statistical CLI summary
python quality_analysis.py

# Launch interactive Streamlit dashboard
streamlit run manufacturing_quality_dashboard.py
```

---

## Dataset Schema (`simulated_quality_inspections.csv`)

| Column | Description |
| --- | --- |
| `inspection_id` | Unique simulated inspection lot identifier |
| `inspection_date` | Inspection date (`YYYY-MM-DD`) |
| `product_id` | Product SKU code (`PRD-1042` through `PRD-5074`) |
| `production_batch` | Production batch code (e.g., `B-2610-04`) |
| `inspection_quantity` | Total units inspected in the lot |
| `passed_units` | Units passing inspection on first pass |
| `rejected_units` | Units failing inspection |
| `defect_category` | `Dimensional`, `Surface`, `Assembly`, `Material`, `Functional`, or `None` |
| `defect_severity` | `Critical`, `Major`, `Minor`, or `None` |
| `inspection_status` | `Passed`, `Conditional Hold`, `Rework Required`, or `Rejected` |
| `data_origin` | Explicitly labeled `Simulated` on every row |
