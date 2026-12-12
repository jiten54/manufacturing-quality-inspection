"""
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
    print(f"Lot Pass Rate      : {lot_pass_rate:.1f}%\n")
    print("--- Pareto Defect Breakdown ---")
    print(pareto.to_string(index=False))
    print("\n--- Shift Quality Breakdown ---")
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
