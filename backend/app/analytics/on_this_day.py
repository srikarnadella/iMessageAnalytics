from datetime import date

import pandas as pd

_MAX_YEARS = 15


def highlights(df: pd.DataFrame, target: date) -> list[dict]:
    """One notable message per past year that shares today's month/day --
    'most reacted to, then longest' as a cheap proxy for 'memorable'."""
    if df.empty:
        return []
    scored = df[df["has_text"]]
    same_day = scored[(scored["date"].dt.month == target.month) & (scored["date"].dt.day == target.day)]
    same_day = same_day[same_day["date"].dt.year < target.year]
    if same_day.empty:
        return []

    same_day = same_day.copy()
    same_day["text_len"] = same_day["text"].str.len()

    results = []
    for year, g in same_day.groupby(same_day["date"].dt.year):
        row = g.sort_values(["reaction_count", "text_len"], ascending=False).iloc[0]
        results.append(
            {
                "year": int(year),
                "years_ago": target.year - int(year),
                "date": row["date"].isoformat(),
                "text": row["text"],
                "conversation_id": row["conversation_id"],
                "conversation_label": row["conversation_label"],
                "sender": "You" if row["is_from_me"] else row["handle_identifier"],
                "reaction_count": int(row["reaction_count"]),
            }
        )
    results.sort(key=lambda r: r["year"], reverse=True)
    return results[:_MAX_YEARS]


def anniversaries(conversations: pd.DataFrame, target: date) -> list[dict]:
    """Conversations whose very first message landed on this exact
    month/day in an earlier year -- 'today you met/started texting X'."""
    if conversations.empty:
        return []
    conv = conversations.copy()
    conv["first_month"] = conv["first_message"].dt.month
    conv["first_day"] = conv["first_message"].dt.day
    matches = conv[
        (conv["first_month"] == target.month)
        & (conv["first_day"] == target.day)
        & (conv["first_message"].dt.year < target.year)
    ]
    if matches.empty:
        return []

    results = [
        {
            "conversation_id": row.conversation_id,
            "label": row.conversation_label,
            "is_group": bool(row.is_group),
            "years": target.year - row.first_message.year,
            "first_message": row.first_message.isoformat(),
        }
        for row in matches.itertuples()
    ]
    results.sort(key=lambda r: r["years"], reverse=True)
    return results
