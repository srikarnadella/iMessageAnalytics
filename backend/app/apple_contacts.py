"""Best-effort resolution of iMessage handles (phone numbers/emails) to
names, using the local macOS Contacts (AddressBook) database.

Entirely optional, read-only, and local: the same Full Disk Access grant
that lets the backend read chat.db also covers this database. If it can't
be found, opened, or parsed for any reason, resolution silently no-ops --
raw phone numbers/emails are shown instead, exactly like before this
module existed.
"""

import glob
import os
import re
import shutil
import sqlite3
import tempfile
from contextlib import contextmanager
from dataclasses import dataclass, field
from datetime import datetime, timedelta, timezone
from functools import lru_cache
from typing import Optional

from .config import CONTACTS_DB_GLOBS

APPLE_EPOCH = datetime(2001, 1, 1, tzinfo=timezone.utc)


@dataclass
class ContactInfo:
    display_name: str
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    nickname: Optional[str] = None
    organization: Optional[str] = None
    birthday_month: Optional[int] = None
    birthday_day: Optional[int] = None
    birthday_year: Optional[int] = None
    phones: list = field(default_factory=list)
    emails: list = field(default_factory=list)


def normalize_identifier(raw: Optional[str]) -> str:
    """Phone numbers are formatted very differently in chat.db ('+15551234567')
    vs. Contacts ('(555) 123-4567'), so match on the last 10 digits. Emails
    just get lowercased. Not internationally rigorous, but good enough for
    matching -- a miss just means that identifier shows raw, as it always did."""
    if not raw:
        return ""
    raw = raw.strip()
    if "@" in raw:
        return raw.lower()
    digits = re.sub(r"\D", "", raw)
    return digits[-10:] if len(digits) > 10 else digits


@contextmanager
def _readonly_connection(db_path: str):
    tmp_dir = tempfile.mkdtemp(prefix="contacts_readonly_")
    tmp_db = os.path.join(tmp_dir, "AddressBook-v22.abcddb")
    conn = None
    try:
        with open(db_path, "rb") as src, open(tmp_db, "wb") as dst:
            shutil.copyfileobj(src, dst)
        for suffix in ("-wal", "-shm"):
            sidecar = db_path + suffix
            if os.path.exists(sidecar):
                with open(sidecar, "rb") as src, open(tmp_db + suffix, "wb") as dst:
                    shutil.copyfileobj(src, dst)
        conn = sqlite3.connect(f"file:{tmp_db}?mode=ro", uri=True)
        yield conn
    finally:
        if conn is not None:
            conn.close()
        shutil.rmtree(tmp_dir, ignore_errors=True)


def _table_columns(conn: sqlite3.Connection, table: str) -> set:
    return {row[1] for row in conn.execute(f"PRAGMA table_info({table})")}


def _decode_birthday(raw_seconds, raw_year):
    if not raw_seconds:
        return None, None, None
    try:
        dt = APPLE_EPOCH + timedelta(seconds=raw_seconds)
    except (OverflowError, OSError, ValueError):
        return None, None, None
    year = int(raw_year) if raw_year else None
    return dt.month, dt.day, year


def _load_one_db(db_path: str, out: dict) -> None:
    with _readonly_connection(db_path) as conn:
        record_cols = _table_columns(conn, "ZABCDRECORD")
        wanted = ["ZFIRSTNAME", "ZLASTNAME", "ZNICKNAME", "ZORGANIZATION", "ZBIRTHDAY", "ZBIRTHDAYYEAR"]
        select_cols = ["Z_PK"] + [c for c in wanted if c in record_cols]
        rows = conn.execute(f"SELECT {', '.join(select_cols)} FROM ZABCDRECORD").fetchall()

        records: dict = {}
        for row in rows:
            values = dict(zip(select_cols, row))
            first = (values.get("ZFIRSTNAME") or "").strip()
            last = (values.get("ZLASTNAME") or "").strip()
            nickname = (values.get("ZNICKNAME") or "").strip() or None
            organization = (values.get("ZORGANIZATION") or "").strip() or None
            display = " ".join(p for p in (first, last) if p).strip() or nickname or organization
            if not display:
                continue

            month, day, year = _decode_birthday(values.get("ZBIRTHDAY"), values.get("ZBIRTHDAYYEAR"))
            records[values["Z_PK"]] = ContactInfo(
                display_name=display,
                first_name=first or None,
                last_name=last or None,
                nickname=nickname,
                organization=organization,
                birthday_month=month,
                birthday_day=day,
                birthday_year=year,
            )

        if not records:
            return

        phone_cols = _table_columns(conn, "ZABCDPHONENUMBER")
        if "ZOWNER" in phone_cols and "ZFULLNUMBER" in phone_cols:
            for owner, number in conn.execute("SELECT ZOWNER, ZFULLNUMBER FROM ZABCDPHONENUMBER"):
                info = records.get(owner)
                if info is None or not number:
                    continue
                info.phones.append(number)
                out[normalize_identifier(number)] = info

        email_cols = _table_columns(conn, "ZABCDEMAILADDRESS")
        if "ZOWNER" in email_cols and "ZADDRESS" in email_cols:
            for owner, address in conn.execute("SELECT ZOWNER, ZADDRESS FROM ZABCDEMAILADDRESS"):
                info = records.get(owner)
                if info is None or not address:
                    continue
                info.emails.append(address)
                out[normalize_identifier(address)] = info


@lru_cache(maxsize=1)
def load_contacts_map() -> dict:
    """Normalized phone/email -> ContactInfo, built once from every local
    Contacts source found on disk. Never raises."""
    out: dict = {}
    db_paths = set()
    for pattern in CONTACTS_DB_GLOBS:
        db_paths.update(glob.glob(pattern))
    for db_path in db_paths:
        try:
            _load_one_db(db_path, out)
        except Exception:
            continue
    return out
