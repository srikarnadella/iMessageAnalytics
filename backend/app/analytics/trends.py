import pandas as pd

_FREQ_MAP = {"day": "D", "week": "W-MON", "month": "MS"}

WEEKDAY_ORDER = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]


def timeseries(df: pd.DataFrame, granularity: str = "day") -> list[dict]:
    if df.empty:
        return []
    freq = _FREQ_MAP.get(granularity, "D")
    d = df.set_index("date")
    sent = d[d["is_from_me"]].resample(freq).size()
    received = d[~d["is_from_me"]].resample(freq).size()
    combined = pd.DataFrame({"sent": sent, "received": received}).fillna(0).astype(int)
    combined["total"] = combined["sent"] + combined["received"]
    combined = combined.sort_index()

    return [
        {
            "date": idx.date().isoformat(),
            "sent": int(row.sent),
            "received": int(row.received),
            "total": int(row.total),
        }
        for idx, row in combined.iterrows()
    ]


def activity_heatmap(df: pd.DataFrame) -> dict:
    if df.empty:
        return {"cells": [], "busiest_hour": None, "busiest_day": None}
    d = df.copy()
    d["hour"] = d["date"].dt.hour
    d["weekday"] = d["date"].dt.day_name()
    pivot = d.pivot_table(index="weekday", columns="hour", values="message_id", aggfunc="count", fill_value=0)
    pivot = pivot.reindex(index=WEEKDAY_ORDER, columns=range(24), fill_value=0)

    cells = [
        {"day": day, "hour": hour, "count": int(pivot.loc[day, hour])}
        for day in WEEKDAY_ORDER
        for hour in range(24)
    ]
    busiest_hour = int(pivot.sum(axis=0).idxmax())
    busiest_day = str(pivot.sum(axis=1).idxmax())

    return {"cells": cells, "busiest_hour": busiest_hour, "busiest_day": busiest_day}


def response_times(df: pd.DataFrame, cap_hours: float = 8.0, min_messages: int = 10) -> list[dict]:
    """For each conversation, average gap between an incoming message and
    the next outgoing one (your reply time) and vice versa (their reply
    time), counting only alternating-sender pairs and capping the gap so
    long overnight silences don't dominate the average."""
    results = []
    cap_seconds = cap_hours * 3600

    for convo_id, g in df.sort_values("date").groupby("conversation_id"):
        if len(g) < min_messages:
            continue
        label = g["conversation_label"].iloc[0]
        is_from_me = g["is_from_me"].to_numpy()
        dates = g["date"].to_numpy()

        your_gaps, their_gaps = [], []
        for i in range(1, len(g)):
            if is_from_me[i - 1] == is_from_me[i]:
                continue
            gap = (dates[i] - dates[i - 1]) / pd.Timedelta(seconds=1)
            if gap <= 0 or gap > cap_seconds:
                continue
            (your_gaps if is_from_me[i] else their_gaps).append(gap)

        if not your_gaps and not their_gaps:
            continue

        results.append(
            {
                "conversation_id": convo_id,
                "label": label,
                "your_avg_reply_minutes": round(sum(your_gaps) / len(your_gaps) / 60, 1) if your_gaps else None,
                "their_avg_reply_minutes": round(sum(their_gaps) / len(their_gaps) / 60, 1) if their_gaps else None,
                "message_count": len(g),
            }
        )

    results.sort(key=lambda r: r["message_count"], reverse=True)
    return results


def initiation(df: pd.DataFrame, gap_hours: float = 8.0) -> dict:
    """A message that follows a gap longer than gap_hours (or has no prior
    message in the conversation) counts as 'starting' a new exchange."""
    if df.empty:
        return {"overall": {"you": 0, "them": 0}, "by_conversation": []}

    d = df.sort_values("date").copy()
    d["prev_date"] = d.groupby("conversation_id")["date"].shift(1)
    d["gap_hours"] = (d["date"] - d["prev_date"]).dt.total_seconds() / 3600
    starters = d[d["prev_date"].isna() | (d["gap_hours"] > gap_hours)]

    overall_you = int(starters["is_from_me"].sum())
    overall_total = len(starters)

    per_convo = []
    for convo_id, g in starters.groupby("conversation_id"):
        you = int(g["is_from_me"].sum())
        total = len(g)
        per_convo.append(
            {
                "conversation_id": convo_id,
                "label": g["conversation_label"].iloc[0],
                "you": you,
                "them": total - you,
                "you_pct": round(you / total * 100, 1) if total else 0.0,
                "total_starts": total,
            }
        )
    per_convo.sort(key=lambda r: r["total_starts"], reverse=True)

    return {
        "overall": {
            "you": overall_you,
            "them": overall_total - overall_you,
            "you_pct": round(overall_you / overall_total * 100, 1) if overall_total else 0.0,
        },
        "by_conversation": per_convo,
    }
