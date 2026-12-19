"""Fusion of two embedding models' owner scores (sum of per-model scores standardised by the owner-score spread of each query). Train only."""
import sys, numpy as np
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent)); import emb
rows = [l.rstrip("\n").split("\t") for l in open("/tmp/dxb-lookup-train/train.tsv", encoding="utf-8") if l.strip()]
def owner_scores(name, variant):
    Q = np.load(Path(__file__).parent / "index" / f"q-{name}-train.npy"); M, ids, _ = emb.load(name, variant)
    owners = sorted(set(ids)); col = np.array([owners.index(i) for i in ids]); S = Q @ M.T
    OS = np.full((len(rows), len(owners)), -1.0)
    for j in range(len(ids)): OS[:, col[j]] = np.maximum(OS[:, col[j]], S[:, j])
    return owners, OS
specs = [s.split(":") for s in sys.argv[1:]] or [["gemma", "line"], ["bge", "line"]]
mats = [owner_scores(*s) for s in specs]; owners = mats[0][0]
for mode in ("raw", "z"):
    F = sum(((OS - OS.mean(1, keepdims=True)) / OS.std(1, keepdims=True)) if mode == "z" else OS for _, OS in mats)
    order = np.argsort(-F, 1)
    def ev(T, D):
        d, n, g = np.zeros(3), np.zeros(3), 0
        for i, r in enumerate(rows):
            top = F[i, order[i, 0]]; out = [owners[k] for k in order[i, :5] if F[i, k] >= T and F[i, k] >= top - D]
            if r[2] == "negative": g += not out
            else:
                e = {x.strip() for x in r[1].split("|")}; h = np.array([bool(e & set(out[:k])) for k in (1, 3, 5)])
                if r[2] == "direct": d += h
                else: n += h
        return d.astype(int), n.astype(int), g
    print(mode, "no threshold", *ev(-1e9, 1e9)[:2])
    tops = F.max(1); res = []
    for T in np.linspace(np.percentile(tops, 2), np.percentile(tops, 98), 80):
        for D in [x * (tops.std()) for x in (0.1, 0.25, 0.5, 1, 100)]:
            d, n, g = ev(T, D); res.append(((d[2] + n[2]) / 191 + g / 40, T, D, d, n, g))
    res.sort(key=lambda x: -x[0])
    for x in res[:3]: print(f"  obj {x[0]:.3f} T {x[1]:.4f} D {x[2]:.4f}: direct {x[3]} indirect {x[4]} neg {x[5]}/40")
