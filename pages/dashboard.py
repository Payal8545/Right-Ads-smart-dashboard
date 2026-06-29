"""Dashboard screen — KPIs, filter, charts, table, cleaning, export."""

import io

import pandas as pd
import plotly.express as px
import streamlit as st

from utils.cleaner_utils import (
    clean_all,
    count_duplicates,
    count_invalid_phones,
    count_missing,
    count_status_variants,
)
from utils.data_loader import TABLE_COLUMNS, build_export_df

STATUS_OPTIONS = ["Connected", "Not Connected", "Follow Up", "Busy", "Wrong Number"]

CITY_COORDS = {
    "Delhi": (28.6139, 77.2090),
    "New Delhi": (28.6139, 77.2090),
    "Mumbai": (19.0760, 72.8777),
    "Bangalore": (12.9716, 77.5946),
    "Bengaluru": (12.9716, 77.5946),
    "Hyderabad": (17.3850, 78.4867),
    "Pune": (18.5204, 73.8567),
    "Jaipur": (26.9124, 75.7873),
    "Lucknow": (26.8467, 80.9462),
    "Kota": (25.2138, 75.8648),
    "Ahmedabad": (23.0225, 72.5714),
    "Chennai": (13.0827, 80.2707),
    "Kolkata": (22.5726, 88.3639),
    "Surat": (21.1702, 72.8311),
    "Nagpur": (21.1458, 79.0882),
    "Indore": (22.7196, 75.8577),
    "Bhopal": (23.2599, 77.4126),
    "Patna": (25.5941, 85.1376),
    "Agra": (27.1767, 78.0081),
    "Varanasi": (25.3176, 82.9739),
    "Meerut": (28.9845, 77.7064),
    "Kanpur": (26.4499, 80.3319),
    "Chandigarh": (30.7333, 76.7794),
}


def color_status(val):
    colors = {
        "Connected": ("rgba(0,229,176,0.15)", "#00E5B0"),
        "Not Connected": ("rgba(255,77,77,0.15)", "#FF4D4D"),
        "Follow Up": ("rgba(58,134,255,0.15)", "#3A86FF"),
        "Busy": ("rgba(255,159,67,0.15)", "#FF9F43"),
        "Wrong Number": ("rgba(168,85,247,0.15)", "#A855F7"),
    }
    bg, fg = colors.get(val, ("#112240", "#E8F0FE"))
    return f"background-color:{bg}; color:{fg}; border-radius:4px; padding:2px 8px;"


def _prepare_display_df(df: pd.DataFrame) -> pd.DataFrame:
    display = df.copy()
    if "Address" in display.columns:
        extracted = display["Address"].astype(str).str.extract(r",\s*([^,]+)\s*,?\s*\d*\s*$")[0]
        empty_city = display["City"].astype(str).str.strip().isin(["", "nan", "None"])
        display.loc[empty_city, "City"] = extracted[empty_city]

    for col in TABLE_COLUMNS:
        if col not in display.columns:
            display[col] = ""

    return display


def _count_websites(df: pd.DataFrame) -> int:
    if "Website" not in df.columns:
        return 0
    websites = (
        df["Website"]
        .astype(str)
        .str.strip()
        .replace({"": pd.NA, "nan": pd.NA, "None": pd.NA, "N/A": pd.NA})
        .dropna()
        .unique()
    )
    return len(websites)


def _excel_download(df: pd.DataFrame) -> bytes:
    export_df = build_export_df(df)
    buffer = io.BytesIO()
    with pd.ExcelWriter(buffer, engine="openpyxl") as writer:
        export_df.to_excel(writer, index=False, sheet_name="Cleaned Data")
    return buffer.getvalue()


def render():
    df = st.session_state.get("df")
    if df is None:
        st.warning("No data loaded.")
        return

    display_df = _prepare_display_df(df)
    file_name = st.session_state.get("file_name", "Uploaded file")

    st.markdown(
        f"<p style='color:#8DA3BE; font-size:0.9rem; margin-bottom:0.5rem;'>"
        f"📁 <strong style='color:#E8F0FE;'>{file_name}</strong> · "
        f"{len(display_df):,} leads loaded · Last updated just now</p>",
        unsafe_allow_html=True,
    )

    total_leads = len(display_df)
    status_counts = {
        status: int((display_df["Call Status"] == status).sum()) for status in STATUS_OPTIONS
    }
    websites_total = _count_websites(display_df)

    kpi_cols = st.columns(7)
    with kpi_cols[0]:
        st.metric("TOTAL LEADS", f"{total_leads:,}")
    with kpi_cols[1]:
        st.metric("WEBSITES TOTAL AVAILABLE", f"{websites_total:,}")
    for idx, status in enumerate(STATUS_OPTIONS, start=2):
        with kpi_cols[idx]:
            st.metric(status.upper(), f"{status_counts[status]:,}")

    st.markdown("---")
    st.markdown("### DATA CLEANING")

    clean_cols = st.columns([2, 2, 2, 2])
    with clean_cols[0]:
        st.metric("DUPLICATES", count_duplicates(display_df))
    with clean_cols[1]:
        st.metric("MISSING VALUES", count_missing(display_df))
    with clean_cols[2]:
        st.metric("INVALID PHONES", count_invalid_phones(display_df))
    with clean_cols[3]:
        st.metric("STATUS VARIANTS", count_status_variants(display_df))

    action_cols = st.columns([1, 1, 2])
    with action_cols[0]:
        if st.button("CLEAN DATA", use_container_width=True):
            cleaned = clean_all(st.session_state["df"].copy())
            st.session_state["df"] = cleaned
            st.success(f"✅ Data cleaned — {len(cleaned):,} rows ready.")
            st.rerun()

    with action_cols[1]:
        st.download_button(
            label="DOWNLOAD CLEANED EXCEL",
            data=_excel_download(st.session_state["df"]),
            file_name="right_ads_cleaned_data.xlsx",
            mime="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            use_container_width=True,
        )

    st.markdown("---")

    selected_statuses = st.multiselect(
        "FILTER BY CALL STATUS",
        options=STATUS_OPTIONS,
        default=STATUS_OPTIONS,
    )

    if selected_statuses:
        filtered_df = display_df[display_df["Call Status"].isin(selected_statuses)].copy()
    else:
        filtered_df = display_df.copy()

    st.markdown("---")

    chart_left, chart_right = st.columns([1, 1])

    with chart_left:
        st.markdown(
            '<div style="background:#112240; border:1px solid #1E3A5F; border-radius:12px; padding:1rem;">',
            unsafe_allow_html=True,
        )
        if not filtered_df.empty and "Call Status" in filtered_df.columns:
            pie_data = filtered_df["Call Status"].value_counts().reset_index()
            pie_data.columns = ["Call Status", "Count"]
            fig_pie = px.pie(
                pie_data,
                names="Call Status",
                values="Count",
                title="CALL STATUS DISTRIBUTION",
                color_discrete_sequence=["#00E5B0", "#3A86FF", "#FF4D4D", "#FF9F43", "#A855F7"],
                hole=0.4,
            )
            fig_pie.update_layout(
                paper_bgcolor="rgba(0,0,0,0)",
                plot_bgcolor="rgba(0,0,0,0)",
                font=dict(color="#E8F0FE", family="Inter"),
                title_font=dict(color="#E8F0FE", family="Space Grotesk", size=13),
                legend=dict(font=dict(color="#8DA3BE")),
                margin=dict(t=50, b=20, l=20, r=20),
            )
            fig_pie.update_traces(textfont_color="#E8F0FE")
            st.plotly_chart(fig_pie, use_container_width=True)
        else:
            st.info("No data available for chart.")
        st.markdown("</div>", unsafe_allow_html=True)

    with chart_right:
        st.markdown(
            '<div style="background:#112240; border:1px solid #1E3A5F; border-radius:12px; padding:1rem;">',
            unsafe_allow_html=True,
        )
        map_df = filtered_df.copy()
        if "Address" in df.columns:
            extracted = map_df["Address"].astype(str).str.extract(r",\s*([^,]+)\s*,?\s*\d*\s*$")[0]
            empty_city = map_df["City"].astype(str).str.strip().isin(["", "nan", "None"])
            map_df.loc[empty_city, "City"] = extracted[empty_city]

        if not map_df.empty and "City" in map_df.columns:
            city_counts = map_df.groupby("City").size().reset_index(name="Leads")
            city_counts["lat"] = city_counts["City"].map(lambda x: CITY_COORDS.get(x, (None, None))[0])
            city_counts["lon"] = city_counts["City"].map(lambda x: CITY_COORDS.get(x, (None, None))[1])
            city_counts = city_counts.dropna(subset=["lat", "lon"])

            if not city_counts.empty:
                fig_map = px.scatter_geo(
                    city_counts,
                    lat="lat",
                    lon="lon",
                    size="Leads",
                    hover_name="City",
                    hover_data={"Leads": True, "lat": False, "lon": False},
                    title="LEADS BY CITY — INDIA",
                    color_discrete_sequence=["#00E5B0"],
                    size_max=40,
                )
                fig_map.update_geos(
                    visible=False,
                    showcountries=True,
                    countrycolor="#1E3A5F",
                    showland=True,
                    landcolor="#112240",
                    showocean=True,
                    oceancolor="#0D1B2A",
                    showlakes=False,
                    lataxis_range=[6, 38],
                    lonaxis_range=[67, 98],
                    showsubunits=True,
                    subunitcolor="#1E3A5F",
                )
                fig_map.update_layout(
                    paper_bgcolor="rgba(0,0,0,0)",
                    geo_bgcolor="rgba(0,0,0,0)",
                    font=dict(color="#E8F0FE"),
                    title_font=dict(color="#E8F0FE", family="Space Grotesk", size=13),
                    margin=dict(t=50, b=0, l=0, r=0),
                )
                st.plotly_chart(fig_map, use_container_width=True)
            else:
                st.info("No mappable cities found in Address/City columns.")
        else:
            st.info("City data not available for map.")
        st.markdown("</div>", unsafe_allow_html=True)

    st.markdown("---")
    st.markdown(
        "<h3 style='color:#E8F0FE; margin-bottom:0.25rem;'>📋 LEADS DATA TABLE</h3>"
        "<p style='color:#8DA3BE; font-size:0.85rem; margin-top:0;'>"
        "Scroll to browse all records · Status colors applied automatically</p>",
        unsafe_allow_html=True,
    )

    table_df = filtered_df[TABLE_COLUMNS].copy()
    styled_df = (
        table_df.style.map(color_status, subset=["Call Status"])
        .set_properties(**{"background-color": "#112240", "color": "#E8F0FE", "font-size": "0.9rem"})
        .set_table_styles(
            [
                {"selector": "thead th", "props": [
                    ("background-color", "#0A1628"),
                    ("color", "#00E5B0"),
                    ("font-weight", "600"),
                    ("padding", "12px 16px"),
                ]},
                {"selector": "tbody tr td", "props": [
                    ("background-color", "#112240"),
                    ("color", "#E8F0FE"),
                    ("padding", "10px 16px"),
                    ("border-bottom", "1px solid #1E3A5F"),
                ]},
                {"selector": "tbody tr:hover td", "props": [
                    ("background-color", "#1E3A5F"),
                ]},
            ]
        )
    )
    st.dataframe(styled_df, use_container_width=True, height=450, hide_index=True)
