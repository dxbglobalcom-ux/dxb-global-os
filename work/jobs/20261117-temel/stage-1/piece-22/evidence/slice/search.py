import random
from slice import walk, summary
from desks import desk

LIM = {"spec": 8000, "decision": 1000, "plan": 16000, "handover": 8000, "check_note": 4000,
       "note": 4000, "own_result": 2000, "result": 2000, "open_item": 1000}

def rnd_desk(rng):
    hl = lambda: rng.choice([1, 20, 60, 120, 200])
    nd = rng.choice([0, 1, 3, 5, 10, 20, 30, 40])
    nc = rng.choice([0, 1, 2, 5, 10, 20, 25])
    p = dict(
        spec=(hl(), rng.randint(1, LIM["spec"])),
        brief=(hl(), rng.choice([50, 500, 3000, 20000, 64000, 100000])),
        decisions=tuple((hl(), rng.choice([0, rng.randint(1, 1000)])) for _ in range(nd)),
        plan=(hl(), rng.randint(1, LIM["plan"])) if rng.random() < 0.9 else None,
        handover=(hl(), rng.randint(0, LIM["handover"])),
        checks=tuple((hl(), rng.randint(0, 4000)) for _ in range(nc)),
        inputs=tuple((hl(), rng.choice([0, 200]), rng.randint(1, 300), rng.randint(0, 8000), True, None)
                     for _ in range(rng.choice([0, 3, 20]))),
        own=(hl(), rng.randint(0, 2000)) if rng.random() < 0.5 else None,
        notes=tuple((hl(), rng.randint(0, 4000)) for _ in range(rng.choice([0, 5, 50]))),
        results=tuple((hl(), rng.randint(0, 2000)) if rng.random() < 0.7 else None
                      for _ in range(rng.choice([0, 3, 50, 500]))),
    )
    return p, nc

def check(p, nc, budgets=(20000, 24000, 60000, 400000)):
    bad = []
    rows = desk(**p)
    for B in budgets:
        res = walk(rows, B)
        s = summary(res)
        if res["total"] > B:
            bad.append((B, "sum over budget", res["total"]))
        four_out = sum(s.get(k, {}).get("left_out", 0) for k in ("spec", "brief", "decision", "plan"))
        if four_out:
            bad.append((B, "four dropped", four_out))
        ho = s.get("handover", {"left_out": 0})
        if ho["left_out"]:
            bad.append((B, "handover OUT", 1))
        cn = s.get("check_note", {"left_out": 0})
        if nc <= 25 and cn["left_out"]:
            bad.append((B, "check notes OUT", cn["left_out"]))
        if len(res["lost"]) > 7:
            bad.append((B, "more than 7 left-out rows", len(res["lost"])))
    return bad

rng = random.Random(22)
counts = {}
examples = {}
N = 4000
for _ in range(N):
    p, nc = rnd_desk(rng)
    for B, what, val in check(p, nc):
        k = (B, what)
        counts[k] = counts.get(k, 0) + 1
        examples.setdefault(k, (p, nc, val))
print(f"random desks: {N}")
for k in sorted(counts):
    print("  BREAK", k, "in", counts[k], "desks")
for k in ("sum over budget", "four dropped", "more than 7 left-out rows"):
    if not any(w == k for (_, w) in counts):
        print("  held in every desk:", k)

# smallest breaking example for the handover itself
best = None
for k, (p, nc, val) in examples.items():
    if k[1] == "handover OUT":
        size = len(p["decisions"])
        if best is None or size < best[0]:
            best = (size, k, p)
if best:
    size, k, p = best
    print("handover OUT example: budget", k[0], "decisions", size,
          "spec", p["spec"], "brief", p["brief"], "plan", p["plan"],
          "dec headline/body sample", p["decisions"][:2])
