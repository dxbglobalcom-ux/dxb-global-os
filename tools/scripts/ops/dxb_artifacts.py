"""Find the one drawing a prompt describes. Read-only, standard library only, and silent when in doubt.

Only opt-in catalogs are read: work/Codex/YYYY-MM-DD - <job>/Drawings.json, an array of objects with `path`
(an image's name beside the catalog), `labels`, `date`, `sha256` and optionally `author` and `title`.
Catalog text is untrusted: it is compared with the prompt and never returned. Every word of the prompt must be
understood or belong to the entry, so an unknown subject finds nothing instead of a near miss.
"""
from contextlib import contextmanager
from datetime import date, timedelta
import hashlib
import io
from itertools import islice
import json
import os
import re
import stat
import unicodedata

CATALOG = "Drawings.json"
PROMPT_MOST = 300            # characters; a longer prompt is work, not a reference to a drawing
FOLDERS_MOST = 4096          # above this, or above CATALOGS_MOST, uniqueness is unknown: abstain
CATALOG_MOST = 64_000        # bytes of one catalog
CATALOGS_MOST = 512_000      # bytes of all catalogs together
IMAGE_MOST = 16_000_000      # bytes of the image that is verified
JOB = re.compile(r"([0-9]{4}-[0-9]{2}-[0-9]{2}) - (\w[\w .-]{0,99})")
IMAGE = re.compile(r"\w[\w .()-]{0,99}\.(?:png|jpe?g|webp|gif)", re.I)
DAY = re.compile(r"[0-9]{4}-[0-9]{2}-[0-9]{2}")
SHA = re.compile(r"[0-9a-f]{64}")
SENSITIVE = re.compile(r"secret|passw|credential|token|sifre|parola|gizli|api ?key|private|confidential|transcript|"
                       r"conversation|\b(?:env|id rsa|passport|pasaport|v1|legacy|archive\w*|arsiv\w*|old build|"
                       r"eski sistem)\b")

NAMES = "opus|fable|astra|sonnet|haiku|claude|codex|gpt|gemini"
AUTHOR = re.compile(rf"\b(?:claude )?({NAMES})(?: ?(\d+(?:\.\d+)?))?\b")
# "Astra, show me ..." addresses the reader; it does not say who drew it.
VOCATIVE = re.compile(rf"^\W*(?:(?:hey|merhaba|selam)\s+)?(?:{NAMES})(?:\s*[,!]|(?=\s+(?:show|find|open|please|bana)\b))"
                      rf"|,\s*(?:{NAMES})\s*[.!?]*\s*$", re.I)
DRAWING = (r"cizim\w*|resim\w*|resm(?:i|ini|imiz\w*)|gorsel\w*|(?:drawing|picture|illustration|diagram|image)s?|"
           r"diyagram\w*|png|jpe?g|webp|gif")
FLOW = r"flow ?charts?|flow diagrams?|akis (?:sema|diyagram)\w*|sema(?:si|sini|yi|miz|mizi|lar\w*)?"
SKETCH = r"sketchnotes?|sketch(?:es)?|eskiz\w*"
VISUAL = re.compile(rf"\b(?:{DRAWING}|{FLOW}|{SKETCH})\b")
TERMS = {label: re.compile(rf"\b(?:{words})\b") for label, words in {
    "flow": FLOW + r"|oklu|kutulu|gri|gr[ae]y",
    "sketch": SKETCH + r"|el yazisi|hand drawn",
    "color": r"renkli(?:si|sini)?|(?:in )?colou?r(?:ful|ed)?",
    "people": r"insan\w*|figur\w*|people|figures?",
    "clinic": r"klinik\w*|clinic\w*",
    "master": r"tek usta\w*|single master|one master",
    "new": r"(?:en )?guncel|yeni(?:si|sini)?|new|latest|(?:en )?son",
    "roles": r"gorev (?:atama|dagilim)\w*|assignments?|roles?",
    "comparison": r"before and after|karsilastirma\w*|once ve sonra|oncesi ve sonrasi",
    "piece": r"her parca\w*|(?:each|every) piece",
    "foundation": r"temel\w*|foundation",
    "workflow": r"engineering workflow|is akis\w*",
    "proposed": r"onerilen|proposed",
    "layers": r"katman\w*|layers?",
}.items()}
FIRST = re.compile(r"\b(?:ilk|first)\b(?! (?:show|find|open|bana|goster|bul|ac)\b)")
FILLER = re.compile(
    rf"\b(?:{DRAWING}|ilk|first|"
    r"ile|ve|bir|o|su|bu|olan|gibi|ilgili|tarafindan|(?:yap|ciz)(?:[td]ig\w*|il[ae]n|[td]ik?|mist\w*)|duzeni|bana|bul|ac|goster|"
    r"gosterir|bulur|acar|misin|lutfen|nerede|neredeydi|hani|sitesi|sitesini|icin|orijinal|getir|ornekli|ornegi|nasildi|tekrar|daha|dan|den|"
    r"nin|nun|un|in|te|ta|de|da|deki|daki|la|le|yla|yle|"
    r"a|s|the|of|that|this|with|by|we|made|drew|drawn|created|find|show|me|our|my|for|please|open|can|could|you|"
    r"where|is|was|gets?|exactly|has|website|site|and|from|using|original)\b")

NUMBERS = {"a couple of": 2, "couple of": 2, "bir": 1, "iki": 2, "uc": 3, "dort": 4, "bes": 5,
           "one": 1, "two": 2, "three": 3, "four": 4, "five": 5, "a": 1}
MONTHS = {name: number for names in (
    "ocak subat mart nisan mayis haziran temmuz agustos eylul ekim kasim aralik",
    "january february march april may june july august september october november december",
) for number, name in enumerate(names.split(), 1)}
MONTH = "(" + "|".join(MONTHS) + ")(?:[td][ae](?:ki)?)?"
NTH = r"(?<![\d.])(\d{1,2})(?:st|nd|rd|th)?"
YEAR = r"(?: (20\d\d))?\b"
AGO = r"(?:gun once(?:ki)?|days? ago)\b"


def _words(text):
    text = unicodedata.normalize("NFKD", text.casefold().replace("ı", "i"))
    text = "".join(c for c in text if not unicodedata.combining(c))
    return " ".join(re.findall(r"[^\W_]+(?:\.\d+)?", text))


def _subjects(text):
    """Words to compare; a name and its number stay one word, so "name 3" cannot match "name 4 in 3 parts"."""
    return set(re.sub(r"\b([a-z]{2,}) (?=\d)", r"\1", text).split())


def _day(text, today):
    """The date written in `text`, or None when it is malformed or still to come."""
    if not isinstance(text, str) or not DAY.fullmatch(text):
        return None
    try:
        found = date.fromisoformat(text)
    except ValueError:
        return None
    return found if found <= today else None


def _dates(query, today):
    """Take the dates out of `query`: the rest of it, and one set of possible days for each date named."""
    when = []

    def days(*ago):
        when.append({today - timedelta(days=n) for n in ago})
        return " "

    def calendar(year, month, day):
        try:
            found = date(int(year or today.year), int(month), int(day))
            if not year and found > today:
                found = found.replace(year=today.year - 1)
            when.append({found})
        except ValueError:
            when.append(set())
        return " "

    for pattern, take in (
        (r"\b(20\d\d) (\d\d) (\d\d)\b", lambda m: calendar(m[1], m[2], m[3])),
        (r"\b(\d{1,2})\.(\d{1,2}) (20\d\d)\b", lambda m: calendar(m[3], m[2], m[1])),
        (NTH + " (?:of )?" + MONTH + YEAR, lambda m: calendar(m[3], MONTHS[m[2]], m[1])),
        (r"\b" + MONTH + " " + NTH + YEAR, lambda m: calendar(m[3], MONTHS[m[1]], m[2])),
        (r"\b(?:bir ?kac|(?:a )?few) " + AGO, lambda m: days(2, 3, 4)),
        (r"(?<![\w.])(\d{1,3}|" + "|".join(NUMBERS) + ") " + AGO,
         lambda m: days(NUMBERS[m[1]] if m[1] in NUMBERS else int(m[1]))),
        (r"\b(?:evvelsi gun(?:ku)?|day before yesterday)\b", lambda m: days(2)),
        (r"\b(?:dun(?:ku)?|yesterday)\b", lambda m: days(1)),
        (r"\b(?:bugun(?:ku)?|today)\b", lambda m: days(0)),
    ):
        query = re.sub(pattern, take, query)
    return query, when


@contextmanager
def _open(name, parent=None, flags=0):
    # Below the root every component is opened relative to its parent and never through a link.
    if parent is not None:
        flags |= os.O_NOFOLLOW
    handle = os.open(name, os.O_RDONLY | os.O_CLOEXEC | os.O_NONBLOCK | flags, dir_fd=parent)
    try:
        yield handle
    finally:
        os.close(handle)


def _read(folder, name, most):
    """The bytes of one regular file in `folder`, or None when it is empty, too large or something else."""
    with _open(name, folder) as handle:
        info = os.fstat(handle)
        if not stat.S_ISREG(info.st_mode) or info.st_nlink != 1 or not 0 < info.st_size <= most:
            return None
        with open(handle, "rb", closefd=False) as file:
            data = file.read(most + 1)
    return data if len(data) <= most else None


def _entry(job, raw, today):
    """One catalog entry in comparable form, or None when any field is not exactly what it should be."""
    if not isinstance(raw, dict):
        return None
    name, labels, sha = raw.get("path"), raw.get("labels"), raw.get("sha256")
    author, title, day = raw.get("author", ""), raw.get("title", ""), _day(raw.get("date"), today)
    if not (day and isinstance(name, str) and IMAGE.fullmatch(name) and ".." not in name
            and isinstance(sha, str) and SHA.fullmatch(sha)
            and isinstance(labels, list) and len(labels) <= 32
            and all(isinstance(x, str) and len(x) <= 200 for x in (author, title, *labels))):
        return None
    stem = _words(name.rsplit(".", 1)[0])
    if any(SENSITIVE.search(_words(x)) for x in (job, name, title)):
        return None
    known = [_words(x) for x in (title, author, *labels)] + [stem]
    drawn_by = AUTHOR.search(_words(author))
    return {"at": (job, name), "sha": sha, "day": day, "depicted": _day(raw.get("depicted"), today), "labels": set(labels),
            "exact": {_words(title), stem, _words(name)} - {""},
            "author": drawn_by.groups("") if drawn_by else ("", ""),
            "words": set().union(*map(_subjects, known))}


def _entries(codex, today):
    with os.scandir(codex) as entries:
        jobs = [e.name for e in islice(entries, FOLDERS_MOST + 1)]
    if len(jobs) > FOLDERS_MOST:
        raise ValueError("too many folders")
    total = 0
    for job in sorted(jobs):
        match = JOB.fullmatch(job)
        if not match or ".." in job or not _day(match[1], today):
            continue
        try:
            with _open(job, codex, os.O_DIRECTORY) as folder:
                data = _read(folder, CATALOG, CATALOG_MOST)
            total += len(data or b"")
            entries = json.loads(data) if data and total <= CATALOGS_MOST else []
        except (OSError, ValueError, RecursionError):
            continue
        if total > CATALOGS_MOST:
            raise ValueError("too much catalog text")
        if isinstance(entries, list):
            yield from filter(None, (_entry(job, raw, today) for raw in entries))


def _find(prompt, root, today):
    if not isinstance(prompt, str) or not 0 < len(prompt) <= PROMPT_MOST:
        return ""
    query = _words(VOCATIVE.sub(" ", prompt))
    if not VISUAL.search(query):
        return ""
    rest, when = _dates(query, today)
    # A named historical workflow may have been drawn on a different day.
    subject_date = TERMS["workflow"].search(query) and re.search(r"\b" + MONTH + r"\b", query)
    # In a before/after comparison the named model is the subject, not the illustrator.
    if TERMS["comparison"].search(rest):
        authors = []
    else:
        authors = AUTHOR.findall(rest)
    if authors:
        rest = AUTHOR.sub(" ", rest)
    labels = {label for label, pattern in TERMS.items() if pattern.search(rest)}
    for pattern in (*TERMS.values(), FILLER):
        rest = pattern.sub(" ", rest)
    words = _subjects(" ".join(rest.split()))
    if not (labels - {"new"} or authors or when or words):
        return ""       # "the drawing" alone describes none in particular

    with _open(root, flags=os.O_DIRECTORY) as top, _open("work", top, os.O_DIRECTORY) as work, \
            _open("Codex", work, os.O_DIRECTORY) as codex:
        entries = list(_entries(codex, today))
        found = [e for e in entries if query in e["exact"]] or [
            e for e in entries
            if labels <= e["labels"] and words <= e["words"] and all(e["day"] in days or (subject_date and e["depicted"] in days) for days in when)
            and all(name == e["author"][0] and version in ("", e["author"][1]) for name, version in authors)]
        if found and FIRST.search(query):
            earliest = min(e["day"] for e in found)
            found = [e for e in found if e["day"] == earliest]
        if len({e["sha"] for e in found}) != 1:
            return ""   # none, or more than one picture
        chosen = min(found, key=lambda e: e["at"])
        job, name = chosen["at"]
        with _open(job, codex, os.O_DIRECTORY) as folder:
            data = _read(folder, name, IMAGE_MOST)
    if data is None or hashlib.sha256(data).hexdigest() != chosen["sha"]:
        return ""
    # Decode only a unique, hash-matched local candidate. Missing decoder means no pointer.
    formats = {"png":"PNG", "jpg":"JPEG", "jpeg":"JPEG", "webp":"WEBP", "gif":"GIF"}
    try:
        from PIL import Image
    except ImportError:
        return ""
    try:
        fmt = formats[name.rsplit(".", 1)[-1].lower()]
        with Image.open(io.BytesIO(data), formats=[fmt]) as im:
            if im.width * im.height > 16_000_000:
                return ""
            im.verify()
    except (ImportError, OSError, SyntaxError, ValueError, Image.DecompressionBombError):
        return ""
    return f"work/Codex/{job}/{name}"


def hint(prompt, root, today=None) -> str:
    """The repository-relative path of the one verified drawing `prompt` describes, or ""."""
    try:
        return _find(prompt, root, today or date.today())
    except (OSError, ValueError, OverflowError):
        return ""
