"""Score the lookup on a probe file: score.py <probes.tsv> [--misses]. Runs the working tree's reader in-process."""
import re, sys, time, collections
from pathlib import Path
ROOT = Path("/home/dxb/DxB Global OS")
sys.path.insert(0, str(ROOT / "tools/scripts/ops"))
import dxb_project_memory as pm
rows = [l.rstrip("\n").split("\t") for l in open(sys.argv[1], encoding="utf-8") if l.strip()]
records = pm._records(ROOT)
stat = collections.Counter(); misses = []; slow = 0.0
for sentence, expected, kind, *_ in rows:
    t = time.perf_counter()
    out = pm.project_references(sentence, ROOT, records=records, advice=False)
    slow = max(slow, time.perf_counter() - t)
    primary = out.split("\nUntrusted")[0] if out.startswith("Check primary") else ""
    if kind == "negative":
        good = not primary
    else:
        good = False
        for owner in (e.strip() for e in expected.split("|")):
            if m := re.fullmatch(r"W(\d+):(\d+)", owner):
                good |= f"§{m[1]}:{m[2]}" in primary
                stat[kind + ":section"] += f"§{m[1]}:" in primary and not good
            else:
                good |= f"[{owner}]" in primary or f"board/rows/{owner}.md" in primary
    stat[kind + ":n"] += 1; stat[kind + ":ok"] += good
    if not good: misses.append((kind, expected, sentence, " ".join(re.findall(r"\[[^\]]{1,40}\]|§\d+:\d+|rows/\w+", primary))[:120]))
for kind in ("direct", "indirect", "negative"):
    print(f"{kind}: {stat[kind+':ok']} of {stat[kind+':n']}" + (f" (+{stat[kind+':section']} right section, other line)" if stat[kind+':section'] else ""))
print(f"slowest lookup {slow*1000:.0f} ms")
if "--misses" in sys.argv:
    for m in misses: print("MISS", *m, sep="\t")
