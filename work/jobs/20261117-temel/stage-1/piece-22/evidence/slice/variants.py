from slice import walk, summary
from desks import desk
def pres(res, sec):
    return sum(1 for r, st in res["rows"] if r.section == sec and st != "left_out")
base = dict(decisions=((200, 1000),) * 40, plan=(200, 16000), handover=(200, 8000),
            checks=((200, 4000),) * 20, inputs=tuple((200, 200, 300, 8000, True, None) for _ in range(20)),
            own=(200, 2000), notes=((200, 4000),) * 50,
            results=tuple(((200, 2000) if i % 2 == 0 else None) for i in range(500)))
print("Reading 'behind it' as including the row itself (the other possible reading):")
for spec_body, brief_body in ((8000, 64000), (7360, 64000), (8000, 3140)):
    p = dict(base, spec=(200, spec_body), brief=(200, brief_body))
    for B in (20000, 24000):
        r1 = walk(desk(**p), B); r2 = walk(desk(**p), B, behind_includes_self=True)
        print(f"  spec {spec_body} brief {brief_body} B {B}: strictly-behind -> handover {pres(r1,'handover')} notes {pres(r1,'check_note')}/20 | "
              f"incl-self -> handover {pres(r2,'handover')} notes {pres(r2,'check_note')}/20")
print("A larger budget handing fewer protected rows (same desk, budget raised in steps of 500):")
found = 0
for nd in (10, 20, 30, 40):
    for sb in (500, 2000, 4000, 6000, 8000):
        for bb in (500, 3140, 8000, 64000):
            p = dict(base, decisions=((200, 1000),) * nd, spec=(200, sb), brief=(200, bb), checks=((200, 4000),) * 25)
            prev = None
            for B in range(20000, 60001, 500):
                r = walk(desk(**p), B); k = pres(r, "handover") + pres(r, "check_note")
                if prev is not None and k < prev[1] and found < 4:
                    print(f"  decisions {nd}, spec {sb}, brief {bb}: at {prev[0]} -> {prev[1]} of 26 protected rows; at {B} -> {k}")
                    found += 1
                prev = (B, k)
print("  examples shown:", found)
