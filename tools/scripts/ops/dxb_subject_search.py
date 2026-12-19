"""Score committed sections where his subject cues stand near each other. Never emit their words."""
from bisect import bisect_right
import math
import re

from dxb_decisions import BOARD, FOUNDATION, LEDGER, MARK, WISHES, ledger
from dxb_subjects import CUE_PARTS, SUBJECTS, subject_cues, subject_themes

ROW_FILE = re.compile(r"board/rows/[BC]\d{1,4}(?:-[a-z]{1,8})?\.md")
SPEC = re.compile(r"work/jobs/20261117-temel/stage-\d/piece-[\w-]{1,40}/SPEC\.md")
JOB_PLAN = re.compile(r"work/jobs/\d{8}-[\w-]{1,100}/PLAN\.md")
# Applied after lower(): "İ" lowers to "i" plus a combining dot, which is removed.
TURKISH = tuple(zip("ıçğöşü\u0307", (*"icgosu", "")))
SECTION = 1600      # characters of a section that are searched; its address is always its first line
WINDOW = 220        # characters within which cues must stand to describe one subject
FLOOR = .65         # least summed rarity (each cue 0..1) for a subject match
# Owners of a subject (board, row files, wishes, ledger) lead; implementation text follows them.
PRIOR = {"plan": .9, "spec": .8}


def _cut(lines, is_head):
    """Yield (first line, heading line, text) chunks of whole lines, at most SECTION characters each."""
    head, first, parts, size = None, None, [], 0
    for number, line in enumerate(lines):
        starts = is_head(line)
        if parts and (starts or size + len(line) > SECTION):
            yield first, head, "\n".join(parts)[:3 * SECTION]
            first, parts, size = None, [], 0
        if starts:
            head = number
        if first is None and line.strip():
            first = number
        parts.append(line)
        size += len(line) + 1
    if parts:
        yield first, head, "\n".join(parts)[:3 * SECTION]


def _sections(files, texts, known):
    """Committed owners as (address, owner, related, decision ids, searchable text). Never their words out."""
    found = []

    def marks(text):
        return tuple(k for k in dict.fromkeys(MARK.findall(text)) if k in known)[:2]

    for number, line in enumerate(texts.get(BOARD, "").splitlines(), 1):
        row = re.match(r"\|\s*([BC]\d{1,4})\s*\|", line)
        if not row:
            continue
        detail = f"board/rows/{row[1]}.md"
        related = [detail] if detail in files and detail in line else []
        related += [p for p in dict.fromkeys(JOB_PLAN.findall(line)) if p in files][:1]
        found.append((f"{BOARD} [{row[1]}]", row[1], tuple(related), marks(line), line[:3 * SECTION]))
    for path in sorted(p for p in texts if ROW_FILE.fullmatch(p)):
        lines, heads = texts[path].splitlines(), set()
        for first, head, text in _cut(lines, lambda l: l.startswith(("## ", "### "))):
            # A section states its subject at its start; deeper chunks only cost time.
            if head is None or head in heads:
                continue
            heads.add(head)
            dated = re.match(r"#{2,3} (\d{4}-\d\d-\d\d)\b", lines[head])
            address = f"{path}:{head + 1}" + (f" ({dated[1]})" if dated else "")
            found.append((address, (path, head), (), marks(lines[head]), text))
    section = ""
    for number, line in enumerate(texts.get(WISHES, "").splitlines(), 1):
        if heading := re.match(r"## (\d{1,2})\.", line):
            section = heading[1]
        elif line.startswith("- ") and section:
            found.append((f"{WISHES} §{section}:{number}", (WISHES, number), (), marks(line), line[:3 * SECTION]))
    plan = texts.get(FOUNDATION[0], "").splitlines()
    for first, head, text in _cut(plan, lambda l: not l.strip() or l.startswith("#")):
        label = re.search(r"\[1[a-z] · [^\]\n]{1,40}\]", text[:400])
        if text.strip():
            found.append((f"{FOUNDATION[0]}:{first + 1}" + (f" {label[0]}" if label else ""),
                          ("plan", FOUNDATION[0], first), (), marks(text), text))
    for path in sorted(p for p in texts if SPEC.fullmatch(p)):
        lines, heads = texts[path].splitlines(), set()
        for first, head, text in _cut(lines, lambda l: l.startswith("#")):
            if first is None or head in heads:
                continue
            heads.add(head)
            numbered = re.match(r"#{1,4} (\d{1,2}(?:\.\d{1,2})?)[ .]", lines[head]) if head is not None else None
            label = f" §{numbered[1]}" if numbered else ""
            found.append((f"{path}{label}:{(head if head is not None else first) + 1}",
                          ("spec", path, head), (), (), text))
    for key, (_, row) in known.items():
        words = " ".join(v for k, v in row.items() if isinstance(v, str) and
                         k in {"what", "verbatim", "verbatim_2", "quote", "words"})
        found.append((key, key, (), (key,), (key.replace("-", " ") + " " + words)[:SECTION // 2]))
    return found


def _rank(entry):
    return entry[:4]


def _scored(query, files, texts):
    """Score committed sections by his cues standing near each other. Returns (sections, ledger, ranked)."""
    direct, near = subject_cues(query)
    themes = subject_themes(direct)
    strong = {k for k in direct if SUBJECTS[k][0] != "weak"}
    solo = len(strong) == 1 and SUBJECTS[next(iter(strong))][0] == "solo"
    if len(strong) < 2 and not solo:
        return [], {}, []
    known = ledger(texts.get(LEDGER, ""))
    sections = _sections(files, texts, known)
    corpus = "\n\0\n".join(s[4] for s in sections).lower()
    for letter, plain in TURKISH:
        corpus = corpus.replace(letter, plain)
    # Offsets come from the folded text itself: folding may change a length (a stray combining dot).
    starts, at = [0], corpus.find("\n\0\n")
    while at != -1:
        starts.append(at + 3)
        at = corpus.find("\n\0\n", at + 3)
    if len(starts) != len(sections):
        return [], {}, []
    hits, frequency = {}, {}
    for key in {**direct, **near}:
        seen = set()
        for part in CUE_PARTS[key]:
            for match in part.finditer(corpus):
                at = match.start()
                if at and corpus[at - 1].isalnum():
                    continue
                index = bisect_right(starts, at) - 1
                hits.setdefault(index, []).append((at, -match.end(), key))
                seen.add(index)
        frequency[key] = len(seen)
    total = len(sections)
    if solo and not 0 < frequency[next(iter(strong))] <= max(3, total // 50):
        return [], {}, []   # a lone word names a subject only when few records carry it
    # Rarity in this snapshot, scaled to 0..1 so the floor does not depend on how many records exist.
    weight = {k: math.log(1 + total / n) / math.log(1 + total) * (1 if k in direct else .35)
              * (.5 if SUBJECTS[k][0] == "weak" else 1) for k, n in frequency.items() if n}
    ranked = []
    for index, spans in hits.items():
        spans.sort()
        found, reach = [], -1
        for at, end, key in spans:
            # A cue inside a longer phrase already counted ("working method" holds "method") is not another.
            if at < reach and -end <= reach:
                continue
            found.append((at, key))
            reach = max(reach, -end)
        best, left, window = (0, 0, 0, ()), 0, {}
        for position, key in found:
            window[key] = window.get(key, 0) + 1
            while found[left][0] < position - WINDOW:
                gone = found[left][1]
                window[gone] -= 1
                if not window[gone]:
                    del window[gone]
                left += 1
            keys = set(window)
            cues = {k for k in keys if SUBJECTS[k][0] != "weak"}
            # Two of his own cues together, or one of his beside a neighbour from a theme he named twice.
            if (solo and strong & keys) or len(cues & strong) >= 2 or (
                    cues & strong and any(len(cues & theme) >= 2 and cues & theme & strong for theme in themes)):
                owner = sections[index][1]
                score = round(sum(weight[k] for k in keys) * (PRIOR.get(owner[0], 1) if type(owner) is tuple
                                                              else 1), 3)
                best = max(best, (len(cues & strong), score, sum(window.values()), tuple(sorted(keys))))
        if best[1]:
            ranked.append((*best[:3], -index, index, best[3]))
    # More of his own cues first, then rarity. The floor keeps only the clearly described subjects.
    ranked.sort(key=_rank, reverse=True)
    floor = max(0 if solo else FLOOR, .5 * max(r[1] for r in ranked)) if ranked else 0
    return sections, known, [r for r in ranked if r[1] >= floor]


def _subjects(query, files, texts):
    """Return committed addresses whose nearby cues describe the subject of this query."""
    sections, known, ranked = _scored(query, files, texts)
    places, decisions, owners = [], [], set()
    for *_, index, _ in ranked:
        address, owner, related, marked, _ = sections[index]
        if owner in owners:
            continue
        owners.add(owner)
        if owner in known:
            if owner not in decisions:
                decisions.append(owner)
            continue
        if len(owners - known.keys()) <= 5:
            places.extend(p for p in (address, *related) if p not in places)
            decisions.extend(k for k in marked if k not in decisions)
    return places[:9], decisions[:4]
