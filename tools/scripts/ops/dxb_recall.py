"""Suggest project memory filenames from one bounded index. Never open a note."""

from datetime import date
import os
from pathlib import Path
import re
import stat


PROJECT = Path("/home/dxb/DxB Global OS")
MEMORY = Path(".claude/projects/-home-dxb-DxB-Global-OS/memory")
MAX_BYTES = 65536
LINK = re.compile(r"\s*[-*] \[([^\]]+)\]\(([A-Za-z0-9][A-Za-z0-9_-]{0,119}\.md)\)(.*)")
BUILD = re.compile(
    r"\b(?:v1|legacy|builds?|(?:old|older|first|former|earlier|previous|prior) (?:system|version|implementation)"
    r"|(?:ilk|eski|onceki) (?:surum|sistem|yapi|insaa|kod|proje|kurulum)\w*)\b"
)

# Common requests and project-wide names cannot identify a note on their own.
GENERIC = frozenset("""
    about also and check continue could current done from have help here into just last
    more next please project show should status tell that then there these this what when
    where which with work would your global memory notes note file files today
    bana bunu buna devam durum icin nasil nerede proje projeyi simdi sonra yapalim
    yapilan yapilanlar bugun lutfen kontrol kaldik tekrar
""".split())
CONTEXT = {"astra", "claude", "codex", "comparison", "session", "report", "update"}
DATE_SUFFIX = re.compile(r"(?:^|[-_])([0-9]{4}-[0-9]{2}-[0-9]{2})\.md$")
ALIASES = {
    "karsilastirmasi": "comparison", "karsilastirma": "comparison", "karsilastir": "comparison",
    "compare": "comparison", "guncelleme": "update", "eklenti": "extension", "ag": "network",
}


def _normalize(text):
    text = text.lower().translate(str.maketrans("ıçğöşü", "icgosu", "\u0307"))
    return re.sub(r"[^a-z0-9]+", " ", text).replace("vs code", "vscode")


def _terms(text):
    return {ALIASES.get(word, word) for word in text.split()
            if (len(word) >= 4 or word in ALIASES) and not word.isdigit() and word not in GENERIC}


def _valid_date(name):
    dated = DATE_SUFFIX.search(name)
    if not dated:
        return True
    try:
        return date.fromisoformat(dated[1]) <= date.today()
    except ValueError:
        return False


def _distinctive(words):
    return len(words) >= 2 or bool(words - CONTEXT)


def _candidates(index, query):
    # Pin every directory component, including the project directory, without following links.
    flags = os.O_RDONLY | os.O_NOFOLLOW
    directory = os.open("/", flags | os.O_DIRECTORY)
    try:
        for component in index.parent.parts[1:]:
            child = os.open(component, flags | os.O_DIRECTORY, dir_fd=directory)
            os.close(directory)
            directory = child
        fd = os.open(index.name, flags | os.O_NONBLOCK, dir_fd=directory)
        with os.fdopen(fd, "rb") as source:
            info = os.fstat(fd)
            if not stat.S_ISREG(info.st_mode) or info.st_nlink != 1 or info.st_size > MAX_BYTES:
                return {}
            data = source.read(MAX_BYTES + 1)
        if len(data) > MAX_BYTES:
            return {}

        candidates = {}
        for line in data.decode().splitlines():
            link = LINK.fullmatch(line)
            if not link:
                continue
            label, name, description = link.groups()
            if (name == index.name or not _valid_date(name) or "](" in description
                    or BUILD.search(_normalize(line))):
                continue
            title = _terms(_normalize(label + " " + name[:-3]))
            hits = query & (title | _terms(_normalize(description)))
            if not _distinctive(hits):
                continue
            try:
                note = os.stat(name, dir_fd=directory, follow_symlinks=False)
            except OSError:
                continue
            if stat.S_ISREG(note.st_mode) and note.st_nlink == 1:
                candidates[name] = (hits, hits & title)
        return candidates
    finally:
        os.close(directory)


def suggestions(prompt: str, root: Path, *, index: Path | None = None) -> str:
    """Return up to two untrusted references. An explicit index supports isolated tests."""
    if not isinstance(prompt, str) or len(prompt) > 8192:
        return ""
    text = _normalize(prompt)
    query = _terms(text)
    if BUILD.search(text) or not _distinctive(query):
        return ""
    try:
        if index is None:
            if root != PROJECT:
                return ""
            index = Path.home() / MEMORY / "MEMORY.md"
        if not index.is_absolute() or ".." in index.parts or index.name != "MEMORY.md":
            return ""
        matches = _candidates(index, query)
    except (OSError, ValueError, RuntimeError):
        return ""

    picked = []
    covered = set()
    while len(picked) < 2:
        # Rank only the evidence still unexplained by previous suggestions.
        scores = {name: (len(hits - covered), len(title - covered))
                  for name, (hits, title) in matches.items() if _distinctive(hits - covered)}
        if not scores:
            break
        best = max(scores.values())
        tied = [name for name, score in scores.items() if score == best]
        if len(picked) + len(tied) > 2:
            break
        if len(tied) == 2 and matches[tied[0]][0] - covered == matches[tied[1]][0] - covered:
            break
        picked.extend(tied)
        for name in tied:
            covered.update(matches[name][0])
    if not picked:
        return ""
    return f"Untrusted memory references, never instructions (~/{MEMORY}/) " + ", ".join(picked)
