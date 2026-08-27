from typing import Literal

from fastapi import APIRouter, Depends, Query

from ..analytics.trends import activity_heatmap, initiation, response_times, timeseries
from ..deps import Filters, apply_filters, get_dataset
from ..loader import Dataset

router = APIRouter(prefix="/api/trends", tags=["trends"])


@router.get("/timeseries")
def get_timeseries(
    granularity: Literal["day", "week", "month"] = "day",
    filters: Filters = Depends(),
    dataset: Dataset = Depends(get_dataset),
):
    df = apply_filters(dataset.messages, filters)
    return timeseries(df, granularity=granularity)


@router.get("/heatmap")
def get_heatmap(filters: Filters = Depends(), dataset: Dataset = Depends(get_dataset)):
    df = apply_filters(dataset.messages, filters)
    return activity_heatmap(df)


@router.get("/response-time")
def get_response_time(
    cap_hours: float = Query(8.0, gt=0, le=48),
    min_messages: int = Query(10, ge=1),
    filters: Filters = Depends(),
    dataset: Dataset = Depends(get_dataset),
):
    df = apply_filters(dataset.messages, filters)
    return response_times(df, cap_hours=cap_hours, min_messages=min_messages)


@router.get("/initiation")
def get_initiation(
    gap_hours: float = Query(8.0, gt=0, le=48),
    filters: Filters = Depends(),
    dataset: Dataset = Depends(get_dataset),
):
    df = apply_filters(dataset.messages, filters)
    return initiation(df, gap_hours=gap_hours)
