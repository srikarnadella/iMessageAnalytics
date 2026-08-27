import threading
import traceback

from .config import DB_PATH
from .db import DatabaseAccessError
from .loader import Dataset, load_dataset


class DataStore:
    """Holds the single in-memory Dataset. Loading chat.db and decoding/
    scoring ~100k+ rows takes a few seconds, so it happens once in a
    background thread; API requests made while loading get a 202-style
    'loading' status instead of blocking."""

    def __init__(self):
        self._lock = threading.Lock()
        self._dataset: Dataset | None = None
        self._status = "idle"  # idle | loading | ready | error
        self._error: str | None = None

    @property
    def status(self) -> str:
        return self._status

    @property
    def error(self) -> str | None:
        return self._error

    def get(self) -> Dataset | None:
        return self._dataset

    def start_load(self, db_path: str = DB_PATH):
        with self._lock:
            if self._status == "loading":
                return
            self._status = "loading"
            self._error = None
        thread = threading.Thread(target=self._load, args=(db_path,), daemon=True)
        thread.start()

    def _load(self, db_path: str):
        try:
            dataset = load_dataset(db_path)
            with self._lock:
                self._dataset = dataset
                self._status = "ready"
        except DatabaseAccessError as exc:
            with self._lock:
                self._status = "error"
                self._error = str(exc)
        except Exception:
            with self._lock:
                self._status = "error"
                self._error = "Unexpected error while loading Messages data:\n" + traceback.format_exc()


store = DataStore()
