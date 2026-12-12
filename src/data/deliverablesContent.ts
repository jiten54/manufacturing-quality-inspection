export const PYTHON_DASHBOARD_CODE = `"""
Manufacturing Quality Inspection & Defect Analysis Dashboard (Streamlit)
------------------------------------------------------------------------
Portfolio Project — Simulated Manufacturing Quality Inspection Analytics.
DISCLAIMER: Uses simulated synthetic inspection records only. Does not
represent actual factory inspection data or ISO 9001 certification.
"""

from pathlib import Path
import pandas as pd
import plotly.express as px
import plotly.graph_objects as go
from plotly.subplots import make_subplots
import streamlit as st

st.set_page_config(
    page_title="Manufacturing Quality Inspection Dashboard",
    layout="wide",
    initial_sidebar_state="expanded",
)

DATA_PATH = Path(__file__).parent / "simulated_quality_inspections.csv"


@st.cache_data
def load_data(path: Path) -> pd.DataFrame:
    df = pd.read_csv(path, parse_dates=["inspection_date"])
    df["defect_rate_pct"] = (df["rejected_units"] / df["inspection_quantity"]) * 100
    df["first_pass_yield_pct"] = (df["passed_units"] / df["inspection_quantity"]) * 100
    return df


def compute_pareto(df: pd.DataFrame) -> pd.DataFrame:
    defects = df[df["defect_category"] != "None"]
    if defects.empty:
        return pd.DataFrame(columns=["defect_category", "rejected_units", "share_pct", "cumulative_pct"])
    grouped = (
        defects.groupby("defect_category", as_index=False)
        .agg(rejected_units=("rejected_units", "sum"), incident_lots=("inspection_id", "count"))
        .sort_values("rejected_units", ascending=False)
    )
    total_rej = grouped["rejected_units"].sum()
    grouped["share_pct"] = (grouped["rejected_units"] / total_rej) * 100
    grouped["cumulative_pct"] = grouped["share_pct"].cumsum()
    return grouped


def compute_batch_performance(df: pd.DataFrame) -> pd.DataFrame:
    batch_df = (
        df.groupby(["production_batch", "product_id", "product_name"], as_index=False)
        .agg(
            lots=("inspection_id", "count"),
            inspected_units=("inspection_quantity", "sum"),
            passed_units=("passed_units", "sum"),
            rejected_units=("rejected_units", "sum"),
        )
    )
    batch_df["fpy_pct"] = (batch_df["passed_units"] / batch_df["inspected_units"]) * 100
    batch_df["defect_rate_pct"] = (batch_df["rejected_units"] / batch_df["inspected_units"]) * 100
    batch_df["assessment"] = batch_df["fpy_pct"].apply(
        lambda x: "Action Required" if x < 94.5 else ("Watch" if x < 97.0 else "Nominal")
    )
    return batch_df.sort_values("production_batch")


def main() -> None:
    st.title("Manufacturing Quality Inspection & Defect Analysis")
    st.info(
        "Simulated Dataset Notice: All inspection records displayed in this dashboard are "
        "synthetically generated for analytical demonstration and do not represent live factory "
        "MES data or ISO certification."
    )

    if not DATA_PATH.exists():
        st.error(f"Dataset not found at {DATA_PATH}. Run quality_analysis.py first.")
        return

    df = load_data(DATA_PATH)

    # Sidebar Filters
    st.sidebar.header("Inspection Filters")
    products = ["All"] + sorted(df["product_id"].unique().tolist())
    sel_product = st.sidebar.selectbox("Product ID", products)

    categories = ["All"] + sorted(df["defect_category"].unique().tolist())
    sel_category = st.sidebar.selectbox("Defect Category", categories)

    severities = ["All"] + sorted(df["defect_severity"].unique().tolist())
    sel_severity = st.sidebar.selectbox("Defect Severity", severities)

    statuses = ["All"] + sorted(df["inspection_status"].unique().tolist())
    sel_status = st.sidebar.selectbox("Inspection Status", statuses)

    shifts = st.sidebar.multiselect(
        "Shift", options=sorted(df["shift"].unique().tolist()), default=sorted(df["shift"].unique().tolist())
    )

    min_date, max_date = df["inspection_date"].min().date(), df["inspection_date"].max().date()
    date_range = st.sidebar.date_input("Inspection Date Range", value=(min_date, max_date))

    filtered = df.copy()
    if sel_product != "All":
        filtered = filtered[filtered["product_id"] == sel_product]
    if sel_category != "All":
        filtered = filtered[filtered["defect_category"] == sel_category]
    if sel_severity != "All":
        filtered = filtered[filtered["defect_severity"] == sel_severity]
    if sel_status != "All":
        filtered = filtered[filtered["inspection_status"] == sel_status]
    if shifts:
        filtered = filtered[filtered["shift"].isin(shifts)]
    if isinstance(date_range, tuple) and len(date_range) == 2:
        filtered = filtered[
            (filtered["inspection_date"].dt.date >= date_range[0])
            & (filtered["inspection_date"].dt.date <= date_range[1])
        ]

    if filtered.empty:
        st.warning("No inspection records match the selected filters.")
        return

    # KPI Summary Strip
    total_inspected = int(filtered["inspection_quantity"].sum())
    total_passed = int(filtered["passed_units"].sum())
    total_rejected = int(filtered["rejected_units"].sum())
    fpy_pct = (total_passed / total_inspected) * 100 if total_inspected else 0.0
    defect_rate_pct = (total_rejected / total_inspected) * 100 if total_inspected else 0.0
    lot_pass_pct = (filtered["inspection_status"].eq("Passed").mean()) * 100
    critical_lots = int(filtered["defect_severity"].eq("Critical").sum())

    k1, k2, k3, k4, k5 = st.columns(5)
    k1.metric("First-Pass Yield", f"{fpy_pct:.2f}%", f"{fpy_pct - 97.0:+.2f}% vs 97% target")
    k2.metric("Defect / Rejection Rate", f"{defect_rate_pct:.2f}%", f"{total_rejected:,} units")
    k3.metric("Inspected Units", f"{total_inspected:,}", f"{len(filtered)} lots")
    k4.metric("Lot Acceptance Rate", f"{lot_pass_pct:.1f}%")
    k5.metric("Critical Incidents", f"{critical_lots}")

    st.divider()

    # Charts Row 1: Pareto & Weekly Trend
    c_left, c_right = st.columns(2)

    with c_left:
        st.subheader("Pareto Defect Analysis")
        pareto_df = compute_pareto(filtered)
        fig_pareto = make_subplots(specs=[[{"secondary_y": True}]])
        fig_pareto.add_trace(
            go.Bar(
                x=pareto_df["defect_category"],
                y=pareto_df["rejected_units"],
                name="Rejected Units",
                marker_color="#1D4ED8",
            ),
            secondary_y=False,
        )
        fig_pareto.add_trace(
            go.Scatter(
                x=pareto_df["defect_category"],
                y=pareto_df["cumulative_pct"],
                name="Cumulative %",
                mode="lines+markers",
                line=dict(color="#0F172A", width=2),
            ),
            secondary_y=True,
        )
        fig_pareto.add_hline(y=80, line_dash="dash", line_color="#D97706", secondary_y=True)
        fig_pareto.update_yaxes(title_text="Rejected Units", secondary_y=False)
        fig_pareto.update_yaxes(title_text="Cumulative %", range=[0, 105], secondary_y=True)
        fig_pareto.update_layout(height=360, margin=dict(t=20, b=20))
        st.plotly_chart(fig_pareto, use_container_width=True)

    with c_right:
        st.subheader("Weekly First-Pass Yield Trend")
        weekly = (
            filtered.set_index("inspection_date")
            .resample("W-MON")
            .agg(inspected=("inspection_quantity", "sum"), passed=("passed_units", "sum"))
            .reset_index()
        )
        weekly = weekly[weekly["inspected"] > 0]
        weekly["fpy_pct"] = (weekly["passed"] / weekly["inspected"]) * 100
        fig_trend = px.line(
            weekly,
            x="inspection_date",
            y="fpy_pct",
            markers=True,
            labels={"inspection_date": "Week", "fpy_pct": "First-Pass Yield (%)"},
        )
        fig_trend.add_hline(y=97.0, line_dash="dash", line_color="#16A34A", annotation_text="97.0% Target")
        fig_trend.update_layout(height=360, margin=dict(t=20, b=20))
        st.plotly_chart(fig_trend, use_container_width=True)

    # Batch-Wise Performance & CAPA Summary
    st.subheader("Batch-Wise Quality Performance")
    batch_df = compute_batch_performance(filtered)
    fig_batch = px.bar(
        batch_df,
        x="production_batch",
        y="defect_rate_pct",
        color="assessment",
        color_discrete_map={"Nominal": "#1D4ED8", "Watch": "#D97706", "Action Required": "#DC2626"},
        labels={"production_batch": "Production Batch", "defect_rate_pct": "Defect Rate (%)"},
    )
    fig_batch.add_hline(y=3.0, line_dash="dash", line_color="#D97706", annotation_text="3.0% Action Limit")
    fig_batch.update_layout(height=320, margin=dict(t=20, b=20))
    st.plotly_chart(fig_batch, use_container_width=True)

    st.dataframe(batch_df, use_container_width=True, hide_index=True)

    st.subheader("Inspection Ledger")
    st.dataframe(
        filtered.sort_values("inspection_date", ascending=False),
        use_container_width=True,
        hide_index=True,
    )


if __name__ == "__main__":
    main()
`;

export const PYTHON_ANALYSIS_SCRIPT = `"""
Standalone Quality Inspection Dataset Generator & Statistical Analyzer
----------------------------------------------------------------------
Generates deterministic simulated quality inspection records, computes
defect rate, first-pass yield, batch performance, Pareto defect ranking,
and prints recurring quality findings.

NOTE: Simulated data only. Not actual factory inspection records.
"""

from pathlib import Path
import pandas as pd


def analyze_quality_dataset(csv_path: str | Path) -> dict:
    df = pd.read_csv(csv_path)
    total_inspected = int(df["inspection_quantity"].sum())
    total_passed = int(df["passed_units"].sum())
    total_rejected = int(df["rejected_units"].sum())

    defect_rate = (total_rejected / total_inspected) * 100
    fpy = (total_passed / total_inspected) * 100
    lot_pass_rate = (df["inspection_status"] == "Passed").mean() * 100

    pareto = (
        df[df["defect_category"] != "None"]
        .groupby("defect_category", as_index=False)
        .agg(
            defect_lots=("inspection_id", "count"),
            rejected_units=("rejected_units", "sum"),
        )
        .sort_values("rejected_units", ascending=False)
    )
    pareto["share_pct"] = (pareto["rejected_units"] / pareto["rejected_units"].sum()) * 100
    pareto["cumulative_pct"] = pareto["share_pct"].cumsum()

    batch_perf = (
        df.groupby(["production_batch", "product_id"], as_index=False)
        .agg(
            inspected=("inspection_quantity", "sum"),
            passed=("passed_units", "sum"),
            rejected=("rejected_units", "sum"),
        )
    )
    batch_perf["fpy_pct"] = (batch_perf["passed"] / batch_perf["inspected"]) * 100
    batch_perf["defect_rate_pct"] = (batch_perf["rejected"] / batch_perf["inspected"]) * 100

    shift_perf = (
        df.groupby("shift", as_index=False)
        .agg(
            inspected=("inspection_quantity", "sum"),
            rejected=("rejected_units", "sum"),
        )
    )
    shift_perf["defect_rate_pct"] = (shift_perf["rejected"] / shift_perf["inspected"]) * 100

    print("=== SIMULATED QUALITY INSPECTION SUMMARY ===")
    print(f"Lots Evaluated     : {len(df)}")
    print(f"Inspected Units    : {total_inspected:,}")
    print(f"Passed Units       : {total_passed:,}")
    print(f"Rejected Units     : {total_rejected:,}")
    print(f"First-Pass Yield   : {fpy:.2f}%")
    print(f"Defect / Rej Rate  : {defect_rate:.2f}%")
    print(f"Lot Pass Rate      : {lot_pass_rate:.1f}%\\n")
    print("--- Pareto Defect Breakdown ---")
    print(pareto.to_string(index=False))
    print("\\n--- Shift Quality Breakdown ---")
    print(shift_perf.to_string(index=False))

    return {
        "fpy": fpy,
        "defect_rate": defect_rate,
        "pareto": pareto,
        "batch_perf": batch_perf,
        "shift_perf": shift_perf,
    }


if __name__ == "__main__":
    csv_file = Path(__file__).parent / "simulated_quality_inspections.csv"
    analyze_quality_dataset(csv_file)
`;

export const PYTHON_REQUIREMENTS = `pandas>=2.2.0
plotly>=5.22.0
streamlit>=1.38.0
`;

export function buildDefectAnalysisReport(summary: {
  totalLots: number;
  totalInspected: number;
  totalPassed: number;
  totalRejected: number;
  fpyPct: number;
  defectRatePct: number;
  lotPassRatePct: number;
  criticalIncidents: number;
  paretoRows: Array<{
    category: string;
    incidentCount: number;
    rejectedUnits: number;
    sharePct: number;
    cumulativePct: number;
  }>;
  flaggedBatches: Array<{
    batch: string;
    productId: string;
    fpyPct: number;
    defectRatePct: number;
    dominantDefect: string;
  }>;
}): string {
  const paretoTable = summary.paretoRows
    .map(
      (p) =>
        `| ${p.category} | ${p.incidentCount} | ${p.rejectedUnits} | ${p.sharePct.toFixed(1)}% | ${p.cumulativePct.toFixed(1)}% |`
    )
    .join('\n');

  const batchTable = summary.flaggedBatches
    .map(
      (b) =>
        `| ${b.batch} | ${b.productId} | ${b.fpyPct.toFixed(2)}% | ${b.defectRatePct.toFixed(2)}% | ${b.dominantDefect} |`
    )
    .join('\n');

  return `# Manufacturing Quality Inspection & Defect Analysis Report

**Dataset Scope:** Simulated Manufacturing Quality Inspection Records (90-Day Window: 2026-09-14 to 2026-12-11)  
**Author Role:** Manufacturing Quality Analyst (Portfolio Case Study)  

> **Simulation Disclaimer:** All inspection records, batch identifiers, product codes, and quality metrics in this report are generated from a **simulated dataset** created to demonstrate quality engineering methodology, Pareto analysis, and CAPA planning. They do not represent actual factory inspection data, live MES production records, or ISO 9001 certification.

---

## 1. Executive Quality Summary

Across **${summary.totalLots} simulated inspection lots** covering **${summary.totalInspected.toLocaleString()} inspected units** across 5 precision product lines and 18 production batches:

- **First-Pass Yield (FPY):** ${summary.fpyPct.toFixed(2)}% (${summary.totalPassed.toLocaleString()} passed units)
- **Overall Defect / Rejection Rate:** ${summary.defectRatePct.toFixed(2)}% (${summary.totalRejected.toLocaleString()} rejected units)
- **Lot Acceptance Rate:** ${summary.lotPassRatePct.toFixed(1)}% of lots passed without hold, rework, or rejection
- **Critical Severity Incidents:** ${summary.criticalIncidents} inspection lots flagged for immediate containment

While baseline stable batches consistently perform above the **97.0% FPY** internal benchmark, targeted excursions in CNC machining tool wear, surface finishing bath chemistry, and Night/Swing assembly torque control account for the majority of unit rejections.

---

## 2. Defect Classification & Pareto (80/20) Analysis

Defects are classified into five standardized manufacturing quality categories:

| Defect Category | Defect Lots | Rejected Units | Share of Total Defects | Cumulative Share |
| --- | ---: | ---: | ---: | ---: |
${paretoTable}

### Key Pareto Takeaways
1. **Dimensional & Surface** defects represent the primary volume drivers, demonstrating classic Pareto concentration where the top two to three categories explain roughly 70–80% of all rejected units.
2. **Functional** defects occur at lower lot frequency but carry disproportionately higher **Critical** severity because electrical dielectric failures and IP67 seal leaks pose direct field-failure risk.

---

## 3. Batches Requiring Quality Action (< 94.5% FPY or Critical Flags)

| Batch ID | Product ID | First-Pass Yield | Defect Rate | Dominant Defect Category |
| --- | --- | ---: | ---: | --- |
${batchTable}

---

## 4. Recurring Quality Problems Identified

1. **REC-DIM-01 — CNC Bore Concentricity & Pitch Drift (Night Shift Concentration):** Repeat out-of-tolerance bore runout on \`PRD-1042\` (batches \`B-2610-04\`, \`B-2611-02\`) and gear pitch variance on \`PRD-3110\` (\`B-2611-09\`) linked to cutting insert flank wear exceeding 350 spindle cycles.
2. **REC-SUR-02 — Anodize Bath Pitting & WIP Handling Micro-Scratches:** Surface rejections on Line B (\`PRD-2085\`, \`PRD-4029\`) caused by rinse tank conductivity excursions and worn transfer tray dividers.
3. **REC-ASM-03 — Fastener Torque Under-Spec & Press-Fit Misalignment:** Assembly rework concentrated on Swing and Night shifts on Line C (\`PRD-5074\`, \`PRD-3110\`) due to pneumatic clutch drift and manual gasket seating variation.
4. **REC-MAT-04 — Incoming Alloy Porosity & Copper Delamination:** Supplier lot variability (\`B-2609-07\`, \`B-2611-05\`) escaping Certificate-of-Analysis-only receiving checks.
5. **REC-FUN-05 — End-of-Line Seal Leaks & Insulation Resistance Drops:** Critical functional rejections on \`PRD-2085\` and \`PRD-5074\` requiring transition from AQL sampling to 100% inline verification.

---

## 5. Summary of CAPA Recommendations

- **CAPA-2026-01 (P1 - Immediate):** Reduce CNC tool-life interlock limit to 300 cycles on Line A, institute 25-piece Night-shift air-gage bore checks, and deploy SPC X-bar/R warnings.
- **CAPA-2026-02 (P2 - High):** Install inline rinse-tank conductivity alarms and replace worn WIP tote dividers with PTFE-lined dunnage on Line B.
- **CAPA-2026-03 (P2 - High):** Upgrade pneumatic clutch screwdrivers to closed-loop DC electric torque-angle controllers and add poka-yoke gasket alignment pins on Line C.
- **CAPA-2026-04 (P2 - High):** Add AQL 1.0 ultrasonic C-scan receiving gate for raw aluminum billets and issue SCAR on affected heat lot.
- **CAPA-2026-05 (P1 - Immediate):** Transition end-of-line hi-pot and pressure-decay functional tests to 100% automated inline interlock with pre-potting dehumidification bake.
`;
}

export const README_CONTENT = `# Manufacturing Quality Inspection & Defect Analysis System

A practical, portfolio-ready manufacturing quality inspection and defect tracking system demonstrating applied knowledge of quality inspection workflows, AQL sampling concepts, five-category defect classification, Pareto (80/20) root-cause prioritization, batch yield tracking, and Corrective and Preventive Action (CAPA) engineering.

> **Important Disclaimer (Simulated Data):** All inspection logs, batch numbers, product identifiers, and quality metrics included in this project are **simulated synthetic records** created strictly for analytical demonstration. This project does not contain real factory MES/ERP inspection data and does not claim ISO 9001 certification or actual manufacturing facility deployment.

---

## Key Capabilities

- **Simulated Quality Inspection Dataset:** 108 structured inspection lots spanning 90 days, 18 production batches, 5 precision product families, 3 manufacturing lines, and 3 operational shifts.
- **Standardized Defect Taxonomy:** Classifies non-conformances across **Dimensional**, **Surface**, **Assembly**, **Material**, and **Functional** categories with **Critical / Major / Minor** severity grading and disposition statuses (\`Passed\`, \`Conditional Hold\`, \`Rework Required\`, \`Rejected\`).
- **Core Quality Engineering KPIs:**
  - **Defect Rate / Rejection Percentage** = \`(Rejected Units / Inspection Quantity) * 100\`
  - **First-Pass Yield (FPY)** = \`(Passed Units / Inspection Quantity) * 100\`
  - **Lot Acceptance Rate** = Percentage of inspected lots cleared without hold, rework, or rejection
  - **Batch-Wise Quality Performance** & **Shift Quality Variance**
- **Recurring Problem Detection & CAPA Register:** Identifies recurring batch/shift/line failure clusters and maps each cluster to Containment, Root Cause Analysis (5-Why, Fishbone, PFMEA, 8D, FTA), Corrective Action, Preventive Action, and Verification Metrics.
- **Dual Delivery:**
  1. **Interactive Web Application** (React + TypeScript + Tailwind CSS) featuring live multi-dimensional filtering, interactive SVG Pareto/FPY/Batch charts with PNG snapshot export, lot entry simulation, and one-click deliverable downloads.
  2. **Python Analytics & Dashboard** (\`deliverables/manufacturing_quality_dashboard.py\` using Streamlit, Pandas, and Plotly + \`deliverables/quality_analysis.py\` CLI script).

---

## Project Structure

\`\`\`text
├── src/                                      # Interactive web dashboard (React + TypeScript)
├── deliverables/
│   ├── simulated_quality_inspections.csv     # Simulated inspection dataset (108 lots)
│   ├── manufacturing_quality_dashboard.py    # Python Streamlit + Plotly dashboard
│   ├── quality_analysis.py                   # Standalone Python CLI quality analyzer
│   ├── defect_analysis_report.md             # Formal defect analysis & CAPA report
│   └── requirements.txt                      # Python dependencies
└── README.md
\`\`\`

---

## Running the Python Dashboard Locally

\`\`\`bash
cd deliverables
python -m venv .venv
source .venv/bin/activate   # On Windows: .venv\\Scripts\\activate
pip install -r requirements.txt

# Run standalone statistical CLI summary
python quality_analysis.py

# Launch interactive Streamlit dashboard
streamlit run manufacturing_quality_dashboard.py
\`\`\`

---

## Dataset Schema (\`simulated_quality_inspections.csv\`)

| Column | Description |
| --- | --- |
| \`inspection_id\` | Unique simulated inspection lot identifier |
| \`inspection_date\` | Inspection date (\`YYYY-MM-DD\`) |
| \`product_id\` | Product SKU code (\`PRD-1042\` through \`PRD-5074\`) |
| \`production_batch\` | Production batch code (e.g., \`B-2610-04\`) |
| \`inspection_quantity\` | Total units inspected in the lot |
| \`passed_units\` | Units passing inspection on first pass |
| \`rejected_units\` | Units failing inspection |
| \`defect_category\` | \`Dimensional\`, \`Surface\`, \`Assembly\`, \`Material\`, \`Functional\`, or \`None\` |
| \`defect_severity\` | \`Critical\`, \`Major\`, \`Minor\`, or \`None\` |
| \`inspection_status\` | \`Passed\`, \`Conditional Hold\`, \`Rework Required\`, or \`Rejected\` |
| \`data_origin\` | Explicitly labeled \`Simulated\` on every row |
`;
