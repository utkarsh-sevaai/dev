# Bengaluru Crime Pattern Recognition & Visualisation (2021–2023)

AAT project for **Data Exploration & Visualisation (DEV)**, Dept. of CSE, BMSCE.

## Run

**Website.** Open `website/index.html` in a browser, or serve it locally:

```bash
python -m http.server 8000 --directory website   # then open http://localhost:8000
```

The chart libraries load from a CDN, so you need an internet connection.

**Notebook.**

```bash
pip install pandas numpy matplotlib jupyter && jupyter notebook report/Bengaluru_Crime_EDA.ipynb
```

## Contents

| Path | What it is |
|---|---|
| `website/` | Interactive dashboard built with ECharts, GSAP ScrollTrigger and Lenis |
| `report/AAT_Report_Crime_Pattern_Recognition.pdf` | Final AAT report (`.docx` alongside) |
| `report/Bengaluru_Crime_EDA.ipynb` | Data cleaning, EDA and statistical summary |
| `report/data/` | Raw NCRB and Bengaluru City Police tables (CSV) |
| `report/figures/` | Charts and screenshots used in the report |
| `code.py`, `bengaluru_crime_analysis.py` | Standalone scripts that write charts to `bengaluru_crime_outputs/` |

## Team

Aarushi Verma (1WN24CS009) · Utkarsh Mandal (1WA24CS319) · Aarohi Sharma (1WN24CS008) · Aakanshya Agarwal (1WN24CS013)

Guide: Kiranashree B K, Assistant Professor

Data sources: NCRB *Crime in India 2023*, OpenCity, Bengaluru City Police.
