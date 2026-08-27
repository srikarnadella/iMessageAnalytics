import pandas as pd

_FREQ_MAP = {"day": "D", "week": "W-MON", "month": "MS"}


def longest_streaks(df: pd.DataFrame, top_n: int = 5, min_messages: int = 5) -> list[dict]:
    """Longest run of consecutive calendar days with at least one message,
    per conversation."""
    if df.empty:
        return []
    d = df.copy()
    d["day"] = d["date"].dt.date

    results = []
    for convo_id, g in d.groupby("conversation_id"):
        if len(g) < min_messages:
            continue
        days = sorted(g["day"].unique())
        best_len, best_start, best_end = 1, days[0], days[0]
        cur_len, cur_start = 1, days[0]
        for i in range(1, len(days)):
            if (days[i] - days[i - 1]).days == 1:
                cur_len += 1
            else:
                cur_len = 1
                cur_start = days[i]
            if cur_len > best_len:
                best_len, best_start, best_end = cur_len, cur_start, days[i]
        results.append(
            {
                "conversation_id": convo_id,
                "label": g["conversation_label"].iloc[0],
                "streak_days": best_len,
                "start": best_start.isoformat(),
                "end": best_end.isoformat(),
            }
        )
    results.sort(key=lambda r: r["streak_days"], reverse=True)
    return results[:top_n]


def longest_silences(df: pd.DataFrame, top_n: int = 5, min_messages: int = 5) -> list[dict]:
    """Longest gap between two consecutive messages within a conversation."""
    if df.empty:
        return []
    results = []
    for convo_id, g in df.sort_values("date").groupby("conversation_id"):
        if len(g) < min_messages:
            continue
        dates = g["date"].reset_index(drop=True)
        gaps = dates.diff()
        i = gaps.idxmax()
        if pd.isna(gaps.iloc[i]):
            continue
        gap_days = gaps.iloc[i].total_seconds() / 86400
        results.append(
            {
                "conversation_id": convo_id,
                "label": g["conversation_label"].iloc[0],
                "gap_days": round(gap_days, 1),
                "before": dates.iloc[i - 1].isoformat(),
                "after": dates.iloc[i].isoformat(),
            }
        )
    results.sort(key=lambda r: r["gap_days"], reverse=True)
    return results[:top_n]


def quietest_period(df: pd.DataFrame, granularity: str = "month") -> dict | None:
    """The period (within the active date range -- no zero-padding before the
    first or after the last message) with the fewest total messages."""
    if df.empty:
        return None
    freq = _FREQ_MAP.get(granularity, "MS")
    counts = df.set_index("date").resample(freq).size()
    if counts.empty:
        return None
    idx = counts.idxmin()
    return {"period": idx.date().isoformat(), "granularity": granularity, "message_count": int(counts.loc[idx])}


def busiest_single_day(df: pd.DataFrame) -> dict | None:
    if df.empty:
        return None
    counts = df.groupby(df["date"].dt.date).size()
    day = counts.idxmax()
    return {"date": day.isoformat(), "message_count": int(counts.loc[day])}


def biggest_sentiment_swing(df: pd.DataFrame, granularity: str = "week") -> dict | None:
    """The single period-over-period move in average sentiment with the
    largest absolute size."""
    scored = df[df["has_text"]].dropna(subset=["sentiment"])
    if scored.empty:
        return None
    freq = _FREQ_MAP.get(granularity, "W-MON")
    agg = scored.set_index("date")["sentiment"].astype(float).resample(freq).mean().dropna()
    if len(agg) < 2:
        return None
    diffs = agg.diff().dropna()
    if diffs.empty:
        return None
    idx = diffs.abs().idxmax()
    prev_idx = agg.index[agg.index.get_loc(idx) - 1]
    return {
        "period": idx.date().isoformat(),
        "previous_period": prev_idx.date().isoformat(),
        "granularity": granularity,
        "avg_sentiment": round(agg.loc[idx], 3),
        "previous_avg_sentiment": round(agg.loc[prev_idx], 3),
        "change": round(diffs.loc[idx], 3),
    }
