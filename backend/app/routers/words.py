from fastapi import APIRouter, Depends, Query

from ..analytics.words import emoji_frequency, word_frequency
from ..deps import Filters, apply_filters, get_dataset
from ..loader import Dataset

router = APIRouter(prefix="/api/words", tags=["words"])


@router.get("/frequency")
def frequency(
    top: int = Query(30, ge=1, le=200),
    sent_only: bool = Query(True),
    received_only: bool = Query(False, description="Only messages from the other side, e.g. for a per-contact view"),
    filters: Filters = Depends(),
    dataset: Dataset = Depends(get_dataset),
):
    df = apply_filters(dataset.messages, filters)
    if received_only:
        df, sent_only = df[~df["is_from_me"]], False
    return word_frequency(df, sent_only=sent_only, top_n=top)


@router.get("/emoji")
def emoji(
    top: int = Query(20, ge=1, le=200),
    sent_only: bool = Query(True),
    received_only: bool = Query(False, description="Only messages from the other side, e.g. for a per-contact view"),
    filters: Filters = Depends(),
    dataset: Dataset = Depends(get_dataset),
):
    df = apply_filters(dataset.messages, filters)
    if received_only:
        df, sent_only = df[~df["is_from_me"]], False
    return emoji_frequency(df, sent_only=sent_only, top_n=top)
