import re
from collections import Counter

import pandas as pd

from ..config import EMOJI_PATTERN_SOURCE, STOPWORDS

_WORD_RE = re.compile(r"[a-z']+")
_EMOJI_RE = re.compile(EMOJI_PATTERN_SOURCE, flags=re.UNICODE)


def word_frequency(df: pd.DataFrame, sent_only: bool = True, top_n: int = 30) -> list[dict]:
    subset = df[df["is_from_me"]] if sent_only else df
    texts = subset.loc[subset["has_text"], "text"]
    if texts.empty:
        return []

    all_text = " ".join(texts).lower()
    words = [w for w in _WORD_RE.findall(all_text) if len(w) > 2 and w not in STOPWORDS]
    counts = Counter(words).most_common(top_n)
    return [{"word": w, "count": c} for w, c in counts]


def emoji_frequency(df: pd.DataFrame, sent_only: bool = True, top_n: int = 20) -> list[dict]:
    subset = df[df["is_from_me"]] if sent_only else df
    texts = subset.loc[subset["has_text"], "text"]
    if texts.empty:
        return []

    joined = " ".join(texts)
    matches = _EMOJI_RE.findall(joined)
    flat = [ch for group in matches for ch in group]
    counts = Counter(flat).most_common(top_n)
    return [{"emoji": e, "count": c} for e, c in counts]
