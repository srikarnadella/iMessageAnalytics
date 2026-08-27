"""Local, on-device sentiment scoring. No network calls.

VADER (vaderSentiment) is tuned for short, informal social text and already
understands emoticons, intensifiers, and punctuation-based emphasis ("!!!" ,
"ALL CAPS"). We extend its emoji handling by demojizing emoji into their
underlying English name tokens (e.g. "😂" -> "face_with_tears_of_joy") before
scoring, since VADER's lexicon is text-based -- this lets emoji contribute to
the sentiment score instead of being silently ignored.
"""

import re

import emoji
from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer

_analyzer = SentimentIntensityAnalyzer()
_underscore_re = re.compile(r"[_:]")


def _prep(text: str) -> str:
    demojized = emoji.demojize(text, delimiters=(" ", " "))
    return _underscore_re.sub(" ", demojized)


def score_text(text: str) -> float:
    """Returns the VADER compound score in [-1, 1]. Empty/whitespace-only
    text scores 0.0 (neutral)."""
    if not text or not text.strip():
        return 0.0
    return _analyzer.polarity_scores(_prep(text))["compound"]
