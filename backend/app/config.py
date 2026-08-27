import os

DEFAULT_DB_PATH = os.path.expanduser("~/Library/Messages/chat.db")
DB_PATH = os.environ.get("IMESSAGE_DB_PATH", DEFAULT_DB_PATH)

# Resolves phone numbers/emails to names via the local macOS Contacts
# database (read-only, never leaves the machine). Set
# IMESSAGE_RESOLVE_CONTACTS=0 to disable and see raw identifiers instead.
RESOLVE_CONTACTS = os.environ.get("IMESSAGE_RESOLVE_CONTACTS", "1") != "0"
CONTACTS_DB_GLOBS = [
    os.path.expanduser("~/Library/Application Support/AddressBook/Sources/*/AddressBook-v22.abcddb"),
    os.path.expanduser("~/Library/Application Support/AddressBook/AddressBook-v22.abcddb"),
]

# Reaction (tapback) associated_message_type values.
# 2000-2005 = a reaction was added; 3000-3005 = that same reaction was later removed.
REACTION_TYPE_NAMES = {
    2000: "love",
    2001: "like",
    2002: "dislike",
    2003: "laugh",
    2004: "emphasize",
    2005: "question",
}
REACTION_ADD_MIN, REACTION_ADD_MAX = 2000, 2005
REACTION_REMOVE_MIN, REACTION_REMOVE_MAX = 3000, 3005
REACTION_REMOVE_OFFSET = 1000

STOPWORDS = set(
    """
the a an and or but if then so to of in on at for with is are was were be
been being i you he she it we they me him her us them my your his its our
their this that these those im ive youre dont im not no yes ok okay just
like get got can will would could should did do does what when where why
who how there here from as by up out about into over after before again
lol lmao haha yeah yep nah oh hey hi ur u r 2 4 gonna wanna gotta will
its it's that's im's cant can't wont won't
""".split()
)

EMOJI_PATTERN_SOURCE = (
    "["
    "\U0001F300-\U0001FAFF"
    "\U00002600-\U000027BF"
    "\U0001F1E6-\U0001F1FF"
    "\U00002190-\U000021FF"
    "\U00002B00-\U00002BFF"
    "]+"
)

# CORS: local Vite dev server(s) only.
ALLOWED_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]
