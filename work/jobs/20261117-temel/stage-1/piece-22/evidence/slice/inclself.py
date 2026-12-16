from slice import walk
from desks import desk
def pres(res, sec):
    return sum(1 for r, st in res["rows"] if r.section == sec and st != "left_out")
base = dict(plan=(200, 16000), handover=(200, 8000), checks=((200, 4000),) * 5, inputs=(), own=None, notes=(), results=())
hit = None
for B in (20000, 24000):
    for nd in range(30, 41):
        for sb in range(1, 8001, 20):
            for bb in (1, 500, 1000, 2000, 3000, 3140, 4000, 5000, 64000):
                for db in (1000, 500):
                    p = dict(base, decisions=((200, db),) * nd, spec=(200, sb), brief=(200, bb))
                    r = walk(desk(**p), B, behind_includes_self=True)
                    if pres(r, "handover") == 0:
                        hit = (B, nd, sb, bb, db, r["used"], r["A"]); break
                if hit: break
            if hit: break
        if hit: break
    print("including-self reading, budget", B, ": handover OUT example (B, decisions, spec, brief, decision body, used, A) =", hit)
    hit = None
