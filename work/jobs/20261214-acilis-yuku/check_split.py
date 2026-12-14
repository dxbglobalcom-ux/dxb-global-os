#!/usr/bin/env python3
"""Verbatim-split check for the dxb-team3 door.

Splits the ORIGINAL SKILL.md (reference copy beside this script) into blocks:
paragraphs split on blank lines; inside a block, top-level list items
("- ", "N. ") one by one; tables row by row; the fenced flow diagram whole.

Asserts, for the new set (SKILL.md, plan.md, effort.md, hands.md, audit.md, close.md):
  1. every new file exists;
  2. every non-heading block appears verbatim exactly once in the whole new set,
     and in the file the lead's layout assigns it;
  3. every section heading `## N. ...` appears in SKILL.md exactly once, and
     besides that at most once, only in the appendix that holds the whole section;
  4. every CEO-OK marker id appears in the new set exactly as often as in the original;
  5. the blocks kept in SKILL.md appear there in their original order.
Prints the byte size of the old SKILL.md and of each new file.
Exit 0 = green, 1 = red.
"""
import os, subprocess
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ORIG = os.path.join(HERE, "SKILL.orig.md")
if not os.path.exists(ORIG):
    # the reference is the door as it stood before the split (Sol, 2026-12-14: the check must run from the repository alone)
    import subprocess
    _repo = subprocess.run(["git", "-C", HERE, "rev-parse", "--show-toplevel"], capture_output=True, text=True, check=True).stdout.strip()
    _txt = subprocess.run(["git", "-C", _repo, "show", "3264f369^:.claude/skills/dxb-team3/SKILL.md"], capture_output=True, text=True, check=True).stdout
    import tempfile
    ORIG = os.path.join(tempfile.mkdtemp(), "SKILL.orig.md")
    open(ORIG, "w").write(_txt)
DOOR = sys.argv[1] if len(sys.argv) > 1 else "/home/dxb/DxB Global OS/.claude/skills/dxb-team3"
NEW = ["SKILL.md", "plan.md", "effort.md", "hands.md", "audit.md", "close.md"]

# Destination by original line range (1-based, inclusive), from the lead's layout.
LAYOUT = [
    (1, 13, "SKILL.md"),      # front-matter, title, intro
    (15, 61, "SKILL.md"),     # §1 heading, flow, question, the plan
    (63, 92, "plan.md"),      # the plan's writer 1-5, Fable quota short
    (94, 100, "SKILL.md"),    # side study
    (102, 102, "SKILL.md"),   # §2 heading
    (104, 134, "effort.md"),  # §2 except Code
    (135, 143, "hands.md"),   # §2 Code bullet
    (145, 145, "SKILL.md"),   # §3 heading
    (147, 161, "hands.md"),   # seats table + design-eye line
    (163, 180, "SKILL.md"),   # lead is a manager, quota
    (182, 185, "hands.md"),   # same hand or fresh one
    (187, 199, "SKILL.md"),   # arrangement heading, table, after it
    (201, 222, "hands.md"),   # bullets under the arrangement
    (224, 224, "SKILL.md"),   # §4 heading
    (226, 263, "audit.md"),
    (265, 265, "SKILL.md"),   # §5 heading
    (267, 284, "audit.md"),
    (286, 286, "SKILL.md"),   # §6 heading
    (288, 310, "close.md"),
    (312, 335, "SKILL.md"),   # §7 whole
    (337, 337, "SKILL.md"),   # §8 heading
    (339, 362, "hands.md"),
]
# Headings of wholly moved sections may repeat once in their appendix.
HEADING_COPY = {224: "audit.md", 265: "audit.md", 286: "close.md", 337: "hands.md"}

ITEM = re.compile(r"^(- |\d+\. )")
MARKER = re.compile(r"<!-- CEO-OK: ([^ ]+) -->")


def at_lines(text, b):
    """Start offsets where block b stands as whole lines (not inside a longer line)."""
    pat = re.compile(r"(?:^|(?<=\n))" + re.escape(b) + r"(?=\n|$)")
    return [m.start() for m in pat.finditer(text)]


def dest(lineno):
    for a, b, f in LAYOUT:
        if a <= lineno <= b:
            return f
    return None


def blocks(text):
    """Yield (first_line_no, block_text)."""
    lines = text.split("\n")
    out, cur, start = [], [], None
    for i, ln in enumerate(lines, 1):
        if ln.strip() == "":
            if cur:
                out.append((start, cur))
            cur, start = [], None
        else:
            if not cur:
                start = i
            cur.append(ln)
    if cur:
        out.append((start, cur))
    res = []
    for start, blk in out:
        if blk[0].startswith("```") or blk[0] == "---":
            res.append((start, "\n".join(blk)))
            continue
        if all(l.startswith("|") for l in blk):
            for k, l in enumerate(blk):
                res.append((start + k, l))
            continue
        # split top-level list items (a lead-in line before the first item stays its own piece)
        piece, pstart = [], start
        for k, l in enumerate(blk):
            if ITEM.match(l) and piece:
                res.append((pstart, "\n".join(piece)))
                piece, pstart = [], start + k
            piece.append(l)
        res.append((pstart, "\n".join(piece)))
    return res


def main():
    orig = open(ORIG, encoding="utf-8").read()
    red = []
    texts = {}
    for f in NEW:
        p = os.path.join(DOOR, f)
        if not os.path.exists(p):
            red.append(f"MISSING {f}")
            texts[f] = ""
        else:
            texts[f] = open(p, encoding="utf-8").read()

    blks = blocks(orig)
    n_ok = 0
    for ln, b in blks:
        want = dest(ln)
        if want is None:
            red.append(f"line {ln}: block outside the layout: {b[:60]!r}")
            continue
        counts = {f: len(at_lines(texts[f], b)) for f in NEW}
        total = sum(counts.values())
        where = {f: c for f, c in counts.items() if c}
        if ln in HEADING_COPY:
            extra = HEADING_COPY[ln]
            ok = counts["SKILL.md"] == 1 and counts[extra] <= 1 and total == 1 + counts[extra]
        else:
            ok = total == 1 and counts[want] == 1
        if ok:
            n_ok += 1
        else:
            red.append(f"line {ln} -> want {want}, found {where or 'nowhere'}: {b[:70]!r}")

    om = {}
    for m in MARKER.findall(orig):
        om[m] = om.get(m, 0) + 1
    nm = {}
    for f in NEW:
        for m in MARKER.findall(texts[f]):
            nm[m] = nm.get(m, 0) + 1
    for m in sorted(set(om) | set(nm)):
        if om.get(m, 0) != nm.get(m, 0):
            red.append(f"marker {m}: original {om.get(m, 0)}, new set {nm.get(m, 0)}")

    # order of core blocks
    core = [b for ln, b in blks if dest(ln) == "SKILL.md"]
    last = -1
    for b in core:
        later = [p for p in at_lines(texts["SKILL.md"], b) if p > last]
        if not later:
            if at_lines(texts["SKILL.md"], b):
                red.append(f"core order broken at: {b[:60]!r}")
            continue
        last = later[0]

    print(f"blocks in original: {len(blks)}; placed verbatim as laid out: {n_ok}")
    print(f"CEO-OK marker ids: {len(om)} distinct, {sum(om.values())} occurrences in original; "
          f"{sum(nm.values())} in new set")
    print(f"old SKILL.md: {os.path.getsize(ORIG)} bytes")
    tot = 0
    for f in NEW:
        p = os.path.join(DOOR, f)
        s = os.path.getsize(p) if os.path.exists(p) else 0
        tot += s
        print(f"new {f}: {s} bytes" if os.path.exists(p) else f"new {f}: missing")
    print(f"new set total: {tot} bytes")
    if red:
        print(f"RED — {len(red)} failure(s):")
        for r in red[:40]:
            print("  " + r)
        if len(red) > 40:
            print(f"  … {len(red) - 40} more")
        return 1
    print("GREEN")
    return 0


if __name__ == "__main__":
    rc = main()
    # Sol, 2026-12-14: a single sentence copied into a second file passed the block check. Every sentence of the
    # original (60 characters or more) must occur in the new set exactly as often as in the original.
    import re, glob
    _orig = open(ORIG).read()
    _door = DOOR if len(sys.argv) > 1 else os.path.join(
        subprocess.run(["git", "-C", HERE, "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip(),
        ".claude/skills/dxb-team3")
    _new = "\n".join(open(os.path.join(_door, f)).read() for f in ("SKILL.md", "plan.md", "effort.md", "hands.md", "audit.md", "close.md"))
    _flat = lambda t: re.sub(r"\s+", " ", t)
    _o, _n = _flat(_orig), _flat(_new)
    _bad = 0
    # sentences are taken paragraph by paragraph, headings left out: a heading stays in the core while its body moves
    _paras = [_flat("\n".join(l for l in para.split("\n") if not l.startswith("#"))) for para in _orig.split("\n\n")]
    for _sent in set(x.strip() for para in _paras for x in re.split(r"(?<=[.:;]) ", para) if len(x.strip()) >= 60):
        if _n.count(_sent) != _o.count(_sent):
            _bad += 1
            print("SENTENCE COUNT DIFFERS:", _o.count(_sent), "->", _n.count(_sent), "|", _sent[:90])
    print("sentence check:", "GREEN" if not _bad else f"RED ({_bad})")
    sys.exit(rc or (1 if _bad else 0))
