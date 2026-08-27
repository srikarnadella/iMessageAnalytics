from typing import Literal

from fastapi import APIRouter, Depends, Query

from ..analytics.sentiment import overall_sentiment, sentiment_ranking, sentiment_trend
from ..deps import Filters, apply_filters, get_dataset
from ..loader import Dataset

router = APIRouter(prefix="/api/sentiment", tags=["sentiment"])


@router.get("/trend")
def trend(
    granularity: Literal["day", "week", "month"] = "week",
    filters: Filters = Depends(),
    dataset: Dataset = Depends(get_dataset),
):
    df = apply_filters(dataset.messages, filters)
    return sentiment_trend(df, granularity=granularity)


@router.get("/ranking")
def ranking(
    min_messages: int = Query(20, ge=1),
    limit: int = Query(10, ge=1, le=50),
    filters: Filters = Depends(),
    dataset: Dataset = Depends(get_dataset),
):
    df = apply_filters(dataset.messages, filters)
    return sentiment_ranking(df, min_messages=min_messages, limit=limit)


@router.get("/overall")
def overall(filters: Filters = Depends(), dataset: Dataset = Depends(get_dataset)):
    df = apply_filters(dataset.messages, filters)
    return overall_sentiment(df)
