from datetime import date
from typing import Optional

import pandas as pd
from fastapi import HTTPException, Query

from .cache import store
from .loader import Dataset


def get_dataset() -> Dataset:
    if store.status == "error":
        raise HTTPException(status_code=500, detail=store.error or "Failed to load Messages data.")
    if store.status in ("idle", "loading"):
        raise HTTPException(status_code=503, detail="Messages data is still loading. Try again shortly.")
    dataset = store.get()
    if dataset is None:
        raise HTTPException(status_code=503, detail="Messages data is not ready yet.")
    return dataset


class Filters:
    def __init__(
        self,
        start: Optional[date] = Query(None, description="Only include messages on/after this date"),
        end: Optional[date] = Query(None, description="Only include messages on/before this date"),
        contact: Optional[str] = Query(None, description="conversation_id to restrict to a single conversation"),
    ):
        self.start = start
        self.end = end
        self.contact = contact


def apply_filters(messages: pd.DataFrame, filters: Filters) -> pd.DataFrame:
    df = messages
    if filters.start is not None:
        df = df[df["date"] >= pd.Timestamp(filters.start)]
    if filters.end is not None:
        # end is inclusive of the whole day
        end_ts = pd.Timestamp(filters.end) + pd.Timedelta(days=1)
        df = df[df["date"] < end_ts]
    if filters.contact:
        df = df[df["conversation_id"] == filters.contact]
    return df


def apply_filters_to_reactions(
    reactions: pd.DataFrame, filters: Filters, date_col: str = "date"
) -> pd.DataFrame:
    df = reactions
    if df.empty:
        return df
    if filters.start is not None:
        df = df[df[date_col] >= pd.Timestamp(filters.start)]
    if filters.end is not None:
        end_ts = pd.Timestamp(filters.end) + pd.Timedelta(days=1)
        df = df[df[date_col] < end_ts]
    if filters.contact:
        df = df[df["target_conversation_id"] == filters.contact]
    return df
