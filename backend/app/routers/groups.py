from fastapi import APIRouter, Depends, HTTPException, Query

from ..analytics.groups import group_member_activity, group_reply_network
from ..deps import Filters, apply_filters, get_dataset
from ..loader import Dataset

router = APIRouter(prefix="/api/groups", tags=["groups"])


@router.get("/activity")
def activity(filters: Filters = Depends(), dataset: Dataset = Depends(get_dataset)):
    if not filters.contact:
        raise HTTPException(status_code=400, detail="A conversation (contact) filter is required")
    df = apply_filters(dataset.messages, filters)
    return group_member_activity(df, filters.contact)


@router.get("/reply-network")
def reply_network(
    max_gap_hours: float = Query(12.0, gt=0, le=48),
    filters: Filters = Depends(),
    dataset: Dataset = Depends(get_dataset),
):
    if not filters.contact:
        raise HTTPException(status_code=400, detail="A conversation (contact) filter is required")
    df = apply_filters(dataset.messages, filters)
    return group_reply_network(df, filters.contact, max_gap_hours=max_gap_hours)
