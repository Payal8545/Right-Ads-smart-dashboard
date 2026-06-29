"""Analytics page — deep analysis by city, status, date, source."""

import pandas as pd
import streamlit as st

from styles import inject_css
from utils.chart_utils import build_bar_chart, build_line_chart, build_pie_chart


def _require_df():
    if st.session_state.get("df") is None:
        st.warning("⚠️ No data loaded. Please upload a file on the **Upload Data** page first.")
        return None
    return st.session_state["df"]


def render():
    inject_css()

    st.markdown("# 📈 ANALYTICS")

    df = _require_df()
    if df is None:
        return

    tab_city, tab_status, tab_date, tab_source = st.tabs(
        ["📍 BY CITY", "📞 BY STATUS", "📅 BY DATE", "🔗 BY SOURCE"]
    )

    # ── BY CITY ──
    with tab_city:
        st.markdown("### LEADS BY CITY")
        if "City" in df.columns:
            fig = build_bar_chart(df, "City", "LEADS BY CITY", color="#00E5B0", horizontal=True)
            st.plotly_chart(fig, use_container_width=True)

            if "Call Status" in df.columns:
                summary = (
                    df.groupby("City")
                    .agg(
                        Total=("City", "count"),
                        Connected=("Call Status", lambda s: (s == "Connected").sum()),
                    )
                    .reset_index()
                    .sort_values("Total", ascending=False)
                )
                summary["Conversion %"] = (summary["Connected"] / summary["Total"] * 100).round(1)
                summary = summary.drop(columns=["Connected"])
            else:
                summary = (
                    df.groupby("City")
                    .agg(Total=("City", "count"))
                    .reset_index()
                    .sort_values("Total", ascending=False)
                )

            st.dataframe(summary, use_container_width=True, height=300)
        else:
            st.info("City column not found in data.")

    # ── BY STATUS ──
    with tab_status:
        st.markdown("### CALL STATUS BREAKDOWN")
        if "Call Status" in df.columns:
            fig = build_pie_chart(df, "Call Status", "STATUS DISTRIBUTION")
            st.plotly_chart(fig, use_container_width=True)

            summary = df["Call Status"].value_counts().reset_index()
            summary.columns = ["Call Status", "Count"]
            summary["Percentage"] = (summary["Count"] / len(df) * 100).round(1)
            st.dataframe(summary, use_container_width=True, height=300)
        else:
            st.info("Call Status column not found in data.")

    # ── BY DATE ──
    with tab_date:
        st.markdown("### LEADS OVER TIME")
        if "Date" in df.columns:
            fig = build_line_chart(df, "Date", "DAILY LEAD VOLUME")
            st.plotly_chart(fig, use_container_width=True)

            temp = df.copy()
            temp["Date"] = pd.to_datetime(temp["Date"], errors="coerce")
            temp = temp.dropna(subset=["Date"])
            summary = (
                temp.groupby(temp["Date"].dt.date)
                .size()
                .reset_index(name="Leads")
                .rename(columns={"Date": "Date"})
            )
            summary.columns = ["Date", "Leads"]
            st.dataframe(summary, use_container_width=True, height=300)
        else:
            st.info("Date column not found in data.")

    # ── BY SOURCE ──
    with tab_source:
        st.markdown("### LEADS BY SOURCE")
        if "Source" in df.columns:
            fig = build_bar_chart(df, "Source", "LEADS BY SOURCE", color="#3A86FF", horizontal=True)
            st.plotly_chart(fig, use_container_width=True)

            if "Call Status" in df.columns:
                summary = (
                    df.groupby("Source")
                    .agg(
                        Total=("Source", "count"),
                        Connected=("Call Status", lambda s: (s == "Connected").sum()),
                    )
                    .reset_index()
                    .sort_values("Total", ascending=False)
                )
                summary["Conversion %"] = (summary["Connected"] / summary["Total"] * 100).round(1)
                summary = summary.drop(columns=["Connected"])
            else:
                summary = (
                    df.groupby("Source")
                    .agg(Total=("Source", "count"))
                    .reset_index()
                    .sort_values("Total", ascending=False)
                )

            st.dataframe(summary, use_container_width=True, height=300)
        else:
            st.info("Source column not found in data.")
