"""
BENGALURU CRIME PATTERN RECOGNITION AND VISUALIZATION
Based on the figures presented in the project PDF (2021–2023).

Requirements:
    pip install pandas matplotlib

Run:
    python bengaluru_crime_analysis.py

Outputs:
    bengaluru_crime_outputs/
        annual_crime_data.csv
        women_cybercrime_data.csv
        selected_police_indicators_2023.csv
        descriptive_summary.csv
        percentage_changes.csv
        *.png charts

Note:
The PDF contains curated annual aggregates and selected 2023 police-reported
indicators. This script does not claim to audit raw FIR/OpenCity CSV records.
NCRB metropolitan-series figures and selected Bengaluru City Police figures
are kept in separate datasets because their coverage/definitions may differ.
"""

from pathlib import Path
import pandas as pd
import matplotlib.pyplot as plt

OUTPUT_DIR = Path("bengaluru_crime_outputs")
OUTPUT_DIR.mkdir(exist_ok=True)

# ---------------------------------------------------------------------
# 1. DATA INPUT
# Values transcribed from the project's slides.
# ---------------------------------------------------------------------

annual_data = pd.DataFrame({
    "Year": [2021, 2022, 2023],
    "IPC_Cases": [21548, 28666, 41637],
    "SLL_Cases": [14762, 17521, 26883],
    "Total_IPC_SLL": [36310, 46187, 68520],
})

social_data = pd.DataFrame({
    "Year": [2021, 2022, 2023],
    "Women_Cases": [3127, 3924, 4870],
    "Cyber_Cases": [6423, 9940, 17631],
})

# Selected Bengaluru City Police figures reported for 2023.
# These are not merged with the NCRB metropolitan annual series.
police_indicators = pd.DataFrame({
    "Offence_Head": [
        "Molestation",
        "Dowry Prohibition Act",
        "Cruelty by husband/relatives",
        "Rape",
        "Immoral trafficking",
        "Insulting modesty",
        "Dowry death",
    ],
    "Reported_Cases": [1135, 1007, 696, 176, 161, 60, 25],
})

child_safety = pd.DataFrame({
    "Indicator": [
        "POCSO cases",
        "Other child-crime cases",
        "Accidental deaths",
        "Suicides",
    ],
    "Cases": [560, 71, 5848, 2358],
})

# ---------------------------------------------------------------------
# 2. DATA CLEANING AND VALIDATION
# ---------------------------------------------------------------------

def clean_and_validate():
    numeric_columns = ["Year", "IPC_Cases", "SLL_Cases", "Total_IPC_SLL"]

    for column in numeric_columns:
        annual_data[column] = pd.to_numeric(annual_data[column], errors="coerce")

    for column in ["Year", "Women_Cases", "Cyber_Cases"]:
        social_data[column] = pd.to_numeric(social_data[column], errors="coerce")

    annual_data.dropna(subset=numeric_columns, inplace=True)
    social_data.dropna(subset=["Year", "Women_Cases", "Cyber_Cases"], inplace=True)

    # Retain non-negative counts.
    count_columns = ["IPC_Cases", "SLL_Cases", "Total_IPC_SLL"]
    annual_data.loc[:, count_columns] = annual_data[count_columns].clip(lower=0)

    social_data.loc[:, ["Women_Cases", "Cyber_Cases"]] = (
        social_data[["Women_Cases", "Cyber_Cases"]].clip(lower=0)
    )

    # Check unique years and arithmetic consistency.
    assert annual_data["Year"].is_unique, "Duplicate years found in annual data."
    assert social_data["Year"].is_unique, "Duplicate years found in social data."
    assert (
        annual_data["IPC_Cases"] + annual_data["SLL_Cases"]
        == annual_data["Total_IPC_SLL"]
    ).all(), "IPC + SLL does not equal the published total."

    assert (police_indicators["Reported_Cases"] >= 0).all()
    assert (child_safety["Cases"] >= 0).all()

    print("Data validation completed successfully.")
    print(f"Annual records retained: {len(annual_data)}")
    print(f"Social-category records retained: {len(social_data)}")


# ---------------------------------------------------------------------
# 3. DERIVED METRICS AND STATISTICAL SUMMARY
# ---------------------------------------------------------------------

def calculate_percentage_changes():
    result = annual_data[["Year", "Total_IPC_SLL"]].copy()
    result["Yearly_Growth_Percent"] = (
        result["Total_IPC_SLL"].pct_change() * 100
    )
    result["Growth_From_2021_Percent"] = (
        (result["Total_IPC_SLL"] / result["Total_IPC_SLL"].iloc[0] - 1) * 100
    )
    return result


def calculate_summary():
    series = {
        "Total IPC + SLL": annual_data["Total_IPC_SLL"],
        "Women crime": social_data["Women_Cases"],
        "Cybercrime": social_data["Cyber_Cases"],
    }

    rows = []
    for name, values in series.items():
        rows.append({
            "Series": name,
            "Mean": values.mean(),
            "Median": values.median(),
            "Minimum": values.min(),
            "Maximum": values.max(),
            "Range": values.max() - values.min(),
            "Sample_Standard_Deviation": values.std(ddof=1),
        })

    return pd.DataFrame(rows)


def print_findings(growth):
    total = annual_data["Total_IPC_SLL"]
    women = social_data["Women_Cases"]
    cyber = social_data["Cyber_Cases"]

    total_growth = (total.iloc[-1] / total.iloc[0] - 1) * 100
    women_growth = (women.iloc[-1] / women.iloc[0] - 1) * 100
    cyber_growth = (cyber.iloc[-1] / cyber.iloc[0] - 1) * 100

    print("\n" + "=" * 65)
    print("BENGALURU CRIME PATTERN ANALYSIS: KEY FINDINGS")
    print("=" * 65)
    print(f"Total IPC + SLL cases in 2023: {total.iloc[-1]:,}")
    print(f"Total IPC + SLL growth, 2021–2023: {total_growth:.1f}%")
    print(f"Women-crime registered-case growth, 2021–2023: {women_growth:.1f}%")
    print(f"Cybercrime registered-case growth, 2021–2023: {cyber_growth:.1f}%")
    print("\nYear-wise total crime growth:")
    print(growth.to_string(index=False))
    print("\nInterpretation: these are police registration counts, not a complete")
    print("measure of all crime. Reporting and registration practices can affect them.")


# ---------------------------------------------------------------------
# 4. VISUALIZATIONS
# ---------------------------------------------------------------------

def save_chart(filename):
    plt.tight_layout()
    plt.savefig(OUTPUT_DIR / filename, dpi=300, bbox_inches="tight")
    plt.close()


def plot_total_crime_trend():
    plt.figure(figsize=(9, 5))
    plt.plot(
        annual_data["Year"],
        annual_data["Total_IPC_SLL"],
        marker="o",
        linewidth=2.5,
    )
    for x, y in zip(annual_data["Year"], annual_data["Total_IPC_SLL"]):
        plt.annotate(f"{y:,}", (x, y), textcoords="offset points", xytext=(0, 9),
                     ha="center")
    plt.title("Bengaluru: Registered IPC + SLL Crimes (2021–2023)")
    plt.xlabel("Year")
    plt.ylabel("Registered cases")
    plt.xticks(annual_data["Year"])
    plt.grid(alpha=0.3)
    save_chart("01_total_crime_trend.png")


def plot_ipc_sll_composition():
    plt.figure(figsize=(9, 5))
    plt.bar(annual_data["Year"], annual_data["IPC_Cases"], label="IPC")
    plt.bar(
        annual_data["Year"],
        annual_data["SLL_Cases"],
        bottom=annual_data["IPC_Cases"],
        label="SLL",
    )
    for _, row in annual_data.iterrows():
        plt.text(
            row["Year"],
            row["Total_IPC_SLL"] + 1000,
            f'{row["Total_IPC_SLL"]:,}',
            ha="center",
        )
    plt.title("IPC and SLL Composition of Registered Cases")
    plt.xlabel("Year")
    plt.ylabel("Registered cases")
    plt.xticks(annual_data["Year"])
    plt.legend()
    plt.grid(axis="y", alpha=0.25)
    save_chart("02_ipc_sll_composition.png")


def plot_women_crime():
    plt.figure(figsize=(8, 5))
    bars = plt.bar(social_data["Year"], social_data["Women_Cases"])
    plt.bar_label(bars, fmt="%.0f")
    plt.title("Registered Crimes Against Women – NCRB Metro Series")
    plt.xlabel("Year")
    plt.ylabel("Registered cases")
    plt.xticks(social_data["Year"])
    plt.grid(axis="y", alpha=0.25)
    save_chart("03_crimes_against_women.png")


def plot_cybercrime():
    plt.figure(figsize=(8, 5))
    plt.plot(
        social_data["Year"],
        social_data["Cyber_Cases"],
        marker="o",
        linewidth=2.5,
    )
    for x, y in zip(social_data["Year"], social_data["Cyber_Cases"]):
        plt.annotate(f"{y:,}", (x, y), textcoords="offset points", xytext=(0, 9),
                     ha="center")
    plt.title("Cybercrime Registrations – NCRB Metro Series")
    plt.xlabel("Year")
    plt.ylabel("Registered cases")
    plt.xticks(social_data["Year"])
    plt.grid(alpha=0.3)
    save_chart("04_cybercrime_trend.png")


def plot_indexed_growth():
    indexed = pd.DataFrame({"Year": annual_data["Year"]})
    indexed["Total crime"] = (
        annual_data["Total_IPC_SLL"] / annual_data["Total_IPC_SLL"].iloc[0] * 100
    )
    indexed["Women crime"] = (
        social_data["Women_Cases"] / social_data["Women_Cases"].iloc[0] * 100
    )
    indexed["Cybercrime"] = (
        social_data["Cyber_Cases"] / social_data["Cyber_Cases"].iloc[0] * 100
    )

    plt.figure(figsize=(9, 5))
    for column in ["Total crime", "Women crime", "Cybercrime"]:
        plt.plot(indexed["Year"], indexed[column], marker="o", label=column)

    plt.title("Indexed Growth (2021 = 100)")
    plt.xlabel("Year")
    plt.ylabel("Index")
    plt.xticks(indexed["Year"])
    plt.legend()
    plt.grid(alpha=0.3)
    save_chart("05_indexed_growth_comparison.png")


def plot_selected_offence_heads():
    data = police_indicators.sort_values("Reported_Cases")
    plt.figure(figsize=(10, 6))
    bars = plt.barh(data["Offence_Head"], data["Reported_Cases"])
    plt.bar_label(bars, fmt="%.0f", padding=3)
    plt.title("Selected Bengaluru City Police Women-Crime Offence Heads (2023)")
    plt.xlabel("Reported cases")
    plt.ylabel("Selected offence head")
    plt.grid(axis="x", alpha=0.25)
    save_chart("06_selected_offence_heads_2023.png")


def plot_child_and_safety_indicators():
    child = child_safety.iloc[:2]
    plt.figure(figsize=(8, 5))
    bars = plt.bar(child["Indicator"], child["Cases"])
    plt.bar_label(bars, fmt="%.0f")
    plt.title("Child-Crime Cases: POCSO and Other Cases (2023)")
    plt.ylabel("Cases")
    plt.grid(axis="y", alpha=0.25)
    save_chart("07_child_crime_pocso_2023.png")

    deaths = child_safety.iloc[2:]
    plt.figure(figsize=(8, 5))
    bars = plt.bar(deaths["Indicator"], deaths["Cases"])
    plt.bar_label(bars, fmt="%.0f")
    plt.title("Separate Unnatural-Death Indicators (2023)")
    plt.ylabel("Reported cases")
    plt.grid(axis="y", alpha=0.25)
    save_chart("08_death_indicators_2023.png")


# ---------------------------------------------------------------------
# 5. EXPORT RESULTS
# ---------------------------------------------------------------------

def export_results(growth, summary):
    annual_data.to_csv(OUTPUT_DIR / "annual_crime_data.csv", index=False)
    social_data.to_csv(OUTPUT_DIR / "women_cybercrime_data.csv", index=False)
    police_indicators.to_csv(
        OUTPUT_DIR / "selected_police_indicators_2023.csv", index=False
    )
    child_safety.to_csv(
        OUTPUT_DIR / "child_and_safety_indicators_2023.csv", index=False
    )
    growth.to_csv(OUTPUT_DIR / "percentage_changes.csv", index=False)
    summary.to_csv(OUTPUT_DIR / "descriptive_summary.csv", index=False)

    print(f"\nAll CSV files and charts saved in: {OUTPUT_DIR.resolve()}")


# ---------------------------------------------------------------------
# 6. MAIN PROGRAM
# ---------------------------------------------------------------------

def main():
    clean_and_validate()

    growth = calculate_percentage_changes()
    summary = calculate_summary()

    print_findings(growth)
    print("\nDescriptive statistical summary:")
    print(summary.round(2).to_string(index=False))

    plot_total_crime_trend()
    plot_ipc_sll_composition()
    plot_women_crime()
    plot_cybercrime()
    plot_indexed_growth()
    plot_selected_offence_heads()
    plot_child_and_safety_indicators()

    export_results(growth, summary)


if __name__ == "__main__":
    main()
