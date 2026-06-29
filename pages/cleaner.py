"""Data Cleaner page."""

import re

import streamlit as st

from styles import inject_css
from utils.cleaner_utils import (
    count_duplicates,
    count_invalid_phones,
    count_missing,
    count_status_variants,
    fill_missing,
    fix_phone_numbers,
    get_status_variants_detail,
    remove_duplicates,
    standardize_status,
    strip_whitespace,
)


def _require_df():
    if st.session_state.get("df") is None:
        st.warning("⚠️ No data loaded. Please upload a file first on the **Upload Data** page.")
        return None
    return st.session_state["df"]


def _update_df(cleaned, message: str):
    st.session_state["df"] = cleaned
    st.session_state["filtered_df"] = cleaned.copy()
    st.success(message)


def _show_before_after(before_df, after_df):
    st.markdown("### BEFORE / AFTER COMPARISON")
    col_before, col_after = st.columns(2)
    with col_before:
        st.markdown("**BEFORE**")
        st.dataframe(before_df.head(10), use_container_width=True, height=280)
        st.caption(f"{len(before_df):,} rows")
    with col_after:
        st.markdown("**AFTER**")
        st.dataframe(after_df.head(10), use_container_width=True, height=280)
        st.caption(f"{len(after_df):,} rows")


def render():
    inject_css()

    st.markdown("# 🧹 DATA CLEANER")

    df = _require_df()
    if df is None:
        return

    if "clean_snapshot" not in st.session_state:
        st.session_state["clean_snapshot"] = df.copy()
    if "clean_before_count" not in st.session_state:
        st.session_state["clean_before_count"] = len(df)

    snapshot = st.session_state["clean_snapshot"]
    before_count = st.session_state["clean_before_count"]
    after_count = len(df)

    c1, c2 = st.columns(2)
    with c1:
        st.metric("BEFORE CLEANING", f"{before_count:,}")
    with c2:
        st.metric("AFTER CLEANING", f"{after_count:,}", delta=f"{after_count - before_count:,}")

    st.markdown("---")
    st.markdown("### DETECTED ISSUES")

    dup_count = count_duplicates(df)
    miss_count = count_missing(df)
    phone_count = count_invalid_phones(df)
    status_count = count_status_variants(df)

    m1, m2, m3, m4 = st.columns(4)
    with m1:
        st.metric("DUPLICATE ROWS", dup_count)
    with m2:
        st.metric("MISSING VALUES", miss_count)
    with m3:
        st.metric("INVALID PHONES", phone_count)
    with m4:
        st.metric("STATUS VARIANTS", status_count)

    st.markdown("---")

    with st.expander(f"📋 DUPLICATE ROWS — {dup_count} found", expanded=dup_count > 0):
        if dup_count > 0:
            subset = [c for c in ["Phone", "Name"] if c in df.columns]
            dups = df[df.duplicated(subset=subset, keep=False)] if subset else df[df.duplicated(keep=False)]
            st.dataframe(dups.head(20), use_container_width=True, height=200)
            if st.button("FIX", key="fix_dup"):
                before = df.copy()
                cleaned = remove_duplicates(df)
                _update_df(cleaned, f"✅ Removed duplicates. Row count: {len(cleaned):,}")
                _show_before_after(before, cleaned)
        else:
            st.markdown("<p style='color:#00E5B0;'>No duplicate rows detected.</p>", unsafe_allow_html=True)

    with st.expander(f"❓ MISSING VALUES — {miss_count} found", expanded=miss_count > 0):
        if miss_count > 0:
            miss_detail = {col: int((df[col].isna() | (df[col] == "")).sum()) for col in df.columns}
            miss_detail = {k: v for k, v in miss_detail.items() if v > 0}
            for col, cnt in miss_detail.items():
                st.markdown(f"- **{col}**: {cnt} missing")
            if st.button("FIX", key="fix_miss"):
                before = df.copy()
                cleaned = fill_missing(df)
                _update_df(cleaned, f"✅ Missing values filled. Row count: {len(cleaned):,}")
                _show_before_after(before, cleaned)
        else:
            st.markdown("<p style='color:#00E5B0;'>No missing values detected.</p>", unsafe_allow_html=True)

    with st.expander(f"📱 INVALID PHONE NUMBERS — {phone_count} found", expanded=phone_count > 0):
        if phone_count > 0:
            invalid = df[df["Phone"].apply(
                lambda p: len(re.sub(r"\D", "", str(p))) != 10
                if str(p) not in ("", "N/A", "nan")
                else True
            )]
            st.dataframe(invalid[["Name", "Phone"]].head(20), use_container_width=True, height=200)
            if st.button("FIX", key="fix_phone"):
                before = df.copy()
                cleaned = fix_phone_numbers(df)
                _update_df(cleaned, f"✅ Phone numbers normalized. Row count: {len(cleaned):,}")
                _show_before_after(before, cleaned)
        else:
            st.markdown("<p style='color:#00E5B0;'>All phone numbers look valid.</p>", unsafe_allow_html=True)

    with st.expander(f"🏷️ INCONSISTENT CALL STATUS — {status_count} variants", expanded=status_count > 0):
        if status_count > 0:
            details = get_status_variants_detail(df)
            for d in details:
                st.markdown(f"- {d}")
            if st.button("FIX", key="fix_status"):
                before = df.copy()
                cleaned = standardize_status(df)
                _update_df(cleaned, f"✅ Status values standardized. Row count: {len(cleaned):,}")
                _show_before_after(before, cleaned)
        else:
            st.markdown("<p style='color:#00E5B0;'>All status values are consistent.</p>", unsafe_allow_html=True)

    st.markdown("---")
    st.markdown("### QUICK ACTIONS")

    if st.button("FIX ALL ISSUES AT ONCE", use_container_width=True):
        before = df.copy()
        cleaned = strip_whitespace(df)
        cleaned = remove_duplicates(cleaned)
        cleaned = fix_phone_numbers(cleaned)
        cleaned = standardize_status(cleaned)
        cleaned = fill_missing(cleaned)
        _update_df(cleaned, f"✅ All fixes applied! Rows: {len(before):,} → {len(cleaned):,}")
        _show_before_after(before, cleaned)

    if snapshot is not None and len(df) != len(snapshot):
        st.markdown("---")
        _show_before_after(snapshot, df)
