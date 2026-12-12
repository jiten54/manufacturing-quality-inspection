"""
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
