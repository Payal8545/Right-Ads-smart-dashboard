"""Insights page — auto-generated data insights."""

import pandas as pd
import streamlit as st

from styles import inject_css

INDUSTRY_BENCHMARK = 15.0


def _require_df():
    if st.session_state.get("df") is None:
        st.warning("⚠️ No data loaded. Please upload a file on the **Upload Data** page first.")
        return None
    return st.session_state["df"]


def _insight_card(text: str, accent: str = "#00E5B0") -> str:
    return f"""
    <div style="background:#112240; border:1px solid #1E3A5F; border-radius:12px;
    padding:1rem 1.5rem; margin-bottom:0.75rem; border-left:4px solid {accent};">
        <p style="color:#E8F0FE; font-family:Inter; margin:0; line-height:1.6;">💡 {text}</p>
    </div>
    """


def _generate_all_insights(df: pd.DataFrame) -> list[tuple[str, str]]:
    """Return list of (insight_text, accent_color)."""
    insights: list[tuple[str, str]] = []
    total = len(df)
    if total == 0:
        return [("No data available. Upload a file to generate insights.", "#FF4D4D")]

    # 1. Top performing city
    if "City" in df.columns and not df["City"].dropna().empty:
        top_city = df["City"].value_counts().idxmax()
        cnt = df["City"].value_counts().max()
        pct = cnt / total * 100
        insights.append(
            (
                f"Top performing city: <strong>{top_city}</strong> with {cnt} leads ({pct:.0f}% of total pipeline).",
                "#00E5B0",
            )
        )

    # 2. Most common call status
    if "Call Status" in df.columns and not df["Call Status"].dropna().empty:
        top_status = df["Call Status"].value_counts().idxmax()
        cnt = df["Call Status"].value_counts().max()
        insights.append(
            (
                f"Most common call status: <strong>{top_status}</strong> — {cnt} records ({cnt/total*100:.0f}%).",
                "#3A86FF",
            )
        )

    # 3. Best lead source
    if "Source" in df.columns and not df["Source"].dropna().empty:
        top_src = df["Source"].value_counts().idxmax()
        cnt = df["Source"].value_counts().max()
        if "Call Status" in df.columns:
            src_conv = df[df["Source"] == top_src]
            conv = (src_conv["Call Status"] == "Connected").sum() / len(src_conv) * 100 if len(src_conv) else 0
            insights.append(
                (
                    f"Best lead source: <strong>{top_src}</strong> ({cnt} leads) with {conv:.1f}% conversion rate.",
                    "#00E5B0",
                )
            )
        else:
            insights.append(
                (f"Best lead source: <strong>{top_src}</strong> with {cnt} leads.", "#00E5B0")
            )

    # 4. Day of week with most leads
    if "Date" in df.columns:
        temp = df.copy()
        temp["Date"] = pd.to_datetime(temp["Date"], errors="coerce")
        temp = temp.dropna(subset=["Date"])
        if not temp.empty:
            temp["DayOfWeek"] = temp["Date"].dt.day_name()
            best_day = temp["DayOfWeek"].value_counts().idxmax()
            cnt = temp["DayOfWeek"].value_counts().max()
            insights.append(
                (
                    f"Peak lead day: <strong>{best_day}</strong> with {cnt} leads — schedule campaigns accordingly.",
                    "#3A86FF",
                )
            )

    # 5. Conversion vs industry benchmark
    if "Call Status" in df.columns:
        connected = (df["Call Status"] == "Connected").sum()
        conv_rate = connected / total * 100
        diff = conv_rate - INDUSTRY_BENCHMARK
        if diff >= 0:
            insights.append(
                (
                    f"Conversion rate <strong>{conv_rate:.1f}%</strong> beats the industry benchmark of "
                    f"{INDUSTRY_BENCHMARK:.0f}% by {diff:.1f} percentage points.",
                    "#00E5B0",
                )
            )
        else:
            insights.append(
                (
                    f"Conversion rate <strong>{conv_rate:.1f}%</strong> is {abs(diff):.1f} points below the "
                    f"industry benchmark of {INDUSTRY_BENCHMARK:.0f}% — focus on follow-ups and call scripts.",
                    "#FF4D4D",
                )
            )

    return insights


def render():
    inject_css()

    st.markdown("# 💡 INSIGHTS")
    st.markdown(
        "<p style='color:#8DA3BE;'>Auto-generated insights from your uploaded data.</p>",
        unsafe_allow_html=True,
    )

    df = _require_df()
    if df is None:
        return

    # Summary metrics
    c1, c2, c3 = st.columns(3)
    with c1:
        st.metric("TOTAL RECORDS", f"{len(df):,}")
    with c2:
        cities = df["City"].nunique() if "City" in df.columns else 0
        st.metric("UNIQUE CITIES", cities)
    with c3:
        sources = df["Source"].nunique() if "Source" in df.columns else 0
        st.metric("LEAD SOURCES", sources)

    st.markdown("---")
    st.markdown("### AI-GENERATED INSIGHTS")

    insights = _generate_all_insights(df)
    for text, accent in insights:
        st.markdown(_insight_card(text, accent), unsafe_allow_html=True)

    st.markdown("---")
    st.markdown("### RECOMMENDED ACTIONS")

    actions = []
    if "Call Status" in df.columns:
        follow_ups = (df["Call Status"] == "Follow Up").sum()
        if follow_ups:
            actions.append(f"Follow up on {follow_ups} pending leads this week.")
        not_called = (df["Call Status"] == "Not Called").sum()
        if not_called:
            actions.append(f"Initiate calls for {not_called} leads marked as Not Called.")

    if "City" in df.columns:
        top = df["City"].value_counts().idxmax()
        actions.append(f"Launch a targeted campaign for {top} — your highest-volume city.")

    if not actions:
        actions.append("Upload more data to unlock actionable recommendations.")

    for action in actions:
        st.markdown(_insight_card(action, "#3A86FF"), unsafe_allow_html=True)
