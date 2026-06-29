"""Upload page — file upload and column mapping."""

import streamlit as st

from styles import inject_css
from utils.data_loader import (
    STANDARD_FIELDS,
    apply_column_mapping,
    guess_column_mapping,
    read_uploaded_file,
)


def render():
    inject_css()

    st.markdown("# 📁 UPLOAD DATA")
    st.markdown(
        "<p style='color:#8DA3BE;'>Drop your CSV or Excel file to begin analysis.</p>",
        unsafe_allow_html=True,
    )

    uploaded = st.file_uploader(
        "DROP YOUR CSV OR EXCEL FILE",
        type=["csv", "xlsx", "xls"],
    )

    if uploaded is not None:
        try:
            raw_df = read_uploaded_file(uploaded)
            st.session_state["raw_df"] = raw_df

            st.markdown("---")
            st.markdown("### FILE PREVIEW")

            c1, c2, c3 = st.columns(3)
            with c1:
                name_display = uploaded.name[:24] + ("…" if len(uploaded.name) > 24 else "")
                st.metric("FILE NAME", name_display)
            with c2:
                st.metric("TOTAL ROWS", f"{len(raw_df):,}")
            with c3:
                st.metric("TOTAL COLUMNS", len(raw_df.columns))

            st.markdown("---")
            st.subheader("MAP YOUR COLUMNS")

            columns = list(raw_df.columns)
            if not st.session_state.get("col_map"):
                st.session_state["col_map"] = guess_column_mapping(columns)

            col_map = st.session_state["col_map"]
            new_map = {}

            cols = st.columns(2)
            for i, field in enumerate(STANDARD_FIELDS.keys()):
                with cols[i % 2]:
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

            if st.button("CONFIRM MAPPING"):
                required = ["Name", "Phone", "Call Status"]
                missing = [f for f in required if not new_map.get(f)]
                if missing:
                    st.error(f"Please map required fields: {', '.join(missing)}")
                else:
                    mapped_df = apply_column_mapping(raw_df, new_map)
                    st.session_state["df"] = mapped_df
                    st.session_state["filtered_df"] = mapped_df.copy()
                    st.session_state["clean_before_count"] = len(mapped_df)
                    st.session_state["clean_snapshot"] = mapped_df.copy()
                    st.success("✅ Columns mapped! Go to Dashboard.")

        except Exception as e:
            st.error(f"Failed to read file: {e}")

    else:
        st.markdown(
            """
            <div style="background:#112240; border:2px dashed #1E3A5F; border-radius:12px;
            padding:3rem; text-align:center; margin-top:1rem;">
                <p style="color:#00E5B0; font-family:'Space Grotesk',sans-serif;
                font-size:1.1rem; text-transform:uppercase; letter-spacing:0.1em; margin:0;">
                    ☁️ DROP YOUR CSV OR EXCEL FILE HERE
                </p>
                <p style="color:#8DA3BE; font-size:0.85rem; margin-top:0.5rem;">
                    Supported: .csv, .xlsx, .xls
                </p>
            </div>
            """,
            unsafe_allow_html=True,
        )
