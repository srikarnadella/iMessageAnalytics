"""Reads chat.db into pandas, resolves reactions, and computes sentiment --
all once, up front, so per-request analytics endpoints are just fast
filtering/aggregation over an in-memory DataFrame.
"""

import re
from dataclasses import dataclass, field
from datetime import datetime, timedelta, timezone
from typing import Optional

import pandas as pd

from . import apple_contacts
from .config import (
    REACTION_ADD_MAX,
    REACTION_ADD_MIN,
    REACTION_REMOVE_MAX,
    REACTION_REMOVE_MIN,
    REACTION_REMOVE_OFFSET,
    REACTION_TYPE_NAMES,
    RESOLVE_CONTACTS,
)
from .db import working_copy_connection
from .decode import decode_attributed_body
from .sentiment import score_text

APPLE_EPOCH = datetime(2001, 1, 1, tzinfo=timezone.utc)
# Apple switched message.date from seconds to nanoseconds on macOS Big Sur+.
# A seconds-based timestamp for "now" is ~1.4e9 -> 1.8e9 for the next few
# decades; a nanoseconds-based one for the same period is ~1e18. Anything
# above this threshold is unambiguously nanoseconds.
NS_THRESHOLD = 10_000_000_000  # 10e9

_QUERY = """
SELECT
    message.ROWID                      AS message_id,
    message.guid                       AS guid,
    message.date                       AS raw_date,
    message.text                       AS text,
    message.attributedBody             AS attributed_body,
    message.is_from_me                 AS is_from_me,
    message.service                    AS service,
    message.associated_message_type    AS assoc_type,
    message.associated_message_guid    AS assoc_guid,
    handle.id                          AS handle_identifier,
    chat.ROWID                         AS chat_id,
    chat.chat_identifier               AS chat_identifier,
    chat.display_name                  AS chat_display_name
FROM message
LEFT JOIN chat_message_join ON chat_message_join.message_id = message.ROWID
LEFT JOIN chat ON chat.ROWID = chat_message_join.chat_id
LEFT JOIN handle ON handle.ROWID = message.handle_id
"""

_HANDLE_COUNT_QUERY = """
SELECT chat_id, COUNT(DISTINCT handle_id) AS handle_count
FROM chat_handle_join
GROUP BY chat_id
"""

_PARTICIPANTS_QUERY = """
SELECT chat_handle_join.chat_id AS chat_id, handle.id AS identifier
FROM chat_handle_join
JOIN handle ON handle.ROWID = chat_handle_join.handle_id
"""

_MAX_NAMED_PARTICIPANTS = 3


def _resolve_display_name(identifier: Optional[str], contacts_map: dict) -> Optional[str]:
    if not identifier:
        return None
    info = contacts_map.get(apple_contacts.normalize_identifier(identifier))
    return info.display_name if info else None


def _group_label(names: pd.Series) -> str:
    unique = list(dict.fromkeys(names))  # de-dupe, keep first-seen order
    if len(unique) <= _MAX_NAMED_PARTICIPANTS:
        return ", ".join(unique)
    shown = unique[:_MAX_NAMED_PARTICIPANTS]
    return f"{', '.join(shown)} & {len(unique) - _MAX_NAMED_PARTICIPANTS} more"


def _convert_apple_date(raw_value) -> Optional[pd.Timestamp]:
    if raw_value is None or raw_value == 0:
        return None
    seconds = raw_value / 1_000_000_000 if raw_value > NS_THRESHOLD else raw_value
    try:
        return pd.Timestamp(APPLE_EPOCH + timedelta(seconds=seconds)).tz_localize(None)
    except (OverflowError, OSError, ValueError):
        return None


def _clean_guid(guid: Optional[str]) -> Optional[str]:
    """associated_message_guid is often prefixed, e.g. 'p:0/ABCD-1234' for a
    reaction to one part of a multi-part message, or 'bp:ABCD-1234'. The
    actual message.guid it refers to is the part after the last '/'."""
    if not guid:
        return None
    if "/" in guid:
        return guid.rsplit("/", 1)[1]
    return guid


@dataclass
class Dataset:
    messages: pd.DataFrame
    reactions_resolved: pd.DataFrame  # one row per currently-active reaction
    conversations: pd.DataFrame  # one row per conversation, with metadata
    loaded_at: datetime = field(default_factory=datetime.now)


def _load_raw(db_path: str) -> pd.DataFrame:
    with working_copy_connection(db_path) as conn:
        df = pd.read_sql_query(_QUERY, conn)
        handle_counts = pd.read_sql_query(_HANDLE_COUNT_QUERY, conn)
        participants = pd.read_sql_query(_PARTICIPANTS_QUERY, conn)
    df = df.drop_duplicates(subset="message_id", keep="first").reset_index(drop=True)

    df = df.merge(handle_counts, on="chat_id", how="left")
    df["handle_count"] = df["handle_count"].fillna(1)
    df["is_group"] = df["handle_count"] > 1

    df["date"] = df["raw_date"].apply(_convert_apple_date)
    df = df.dropna(subset=["date"]).reset_index(drop=True)

    needs_decode = df["text"].isna() & df["attributed_body"].notna()
    df.loc[needs_decode, "text"] = df.loc[needs_decode, "attributed_body"].apply(
        decode_attributed_body
    )
    df = df.drop(columns=["attributed_body", "raw_date", "handle_count"])

    df["is_from_me"] = df["is_from_me"].astype(bool)
    df["assoc_type"] = df["assoc_type"].fillna(0).astype(int)

    # Preserved untouched for contact-card lookups even after handle_identifier
    # below gets overwritten with a display-friendly (resolved) value.
    df["contact_identifier"] = df["handle_identifier"]

    contacts_map = apple_contacts.load_contacts_map() if RESOLVE_CONTACTS else {}
    df["resolved_name"] = df["handle_identifier"].apply(
        lambda h: _resolve_display_name(h, contacts_map)
    )

    if contacts_map and not participants.empty:
        participants["resolved"] = participants["identifier"].apply(
            lambda h: _resolve_display_name(h, contacts_map)
        )
        participants["display"] = participants["resolved"].fillna(participants["identifier"])
        group_labels = participants.groupby("chat_id")["display"].apply(_group_label)
        group_labels.name = "group_participants_label"
        df = df.merge(group_labels, on="chat_id", how="left")
    else:
        df["group_participants_label"] = None

    # A single 1:1 chat_id can carry messages from more than one handle row
    # (e.g. a contact's number changed, or they also message via an Apple ID
    # email) -- and your own outgoing rows never carry a handle at all. Resolve
    # per-chat (most common resolved name wins) rather than per-row, so the
    # conversation doesn't fracture into "Contact Name" for their messages and
    # a raw number for yours.
    resolved_by_chat = (
        df.loc[df["resolved_name"].notna(), ["chat_id", "resolved_name"]]
        .groupby("chat_id")["resolved_name"]
        .agg(lambda s: s.mode().iat[0])
    )
    resolved_by_chat.name = "direct_contact_label"
    df = df.merge(resolved_by_chat, on="chat_id", how="left")

    conv_label = df["chat_display_name"].where(
        df["chat_display_name"].notna() & (df["chat_display_name"].str.len() > 0)
    )
    conv_label = conv_label.fillna(df["group_participants_label"].where(df["is_group"]))
    conv_label = conv_label.fillna(df["direct_contact_label"].where(~df["is_group"]))
    conv_label = conv_label.fillna(df["chat_identifier"])
    conv_label = conv_label.fillna(df["handle_identifier"])
    conv_label = conv_label.fillna("Unknown")
    df["conversation_id"] = df["chat_id"].fillna(-1).astype(int).astype(str) + "|" + conv_label
    df["conversation_label"] = conv_label

    # From here on, handle_identifier is a display value (resolved contact
    # name when known, otherwise the original phone number/email) -- every
    # downstream "who sent/reacted" field inherits this automatically.
    df["handle_identifier"] = df["resolved_name"].fillna(df["handle_identifier"])
    df = df.drop(columns=["resolved_name", "group_participants_label", "direct_contact_label"])

    return df


def _resolve_reactions(df: pd.DataFrame) -> pd.DataFrame:
    """Reactions are their own message rows (associated_message_type in
    2000-2005 = add, 3000-3005 = remove-of-that-same-type). We net out
    add/remove pairs per (target message, reactor, type) and keep only
    reactions that are still active, joined to their target message's
    conversation and sender so we can attribute "who reacted to whom"."""
    is_reaction = df["assoc_type"].between(REACTION_ADD_MIN, REACTION_REMOVE_MAX)
    reactions = df.loc[is_reaction].copy()
    if reactions.empty:
        return pd.DataFrame(
            columns=[
                "target_guid",
                "reaction_type",
                "reactor",
                "reactor_is_me",
                "date",
            ]
        )

    reactions["is_removal"] = reactions["assoc_type"] >= REACTION_REMOVE_MIN
    reactions["base_type"] = reactions["assoc_type"].where(
        ~reactions["is_removal"], reactions["assoc_type"] - REACTION_REMOVE_OFFSET
    )
    reactions["target_guid"] = reactions["assoc_guid"].apply(_clean_guid)
    reactions["reactor"] = reactions["is_from_me"].map({True: "me"}).fillna(
        reactions["handle_identifier"]
    )
    reactions = reactions.dropna(subset=["target_guid"])
    reactions = reactions.sort_values("date")

    # Net state per (target, reactor, type): last event wins.
    key_cols = ["target_guid", "reactor", "base_type"]
    latest = reactions.groupby(key_cols, as_index=False).last()
    active = latest[~latest["is_removal"]].copy()
    active["reaction_type"] = active["base_type"].map(REACTION_TYPE_NAMES)
    active["reactor_is_me"] = active["reactor"] == "me"

    return active[["target_guid", "reaction_type", "reactor", "reactor_is_me", "date"]]


def _join_reactions_to_targets(df: pd.DataFrame, reactions: pd.DataFrame) -> pd.DataFrame:
    if reactions.empty:
        return reactions.assign(
            target_message_id=pd.Series(dtype="int64"),
            target_conversation_id=pd.Series(dtype="object"),
            target_conversation_label=pd.Series(dtype="object"),
            target_is_from_me=pd.Series(dtype="bool"),
            target_sender=pd.Series(dtype="object"),
            target_text=pd.Series(dtype="object"),
            target_date=pd.Series(dtype="datetime64[ns]"),
        )
    targets = df[
        ["guid", "message_id", "conversation_id", "conversation_label", "is_from_me", "handle_identifier", "text", "date"]
    ].rename(
        columns={
            "guid": "target_guid",
            "message_id": "target_message_id",
            "conversation_id": "target_conversation_id",
            "conversation_label": "target_conversation_label",
            "is_from_me": "target_is_from_me",
            "handle_identifier": "target_sender",
            "text": "target_text",
            "date": "target_date",
        }
    )
    merged = reactions.merge(targets, on="target_guid", how="inner")
    merged["target_sender"] = merged["target_sender"].where(
        ~merged["target_is_from_me"], "me"
    )
    return merged


def _build_conversations_meta(messages: pd.DataFrame) -> pd.DataFrame:
    grp = messages.groupby(["conversation_id", "conversation_label", "is_group"], as_index=False).agg(
        message_count=("message_id", "count"),
        sent_count=("is_from_me", "sum"),
        first_message=("date", "min"),
        last_message=("date", "max"),
        contact_identifier=("contact_identifier", "first"),
    )
    grp["received_count"] = grp["message_count"] - grp["sent_count"]
    return grp.sort_values("message_count", ascending=False).reset_index(drop=True)


def load_dataset(db_path: str) -> Dataset:
    raw = _load_raw(db_path)

    reactions = _resolve_reactions(raw)
    reactions = _join_reactions_to_targets(raw, reactions)

    is_reaction_row = raw["assoc_type"].between(REACTION_ADD_MIN, REACTION_REMOVE_MAX)
    messages = raw.loc[~is_reaction_row].copy().reset_index(drop=True)

    messages["has_text"] = messages["text"].notna() & (messages["text"].str.strip() != "")
    messages["sentiment"] = None
    text_mask = messages["has_text"]
    messages.loc[text_mask, "sentiment"] = messages.loc[text_mask, "text"].apply(score_text)

    reaction_counts = (
        reactions.groupby("target_message_id").size().rename("reaction_count")
        if not reactions.empty
        else pd.Series(dtype="int64", name="reaction_count")
    )
    messages = messages.merge(
        reaction_counts, left_on="message_id", right_index=True, how="left"
    )
    messages["reaction_count"] = messages["reaction_count"].fillna(0).astype(int)

    conversations = _build_conversations_meta(messages)

    return Dataset(messages=messages, reactions_resolved=reactions, conversations=conversations)
