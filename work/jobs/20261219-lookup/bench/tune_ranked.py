"""tune_ranked.py <candidate> [probes]: grid of threshold T (and margin D) over a candidate's ranked(sentence) scores. Training use only."""
import sys, numpy as np
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent / "cands"))
import importlib
c = importlib.import_module(sys.argv[1])
probes = sys.argv[2] if len(sys.argv) > 2 else "/tmp/dxb-lookup-train/train.tsv"
rows = [l.rstrip("\n").split("\t") for l in open(probes, encoding="utf-8") if l.strip()]
R = [c.ranked(r[0]) for r in rows]
def ev(T, D):
    d, n, g = np.zeros(3), np.zeros(3), 0
    for r, rk in zip(rows, R):
        out = [o for o, s in rk if s >= T and s >= rk[0][1] - D]
        if r[2] == "negative": g += not out
        else:
            e = {x.strip() for x in r[1].split("|")}; h = np.array([bool(e & set(out[:k])) for k in (1, 3, 5)])
            if r[2] == "direct": d += h
            else: n += h
    return d.astype(int), n.astype(int), g
print("no threshold", *ev(-9, 9)[:2])
tops = [rk[0][1] for rk in R]
res = []
for T in np.linspace(min(tops), max(tops), 80):
    for D in (0.02, 0.05, 0.1, 9):
        d, n, g = ev(T, D); res.append(((d[2] + n[2]) / 191 + g / 40, T, D, d, n, g))
res.sort(key=lambda x: -x[0])
for x in res[:4]: print(f"obj {x[0]:.3f} T {x[1]:.4f} D {x[2]}: direct {x[3]} indirect {x[4]} neg {x[5]}/40")
