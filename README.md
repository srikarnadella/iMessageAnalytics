# iMessage Analytics

A local analytics dashboard for your own iMessage/SMS history on macOS. A FastAPI
backend reads `~/Library/Messages/chat.db`, does all the heavy aggregation and
sentiment analysis in pandas, and serves it as JSON to a React + Recharts
dashboard.

**Everything runs on your machine.** No external API calls, no telemetry, no
cloud services — sentiment analysis (VADER) runs entirely on-device.

**macOS only.** This reads a database that only exists on macOS with Messages
data actually synced to it.

---

## 1. Required one-time setup: Full Disk Access

macOS blocks any process from reading `~/Library/Messages/chat.db` unless
that process has been explicitly granted Full Disk Access. This cannot be
scripted or done from inside the app — you have to grant it yourself:

1. Open **System Settings → Privacy & Security → Full Disk Access**.
2. Click the **+** button.
3. Add the app you'll run the backend from — usually **Terminal** (or
   **iTerm**, or your code editor if you run it from an integrated terminal).
4. **Quit and reopen that app completely** (not just the window) — the
   permission only takes effect for new processes.

If you skip this, the backend will start but report a permission error the
moment it tries to read the database (surfaced in the dashboard as "Couldn't
load your Messages data").

## 2. Install

Requires Python 3.10+ and Node 18+.

```bash
# Backend
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt

# Frontend (separate terminal, or after deactivating the venv)
cd frontend
npm install
```

## 3. Run

From the project root, with Full Disk Access already granted to your terminal
app:

```bash
make dev
```

This starts the backend on `http://127.0.0.1:8000` and the frontend on
`http://localhost:5173`, and opens your browser to the dashboard. Stop both
with `Ctrl+C`.

If you'd rather run them in two separate terminals:

```bash
# Terminal 1
cd backend && source venv/bin/activate && uvicorn app.main:app --reload --port 8000

# Terminal 2
cd frontend && npm run dev
```

Then open http://localhost:5173.

### First load

The backend copies `chat.db` (plus its `-wal`/`-shm` sidecars, so recent
messages still in the write-ahead log are included) to a temp directory,
decodes it, and scores sentiment for every message — this can take anywhere
from a couple seconds to ~30s for a very large history (100k+ messages). The
dashboard shows a loading screen while this happens; nothing in the UI is
blocked once it's ready, and each view fetches/filters independently.

### Using a different database path

If your Messages data lives somewhere other than `~/Library/Messages/chat.db`
(e.g. a copied-over backup), set:

```bash
IMESSAGE_DB_PATH=/path/to/chat.db uvicorn app.main:app --port 8000
```

## What it shows

- **Overview** — headline stats, message volume over time, top conversations, overall sentiment, and an "On this day" widget surfacing a message from this same date in past years plus any conversation-anniversaries landing today.
- **Contacts** — every conversation ranked by volume, with a sent/received breakdown (works for 1:1 and group chats). Click a contact for its full profile: bio (nickname, organization, birthday), sentiment, reply-time comparison, who starts conversations more, busiest time, top words on each side, reaction breakdown, and — for group chats — who talks the most and who tends to reply to whom.
- **Trends & Activity** — message frequency (day/week/month), an hour-of-day × day-of-week activity heatmap, average reply time (capped so overnight silence doesn't skew it), and who tends to start conversations.
- **Reactions** — most-tapbacked messages, a reaction-type breakdown per conversation, and who reacts to you the most vs. whose messages you react to the most (resolved by person, including inside group chats).
- **Sentiment** — VADER-based sentiment trend over time, and the most positive/negative conversations (VADER is extended here to also read emoji, not just text).
- **Words & Emoji** — most-used words (stopwords filtered) and emoji in your sent messages.
- **Milestones** — longest daily texting streaks and longest silences per conversation, the quietest month/week, the single busiest day, and the biggest week-over-week sentiment swing.
- **Search** — find a message by text, scoped by the active date/conversation filters.

A global date range and conversation filter at the top applies across every
view except "On this day" (which is always across your whole history — a
date range wouldn't make sense for "today, across every year"). Clicking a
bar in most charts filters the whole dashboard to that conversation.

## Notes & limitations

- Contact names are resolved against your local macOS Contacts database
  (`~/Library/Application Support/AddressBook/...`) — the same Full Disk
  Access grant used for chat.db covers it, read-only, entirely on-device.
  Numbers/emails with no matching contact still show raw. Set
  `IMESSAGE_RESOLVE_CONTACTS=0` to disable this and see raw
  identifiers everywhere instead. Click a contact on the **Contacts** page
  for its full profile: bio (nickname, organization, birthday), sentiment,
  reply-time comparison, who starts conversations more, busiest time, top
  words on each side, and reaction breakdown.
- `attributedBody` (the binary format newer messages use instead of plain
  `text`) is decoded with a real structural parser anchored on Apple's
  typedstream framing (verified against archives generated with PyObjC), not
  a regex heuristic — see `backend/app/decode.py` for the format notes. Rows
  that still fail to decode are excluded only from text-dependent analysis
  (words, sentiment); they still count toward volume/timing stats.
- Tapbacks (reactions) are resolved from their own message rows and netted
  against later removals, so a reaction that was added and then removed
  doesn't show up.
- All aggregation happens in the backend/pandas — the frontend never
  receives raw message rows, only pre-aggregated results, so large histories
  stay responsive.

## Project layout

```
backend/
  app/
    main.py         FastAPI app, CORS, startup
    loader.py        Reads chat.db -> pandas, resolves reactions, scores sentiment
    decode.py         attributedBody decoder
    apple_contacts.py  Reads the local macOS Contacts database (read-only) to resolve names
    sentiment.py       VADER + emoji-aware sentiment scoring
    cache.py           In-memory dataset cache (loaded once, in a background thread)
    deps.py            Shared query-param filtering
    analytics/         Pure aggregation functions, one module per feature area
    routers/           FastAPI route handlers, one module per feature area
frontend/
  src/
    api/client.ts       Typed API client
    context/            Global filter state (date range + conversation)
    components/         Layout, charts, shared UI
    pages/               One page per dashboard view
```

## Privacy, for anyone cloning this

This app reads two local databases (`chat.db` and the Contacts database) but
never writes anything from either of them into this repo: working copies are
made in a system temp directory (`tempfile.mkdtemp()`) and deleted right
after each read (see `backend/app/db.py` and `backend/app/apple_contacts.py`).
Nothing you send or receive ever leaves your machine — there are no external
API calls anywhere in this codebase. `.gitignore` also defensively excludes
`*.db`/`*.sqlite*`/`*.abcddb*`/`*.env`/`*.log` patterns as a backstop, even
though nothing here currently writes those.
