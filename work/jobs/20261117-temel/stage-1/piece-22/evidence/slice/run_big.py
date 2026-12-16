from slice import walk, summary
from desks import desk

print("arithmetic: 43*280 =", 43 * 280, "; A_min =", 20000 - 600, "; rest =", 19400 - 43 * 280,
      "; rest//280 =", (19400 - 43 * 280) // 280)

# 5 S "a desk grown very large": plan replaced 200 times (only the one in force is in the slice);
# forty decisions of the longest headline and body; a brief of 64,000; twenty inputs of the longest;
# twenty checks' notes and fifty others to the part; five hundred needed parts, half without a result.
# Unstated by the case: spec length, the spec/brief/plan headlines, what the inputs name. Try the longest.
inputs = tuple((200, 200, 300, 8000, True, None) for _ in range(20))
results = tuple(((200, 2000) if i % 2 == 0 else None) for i in range(500))
for spec_body in (8000, 1000, 0):
    for hl in (200, 50):
        rows = desk(spec=(hl, spec_body), brief=(hl, 64000), plan=(hl, 16000),
                    inputs=inputs, results=results)
        for budget in (20000, 24000, 60000, 400000):
            res = walk(rows, budget)
            s = summary(res)
            cn = s.get("check_note", {})
            print(f"spec_body={spec_body:5} hl(spec/brief/plan)={hl:3} budget={budget:6} total={res['total']:6} "
                  f"<=budget:{res['total'] <= budget}  four_dropped="
                  f"{sum(s.get(k, {}).get('left_out', 0) for k in ('spec','brief','decision','plan'))} "
                  f"dec_bodies={s['decision']['body']:2} handover={'body' if s['handover']['body'] else ('hl' if s['handover']['headline'] else 'OUT')} "
                  f"check_notes_present={cn.get('body',0)+cn.get('headline',0):2}/20")
