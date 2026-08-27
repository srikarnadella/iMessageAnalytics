from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .cache import store
from .config import ALLOWED_ORIGINS
from .routers import contacts, meta, overview, reactions, sentiment, trends, words


@asynccontextmanager
async def lifespan(app: FastAPI):
    store.start_load()
    yield


app = FastAPI(title="iMessage Analytics", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(meta.router)
app.include_router(overview.router)
app.include_router(contacts.router)
app.include_router(trends.router)
app.include_router(reactions.router)
app.include_router(words.router)
app.include_router(sentiment.router)
