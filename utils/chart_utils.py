"""Plotly chart builders with dark theme."""

import pandas as pd
import plotly.express as px
import plotly.graph_objects as go

DARK_LAYOUT = dict(
    paper_bgcolor="rgba(0,0,0,0)",
    plot_bgcolor="#112240",
    font=dict(color="#E8F0FE", family="Inter"),
    title_font=dict(color="#E8F0FE", family="Space Grotesk"),
)

DONUT_COLORS = ["#00E5B0", "#3A86FF", "#FF4D4D", "#FF9F43", "#A855F7"]


def _apply_layout(fig, title: str = ""):
    fig.update_layout(**DARK_LAYOUT, title=dict(text=title, x=0))
    fig.update_xaxes(gridcolor="#1E3A5F", zerolinecolor="#1E3A5F")
    fig.update_yaxes(gridcolor="#1E3A5F", zerolinecolor="#1E3A5F")
    return fig


def build_area_chart(df: pd.DataFrame, date_col: str = "Date") -> go.Figure:
    """Area chart — leads over time."""
    if date_col not in df.columns or df.empty:
        fig = go.Figure()
        return _apply_layout(fig, "LEADS OVER TIME")

    temp = df.copy()
    temp[date_col] = pd.to_datetime(temp[date_col], errors="coerce")
    temp = temp.dropna(subset=[date_col])
    grouped = temp.groupby(temp[date_col].dt.date).size().reset_index(name="Leads")
    grouped.columns = ["Date", "Leads"]

    fig = go.Figure()
    fig.add_trace(
        go.Scatter(
            x=grouped["Date"],
            y=grouped["Leads"],
            mode="lines",
            line=dict(color="#00E5B0", width=2),
            fill="tozeroy",
            fillcolor="rgba(0,229,176,0.15)",
            name="Leads",
        )
    )
    return _apply_layout(fig, "LEADS OVER TIME")


def build_donut_chart(df: pd.DataFrame, status_col: str = "Call Status") -> go.Figure:
    """Donut chart — call status breakdown."""
    if status_col not in df.columns or df.empty:
        fig = go.Figure()
        return _apply_layout(fig, "CALL STATUS BREAKDOWN")

    counts = df[status_col].value_counts().reset_index()
    counts.columns = ["Status", "Count"]

    fig = go.Figure(
        data=[
            go.Pie(
                labels=counts["Status"],
                values=counts["Count"],
                hole=0.55,
                marker=dict(colors=DONUT_COLORS[: len(counts)]),
                textfont=dict(color="#E8F0FE"),
            )
        ]
    )
    total = counts["Count"].sum()
    fig.update_layout(
        **DARK_LAYOUT,
        title=dict(text="CALL STATUS BREAKDOWN", x=0),
        annotations=[
            dict(
                text=f"<b>{total}</b>",
                x=0.5,
                y=0.5,
                font=dict(size=20, color="#00E5B0", family="JetBrains Mono"),
                showarrow=False,
            )
        ],
    )
    return fig


def build_bar_chart(
    df: pd.DataFrame,
    x_col: str,
    title: str,
    color: str = "#00E5B0",
    horizontal: bool = False,
) -> go.Figure:
    """Generic bar chart."""
    if x_col not in df.columns or df.empty:
        fig = go.Figure()
        return _apply_layout(fig, title)

    counts = df[x_col].value_counts().reset_index()
    counts.columns = [x_col, "Count"]

    if horizontal:
        fig = px.bar(
            counts,
            y=x_col,
            x="Count",
            orientation="h",
            color_discrete_sequence=[color],
        )
    else:
        fig = px.bar(counts, x=x_col, y="Count", color_discrete_sequence=[color])

    fig.update_traces(marker_line_width=0)
    return _apply_layout(fig, title)


def build_line_chart(df: pd.DataFrame, date_col: str = "Date", title: str = "LEADS BY DATE") -> go.Figure:
    """Line chart for date-based trends."""
    if date_col not in df.columns or df.empty:
        fig = go.Figure()
        return _apply_layout(fig, title)

    temp = df.copy()
    temp[date_col] = pd.to_datetime(temp[date_col], errors="coerce")
    temp = temp.dropna(subset=[date_col])
    grouped = temp.groupby(temp[date_col].dt.date).size().reset_index(name="Leads")
    grouped.columns = ["Date", "Leads"]

    fig = px.line(grouped, x="Date", y="Leads", color_discrete_sequence=["#3A86FF"])
    fig.update_traces(line=dict(width=2))
    return _apply_layout(fig, title)


def build_pie_chart(df: pd.DataFrame, col: str, title: str) -> go.Figure:
    """Pie chart for categorical breakdown."""
    if col not in df.columns or df.empty:
        fig = go.Figure()
        return _apply_layout(fig, title)

    counts = df[col].value_counts().reset_index()
    counts.columns = [col, "Count"]

    fig = px.pie(
        counts,
        names=col,
        values="Count",
        color_discrete_sequence=DONUT_COLORS,
    )
    fig.update_traces(textfont=dict(color="#E8F0FE"))
    return _apply_layout(fig, title)
