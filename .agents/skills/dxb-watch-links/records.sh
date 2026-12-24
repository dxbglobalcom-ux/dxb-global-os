#!/usr/bin/env bash
# records.sh <job-dir> <id> '<word|word|phrase…>'  — what the holding already holds on a subject, in ONE call.
#   The pattern is an extended regular expression, matched without regard to case: give the subject's own
#   names and three to six words that a record about it would use, e.g. 'skill.?loop|autoresearch|keep-if-better|blind judge'.
#   It looks in the places a link is judged against (SKILL.md §3) and prints where each match stands:
#     1 his rulings     — the wishes file (line and text) and the approvals ledger (entry id, date, his words)
#     2 the board       — every row whose line or row file matches (row id, the place, the text)
#     3 tools we have   — skills of the project, the machine and the shelf by name and description; library/STACK.md
#     4 our own trials  — work/jobs and earlier link reviews: files that match, most matches first
#   The full list is saved to <job-dir>/notes/<id>.records.txt. It FINDS; it does not judge. Read the decisive
#   passages at their place before telling. No match here is not proof of absence: say what was searched.
#   The backup of the earlier build is never searched (the holding is built from zero).
set -u
J="$1"; id="$2"; pat="$3"
R="/home/dxb/DxB Global OS"; out="$J/notes/$id.records.txt"; mkdir -p "$J/notes"
python3 -I - "$R" "$pat" "$out" <<'EOF'
import json, os, re, sys, pathlib
R, pat, out = pathlib.Path(sys.argv[1]), sys.argv[2], sys.argv[3]
rx = re.compile(pat, re.I)
buf = []
def say(s=""): buf.append(s)
def clip(s, n): s = " ".join(s.split()); return s if len(s) <= n else s[:n] + "…"
def around(text, n=260):
    m = rx.search(text)
    a = max(0, m.start() - 90); return clip(("…" if a else "") + text[a:a + n], n + 2)

say(f"RECORDS for /{pat}/i")
say("\n## 1. His rulings")
wishes = R / "ceo/00-CEO-WISHES.md"
hits = [(i, l) for i, l in enumerate(wishes.read_text(errors="replace").splitlines(), 1) if rx.search(l)]
say(f"ceo/00-CEO-WISHES.md — {len(hits)} lines")
for i, l in hits[:14]: say(f"  :{i}  {around(l)}")
if len(hits) > 14: say(f"  … {len(hits) - 14} more lines: " + ", ".join(str(i) for i, _ in hits[14:60]))
led = json.loads((R / "ceo/ceo-approvals.json").read_text())
lh = [(k, v) for k, v in led.items() if isinstance(v, dict) and (rx.search(k) or rx.search(json.dumps(v, ensure_ascii=False)))]
lh.sort(key=lambda kv: str(kv[1].get("date", "")), reverse=True)
say(f"ceo/ceo-approvals.json — {len(lh)} entries (newest first)")
for k, v in lh[:12]: say(f"  [{k}]  {around(json.dumps(v, ensure_ascii=False), 220)}")
if lh: say("  (an entry whole, his words and its conditions: bash $K/entry.sh <id> <id> …)")
if len(lh) > 12: say("  … more: " + ", ".join(k for k, _ in lh[12:40]))

say("\n## 2. The board")
board = R / "board/00-BOARD-OPEN-WORK.md"
rows = {}
for i, l in enumerate(board.read_text(errors="replace").splitlines(), 1):
    m = re.match(r"\|\s*([A-Z]\d+[A-Za-z-]*)\s*\|", l)
    if m and rx.search(l): rows.setdefault(m.group(1), []).append(f"board:{i}  {'CLOSED · ' if 'CLOSED' in l[:400] else ''}{around(l)}")
for p in sorted((R / "board/rows").glob("*.md")):
    ls = [(i, l) for i, l in enumerate(p.read_text(errors="replace").splitlines(), 1) if rx.search(l)]
    for i, l in ls[:3]: rows.setdefault(p.stem, []).append(f"rows/{p.name}:{i}  {around(l)}")
    if len(ls) > 3: rows[p.stem].append(f"rows/{p.name}: {len(ls) - 3} more lines: " + ", ".join(str(i) for i, _ in ls[3:25]))
say(f"{len(rows)} rows match: " + " ".join(sorted(rows)))
for k in sorted(rows, key=lambda k: -len(rows[k]))[:14]:
    say(f"  {k}")
    for x in rows[k][:5]: say(f"    {x}")

say("\n## 3. Tools we already have")
def skills(base, label):
    base = pathlib.Path(base)
    if not base.is_dir(): return
    for s in sorted(base.iterdir()):
        f = s / "SKILL.md"
        if not f.is_file(): continue
        head = f.read_text(errors="replace")[:1500]
        desc = re.search(r"^description:\s*(.+)$", head, re.M)
        text = s.name + " " + (desc.group(1) if desc else "")
        body_hits = len(rx.findall(f.read_text(errors="replace")))
        if rx.search(text) or body_hits:
            say(f"  {label} {s.name} — {clip(desc.group(1) if desc else '', 170)}  [{body_hits} matches in its page: {f}]")
skills(R / ".claude/skills", "project skill")
skills(os.path.expanduser("~/.claude/skills"), "machine skill")
skills(os.path.expanduser("~/.local/share/dxb/skills"), "shelf")
stack = R / "library/STACK.md"
if stack.is_file():
    sh = [(i, l) for i, l in enumerate(stack.read_text(errors="replace").splitlines(), 1) if rx.search(l)]
    say(f"library/STACK.md — {len(sh)} lines")
    for i, l in sh[:8]: say(f"  :{i}  {around(l, 200)}")

say("\n## 4. Our own trials and earlier link reviews (files, most matches first)")
SKIP = {"node_modules", ".git", "yedek", "backup", "dl", "frames", "carousel", "transcripts"}
def scan(base, cap):
    found = []
    for root, dirs, files in os.walk(R / base):
        dirs[:] = [x for x in dirs if x not in SKIP]
        for f in files:
            if not f.endswith((".md", ".jsonl")): continue
            p = pathlib.Path(root) / f
            try:
                if p.stat().st_size > 1_500_000: continue
                t = p.read_text(errors="replace")
            except OSError:
                continue
            n = len(rx.findall(t))
            if n: found.append((n, p, t))
    found.sort(key=lambda x: -x[0])
    say(f"{base} — {len(found)} files")
    for n, p, t in found[:cap]:
        line = next((i for i, l in enumerate(t.splitlines(), 1) if rx.search(l)), 0)
        say(f"  {n:3d}× {p.relative_to(R)}:{line}  {around(t, 170)}")
    if len(found) > cap: say(f"  … {len(found) - cap} more files in the saved list")
    return found
a = scan("work/jobs", 12)
b = scan("library/watch-links", 10)
c = scan("library/rival-intel", 5)

text = "\n".join(buf)
pathlib.Path(out).write_text(text + "\n\n## Every matching file\n" + "\n".join(f"{n}× {p.relative_to(R)}" for n, p, _ in a + b + c) + "\n")
print(text)
print(f"\nSAVED {out}")
EOF
