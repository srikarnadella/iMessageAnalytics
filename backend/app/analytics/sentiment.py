import pandas as pd

_FREQ_MAP = {"day": "D", "week": "W-MON", "month": "MS"}


def sentiment_trend(df: pd.DataFrame, granularity: str = "week") -> list[dict]:
    scored = df[df["has_text"]].dropna(subset=["sentiment"])
    if scored.empty:
        return []
    freq = _FREQ_MAP.get(granularity, "W-MON")
    d = scored.set_index("date")
    agg = d["sentiment"].astype(float).resample(freq).mean().dropna()
    return [{"date": idx.date().isoformat(), "avg_sentiment": round(val, 3)} for idx, val in agg.items()]


def sentiment_ranking(df: pd.DataFrame, min_messages: int = 20, limit: int = 10) -> dict:
    scored = df[df["has_text"]].dropna(subset=["sentiment"])
    if scored.empty:
        return {"most_positive": [], "most_negative": []}

    grp = scored.groupby(["conversation_id", "conversation_label"]).agg(
        avg_sentiment=("sentiment", "mean"),
        message_count=("sentiment", "count"),
    )
    grp = grp[grp["message_count"] >= min_messages].reset_index()
    if grp.empty:
        return {"most_positive": [], "most_negative": []}

    def to_rows(sorted_df):
        return [
            {
                "conversation_id": row.conversation_id,
                "label": row.conversation_label,
                "avg_sentiment": round(row.avg_sentiment, 3),
                "message_count": int(row.message_count),
            }
            for row in sorted_df.itertuples()
        ]

    most_positive = to_rows(grp.sort_values("avg_sentiment", ascending=False).head(limit))
    most_negative = to_rows(grp.sort_values("avg_sentiment", ascending=True).head(limit))
    return {"most_positive": most_positive, "most_negative": most_negative}


def overall_sentiment(df: pd.DataFrame) -> dict:
    scored = df[df["has_text"]].dropna(subset=["sentiment"])
    if scored.empty:
        return {"avg_sentiment": 0.0, "positive_pct": 0.0, "neutral_pct": 0.0, "negative_pct": 0.0}
    s = scored["sentiment"].astype(float)
    total = len(s)
    return {
        "avg_sentiment": round(s.mean(), 3),
        "positive_pct": round((s > 0.05).sum() / total * 100, 1),
        "neutral_pct": round(((s >= -0.05) & (s <= 0.05)).sum() / total * 100, 1),
        "negative_pct": round((s < -0.05).sum() / total * 100, 1),
    }
