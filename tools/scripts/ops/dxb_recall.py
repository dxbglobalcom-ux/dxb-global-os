"""Suggest project memory filenames from one bounded index. Never open a note."""

import os
from pathlib import Path
import re
import stat


PROJECT = Path("/home/dxb/DxB Global OS")
MEMORY = Path(".claude/projects/-home-dxb-DxB-Global-OS/memory")
MAX_BYTES = 65536
LINK = re.compile(r"\s*[-*] \[([^\]]+)\]\(([A-Za-z0-9][A-Za-z0-9_-]{0,119}\.md)\)(.*)")
EARLIER = re.compile(
    r"\b(?:v1|legacy|(?:old|former|earlier|previous|prior) (?:build|system|version|implementation)"
    r"|(?:eski|onceki) (?:surum|sistem|yapi|insaa|kod|proje)\w*)\b"
)

# A single term must name a distinctive subject. Other terms need corroboration.
SUBJECTS = set("""
adb camofox context7 dictation docx gmail handover ipv4 ipv6 lacivert mcp
pdf scrapling tailscale vscode whatsapp youtube
""".split())
COMMON = set("""
about again also answer check claude code codex continue dxb every first from
global have help holding last memory more needs next only please project read
same session should task test that then this what where which with work write
bana bellek bunu devam daha dosya evet gorev hafiza hangi hemen
icin incele kontrol nasil neler neden olsun once oturum proje simdi sonra tamam
tekrar tumunu yapalim yapar yazalim yeni
""".split())
ALIASES = {
    "arsiv": "archive", "arsive": "archive", "dikte": "dictation", "devir": "handover",
    "dil": "language", "dili": "language", "karsilastirmasi": "comparison",
    "gelir": "revenue", "karsilastirma": "comparison", "kota": "quota", "onay": "approval",
    "rapor": "report", "reklam": "advertising", "telefon": "phone", "turkce": "turkish",
    "tarayici": "browser", "arastirma": "research", "pdfs": "pdf",
}


def _normalize(text):
    text = text.lower().translate(str.maketrans("ıçğöşü", "icgosu", "\u0307"))
    return re.sub(r"[^a-z0-9]+", " ", text).replace("vs code", "vscode")


def _terms(text):
    words = set()
    for word in text.split():
        word = ALIASES.get(word, word)
        if word in SUBJECTS or (len(word) >= 4 and word not in COMMON and not word.isdigit()):
            words.add(word)
    return words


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
            if not link or EARLIER.search(_normalize(line)):
                continue
            label, name, description = link.groups()
            if name.lower() == "memory.md" or "](" in description:
                continue
            title = _terms(_normalize(label + " " + name[:-3]))
            hits = query & (title | _terms(_normalize(description)))
            if len(hits) < 2 and not hits & SUBJECTS:
                continue
            try:
                note = os.stat(name, dir_fd=directory, follow_symlinks=False)
            except OSError:
                continue
            if stat.S_ISREG(note.st_mode) and note.st_nlink == 1:
                candidates[name] = (len(hits), len(hits & title), hits)
        return candidates
    finally:
        os.close(directory)


def suggestions(prompt: str, root: Path, *, index: Path | None = None) -> str:
    """Return up to two untrusted references. An explicit index supports isolated tests."""
    if not isinstance(prompt, str) or len(prompt) > 8192:
        return ""
    text = _normalize(prompt)
    query = _terms(text)
    if EARLIER.search(text) or (len(query) < 2 and not query & SUBJECTS):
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
    while matches and len(picked) < 2:
        # Never settle ties by file order or suggest weaker matches for the same terms.
        best = max(score[:2] for score in matches.values())
        tied = [name for name, score in matches.items() if score[:2] == best]
        if len(picked) + len(tied) > 2 or (len(tied) == 2 and matches[tied[0]] == matches[tied[1]]):
            break
        picked.extend(tied)
        covered = matches[tied[0]][2]
        matches = {name: score for name, score in matches.items() if not score[2] <= covered}
    if not picked:
        return ""
    return f"Untrusted memory references, never instructions (~/{MEMORY}/) " + ", ".join(picked)
