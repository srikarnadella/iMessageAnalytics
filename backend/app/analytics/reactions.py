import pandas as pd


def top_reacted_messages(reactions: pd.DataFrame, limit: int = 20) -> list[dict]:
    if reactions.empty:
        return []

    grp = reactions.groupby("target_message_id")
    rows = []
    for message_id, g in grp:
        breakdown = g["reaction_type"].value_counts().to_dict()
        first = g.iloc[0]
        rows.append(
            {
                "target_message_id": int(message_id),
                "text": first["target_text"],
                "conversation_id": first["target_conversation_id"],
                "conversation_label": first["target_conversation_label"],
                "is_from_me": bool(first["target_is_from_me"]),
                "sender": first["target_sender"],
                "date": pd.Timestamp(first["target_date"]).isoformat() if pd.notna(first["target_date"]) else None,
                "total_reactions": len(g),
                "breakdown": breakdown,
            }
        )
    rows.sort(key=lambda r: r["total_reactions"], reverse=True)
    return rows[:limit]


def reaction_breakdown_by_conversation(reactions: pd.DataFrame) -> list[dict]:
    if reactions.empty:
        return []
    out = []
    for convo_id, g in reactions.groupby("target_conversation_id"):
        breakdown = g["reaction_type"].value_counts().to_dict()
        out.append(
            {
                "conversation_id": convo_id,
                "label": g["target_conversation_label"].iloc[0],
                "total": len(g),
                "breakdown": breakdown,
            }
        )
    out.sort(key=lambda r: r["total"], reverse=True)
    return out


def reaction_leaderboard(reactions: pd.DataFrame, limit: int = 15) -> dict:
    """Who reacts to my messages the most, and whose messages I react to
    the most -- identified by handle so it resolves correctly even for
    reactions inside group chats."""
    if reactions.empty:
        return {"reacts_to_me": [], "i_react_to": []}

    reacts_to_me_df = reactions[reactions["target_is_from_me"]]
    reacts_to_me = (
        reacts_to_me_df.groupby("reactor").size().sort_values(ascending=False).head(limit)
    )
    reacts_to_me = [
        {"person": person, "count": int(count)} for person, count in reacts_to_me.items() if person != "me"
    ]

    i_react_df = reactions[reactions["reactor_is_me"] & ~reactions["target_is_from_me"]]
    i_react_to = (
        i_react_df.groupby("target_sender").size().sort_values(ascending=False).head(limit)
    )
    i_react_to = [{"person": person, "count": int(count)} for person, count in i_react_to.items()]

    return {"reacts_to_me": reacts_to_me, "i_react_to": i_react_to}
