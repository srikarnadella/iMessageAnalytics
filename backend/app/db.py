import os
import shutil
import sqlite3
import tempfile
from contextlib import contextmanager


class DatabaseAccessError(Exception):
    """Raised when chat.db can't be found or read (usually missing Full Disk Access)."""


def _read_only_copy(src: str, dst: str) -> None:
    """Copy src -> dst without ever opening src for writing. Deliberately
    avoids shutil.copy2/copyfile's metadata-preservation path (which stats
    and can touch the source's access time) in favor of the plainest
    possible read-then-write, so there is no ambiguity that the original
    Messages database is only ever read, never written to."""
    with open(src, "rb") as source, open(dst, "wb") as dest:
        shutil.copyfileobj(source, dest)


def make_working_copy(db_path: str) -> str:
    """Copy chat.db plus its -wal/-shm sidecars to a temp dir so we can read
    safely even while Messages.app holds the live db open, and so recent
    messages still sitting in the write-ahead log are included.

    The source database (and its sidecars) are opened strictly in binary
    read mode ('rb') and are never opened for writing at any point -- all
    writes go only to the fresh temp copy, which is deleted afterward."""
    if not os.path.exists(db_path):
        raise DatabaseAccessError(
            f"Could not find the Messages database at {db_path}. "
            "If Messages data lives elsewhere, set IMESSAGE_DB_PATH."
        )

    tmp_dir = tempfile.mkdtemp(prefix="imessage_dashboard_")
    tmp_db = os.path.join(tmp_dir, "chat.db")
    try:
        _read_only_copy(db_path, tmp_db)
        for suffix in ("-wal", "-shm"):
            sidecar = db_path + suffix
            if os.path.exists(sidecar):
                _read_only_copy(sidecar, tmp_db + suffix)
    except PermissionError as exc:
        shutil.rmtree(tmp_dir, ignore_errors=True)
        raise DatabaseAccessError(
            "Permission denied reading the Messages database. This process needs "
            "Full Disk Access: System Settings -> Privacy & Security -> Full Disk "
            "Access, then add Terminal (or whichever app is running this backend) "
            "and restart it."
        ) from exc
    except OSError as exc:
        shutil.rmtree(tmp_dir, ignore_errors=True)
        raise DatabaseAccessError(f"Failed to copy the Messages database: {exc}") from exc

    return tmp_db


@contextmanager
def working_copy_connection(db_path: str):
    tmp_db = make_working_copy(db_path)
    tmp_dir = os.path.dirname(tmp_db)
    conn = None
    try:
        # mode=ro opens even the *temp copy* read-only at the SQLite level,
        # so a bug in our own query code can't mutate it either.
        conn = sqlite3.connect(f"file:{tmp_db}?mode=ro", uri=True)
        yield conn
    except sqlite3.DatabaseError as exc:
        raise DatabaseAccessError(f"Failed to read the Messages database: {exc}") from exc
    finally:
        if conn is not None:
            conn.close()
        shutil.rmtree(tmp_dir, ignore_errors=True)
