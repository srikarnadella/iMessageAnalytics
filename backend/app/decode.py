"""
Decoder for the `attributedBody` column of the Messages `message` table.

Modern Messages rows often leave `text` NULL and instead store the message
body inside `attributedBody`, an Apple `NSArchiver` "typedstream" archive of
an `NSAttributedString` (NOT an NSKeyedArchiver blob, despite the similar
name). The structure was confirmed against real archives produced with
`NSArchiver.archivedDataWithRootObject_` (via PyObjC) on both
`NSAttributedString` and `NSMutableAttributedString`:

    ... "NSString" <version bytes> 0x01 0x2b(+) <length> <utf8 text bytes> ...

- The two bytes `0x01 0x2b` ("+") always immediately precede the length-
  prefixed text payload that follows the "NSString" class marker.
- `<length>` is a single byte (0-127) giving the byte length directly, OR
  the byte 0x81 followed by a 2-byte little-endian length, OR (defensively,
  for very long payloads) 0x82 followed by a 4-byte little-endian length.
- The text bytes that follow are read for exactly that length -- we do not
  scan for a terminator, so embedded NULs/emoji/control bytes inside the
  message text are handled correctly.
- Anything after the text (run-attribute dictionaries for links, mentions,
  etc.) is irrelevant to us and ignored.

This targets the specific, stable byte layout Messages uses rather than
implementing a general-purpose typedstream/NSArchiver parser, but it is a
real structural decode (anchored on the class marker + length-prefix
framing) rather than a regex heuristic over the raw bytes.
"""

from typing import Optional

_CLASS_MARKER = b"NSString"
_ANCHOR = b"\x01+"
_ANCHOR_SEARCH_WINDOW = 24


def decode_attributed_body(data: Optional[bytes]) -> Optional[str]:
    if not data:
        return None
    try:
        idx = data.find(_CLASS_MARKER)
        if idx == -1:
            return None
        pos = idx + len(_CLASS_MARKER)

        anchor = data.find(_ANCHOR, pos, pos + _ANCHOR_SEARCH_WINDOW)
        if anchor == -1:
            return None
        cursor = anchor + len(_ANCHOR)
        if cursor >= len(data):
            return None

        length = data[cursor]
        cursor += 1
        if length == 0x81:
            if cursor + 2 > len(data):
                return None
            length = int.from_bytes(data[cursor : cursor + 2], "little")
            cursor += 2
        elif length == 0x82:
            if cursor + 4 > len(data):
                return None
            length = int.from_bytes(data[cursor : cursor + 4], "little")
            cursor += 4

        if length <= 0 or cursor + length > len(data):
            return None

        text_bytes = data[cursor : cursor + length]
        text = text_bytes.decode("utf-8", errors="strict")
        text = text.strip()
        return text or None
    except Exception:
        return None
