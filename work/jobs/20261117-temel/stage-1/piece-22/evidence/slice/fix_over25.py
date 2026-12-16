import random
exec(open('/tmp/c-hand-p22/fix_test.py').read().split("base = dict(")[0])
rng = random.Random(11); bad = 0; minc = 99
for _ in range(2000):
    nd = rng.randint(0, 40); nc = rng.randint(26, 60)
    p = dict(spec=(200, rng.randint(1, 8000)), brief=(200, rng.choice([10, 3000, 64000])),
             decisions=tuple((200, rng.randint(0, 1000)) for _ in range(nd)), plan=(200, rng.randint(1, 16000)),
             handover=(200, rng.randint(0, 8000)), checks=tuple((200, 4000) for _ in range(nc)),
             inputs=(), own=None, notes=(), results=tuple((200, 2000) for _ in range(rng.choice([0, 500]))))
    for B in (20000, 24000):
        r = walk_fixed(desk(**p), B)
        four_ok = all(present(r, k) == c for k, c in (("spec", 1), ("brief", 1), ("decision", nd), ("plan", 1)))
        if r["total"] > B or not four_ok or present(r, "handover") != 1:
            bad += 1
        minc = min(minc, present(r, "check_note"))
print("corrected walk with 26-60 check notes, 2000 desks x 2 budgets: sum/four/handover failures =", bad,
      "; fewest check notes handed =", minc)
