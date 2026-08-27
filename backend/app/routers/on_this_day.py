from datetime import date
from typing import Optional

from fastapi import APIRouter, Depends, Query

from ..analytics.on_this_day import anniversaries, highlights
from ..deps import get_dataset
from ..loader import Dataset

router = APIRouter(prefix="/api/on-this-day", tags=["on-this-day"])


@router.get("")
def get_on_this_day(
    on_date: Optional[date] = Query(
        None, description="Override 'today' -- defaults to the real current date. Ignores the global date/contact filters by design."
    ),
    dataset: Dataset = Depends(get_dataset),
):
    target = on_date or date.today()
    return {
        "date": target.isoformat(),
        "highlights": highlights(dataset.messages, target),
        "anniversaries": anniversaries(dataset.conversations, target),
    }
