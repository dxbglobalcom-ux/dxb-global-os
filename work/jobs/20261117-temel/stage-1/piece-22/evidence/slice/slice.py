"""Decision 11 of piece-22 SPEC.md, implemented from its words alone.

A row costs 80 + headline + place + why (+ body when handed).
A = budget - 600. used = 0. Rows walked once in decision 9's order.
For the row at hand: h = cost without body; b = body length where it has one that may be handed
and was not handed before.  Behind it: M = sum of h over rows of spec, brief, decision, plan;
H = sum of h over all.  With body iff b>0 and used+h+b+max(M, min(H, A//2)) <= A.
Otherwise without it: always in the four sections; in the others where used+h <= A; else left out.
Left-out summary rows: one per section that lost rows, cost 80 each.
"""
import sys

FOUR = ("spec", "brief", "decision", "plan")
ORDER = ("spec", "brief", "decision", "plan", "handover", "check_note", "input",
         "own_result", "note", "open_item", "result")
ROW = 80


class Row:
    __slots__ = ("section", "entry", "headline", "place", "why", "body", "handable", "missing")

    def __init__(self, section, entry=None, headline=0, place=0, why=0, body=0,
                 handable=True, missing=False):
        self.section, self.entry = section, entry
        self.headline, self.place, self.why, self.body = headline, place, why, body
        self.handable, self.missing = handable, missing

    def h(self):
        return ROW + (0 if self.missing else self.headline + self.place + self.why)


def walk(rows, budget, behind_includes_self=False, additive=False):
    assert 20000 <= budget <= 400000
    rows = sorted(rows, key=lambda r: ORDER.index(r.section))  # stable within a section
    A = budget - 600
    half = A // 2
    hs = [r.h() for r in rows]
    four = [r.section in FOUR for r in rows]
    # suffix sums of h over the rows strictly behind i
    n = len(rows)
    sufH = [0] * (n + 1)
    sufM = [0] * (n + 1)
    for i in range(n - 1, -1, -1):
        sufH[i] = sufH[i + 1] + hs[i]
        sufM[i] = sufM[i + 1] + (hs[i] if four[i] else 0)
    used = 0
    first_row_of = {}
    body_handed = set()
    out = []
    lost = {}
    for i, r in enumerate(rows):
        h = hs[i]
        if behind_includes_self:
            M, H = sufM[i], sufH[i]
        else:
            M, H = sufM[i + 1], sufH[i + 1]
        b = 0
        if not r.missing and r.body > 0 and r.handable:
            if r.entry is None or (r.entry not in body_handed and first_row_of.get(r.entry, i) == i):
                b = r.body
        if r.entry is not None:
            first_row_of.setdefault(r.entry, i)
        reserve = (M + min(H - M, half)) if additive else max(M, min(H, half))
        if b > 0 and used + h + b + reserve <= A:
            used += h + b
            if r.entry is not None:
                body_handed.add(r.entry)
            out.append((r, "body"))
        elif four[i]:
            used += h
            out.append((r, "headline"))
        elif used + h <= A:
            used += h
            out.append((r, "headline"))
        else:
            out.append((r, "left_out"))
            lost[r.section] = lost.get(r.section, 0) + 1
    total = used + ROW * len(lost)
    return {"A": A, "used": used, "total": total, "rows": out, "lost": lost}


def summary(res):
    s = {}
    for r, st in res["rows"]:
        d = s.setdefault(r.section, {"body": 0, "headline": 0, "left_out": 0})
        d[st] += 1
    return s


if __name__ == "__main__":
    print("module only", file=sys.stderr)
