"""Training-only tuning: tune.py <model> <variant> [probes] — owner scores = max cosine over the owner's vectors.
Prints rank quality without any threshold, then a grid of (threshold T, margin D) operating points."""
import sys, numpy as np
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import emb
name, variant = sys.argv[1], sys.argv[2]
probes = sys.argv[3] if len(sys.argv) > 3 else "/tmp/dxb-lookup-train/train.tsv"
rows = [l.rstrip("\n").split("\t") for l in open(probes, encoding="utf-8") if l.strip()]
cache = Path(__file__).parent / "index" / f"q-{name}-{Path(probes).stem}.npy"
if cache.exists(): Q = np.load(cache)
else: Q = emb.query(name, [r[0] for r in rows]); np.save(cache, Q)
M, ids, _ = emb.load(name, variant)
owners = sorted(set(ids), key=ids.index); col = {o: i for i, o in enumerate(owners)}
S = Q @ M.T
OS = np.full((len(rows), len(owners)), -1.0)
for j, o in enumerate(ids): OS[:, col[o]] = np.maximum(OS[:, col[o]], S[:, j])
order = np.argsort(-OS, axis=1)
def evaluate(T, D):
    st = {}
    for i, (s, exp, kind, *_) in enumerate(rows):
        top = OS[i, order[i, 0]]
        out = [owners[k] for k in order[i, :5] if OS[i, k] >= T and OS[i, k] >= top - D]
        if kind == "negative": st.setdefault("neg", []).append(not out)
        else:
            e = {x.strip() for x in exp.split("|")}
            st.setdefault(kind, []).append([bool(e & set(out[:k])) for k in (1, 3, 5)])
    d = np.array(st["direct"]).sum(0); n = np.array(st["indirect"]).sum(0); g = sum(st["neg"])
    return d, n, g, len(st["direct"]), len(st["indirect"]), len(st["neg"])
d, n, g, nd, ni, ng = evaluate(-9, 9)
print(f"{name}-{variant} no threshold: direct {d}/{nd} indirect {n}/{ni}")
pos = [OS[i, order[i,0]] for i,r in enumerate(rows) if r[2] != "negative"]; neg = [OS[i, order[i,0]] for i,r in enumerate(rows) if r[2] == "negative"]
print(f"top1 score  positives median {np.median(pos):.3f}  negatives median {np.median(neg):.3f} max {max(neg):.3f}")
best = []
lo, hi = np.percentile(OS.max(1), 2), np.percentile(OS.max(1), 98)
for T in np.linspace(lo, hi, 60):
    for D in (0.02, 0.04, 0.06, 0.1, 9):
        d, n, g, *_ = evaluate(T, D)
        obj = (d[2] + n[2]) / (nd + ni) + g / ng      # recall@5 of owners + share of negatives left clean, equal weight
        best.append((obj, T, D, d, n, g))
best.sort(key=lambda x: -x[0])
for obj, T, D, d, n, g in best[:5]:
    print(f"obj {obj:.3f} T {T:.4f} D {D}: direct {d}/{nd} indirect {n}/{ni} neg clean {g}/{ng}")
# the point that keeps negatives >= 36/40 clean (90%), best recall
ok = [b for b in best if b[5] >= 0.9 * ng]
if ok:
    obj, T, D, d, n, g = max(ok, key=lambda x: (x[3][2] + x[4][2], x[0]))
    print(f"@neg>=90%  T {T:.4f} D {D}: direct {d}/{nd} indirect {n}/{ni} neg clean {g}/{ng}")
