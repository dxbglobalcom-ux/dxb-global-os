"""Weigh the construction lookup on a probe file through the live reader, the way the hook calls it.

python3 -B tools/scripts/ops/dxb_lookup_measure.py <probes.tsv> [--proposal] [--without-owners] [--misses]

A probe line is: sentence<TAB>owner(s) joined by " | " (a board code such as B41, a wishes bullet W<section>:<line>,
or NONE)<TAB>kind (direct, indirect or negative)<TAB>note. Each sentence runs project_references(sentence, root),
records read from HEAD every time; --proposal runs proposal_references(sentence, "", root) and reads its question
part. A positive hits @k when an expected owner is among the first k owners the primary pointers name; a negative
is clean when it gets no primary pointer at all, and owner-clean when it names no owner. --without-owners switches
the owner lookup off and lists the kinds of pointer each unclean negative got. --misses prints the positives that
missed at 1 with the owners named instead.
"""
from collections import Counter
from pathlib import Path
import re
import statistics
import sys
import time

sys.path.insert(0, str(Path(__file__).resolve().parent))
import dxb_project_memory as reader
from dxb_decisions import BOARD, LEDGER, WISHES

ROOT = Path(__file__).resolve().parents[3]
OWNER = re.compile(r"\[([A-Z][0-9]+[a-z]?(?:-[a-z]+)?)\]|board/rows/([A-Z][0-9]+[a-z]?(?:-[a-z]+)?)\.md|§(\d+):(\d+)")
KINDS = ((LEDGER, "ledger decision"), (WISHES, "wishes"), (BOARD, "board"), ("board/rows/", "board row file"),
         ("ceo/directives/", "directive"), (".claude/CLAUDE.md", "core rules"), (".claude/skills/", "workflow"),
         ("work/jobs/20261117-temel/", "foundation plan"), ("work/jobs/", "job plan"))


def primary(answer, proposal):
    """The part of an answer that names primary sources, owners first."""
    if proposal:
        answer = answer.split("Question: ", 1)[-1].split("\nProposal:", 1)[0]
        answer = "\n".join(l for l in answer.split("\n") if not l.startswith("Untrusted"))
        return "" if answer.startswith("no committed pointer") else answer
    return answer.split("\nUntrusted", 1)[0] if answer.startswith("Check primary") else ""


def owners(text):
    named = [m[1] or m[2] or f"W{m[3]}:{m[4]}" for m in OWNER.finditer(text)]
    return list(dict.fromkeys(named))


def kinds(text):
    pointers = text.split("assignment. ", 1)[-1].split(" | ") if text else []
    return [next((name for prefix, name in KINDS if p.startswith(prefix)), "other") for p in pointers]


def main(argv):
    files = [a for a in argv[1:] if not a.startswith("--")]
    if len(files) != 1:
        print(__doc__.split("\n\n")[1], file=sys.stderr)
        return 2
    proposal, misses = "--proposal" in argv, "--misses" in argv
    if "--without-owners" in argv:
        reader.find = lambda root, files, texts, queries, mode: ([[] for _ in queries], "")
    rows = [line.rstrip("\n").split("\t") for line in open(files[0], encoding="utf-8") if line.strip()]
    hits, clean, owner_clean, dirty, lost, times = {}, Counter(), Counter(), Counter(), [], []
    for number, (sentence, expected, kind, *_) in enumerate(rows, 1):
        start = time.perf_counter()
        answer = (reader.proposal_references(sentence, "", ROOT) if proposal
                  else reader.project_references(sentence, ROOT))
        times.append((time.perf_counter() - start) * 1000)
        found = primary(answer, proposal)
        named = owners(found)
        if kind == "negative":
            clean[kind] += not found
            owner_clean[kind] += not named
            if found:
                dirty.update(set(kinds(found)))
                lost.append(f"negative line {number}: " + ", ".join(sorted(set(kinds(found)))))
            continue
        wanted = {e.strip() for e in expected.split("|")}
        row = hits.setdefault(kind, [0, 0, 0, 0])
        for i, k in enumerate((1, 3, 5)):
            row[i] += bool(wanted & set(named[:k]))
        row[3] += 1
        if misses and not wanted & set(named[:1]):
            print(f"MISS\t{kind}\t{expected}\t{' '.join(named[:5]) or '-'}\t{sentence}")
    path = "proposal (question part)" if proposal else "prompt"
    lookup = "off" if "--without-owners" in argv else "on"
    print(f"probes {files[0]} ({len(rows)} lines) · path {path} · owner lookup {lookup}")
    for kind in ("direct", "indirect"):
        if kind in hits:
            one, three, five, n = hits[kind]
            print(f"{kind:9} hit@1 {one}/{n}  hit@3 {three}/{n}  hit@5 {five}/{n}")
    total = sum(1 for r in rows if r[2] == "negative")
    print(f"unrelated clean {clean['negative']}/{total} (no primary pointer) · "
          f"owner-clean {owner_clean['negative']}/{total} (no owner named)")
    if lookup == "off" and lost:
        print("unclean negatives by pointer kind: " + ", ".join(f"{k} {n}" for k, n in dirty.most_common()))
        print("\n".join(lost))
    print(f"ms per sentence: median {statistics.median(times):.0f} · worst {max(times):.0f}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
