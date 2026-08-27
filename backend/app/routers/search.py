from fastapi import APIRouter, Depends, Query

from ..analytics.search import search_messages
from ..deps import Filters, apply_filters, get_dataset
from ..loader import Dataset

router = APIRouter(prefix="/api/search", tags=["search"])


@router.get("")
def search(
    q: str = Query(..., min_length=2, max_length=200),
    limit: int = Query(50, ge=1, le=200),
    filters: Filters = Depends(),
    dataset: Dataset = Depends(get_dataset),
):
    df = apply_filters(dataset.messages, filters)
    return search_messages(df, q, limit=limit)
