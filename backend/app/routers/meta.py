from fastapi import APIRouter, Depends

from ..analytics.contacts import list_conversations
from ..cache import store
from ..deps import get_dataset
from ..loader import Dataset

router = APIRouter(prefix="/api", tags=["meta"])


@router.get("/status")
def status():
    return {"status": store.status, "error": store.error}


@router.post("/refresh")
def refresh():
    store.start_load()
    return {"status": "loading"}


@router.get("/meta/filters")
def filters(dataset: Dataset = Depends(get_dataset)):
    df = dataset.messages
    date_min = df["date"].min()
    date_max = df["date"].max()
    return {
        "date_min": date_min.date().isoformat() if not df.empty else None,
        "date_max": date_max.date().isoformat() if not df.empty else None,
        "conversations": list_conversations(df),
    }
