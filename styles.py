"""CSS injection for Right Ads Smart Dashboard."""

CSS = """
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Space+Grotesk:wght@500;700&family=JetBrains+Mono:wght@400;600&display=swap');

[data-testid="stSidebar"] { display: none !important; }
[data-testid="collapsedControl"] { display: none !important; }

.stApp {
    background-color: #0D1B2A;
    color: #E8F0FE;
}

html, body, [class*="css"] {
    font-family: 'Inter', sans-serif;
    color: #E8F0FE;
}

[data-testid="metric-container"] {
    background-color: #112240 !important;
    border: 1px solid #1E3A5F !important;
    border-radius: 12px !important;
    padding: 20px !important;
    box-shadow: 0 4px 24px rgba(0, 229, 176, 0.06);
}

[data-testid="metric-container"]:hover {
    border-color: #00E5B0 !important;
}

[data-testid="stMetricValue"] {
    color: #00E5B0 !important;
    font-family: 'JetBrains Mono', monospace !important;
    font-size: 2rem !important;
}

[data-testid="stMetricLabel"] {
    color: #8DA3BE !important;
    text-transform: uppercase !important;
    letter-spacing: 0.1em !important;
    font-size: 0.75rem !important;
}

[data-testid="stMetricDelta"] {
    font-size: 0.85rem !important;
}

[data-testid="stDataFrame"] {
    background-color: #112240 !important;
    border: 1px solid #00E5B0 !important;
    border-radius: 12px !important;
    min-height: 400px !important;
}

[data-testid="stDataFrame"] [data-testid="glideDataEditor"] {
    min-height: 380px !important;
}

[data-testid="stDataFrame"] > div,
[data-testid="stDataFrame"] [data-testid="glideDataEditor"],
[data-testid="stDataFrame"] [class*="glideDataEditor"],
[data-testid="stDataFrame"] [class*="dvn-scroller"],
[data-testid="stDataFrame"] canvas {
    background-color: #112240 !important;
}

[data-testid="stDataFrame"] table,
[data-testid="stDataFrame"] tbody,
[data-testid="stDataFrame"] thead,
[data-testid="stDataFrame"] tr,
[data-testid="stDataFrame"] td,
[data-testid="stDataFrame"] th {
    background-color: #112240 !important;
    color: #E8F0FE !important;
}

.stDataFrame tbody tr td {
    background-color: #112240 !important;
    color: #E8F0FE !important;
    border-bottom: 1px solid #1E3A5F !important;
}
.stDataFrame thead tr th {
    background-color: #0A1628 !important;
    color: #8DA3BE !important;
    text-transform: uppercase !important;
    letter-spacing: 0.08em !important;
    font-size: 0.75rem !important;
}
.stDataFrame tbody tr:hover td {
    background-color: #1E3A5F !important;
}

[data-testid="StyledFullScreenFrame"] {
    background-color: #112240 !important;
}

[data-testid="stSelectbox"] > div > div,
[data-testid="stMultiSelect"] > div > div {
    background-color: #112240 !important;
    border: 1px solid #1E3A5F !important;
    color: #E8F0FE !important;
    border-radius: 8px !important;
}

.stButton > button {
    background-color: #00E5B0 !important;
    color: #0D1B2A !important;
    border: none !important;
    border-radius: 8px !important;
    font-weight: 600 !important;
    text-transform: uppercase !important;
    letter-spacing: 0.08em !important;
    padding: 0.5rem 1.5rem !important;
}

.stButton > button:hover {
    background-color: #00c49a !important;
    box-shadow: 0 0 12px rgba(0, 229, 176, 0.4) !important;
}

[data-testid="stFileUploader"] {
    background-color: #112240 !important;
    border: 2px dashed #1E3A5F !important;
    border-radius: 12px !important;
    padding: 2rem !important;
}

[data-testid="stFileUploader"]:hover {
    border-color: #00E5B0 !important;
}

h1, h2, h3 {
    font-family: 'Space Grotesk', sans-serif !important;
    color: #E8F0FE !important;
    text-transform: uppercase !important;
    letter-spacing: 0.08em !important;
}

h1 { color: #00E5B0 !important; font-size: 1.8rem !important; }
h2 { color: #E8F0FE !important; font-size: 1.2rem !important; }
h3 { color: #8DA3BE !important; font-size: 0.95rem !important; }

[data-testid="stAlert"] {
    border-radius: 8px !important;
    border-left: 4px solid #00E5B0 !important;
    background-color: #112240 !important;
}

hr {
    border-color: #1E3A5F !important;
}

::-webkit-scrollbar { width: 6px; }
::-webkit-scrollbar-track { background: #0A1628; }
::-webkit-scrollbar-thumb { background: #1E3A5F; border-radius: 3px; }
::-webkit-scrollbar-thumb:hover { background: #00E5B0; }

.topnav-bar {
    background: #0A1628;
    border-bottom: 1px solid #1E3A5F;
    padding: 0.85rem 2rem;
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin: -1rem -2rem 1.5rem -2rem;
}
.topnav-left {
    display: flex;
    align-items: center;
    gap: 1rem;
    flex-wrap: wrap;
}
.topnav-clock {
    font-family: 'JetBrains Mono', monospace;
    color: #00E5B0;
    font-size: 0.95rem;
    letter-spacing: 0.04em;
}
.topnav-date {
    color: #8DA3BE;
    font-size: 0.8rem;
}
.topnav-info {
    color: #E8F0FE;
    font-size: 0.8rem;
    padding-left: 1rem;
    border-left: 1px solid #1E3A5F;
}
.topnav-page {
    color: #8DA3BE;
    font-size: 0.85rem;
    text-transform: uppercase;
    letter-spacing: 0.08em;
}
"""


def inject_css():
    import streamlit as st

    st.markdown(f"<style>{CSS}</style>", unsafe_allow_html=True)


def render_top_bar(page_name: str, show_upload_button: bool = False, extra_info: str = ""):
    import streamlit as st
    from datetime import datetime

    now = datetime.now()
    time_str = now.strftime("%I:%M:%S %p")
    date_str = now.strftime("%a, %d %b %Y")

    st.markdown(
        f"""
        <div class="topnav-bar">
            <div class="topnav-left">
                <span class="topnav-clock">{time_str}</span>
                <span class="topnav-date">{date_str}</span>
                {f'<span class="topnav-info">{extra_info}</span>' if extra_info else ''}
            </div>
            <span class="topnav-page">{page_name}</span>
        </div>
        """,
        unsafe_allow_html=True,
    )

    if show_upload_button:
        _, btn_col = st.columns([5, 1])
        with btn_col:
            if st.button("← UPLOAD NEW FILE"):
                st.session_state["uploaded"] = False
                st.session_state["mapping_confirmed"] = False
                st.session_state["df"] = None
                st.session_state["raw_df"] = None
                st.rerun()
