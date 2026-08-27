from datetime import date
from typing import Optional

import pandas as pd

from .. import apple_contacts


def contact_card(dataset, conversation_id: str) -> Optional[dict]:
    """Bio + relationship metadata for one conversation: resolved from the
    local Contacts database for 1:1 chats, plus lifetime stats that aren't
    affected by the global date filter (those live in the other endpoints,
    which already accept `contact=<conversation_id>`)."""
    match = dataset.conversations[dataset.conversations["conversation_id"] == conversation_id]
    if match.empty:
        return None
    row = match.iloc[0]

    result = {
        "conversation_id": conversation_id,
        "label": row.conversation_label,
        "is_group": bool(row.is_group),
        "message_count": int(row.message_count),
        "sent_count": int(row.sent_count),
        "received_count": int(row.received_count),
        "first_message": row.first_message.isoformat(),
        "last_message": row.last_message.isoformat(),
        "contact": None,
    }
    if row.is_group or not row.contact_identifier:
        return result

    info = apple_contacts.load_contacts_map().get(
        apple_contacts.normalize_identifier(row.contact_identifier)
    )
    if info is None:
        return result

    days_until_birthday = None
    if info.birthday_month and info.birthday_day:
        today = date.today()
        try:
            next_birthday = date(today.year, info.birthday_month, info.birthday_day)
            if next_birthday < today:
                next_birthday = date(today.year + 1, info.birthday_month, info.birthday_day)
            days_until_birthday = (next_birthday - today).days
        except ValueError:
            pass  # e.g. Feb 29 outside a leap year

    result["contact"] = {
        "first_name": info.first_name,
        "last_name": info.last_name,
        "nickname": info.nickname,
        "organization": info.organization,
        "birthday_month": info.birthday_month,
        "birthday_day": info.birthday_day,
        "birthday_year": info.birthday_year,
        "days_until_birthday": days_until_birthday,
        "phone_count": len(info.phones),
        "email_count": len(info.emails),
    }
    return result


def top_contacts(df: pd.DataFrame, limit: int = 20) -> list[dict]:
    if df.empty:
        return []
    grp = df.groupby(["conversation_id", "conversation_label", "is_group"], as_index=False).agg(
        total=("message_id", "count"),
        sent=("is_from_me", "sum"),
        first_message=("date", "min"),
        last_message=("date", "max"),
    )
    grp["received"] = grp["total"] - grp["sent"]
    grp = grp.sort_values("total", ascending=False).head(limit)

    return [
        {
            "conversation_id": row.conversation_id,
            "label": row.conversation_label,
            "is_group": bool(row.is_group),
            "total": int(row.total),
            "sent": int(row.sent),
            "received": int(row.received),
            "first_message": row.first_message.isoformat(),
            "last_message": row.last_message.isoformat(),
        }
        for row in grp.itertuples()
    ]


def list_conversations(df: pd.DataFrame) -> list[dict]:
    """All conversations with basic metadata, for the global contact filter."""
    if df.empty:
        return []
    grp = df.groupby(["conversation_id", "conversation_label", "is_group"], as_index=False).agg(
        total=("message_id", "count"),
    )
    grp = grp.sort_values("total", ascending=False)
    return [
        {
            "conversation_id": row.conversation_id,
            "label": row.conversation_label,
            "is_group": bool(row.is_group),
            "total": int(row.total),
        }
        for row in grp.itertuples()
    ]
