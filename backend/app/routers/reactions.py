from fastapi import APIRouter, Depends, Query

from ..analytics.reactions import (
    reaction_breakdown_by_conversation,
    reaction_leaderboard,
    top_reacted_messages,
)
from ..deps import Filters, apply_filters_to_reactions, get_dataset
from ..loader import Dataset

router = APIRouter(prefix="/api/reactions", tags=["reactions"])


@router.get("/top-messages")
def top_messages(
    limit: int = Query(20, ge=1, le=100),
    filters: Filters = Depends(),
    dataset: Dataset = Depends(get_dataset),
):
    reactions = apply_filters_to_reactions(dataset.reactions_resolved, filters, date_col="target_date")
    return top_reacted_messages(reactions, limit=limit)


@router.get("/breakdown")
def breakdown(filters: Filters = Depends(), dataset: Dataset = Depends(get_dataset)):
    reactions = apply_filters_to_reactions(dataset.reactions_resolved, filters, date_col="target_date")
    return reaction_breakdown_by_conversation(reactions)


@router.get("/leaderboard")
def leaderboard(
    limit: int = Query(15, ge=1, le=100),
    filters: Filters = Depends(),
    dataset: Dataset = Depends(get_dataset),
):
    reactions = apply_filters_to_reactions(dataset.reactions_resolved, filters, date_col="target_date")
    return reaction_leaderboard(reactions, limit=limit)
