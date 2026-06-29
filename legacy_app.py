"""Right Ads Smart Dashboard — main entry point with sidebar navigation."""

import streamlit as st

from styles import inject_css
from views import analytics, cleaner, dashboard, insights, upload

NAV_ITEMS = [
    ("Upload Data", "📁", upload),
    ("Data Cleaner", "🧹", cleaner),
    ("Dashboard", "📊", dashboard),
    ("Analytics", "📈", analytics),
    ("Insights", "💡", insights),
]

st.set_page_config(
    page_title="Right Ads Smart Dashboard",
    page_icon="📊",
    layout="wide",
    initial_sidebar_state="expanded",
)

inject_css()

if "df" not in st.session_state:
    st.session_state["df"] = None
if "filtered_df" not in st.session_state:
    st.session_state["filtered_df"] = None
if "raw_df" not in st.session_state:
    st.session_state["raw_df"] = None
if "col_map" not in st.session_state:
    st.session_state["col_map"] = {}
if "nav_page" not in st.session_state:
    st.session_state["nav_page"] = NAV_ITEMS[0][0]

with st.sidebar:
    st.markdown(
        """
        <div style="padding: 0.5rem 0 1rem;">
            <div style="font-family: 'Space Grotesk', sans-serif; font-weight: 700;
            font-size: 1.35rem; color: #00E5B0; letter-spacing: 0.06em;">RIGHT ADS</div>
            <div style="font-size: 0.7rem; color: #8DA3BE; text-transform: uppercase;
            letter-spacing: 0.14em; margin-top: 0.25rem;">Smart Dashboard</div>
        </div>
        """,
        unsafe_allow_html=True,
    )
    st.markdown("---")

    labels = [item[0] for item in NAV_ITEMS]
    selected = st.radio(
        "Navigation",
        labels,
        index=labels.index(st.session_state["nav_page"]),
        label_visibility="collapsed",
        key="nav_radio",
    )
    st.session_state["nav_page"] = selected

    st.markdown("---")

    df = st.session_state.get("df")
    if df is not None:
        st.markdown(
            f"<p style='color:#8DA3BE; font-size:0.8rem; margin:0;'>"
            f"📊 <b style='color:#00E5B0;'>{len(df):,}</b> leads loaded</p>",
            unsafe_allow_html=True,
        )
    else:
        st.markdown(
            "<p style='color:#8DA3BE; font-size:0.8rem; margin:0;'>"
            "No data loaded yet — start with Upload Data</p>",
            unsafe_allow_html=True,
        )

    st.markdown("---")
    st.caption("Right Ads Digital · v1.0")

page_modules = {item[0]: item[2] for item in NAV_ITEMS}
page_modules[st.session_state["nav_page"]].render()
