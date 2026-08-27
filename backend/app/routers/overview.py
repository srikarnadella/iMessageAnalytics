from fastapi import APIRouter, Depends

from ..analytics.overview import compute_overview
from ..deps import Filters, apply_filters, get_dataset
from ..loader import Dataset

router = APIRouter(prefix="/api/overview", tags=["overview"])


@router.get("")
def overview(filters: Filters = Depends(), dataset: Dataset = Depends(get_dataset)):
    df = apply_filters(dataset.messages, filters)
    return compute_overview(df)
