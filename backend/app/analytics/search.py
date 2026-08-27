import pandas as pd


def search_messages(df: pd.DataFrame, query: str, limit: int = 50) -> list[dict]:
    """Plain substring match (case-insensitive, no regex -- so special
    characters in the query can't blow up or be interpreted as a pattern),
    most recent first."""
    query = query.strip().lower()
    if not query:
        return []

    haystack = df.loc[df["has_text"], "text"].str.lower()
    matches = df.loc[haystack[haystack.str.contains(query, regex=False, na=False)].index]
    matches = matches.sort_values("date", ascending=False).head(limit)

    return [
        {
            "message_id": int(row.message_id),
            "text": row.text,
            "conversation_id": row.conversation_id,
            "conversation_label": row.conversation_label,
            "is_from_me": bool(row.is_from_me),
            "sender": "You" if row.is_from_me else row.handle_identifier,
            "date": row.date.isoformat(),
        }
        for row in matches.itertuples()
    ]
