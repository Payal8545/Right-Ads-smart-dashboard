# Right Ads Smart Dashboard

Streamlit data analytics dashboard for digital marketing teams — upload CSV/Excel files, clean data, analyze performance, and explore AI-generated insights.

## Project Structure

```
├── app.py                  # Main entry point + sidebar navigation
├── styles.py               # CSS injection (inject_css)
├── pages/
│   ├── upload.py           # Upload + column mapping
│   ├── cleaner.py          # Data cleaning
│   ├── dashboard.py        # KPIs + charts + table
│   ├── analytics.py        # Deep analysis
│   └── insights.py         # AI insights
├── utils/
│   ├── data_loader.py      # CSV/Excel reading
│   ├── cleaner_utils.py    # Cleaning logic
│   └── chart_utils.py      # Plotly chart builders
└── requirements.txt
```

## Getting Started

```bash
pip install -r requirements.txt
streamlit run app.py
```

Open the URL shown in the terminal (usually http://localhost:8501).

## Workflow

1. **Upload Data** — Drop a `.csv`, `.xlsx`, or `.xls` file and map columns
2. **Data Cleaner** — Fix duplicates, missing values, phone formats, status spellings
3. **Dashboard** — KPIs, filters, area + donut charts, styled data table, AI insights
4. **Analytics** — Breakdowns by city, status, date, and source
5. **Insights** — Auto-generated recommendations vs 15% industry benchmark

## Tech Stack

- Streamlit, Pandas, Plotly, openpyxl, xlrd
- Dark navy/teal theme injected via custom CSS
- All processing runs locally — no external API needed

## Also Available

A React + Vite version exists in `src/` (`npm run dev`).
