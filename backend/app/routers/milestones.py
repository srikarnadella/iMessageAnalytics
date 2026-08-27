from typing import Literal

from fastapi import APIRouter, Depends, Query

from ..analytics.milestones import (
    biggest_sentiment_swing,
    busiest_single_day,
    longest_silences,
    longest_streaks,
    quietest_period,
)
from ..deps import Filters, apply_filters, get_dataset
from ..loader import Dataset

router = APIRouter(prefix="/api/milestones", tags=["milestones"])


@router.get("")
def milestones(
    granularity: Literal["week", "month"] = "month",
    filters: Filters = Depends(),
    dataset: Dataset = Depends(get_dataset),
):
    df = apply_filters(dataset.messages, filters)
    return {
        "longest_streaks": longest_streaks(df),
        "longest_silences": longest_silences(df),
        "quietest_period": quietest_period(df, granularity=granularity),
        "busiest_day": busiest_single_day(df),
        "biggest_sentiment_swing": biggest_sentiment_swing(df, granularity="week"),
    }
