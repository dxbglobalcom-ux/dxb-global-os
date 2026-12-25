"""Optional local search for either client. Pass one JSON object on stdin.

Search question and proposal separately, with optional english_question, english_proposal
and question follow-up context. Results are reading pointers at HEAD, never authority.
An empty result is inconclusive. The automatic prompt reader does not use this command.
"""
from collections import Counter, defaultdict
from functools import lru_cache
import json
import math
from pathlib import Path
import re
import subprocess
import sys
import time
import unicodedata

import dxb_project_memory as memory
from dxb_decisions import BOARD, DIRECTIVE, FOUNDATION, LEDGER, WISHES, follow_up
from dxb_owner_index import PROMPT, PROPOSAL, QUERY, ROW, address, owner_texts
from dxb_recall import _normalize
from dxb_passage_index import CODE, Passages, _passages, _words

SIDES = ("question", "proposal")
FIELDS = {*SIDES, "context", "english_question", "english_proposal"}
DETAIL = re.compile(r"board/rows/([BC]\d{1,4}(?:-[a-z]{1,8})?)\.md")
SPEC = re.compile(r"work/jobs/20261117-temel/stage-\d+/piece-\d+[a-z]?/SPEC\.md")
REPORT = re.compile(r"work/Codex/[^/]+/(?:Summary|Özet)\.md|work/jobs/[^/]+/REPORT\.md")
REPORT_MOST = 4  # report pointers added after the canonical sources, never in their place
REPORT_FILES = 64  # newest reports indexed, so that a growing archive cannot grow each call
REPORT_BYTES = 512_000  # their total text, about 4 times the 23 reports of 2026-12-21 (114 KB)
REPORT_SECONDS = .25  # ranking reports for both sides, apart from the canonical deadline
REPORT_RARE = .7  # rarity of a word that names one report: "takigpt" measured .93, "review" .49
REPORT_NAMED = 100  # a report asked for by its name leads the report pointers
FOLDERS = ("board/", "ceo/", "work/", "foundation/", "tools/")
SUPPLEMENT = PROPOSAL._replace(floor=max(PROMPT.floor, .90), most=5)
# Additional exclusions before the Latin-only literal reader drops other scripts.
EXCLUDED = re.compile(
    r"\b(?:archiv\w*|arquiv\w*|old (?:system|project|version)|eski (?:sistem|surum|yapi)\w*|"
    r"alte\w* (?:system|version|build)\w*|(?:sistema|version) (?:antigu\w*|anterior|antig\w*)|"
    r"ancien\w* (?:systeme|version)|архив\w*|(?:стар|предыдущ)\w* (?:систем|сборк|проект|верси)\w*|"
    r"[وفبلك]*ا?ل?ارشيف\w*|[وفبلك]*ا?ل?(?:نظام|بناء|اصدار|مشروع|نسخة) (?:ال)?(?:قديم|سابق)ة?)\b")
# Plurals the singular-only exclusions miss, for report folders.
REPORT_EXCLUDED = re.compile(r"\bold (?:system|project|version|build)s\b")


def _validate(data):
    if (not isinstance(data, dict) or data.keys() - FIELDS
            or any(not isinstance(s, str) or len(s) > 8192 for s in data.values())
            or not any(data.get(k, "").strip() for k in SIDES)):
        raise ValueError
    for s in data.values():
        s.encode("utf-8")  # reject lone surrogate escapes


def _fold(text):
    letters = unicodedata.normalize("NFKD", text.casefold().replace("ı", "i"))
    return re.sub(r"[\W_]+", " ", "".join(c for c in letters if not unicodedata.combining(c)
                                        and c != "ـ")).strip()


def _allowed(text):
    # Keep ordinary non-Latin questions eligible for multilingual embeddings.
    folded = _fold(text)
    if EXCLUDED.search(folded) or memory.BLOCKED.search(_normalize(folded)):
        return False
    return bool(memory._query(text) or
                (not _normalize(text).strip() and any(c.isalpha() for c in text)))


def _report_allowed(path):
    # An invisible format character must not split an excluded name before the test.
    visible = "".join(c for c in path if unicodedata.category(c) != "Cf")
    return _allowed(visible) and not REPORT_EXCLUDED.search(_fold(visible))


def _report(path):
    """Whether the report batch may read `path`."""
    return bool(REPORT.fullmatch(unicodedata.normalize("NFC", path))) and _report_allowed(path)


def _report_date(path):
    dated = re.match(r"(\d{4})-?(\d\d)-?(\d\d)", path.split("/")[2])
    return "".join(dated.groups()) if dated else ""


def _variants(data, side, warnings):
    original = data.get(side, "").strip()
    if not original:
        return []
    context = data.get("context", "").strip() if side == "question" else ""
    english = data.get("english_" + side, "").strip()
    if any(s and not _allowed(s) for s in (original, context, english)):
        warnings.append("Not searched.")
        return []
    if follow_up(original) or _fold(original) in {"وماذا بعد", "ماذا بعد", "تابع", "что дальше"}:
        if not context:
            warnings.append("Not searched. Follow-up context required.")
            return []
        variants = [original + " " + context, english]
    else:
        variants = [original, context, english]
    # The index embeds only the first QUERY characters. Preserve the final request and
    # isolate substantial clauses, without turning a long input into unlimited lookups.
    sentences = {}
    for text in filter(None, variants):
        parts = [text[:QUERY]]
        if len(text) > QUERY:
            parts.extend((text[-QUERY:], text[-500:]))
        clauses = [s for s in re.split(r"[?!;\n]+|\.\s+", text) if len(s.split()) >= 4]
        if len(clauses) > 1:
            parts.extend((clauses[0][:QUERY], clauses[-1][-QUERY:]))
        for part in parts:
            if _allowed(part):
                sentences.setdefault(part.strip().casefold(), part.strip())
    return list(sentences.values())


class Reports:
    """Job reports beside the canonical records: found by a paragraph, or by a name only one report folder carries."""

    def __init__(self, canonical):
        self.canonical = canonical
        self.passages = Passages()
        self.named = defaultdict(set)
        self.complete = True

    def add(self, path, text):
        number, heading = next(((n, line) for n, line in enumerate(text.split("\n"), 1)
                                if line.startswith("#")), (1, ""))
        for word in _words(path.split("/")[2] + " " + heading):
            self.named[word].add(f"{path}:{number}")
        for line, passage in _passages(path, text):
            self.passages.add(f"{path}:{line}", passage)

    def rank(self, sentences, deadline):
        """Scores by pointer, or None when the reports' own time ran out."""
        scores = Counter()
        size = len(self.canonical.items) + len(self.passages.items) + 1
        for sentence in sentences:
            if time.monotonic() >= deadline:
                return None
            scores |= self.passages.rank([sentence])
            for word in set(_words(sentence)):
                # One word is enough only when it names a single report and is rare in
                # all the indexed text: "review" or a date must not call a report up.
                seen = sum(len(index.postings.get(word, ())) for index in (self.canonical, self.passages))
                pointers = self.named.get(word, ())
                folders = {pointer.rsplit("/", 1)[0] for pointer in pointers}
                if len(folders) == 1 and math.log(size / max(seen, 1)) >= REPORT_RARE * math.log(size):
                    scores |= dict.fromkeys(pointers, REPORT_NAMED)
        return scores


GIT_ERRORS = (OSError, ValueError, subprocess.SubprocessError)


def _git_warning(error):
    if isinstance(error, (subprocess.TimeoutExpired, TimeoutError)):
        return "Git read timed out."
    return "Committed records unavailable."


def _code_files(root, revision):
    listing = memory._git(root, "ls-tree", "-rzl", revision.decode(), "--", "foundation/", "tools/scripts/ops/")
    selected = {}
    for entry in listing.split(b"\0"):
        if entry.startswith((b"100644 blob ", b"100755 blob ")):
            meta, name = entry.split(b"\t", 1)
            path = name.decode("utf-8", "replace")
            oid, size = meta.split()[-2:]
            if CODE.fullmatch(path) and int(size) <= 512_000 and _allowed(path):
                selected[path] = oid
    return selected


@lru_cache(maxsize=1)
def _snapshot(root, revision):
    # Only the canonical records may leave nothing searched: the reports are read in their own batch below.
    records = memory._records(root, apart=_report)
    files, _, texts = records
    if memory._git(root, "rev-parse", "HEAD").strip() != revision:
        raise ValueError("HEAD moved")
    selected = {p: oid for p, oid in files.items() if DETAIL.fullmatch(p) or DIRECTIVE.fullmatch(p)
                or SPEC.fullmatch(p) or p in FOUNDATION or p == LEDGER}
    warnings = []
    try:
        selected.update(_code_files(root, revision))
    except GIT_ERRORS as error:
        warnings.append(_git_warning(error) + " Code search incomplete.")
    # Job reports are a separate index so that they never change how the canonical records rank.
    found = sorted(filter(_report, files), key=lambda p: (_report_date(p), p), reverse=True)
    reports = {p: files[p] for p in found[:REPORT_FILES]}
    # Keep the canonical records and other groups usable if one batch times out.
    extra, blobs = {}, selected | reports
    batches = [(folder, [p for p in selected if p.startswith(folder)]) for folder in FOLDERS]
    for label, names in (*batches, ("job reports", list(reports))):
        names = [p for p in names if p not in texts]
        if names:
            try:
                # Every blob here was listed under the cap, but for a report listed without a size.
                extra.update(memory._read(root, blobs, names, most=memory.RECORD_MOST))
            except GIT_ERRORS as error:
                warnings.append(_git_warning(error) + " Search incomplete in " + label)
    sources, owners = Passages(markdown=True), Passages()
    detail_lines = {}
    for path in selected:
        text = texts.get(path) or extra.get(path, "")
        if detail := DETAIL.fullmatch(path):
            if text.strip():
                detail_lines[detail[1]] = path + ":1"
        for line, passage in _passages(path, text):
            sources.add(f"{path}:{line}", passage)
    report_sources = Reports(sources)
    report_sources.complete = len(found) <= REPORT_FILES
    indexed = 0
    for path in reports:  # newest first
        text = texts.get(path) or extra.get(path, "")
        indexed += len(text.encode())
        if indexed > REPORT_BYTES:
            report_sources.complete = False
            break
        if text.strip():
            report_sources.add(path, text)
    by_address, lines = {}, {}
    for number, line in enumerate(texts.get(BOARD, "").split("\n"), 1):
        if match := ROW.match(line):
            lines.setdefault(match[1], f"{BOARD}:{number}")
    for owner, text in owner_texts(texts).items():
        owners.add(owner, text)
        if ":" in owner:
            lines[owner] = WISHES + ":" + owner.split(":")[1]
        for pointer in address(owner, files):
            by_address[pointer] = owner
    return records, sources, report_sources, owners, by_address, lines, detail_lines, warnings


def _add_varied(result, ranked, most):
    """Surface several kinds of evidence before repeating a popular file."""
    used = Counter()
    for pointer, _ in ranked.most_common():
        if len(result) >= most:
            break
        path = pointer.rsplit(":", 1)[0]
        if used[path] < 2 and pointer not in result:
            result.append(pointer)
            used[path] += 1


def _search(root, snapshot, sentences, deadline):
    records, sources, _, owners, by_address, lines, details, missing = snapshot
    scores = Counter()
    warnings = missing.copy()
    # Keep the existing proposal threshold for the original. Additional
    # translations and split clauses get a higher bar and share its deadline.
    for group, mode in ((sentences[:1], PROPOSAL), (sentences[1:], SUPPLEMENT)):
        if not group:
            continue
        remaining = deadline - time.monotonic()
        if remaining <= 0:
            matches, reason = [], "timed out"
        else:
            # owners_only: a report fault must not reach the owner index when this search rebuilds it.
            matches, reason = memory._owners(root, records, group,
                                             mode._replace(seconds=remaining, owners_only=True))
        if reason:
            if re.search(r"out of time|timed? out|timeout|in time|did not answer within", reason, re.I):
                warning = "Local owner search timed out."
            elif reason.startswith("incomplete"):
                warning = "Local owner search incomplete."
            else:
                warning = "Local owner search unavailable."
            if warning not in warnings:
                warnings.append(warning)
        for hits in matches:
            # A board address and its detail file represent one vote.
            unique = dict.fromkeys(by_address[p] for p in hits if p in by_address)
            for rank, owner in enumerate(unique):
                scores[owner] += 1 / (1 + .6 * rank)
    literal = owners.rank(sentences)
    for rank, (owner, weight) in enumerate(literal.most_common(10)):
        if weight >= 5:
            scores[owner] += min(1.2, weight / 12) / (1 + .5 * rank)
    pointers = sources.rank(sentences)
    known = set(by_address.values())
    promoted = set()
    for pointer, weight in pointers.most_common(5):
        row = DETAIL.fullmatch(pointer.rsplit(":", 1)[0])
        if row and row[1] in known - promoted and weight >= 14:
            scores[row[1]] += min(1.1, weight / 25)
            promoted.add(row[1])
    for sentence in sentences:
        for code, suffix in re.findall(r"\b([bc]\d{1,4})\b(?: (bis)\b)?", memory._query(sentence)):
            owner = code.upper() + ("-" + suffix if suffix else "")
            if owner in known:
                scores[owner] += 10
    ranked = [owner for owner, _ in scores.most_common(10)]
    result = []
    for owner in ranked[:3]:
        result.append(lines[owner])
        if owner in details:
            result.append(details[owner])
    _add_varied(result, pointers, 18)
    return {"owners": ranked, "sources": result, "warnings": warnings}


def _add_reports(part, reports, sentences, deadline):
    """Append report pointers after a side's canonical result, or say why they are missing."""
    ranked = reports.rank(sentences, deadline)
    if ranked is None:
        part["warnings"].append("Job reports not searched: out of time.")
        return
    _add_varied(part["sources"], ranked, len(part["sources"]) + REPORT_MOST)
    if not reports.complete:
        part["warnings"].append("Search incomplete in job reports: only the newest are indexed.")


def recall(data, root: Path):
    _validate(data)
    result = {k: {"owners": [], "sources": [], "warnings": []} for k in SIDES}
    variants = {k: _variants(data, k, result[k]["warnings"]) for k in SIDES}
    if not any(variants.values()):
        return result
    try:
        snapshot = _snapshot(root, memory._git(root, "rev-parse", "HEAD").strip())
    except GIT_ERRORS as error:
        for side in SIDES:
            if variants[side]:
                result[side]["warnings"].append(_git_warning(error) + " Not searched.")
        return result
    if snapshot[-1]:
        _snapshot.cache_clear()  # retry missing groups on the next request
    deadline = time.monotonic() + PROPOSAL.seconds
    for side in SIDES:
        if variants[side]:
            result[side] = _search(root, snapshot, variants[side], deadline)
    # Reports wait until both sides have their canonical result, and never spend its deadline.
    allowance = time.monotonic() + REPORT_SECONDS
    for side in SIDES:
        if variants[side]:
            _add_reports(result[side], snapshot[2], variants[side], allowance)
    return result


def main():
    try:
        raw = sys.stdin.buffer.read(512_001)
        if len(sys.argv) != 1 or len(raw) > 512_000:
            raise ValueError
        data = json.loads(raw.decode("utf-8"))
        root = Path.cwd()
        if not (root / ".git").exists():
            root = Path(__file__).resolve().parents[3]
        print(json.dumps(recall(data, root)))
    except (ValueError, RecursionError):
        print("Expected a JSON object with a question or proposal.", file=sys.stderr)
        return 2
    return 0


if __name__ == "__main__":
    sys.exit(main())
