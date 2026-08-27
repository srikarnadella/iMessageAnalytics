import pandas as pd


def _labeled_sender(df: pd.DataFrame) -> pd.Series:
    """'You' for your own messages, the resolved contact name (or raw
    identifier, if unresolved) for everyone else."""
    return df["is_from_me"].map({True: "You"}).fillna(df["handle_identifier"]).fillna("Unknown")


def group_member_activity(df: pd.DataFrame, conversation_id: str) -> list[dict]:
    """Per-participant message counts within one group conversation."""
    convo = df[df["conversation_id"] == conversation_id]
    if convo.empty:
        return []
    convo = convo.copy()
    convo["sender"] = _labeled_sender(convo)

    grp = convo.groupby("sender").agg(
        message_count=("message_id", "count"),
        first_message=("date", "min"),
        last_message=("date", "max"),
    )
    total = grp["message_count"].sum()
    grp["share_pct"] = (grp["message_count"] / total * 100).round(1)
    grp = grp.sort_values("message_count", ascending=False).reset_index()

    return [
        {
            "sender": row.sender,
            "message_count": int(row.message_count),
            "share_pct": float(row.share_pct),
            "first_message": row.first_message.isoformat(),
            "last_message": row.last_message.isoformat(),
        }
        for row in grp.itertuples()
    ]


def group_reply_network(df: pd.DataFrame, conversation_id: str, max_gap_hours: float = 12.0) -> list[dict]:
    """Who tends to speak right after whom: for each message that follows a
    different sender within max_gap_hours, count it as that sender 'replying'
    to the previous one. Returns directed edges, busiest first."""
    convo = df[df["conversation_id"] == conversation_id].sort_values("date").copy()
    if convo.empty:
        return []
    convo["sender"] = _labeled_sender(convo)
    convo["prev_sender"] = convo["sender"].shift(1)
    convo["gap_hours"] = convo["date"].diff().dt.total_seconds() / 3600

    replies = convo[
        convo["prev_sender"].notna()
        & (convo["sender"] != convo["prev_sender"])
        & (convo["gap_hours"] <= max_gap_hours)
    ]
    if replies.empty:
        return []

    # "count" collides with tuple.count, which itertuples would silently
    # shadow -- reply_count avoids that footgun.
    edges = replies.groupby(["prev_sender", "sender"]).size().reset_index(name="reply_count")
    edges = edges.sort_values("reply_count", ascending=False)
    return [
        {"from": row.prev_sender, "to": row.sender, "count": int(row.reply_count)} for row in edges.itertuples()
    ]
