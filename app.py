"""Right Ads Smart Dashboard — upload-first two-screen app."""

import streamlit as st

from pages.dashboard import render as render_dashboard
from styles import inject_css, render_top_bar
from utils.data_loader import (
    STANDARD_FIELDS,
    guess_column_mapping,
    prepare_dataframe,
    read_uploaded_file,
)

st.set_page_config(
    layout="wide",
    page_title="Right Ads Smart Dashboard",
    page_icon="📊",
    initial_sidebar_state="collapsed",
)

inject_css()

if "uploaded" not in st.session_state:
    st.session_state["uploaded"] = False
if "df" not in st.session_state:
    st.session_state["df"] = None
if "raw_df" not in st.session_state:
    st.session_state["raw_df"] = None
if "file_name" not in st.session_state:
    st.session_state["file_name"] = None
if "col_map" not in st.session_state:
    st.session_state["col_map"] = {}
if "mapping_confirmed" not in st.session_state:
    st.session_state["mapping_confirmed"] = False


def show_upload_screen():
    render_top_bar("UPLOAD", extra_info="Drop a CSV or Excel file to begin")

    st.markdown(
        "<p style='text-align:center; color:#8DA3BE; font-size:0.95rem; margin-bottom:1.5rem;'>"
        "Upload your lead data to analyze call performance, clean records, and export reports.</p>",
        unsafe_allow_html=True,
    )

    col_l, col_c, col_r = st.columns([1, 2, 1])
    with col_c:
        uploaded = st.file_uploader(
            "DROP YOUR CSV OR EXCEL FILE",
            type=["csv", "xlsx", "xls"],
            label_visibility="collapsed",
        )

    if uploaded is not None:
        try:
            if st.session_state.get("file_name") != uploaded.name:
                raw_df = read_uploaded_file(uploaded)
                st.session_state["raw_df"] = raw_df
                st.session_state["file_name"] = uploaded.name
                st.session_state["col_map"] = guess_column_mapping(list(raw_df.columns))
                st.session_state["mapping_confirmed"] = False

            raw_df = st.session_state["raw_df"]
            st.success(f"✅ File loaded — {len(raw_df):,} rows, {len(raw_df.columns)} columns.")

            c1, c2, c3 = st.columns(3)
            with c1:
                st.metric("FILE NAME", uploaded.name[:22] + ("…" if len(uploaded.name) > 22 else ""))
            with c2:
                st.metric("TOTAL ROWS", f"{len(raw_df):,}")
            with c3:
                st.metric("TOTAL COLUMNS", len(raw_df.columns))

            st.markdown("---")
            st.subheader("MAP YOUR COLUMNS")
            st.markdown(
                "<p style='color:#8DA3BE;'>Match each field to the correct column in your file.</p>",
                unsafe_allow_html=True,
            )

            columns = list(raw_df.columns)
            col_map = st.session_state["col_map"]
            new_map = {}

            map_cols = st.columns(2)
            for i, field in enumerate(STANDARD_FIELDS.keys()):
                with map_cols[i % 2]:
                    options = [""] + columns
                    current = col_map.get(field, "")
                    idx = options.index(current) if current in options else 0
                    new_map[field] = st.selectbox(
                        field.upper(),
                        options=options,
                        index=idx,
                        key=f"map_{field}",
                    )

            st.session_state["col_map"] = new_map

            col_l2, col_c2, col_r2 = st.columns([1, 2, 1])
            with col_c2:
                if st.button("CONFIRM MAPPING", use_container_width=True):
                    required = ["Name", "Phone", "Call Status"]
                    missing = [f for f in required if not new_map.get(f)]
                    if missing:
                        st.error(f"Please map required fields: {', '.join(missing)}")
                    else:
                        mapped_df = prepare_dataframe(raw_df, new_map)
                        st.session_state["df"] = mapped_df
                        st.session_state["mapping_confirmed"] = True
                        st.success("✅ Columns mapped successfully!")

            if st.session_state.get("mapping_confirmed"):
                col_l3, col_c3, col_r3 = st.columns([1, 2, 1])
                with col_c3:
                    if st.button("PROCEED TO DASHBOARD", use_container_width=True):
                        st.session_state["uploaded"] = True
                        st.rerun()

        except Exception as e:
            st.error(f"Failed to read file: {e}")


def show_dashboard_screen():
    df = st.session_state.get("df")
    row_count = len(df) if df is not None else 0
    render_top_bar(
        "DASHBOARD",
        show_upload_button=True,
        extra_info=f"{row_count:,} leads loaded",
    )
    render_dashboard()


if st.session_state.get("uploaded") is not True:
    show_upload_screen()
else:
    show_dashboard_screen()
