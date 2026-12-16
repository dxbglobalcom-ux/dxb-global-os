import random, slice as S
from slice import walk, summary
from desks import desk

# Proposed correction: M is summed over spec, brief, decision, plan, handover and check_note behind the row;
# "always" (headline whatever the room) stays with the four sections only.
S_FOUR_ORIG = S.FOUR
def walk_fixed(rows, B):
    S.FOUR = ("spec", "brief", "decision", "plan", "handover", "check_note")
    try:
        # the 'always' branch must stay with the four: re-implement that one line
        rows = sorted(rows, key=lambda r: S.ORDER.index(r.section))
        A = B - 600; half = A // 2
        hs = [r.h() for r in rows]; prot = [r.section in S.FOUR for r in rows]
        four = [r.section in S_FOUR_ORIG for r in rows]
        n = len(rows); sufH = [0]*(n+1); sufM = [0]*(n+1)
        for i in range(n-1, -1, -1):
            sufH[i] = sufH[i+1] + hs[i]; sufM[i] = sufM[i+1] + (hs[i] if prot[i] else 0)
        used = 0; out = []; lost = {}
        for i, r in enumerate(rows):
            h = hs[i]; M, H = sufM[i+1], sufH[i+1]
            b = r.body if (not r.missing and r.body > 0 and r.handable) else 0
            if b > 0 and used + h + b + max(M, min(H, half)) <= A:
                used += h + b; out.append((r, "body"))
            elif four[i] or used + h <= A:
                used += h; out.append((r, "headline"))
            else:
                out.append((r, "left_out")); lost[r.section] = lost.get(r.section, 0) + 1
        return {"A": A, "used": used, "total": used + 80*len(lost), "rows": out, "lost": lost}
    finally:
        S.FOUR = S_FOUR_ORIG

def present(res, sec):
    return sum(1 for r, st in res["rows"] if r.section == sec and st != "left_out")

base = dict(decisions=((200, 1000),) * 40, plan=(200, 16000), handover=(200, 8000),
            checks=((200, 4000),) * 25, inputs=tuple((200, 200, 300, 8000, True, None) for _ in range(20)),
            own=(200, 2000), notes=((200, 4000),) * 50,
            results=tuple(((200, 2000) if i % 2 == 0 else None) for i in range(500)))
worst = None
for B in (20000, 24000, 60000, 400000):
    for nd in (0, 8, 15, 33, 40):
        for sb in range(1, 8001, 400):
            for bb in (1, 1000, 3140, 8000, 20000, 64000, 100000):
                p = dict(base, decisions=((200, 1000),) * nd, spec=(200, sb), brief=(200, bb))
                res = walk_fixed(desk(**p), B)
                ok = (res["total"] <= B and present(res, "handover") == 1 and present(res, "check_note") == 25
                      and all(present(res, k) == c for k, c in (("spec", 1), ("brief", 1), ("decision", nd), ("plan", 1))))
                if not ok:
                    worst = (B, nd, sb, bb, res["total"], present(res, "handover"), present(res, "check_note"))
print("corrected walk, adversarial grid: first failure =", worst)
rng = random.Random(7); fails = 0
for _ in range(3000):
    nd = rng.randint(0, 40); nc = rng.randint(0, 25)
    p = dict(spec=(rng.randint(1, 200), rng.randint(1, 8000)), brief=(rng.randint(1, 200), rng.choice([10, 3000, 64000, 200000])),
             decisions=tuple((rng.randint(1, 200), rng.randint(0, 1000)) for _ in range(nd)),
             plan=(rng.randint(1, 200), rng.randint(1, 16000)), handover=(rng.randint(1, 200), rng.randint(0, 8000)),
             checks=tuple((rng.randint(1, 200), rng.randint(0, 4000)) for _ in range(nc)),
             inputs=(), own=None, notes=tuple((200, 4000) for _ in range(rng.choice([0, 50]))),
             results=tuple((200, 2000) for _ in range(rng.choice([0, 500]))))
    for B in (20000, 20001, 24000, 60000, 400000):
        res = walk_fixed(desk(**p), B)
        if res["total"] > B or present(res, "handover") != 1 or present(res, "check_note") != nc:
            fails += 1
print("corrected walk, 3000 random desks x 5 budgets: failures =", fails, "; bound 69*280 =", 69*280)
