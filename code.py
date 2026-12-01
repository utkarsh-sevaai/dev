# ============================================================
# BENGALURU CRIME PATTERN RECOGNITION AND VISUALIZATION
# Mini Project | 2021–2023
# ============================================================

import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import os

# Create output folder
os.makedirs("bengaluru_crime_outputs", exist_ok=True)

# ============================================================
# 1. DATASET CREATION
# ============================================================

# Annual NCRB metropolitan crime data
df = pd.DataFrame({
    "Year": [2021, 2022, 2023],
    "IPC_Cases": [21548, 28666, 41637],
    "SLL_Cases": [14762, 17521, 26883],
    "Total_IPC_SLL": [36310, 46187, 68520]
})

# Crimes against women and cybercrime
social_df = pd.DataFrame({
    "Year": [2021, 2022, 2023],
    "Women_Cases": [3127, 3924, 4870],
    "Cyber_Cases": [6423, 9940, 17631]
})

# Selected Bengaluru City Police figures for 2023
offence_df = pd.DataFrame({
    "Offence_Head": [
        "Molestation",
        "Dowry Prohibition Act",
        "Cruelty by husband/relatives",
        "Rape",
        "Immoral trafficking",
        "Insulting modesty",
        "Dowry death"
    ],
    "Reported_Cases": [1135, 1007, 696, 176, 161, 60, 25]
})

# Child crime and other safety indicators
safety_df = pd.DataFrame({
    "Indicator": [
        "POCSO Cases",
        "Other Child Crime Cases",
        "Accidental Deaths",
        "Suicides"
    ],
    "Cases": [560, 71, 5848, 2358]
})

print("DATASETS CREATED SUCCESSFULLY")

# ============================================================
# 2. DATA CLEANING AND PREPROCESSING
# ============================================================

for col in df.columns:
    df[col] = pd.to_numeric(df[col], errors="coerce")

for col in social_df.columns:
    social_df[col] = pd.to_numeric(social_df[col], errors="coerce")

df.dropna(inplace=True)
social_df.dropna(inplace=True)

# Remove invalid negative values
assert (df[["IPC_Cases", "SLL_Cases",
            "Total_IPC_SLL"]] >= 0).all().all()

assert (social_df[["Women_Cases",
                   "Cyber_Cases"]] >= 0).all().all()

# Check duplicate years
assert df["Year"].is_unique
assert social_df["Year"].is_unique

# Validate total cases
assert (
    df["IPC_Cases"] + df["SLL_Cases"]
    == df["Total_IPC_SLL"]
).all()

print("\nDATA CLEANING COMPLETED")
print(df)

# ============================================================
# 3. STATISTICAL ANALYSIS
# ============================================================

print("\n========== DESCRIPTIVE STATISTICS ==========")

print("\nTotal IPC + SLL Cases")
print(df["Total_IPC_SLL"].describe())

print("\nCrimes Against Women")
print(social_df["Women_Cases"].describe())

print("\nCybercrime")
print(social_df["Cyber_Cases"].describe())

# Calculate percentage growth
df["Growth_Percentage"] = (
    df["Total_IPC_SLL"].pct_change() * 100
)

social_df["Women_Growth"] = (
    social_df["Women_Cases"].pct_change() * 100
)

social_df["Cyber_Growth"] = (
    social_df["Cyber_Cases"].pct_change() * 100
)

print("\n========== YEARLY GROWTH ==========")
print(df[["Year", "Growth_Percentage"]])

print("\n========== SOCIAL CATEGORY GROWTH ==========")
print(social_df)

# Overall percentage change
total_growth = (
    (68520 - 36310) / 36310
) * 100

women_growth = (
    (4870 - 3127) / 3127
) * 100

cyber_growth = (
    (17631 - 6423) / 6423
) * 100

print("\n========== OVERALL FINDINGS ==========")
print(f"Total crime growth: {total_growth:.1f}%")
print(f"Women crime growth: {women_growth:.1f}%")
print(f"Cybercrime growth: {cyber_growth:.1f}%")

# ============================================================
# 4. VISUALIZATION 1: TOTAL CRIME TREND
# ============================================================

plt.figure(figsize=(9, 5))

plt.plot(
    df["Year"],
    df["Total_IPC_SLL"],
    marker="o",
    linewidth=2
)

for x, y in zip(df["Year"], df["Total_IPC_SLL"]):
    plt.annotate(f"{y:,}", (x, y),
                 xytext=(0, 10),
                 textcoords="offset points",
                 ha="center")

plt.title("Bengaluru Registered Crime Trend (2021–2023)")
plt.xlabel("Year")
plt.ylabel("Total Registered Cases")
plt.xticks([2021, 2022, 2023])
plt.grid()
plt.savefig("bengaluru_crime_outputs/01_total_crime.png")
plt.show()

# ============================================================
# 5. VISUALIZATION 2: IPC VS SLL
# ============================================================

plt.figure(figsize=(9, 5))

plt.bar(df["Year"], df["IPC_Cases"], label="IPC")
plt.bar(
    df["Year"],
    df["SLL_Cases"],
    bottom=df["IPC_Cases"],
    label="SLL"
)

plt.title("IPC and SLL Crime Composition")
plt.xlabel("Year")
plt.ylabel("Number of Cases")
plt.legend()
plt.xticks([2021, 2022, 2023])
plt.grid(axis="y")
plt.savefig("bengaluru_crime_outputs/02_ipc_sll.png")
plt.show()

# ============================================================
# 6. VISUALIZATION 3: CRIMES AGAINST WOMEN
# ============================================================

plt.figure(figsize=(8, 5))

plt.bar(
    social_df["Year"],
    social_df["Women_Cases"]
)

plt.title("Crimes Against Women (2021–2023)")
plt.xlabel("Year")
plt.ylabel("Registered Cases")
plt.xticks([2021, 2022, 2023])
plt.grid(axis="y")
plt.savefig("bengaluru_crime_outputs/03_women_crime.png")
plt.show()

# ============================================================
# 7. VISUALIZATION 4: CYBERCRIME TREND
# ============================================================

plt.figure(figsize=(8, 5))

plt.plot(
    social_df["Year"],
    social_df["Cyber_Cases"],
    marker="o",
    linewidth=2
)

plt.title("Cybercrime Registrations (2021–2023)")
plt.xlabel("Year")
plt.ylabel("Registered Cases")
plt.xticks([2021, 2022, 2023])
plt.grid()
plt.savefig("bengaluru_crime_outputs/04_cybercrime.png")
plt.show()

# ============================================================
# 8. VISUALIZATION 5: INDEXED GROWTH COMPARISON
# ============================================================

indexed_df = pd.DataFrame({
    "Year": [2021, 2022, 2023],
    "Total Crime": (
        df["Total_IPC_SLL"] /
        df["Total_IPC_SLL"].iloc[0] * 100
    ),
    "Women Crime": (
        social_df["Women_Cases"] /
        social_df["Women_Cases"].iloc[0] * 100
    ),
    "Cybercrime": (
        social_df["Cyber_Cases"] /
        social_df["Cyber_Cases"].iloc[0] * 100
    )
})

plt.figure(figsize=(9, 5))

for col in ["Total Crime", "Women Crime", "Cybercrime"]:
    plt.plot(
        indexed_df["Year"],
        indexed_df[col],
        marker="o",
        label=col
    )

plt.title("Indexed Crime Growth (2021 = 100)")
plt.xlabel("Year")
plt.ylabel("Growth Index")
plt.xticks([2021, 2022, 2023])
plt.legend()
plt.grid()
plt.savefig("bengaluru_crime_outputs/05_indexed_growth.png")
plt.show()

# ============================================================
# 9. VISUALIZATION 6: OFFENCE HEAD ANALYSIS
# ============================================================

offence_sorted = offence_df.sort_values(
    by="Reported_Cases"
)

plt.figure(figsize=(10, 6))

plt.barh(
    offence_sorted["Offence_Head"],
    offence_sorted["Reported_Cases"]
)

plt.title("Selected Women-Crime Offence Heads (2023)")
plt.xlabel("Reported Cases")
plt.ylabel("Offence Head")
plt.grid(axis="x")
plt.savefig("bengaluru_crime_outputs/06_offence_heads.png")
plt.show()

# ============================================================
# 10. VISUALIZATION 7: CHILD CRIME AND POCSO
# ============================================================

child_df = safety_df.iloc[:2]

plt.figure(figsize=(8, 5))

plt.bar(
    child_df["Indicator"],
    child_df["Cases"]
)

plt.title("Child Crime and POCSO Cases (2023)")
plt.xlabel("Category")
plt.ylabel("Number of Cases")
plt.savefig("bengaluru_crime_outputs/07_child_crime.png")
plt.show()

# ============================================================
# 11. VISUALIZATION 8: ACCIDENTAL DEATHS AND SUICIDES
# ============================================================

death_df = safety_df.iloc[2:]

plt.figure(figsize=(8, 5))

plt.bar(
    death_df["Indicator"],
    death_df["Cases"]
)

plt.title("Accidental Deaths and Suicides (2023)")
plt.xlabel("Category")
plt.ylabel("Number of Cases")
plt.savefig("bengaluru_crime_outputs/08_death_indicators.png")
plt.show()

# ============================================================
# 12. EXPORT DATASETS
# ============================================================

df.to_csv(
    "bengaluru_crime_outputs/annual_crime_data.csv",
    index=False
)

social_df.to_csv(
    "bengaluru_crime_outputs/social_crime_data.csv",
    index=False
)

offence_df.to_csv(
    "bengaluru_crime_outputs/offence_head_data.csv",
    index=False
)

safety_df.to_csv(
    "bengaluru_crime_outputs/safety_indicators.csv",
    index=False
)

indexed_df.to_csv(
    "bengaluru_crime_outputs/indexed_growth.csv",
    index=False
)

# ============================================================
# 13. FINAL PROJECT SUMMARY
# ============================================================

print("\n" + "=" * 55)
print("BENGALURU CRIME PATTERN ANALYSIS COMPLETED")
print("=" * 55)

print("\nKEY FINDINGS:")
print(f"1. Total crime registrations increased by {total_growth:.1f}%.")
print(f"2. Crimes against women increased by {women_growth:.1f}%.")
print(f"3. Cybercrime registrations increased by {cyber_growth:.1f}%.")

print("\nAll 8 charts generated successfully.")
print("All datasets exported successfully.")
print("Output folder: bengaluru_crime_outputs")

# Download all results as one ZIP file in Google Colab
try:
    import shutil
    from google.colab import files

    shutil.make_archive(
        "bengaluru_crime_outputs",
        "zip",
        "bengaluru_crime_outputs"
    )

    files.download("bengaluru_crime_outputs.zip")

except ImportError:
    print("Running outside Google Colab. Files are saved locally.")