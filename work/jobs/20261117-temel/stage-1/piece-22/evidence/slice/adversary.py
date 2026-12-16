from slice import walk, summary
from desks import desk

def state(p, B):
    res = walk(desk(**p), B)
    s = summary(res)
    ho = s.get("handover", {})
    cn = s.get("check_note", {})
    return res, ("in" if ho.get("body", 0) + ho.get("headline", 0) else "OUT"), cn.get("body", 0) + cn.get("headline", 0)

base = dict(decisions=((200, 1000),) * 40, plan=(200, 16000), handover=(200, 8000),
            checks=((200, 4000),) * 5, inputs=(), own=None, notes=(), results=())

print("1) The handover itself, at 20,000: spec body 7,360, everything else of the contract's largest form")
p = dict(base, spec=(200, 7360), brief=(200, 64000))
res, ho, cn = state(p, 20000)
print("   used", res["used"], "of A", res["A"], "| handover", ho, "| check notes in", cn, "of 5 | total", res["total"])

print("2) The handover at 24,000: spec 8,000, a brief of 3,140 characters, 40 decisions")
p = dict(base, spec=(200, 8000), brief=(200, 3140))
res, ho, cn = state(p, 24000)
print("   used", res["used"], "of A", res["A"], "| handover", ho, "| check notes in", cn, "of 5 | total", res["total"])

print("3) Fewest decisions in force for which some legal spec/brief body length leaves out the handover or a check note")
for B in (20000, 24000, 60000, 400000):
    first_ho = first_cn = None
    for nd in range(0, 41):
        found_ho = found_cn = False
        for sb in list(range(1, 8001, 160)) + [8000]:
            for bb in (1, 500, 1000, 2000, 3140, 5000, 8000, 12000, 20000, 40000, 64000, 100000, 150000):
                p = dict(base, decisions=((200, 1000),) * nd, spec=(200, sb), brief=(200, bb),
                         checks=((200, 4000),) * 25)
                res, ho, cn = state(p, B)
                if ho == "OUT" and not found_ho:
                    found_ho = (sb, bb)
                if cn < 25 and not found_cn:
                    found_cn = (sb, bb, cn)
        if found_ho and first_ho is None:
            first_ho = (nd, found_ho)
        if found_cn and first_cn is None:
            first_cn = (nd, found_cn)
        if first_ho and first_cn:
            break
    print(f"   budget {B:6}: handover first OUT with {first_ho[0] if first_ho else '-'} decisions "
          f"(spec,brief)={first_ho[1] if first_ho else '-'}; a check note (of 25) first OUT with "
          f"{first_cn[0] if first_cn else '-'} decisions (spec,brief,notes in)={first_cn[1] if first_cn else '-'}")
