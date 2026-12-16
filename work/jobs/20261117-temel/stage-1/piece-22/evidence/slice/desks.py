import random
from slice import Row

def desk(spec=(200, 8000), brief=(200, 64000), decisions=((200, 1000),) * 40, plan=(200, 16000),
         handover=(200, 8000), checks=((200, 4000),) * 20, inputs=(), own=(200, 2000),
         notes=((200, 4000),) * 50, open_items=(), results=()):
    """Each item: (headline, body) or None for missing. inputs: (headline, place, why, body, handable, entry)."""
    rows, n = [], 0
    def nid():
        nonlocal n
        n += 1
        return n
    if spec is None:
        rows.append(Row("spec", missing=True))
    else:
        rows.append(Row("spec", nid(), spec[0], body=spec[1]))
    if brief is None:
        rows.append(Row("brief", missing=True))
    else:
        rows.append(Row("brief", nid(), brief[0], body=brief[1]))
    dec_ids = []
    for hd, bd in decisions:
        e = nid(); dec_ids.append(e)
        rows.append(Row("decision", e, hd, body=bd))
    if plan is not None:
        rows.append(Row("plan", nid(), plan[0], body=plan[1]))
    if handover is not None:
        rows.append(Row("handover", nid(), handover[0], body=handover[1]))
    for hd, bd in checks:
        rows.append(Row("check_note", nid(), hd, body=bd))
    for it in inputs:
        hd, pl, wy, bd, handable, entry = it
        rows.append(Row("input", entry if entry is not None else nid(), hd, pl, wy, bd, handable))
    if own is not None:
        rows.append(Row("own_result", nid(), own[0], body=own[1]))
    for hd, bd in notes:
        rows.append(Row("note", nid(), hd, body=bd))
    for hd, bd in open_items:
        rows.append(Row("open_item", nid(), hd, body=bd))
    for it in results:
        if it is None:
            rows.append(Row("result", missing=True))
        else:
            rows.append(Row("result", nid(), it[0], body=it[1]))
    return rows
