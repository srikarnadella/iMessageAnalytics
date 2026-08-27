import pandas as pd


def compute_overview(df: pd.DataFrame) -> dict:
    total = len(df)
    if total == 0:
        return {
            "total_messages": 0,
            "sent": 0,
            "received": 0,
            "sent_pct": 0.0,
            "received_pct": 0.0,
            "date_min": None,
            "date_max": None,
            "active_days": 0,
            "span_days": 0,
            "avg_messages_per_day": 0.0,
            "conversation_count": 0,
        }

    sent = int(df["is_from_me"].sum())
    received = total - sent
    date_min = df["date"].min()
    date_max = df["date"].max()
    span_days = max((date_max - date_min).days, 1)
    active_days = df["date"].dt.date.nunique()

    return {
        "total_messages": total,
        "sent": sent,
        "received": received,
        "sent_pct": round(sent / total * 100, 1),
        "received_pct": round(received / total * 100, 1),
        "date_min": date_min.date().isoformat(),
        "date_max": date_max.date().isoformat(),
        "active_days": int(active_days),
        "span_days": span_days,
        "avg_messages_per_day": round(total / span_days, 1),
        "conversation_count": int(df["conversation_id"].nunique()),
    }
