from fastapi import APIRouter, Depends, HTTPException, Query

from ..analytics.contacts import contact_card, top_contacts
from ..deps import Filters, apply_filters, get_dataset
from ..loader import Dataset

router = APIRouter(prefix="/api/contacts", tags=["contacts"])


@router.get("/top")
def top(
    limit: int = Query(20, ge=1, le=200),
    filters: Filters = Depends(),
    dataset: Dataset = Depends(get_dataset),
):
    df = apply_filters(dataset.messages, filters)
    return top_contacts(df, limit=limit)


@router.get("/card")
def card(
    contact: str = Query(..., description="conversation_id to fetch bio/details for"),
    dataset: Dataset = Depends(get_dataset),
):
    result = contact_card(dataset, contact)
    if result is None:
        raise HTTPException(status_code=404, detail="Conversation not found")
    return result
