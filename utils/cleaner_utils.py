"""Data cleaning utilities."""

import re

import pandas as pd

STATUS_MAP = {
    "connected": "Connected",
    "not connected": "Not Connected",
    "notconnected": "Not Connected",
    "follow up": "Follow Up",
    "follow-up": "Follow Up",
    "follow ups": "Follow Up",
    "follow-ups": "Follow Up",
    "followups": "Follow Up",
    "not interested": "Not Interested",
    "not called": "Not Called",
    "waiting": "Waiting",
    "meeting": "Meeting",
    "busy": "Busy",
    "wrong number": "Wrong Number",
    "wrongnumber": "Wrong Number",
}


def remove_duplicates(df: pd.DataFrame) -> pd.DataFrame:
    """Remove duplicate rows based on Phone + Name."""
    subset = [c for c in ["Phone", "Name"] if c in df.columns]
    if not subset:
        return df.drop_duplicates().reset_index(drop=True)
    return df.drop_duplicates(subset=subset, keep="first").reset_index(drop=True)


def fix_phone_numbers(df: pd.DataFrame, col: str = "Phone") -> pd.DataFrame:
    """Keep only 10-digit numbers, strip +91 prefix."""

    def _clean(phone) -> str:
        if pd.isna(phone):
            return ""
        digits = re.sub(r"\D", "", str(phone))
        if digits.startswith("91") and len(digits) >= 12:
            digits = digits[2:]
        if len(digits) > 10:
            digits = digits[-10:]
        return digits if len(digits) == 10 else str(phone).strip()

    out = df.copy()
    if col in out.columns:
        out[col] = out[col].apply(_clean)
    return out


def standardize_status(df: pd.DataFrame, col: str = "Call Status") -> pd.DataFrame:
    """Map status spelling variants to canonical values."""

    def _norm(val) -> str:
        if pd.isna(val) or str(val).strip() == "":
            return "Unknown"
        key = str(val).strip().lower()
        if key in STATUS_MAP:
            return STATUS_MAP[key]
        return str(val).strip().title()

    out = df.copy()
    if col in out.columns:
        out[col] = out[col].apply(_norm)
    return out


def strip_whitespace(df: pd.DataFrame) -> pd.DataFrame:
    """Strip whitespace from all string columns."""
    out = df.copy()
    for col in out.select_dtypes(include=["object", "string"]).columns:
        out[col] = out[col].astype(str).str.strip()
        out[col] = out[col].replace("nan", "")
    return out


def fill_missing(df: pd.DataFrame) -> pd.DataFrame:
    """Fill missing values with sensible defaults."""
    out = df.copy()
    defaults = {
        "Name": "Unknown Lead",
        "Phone": "N/A",
        "City": "Unknown",
        "Call Status": "Not Called",
        "Website": "N/A",
    }
    for col, default in defaults.items():
        if col in out.columns:
            out[col] = out[col].replace("", pd.NA).fillna(default)
    return out


def count_duplicates(df: pd.DataFrame) -> int:
    subset = [c for c in ["Phone", "Name"] if c in df.columns]
    if not subset:
        return int(df.duplicated().sum())
    return int(df.duplicated(subset=subset).sum())


def count_missing(df: pd.DataFrame) -> int:
    return int(df.isna().sum().sum() + (df == "").sum().sum())


def count_invalid_phones(df: pd.DataFrame, col: str = "Phone") -> int:
    if col not in df.columns:
        return 0

    def _invalid(phone) -> bool:
        if pd.isna(phone) or str(phone).strip() in ("", "N/A"):
            return True
        digits = re.sub(r"\D", "", str(phone))
        return len(digits) != 10

    return int(df[col].apply(_invalid).sum())


def count_status_variants(df: pd.DataFrame, col: str = "Call Status") -> int:
    if col not in df.columns:
        return 0
    normalized: dict[str, set] = {}
    for val in df[col].dropna().astype(str):
        key = STATUS_MAP.get(val.strip().lower(), val.strip().title())
        normalized.setdefault(key, set()).add(val.strip())
    return sum(len(v) - 1 for v in normalized.values() if len(v) > 1)


def get_status_variants_detail(df: pd.DataFrame, col: str = "Call Status") -> list[str]:
    if col not in df.columns:
        return []
    groups: dict[str, set] = {}
    for val in df[col].dropna().astype(str):
        key = STATUS_MAP.get(val.strip().lower(), val.strip().title())
        groups.setdefault(key, set()).add(val.strip())
    details = []
    for canonical, variants in groups.items():
        if len(variants) > 1:
            details.append(f"{canonical}: {', '.join(sorted(variants))}")
    return details


def clean_all(df: pd.DataFrame) -> pd.DataFrame:
    """Apply all cleaning steps in sequence."""
    cleaned = strip_whitespace(df)
    cleaned = remove_duplicates(cleaned)
    cleaned = fix_phone_numbers(cleaned)
    cleaned = standardize_status(cleaned)
    cleaned = fill_missing(cleaned)
    return cleaned
