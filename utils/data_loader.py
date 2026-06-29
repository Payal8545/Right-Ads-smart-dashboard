"""CSV and Excel file loading utilities."""

import pandas as pd

STANDARD_FIELDS = {
    "Name": ["name", "lead", "customer", "contact", "full name"],
    "Phone": ["phone", "mobile", "tel", "number", "contact number"],
    "City": ["city", "location", "region", "area"],
    "Call Status": ["status", "call status", "call", "stage", "state"],
    "Address": ["address", "addr", "full address", "street"],
    "Website": ["website", "web", "url", "site", "domain"],
}

TABLE_COLUMNS = ["Name", "Phone", "City", "Call Status"]
EXPORT_COLUMNS = ["Name", "Phone", "City", "Call Status", "Website", "Address"]


def read_uploaded_file(uploaded_file) -> pd.DataFrame:
    """Read an uploaded CSV or Excel file into a DataFrame."""
    name = uploaded_file.name.lower()

    if name.endswith(".csv"):
        df = pd.read_csv(uploaded_file)
    elif name.endswith((".xlsx", ".xls")):
        df = pd.read_excel(uploaded_file)
    else:
        raise ValueError("Unsupported file type. Use .csv, .xlsx, or .xls")

    return df.loc[:, ~df.columns.duplicated()]


def guess_column_mapping(columns: list[str]) -> dict[str, str]:
    """Auto-guess column mapping from uploaded column names."""
    lower_map = {c: c.lower().strip() for c in columns}
    mapping: dict[str, str] = {}

    for field, keywords in STANDARD_FIELDS.items():
        match = ""
        for col, col_lower in lower_map.items():
            if any(kw in col_lower for kw in keywords):
                match = col
                break
        mapping[field] = match

    return mapping


def apply_column_mapping(df: pd.DataFrame, col_map: dict[str, str]) -> pd.DataFrame:
    """Rename columns according to mapping."""
    rename = {v: k for k, v in col_map.items() if v and v in df.columns}
    mapped = df.rename(columns=rename)

    for field in STANDARD_FIELDS:
        if field not in mapped.columns:
            mapped[field] = ""

    return mapped


def _extract_city_from_address(mapped: pd.DataFrame) -> pd.DataFrame:
    if "Address" not in mapped.columns:
        return mapped

    extracted = mapped["Address"].astype(str).str.extract(r",\s*([^,]+)\s*,?\s*\d*\s*$")[0]
    empty_city = mapped["City"].astype(str).str.strip().isin(["", "nan", "None"])
    mapped.loc[empty_city, "City"] = extracted[empty_city]
    return mapped


def prepare_dataframe(raw_df: pd.DataFrame, col_map: dict[str, str] | None = None) -> pd.DataFrame:
    """Normalize uploaded data using optional column mapping."""
    df = raw_df.loc[:, ~raw_df.columns.duplicated()].copy()
    if col_map is None:
        col_map = guess_column_mapping(list(df.columns))
    mapped = apply_column_mapping(df, col_map)
    return _extract_city_from_address(mapped)


def build_export_df(df: pd.DataFrame) -> pd.DataFrame:
    """Build export-ready dataframe with standard columns."""
    export = df.copy()
    for col in EXPORT_COLUMNS:
        if col not in export.columns:
            export[col] = ""
    return export[EXPORT_COLUMNS]
