#!/usr/bin/env python3
"""Stop hook: a stage table that does not say who works at which level goes back to its writer.

The CEO's rule of 2026-12-17 (~/.claude/CLAUDE.md, "Every table of a job's stages names the level"):
    | Aşama | Kim | Seviye | Ne yapıyor | Durum |
Kim names the model. Seviye is low, medium, high, xhigh, max or persistent. The rule was written and still
slipped the same day. Only the reply that ends a turn is read. A wrong table is sent back at most
twice in a row, so a session can never be caught in a loop; any error in this file lets the reply through.
Test: tools/tests/hooks/dxb-table-gate.test.py in the holding's repository.
"""
import json
import os
import re
import sys
import tempfile

FORM = "| Aşama | Kim | Seviye | Ne yapıyor | Durum |"
MODEL = re.compile(r"\b(fable|opus|sonnet|haiku|astra|sol|gpt|gemini|codex)\b", re.I)
LEVEL = re.compile(r"\b(low|medium|high|xhigh|max|persistent)\b", re.I)
HIM = re.compile(r"\b(siz|sizin|muhittin|ceo)\b", re.I)
MAX_RETURNS = 2


def cells(line):
    return [re.sub(r"[*_`]", "", c).strip() for c in line.strip().strip("|").split("|")]


def tables(text):
    """Every markdown table outside a code block, as (header cells, row cells)."""
    text = re.sub(r"```.*?(```|\Z)", "", text, flags=re.S)
    lines = text.split("\n")
    for i in range(len(lines) - 1):
        if lines[i].lstrip().startswith("|") and re.fullmatch(r"\s*\|[\s:|-]+\|?\s*", lines[i + 1]):
            rows = []
            for line in lines[i + 2:]:
                if not line.lstrip().startswith("|"):
                    break
                rows.append(cells(line))
            yield cells(lines[i]), rows


def faults(text):
    found = []
    for head, rows in tables(text):
        if not head or not head[0].startswith("Aşama"):
            continue
        col = {}
        for name, start in (("Kim", "Kim"), ("Seviye", "Seviye"), ("Ne yapıyor", "Ne yap"), ("Durum", "Durum")):
            at = [i for i, h in enumerate(head) if h.startswith(start)]
            if at:
                col[name] = at[0]
            else:
                found.append(f'the column "{name}" is missing')
        if "Kim" not in col or "Seviye" not in col:
            continue
        for row in rows:
            if len(row) <= max(col["Kim"], col["Seviye"]):
                found.append(f'row "{row[0]}" is cut short')
                continue
            who, level = row[col["Kim"]], row[col["Seviye"]]
            if MODEL.search(who):
                if not LEVEL.search(level):
                    found.append(f'row "{row[0]}" names no level')
            elif not HIM.search(who):
                found.append(f'row "{row[0]}" does not name the model')
    return found


def main():
    event = json.load(sys.stdin)
    session = re.sub(r"[^A-Za-z0-9-]", "", str(event.get("session_id", "")))
    count_file = os.path.join(tempfile.gettempdir(), f"dxb-table-gate-{os.getuid()}-{session}")
    found = faults(event.get("last_assistant_message") or "")
    if not found:
        if os.path.exists(count_file):
            os.remove(count_file)
        return
    count = 0
    if event.get("stop_hook_active") and os.path.exists(count_file):
        with open(count_file) as f:
            count = int(f.read() or 0)
    if count >= MAX_RETURNS:
        os.remove(count_file)
        return
    with open(count_file, "w") as f:
        f.write(str(count + 1))
    print(json.dumps({"decision": "block", "reason": (
        "The stage table is not in the CEO's form (his rule, 2026-12-17): " + "; ".join(found[:6]) + ". "
        f"Send the table again, whole, as {FORM} — Kim the model by name, Seviye low, medium, high, xhigh, max or persistent for "
        "each model in the row. Take the levels from what really ran; do not guess. Send only the corrected table "
        "under one short line to him, without repeating the rest of the report.")}, ensure_ascii=False))


if __name__ == "__main__":
    try:
        main()
    except Exception:
        pass
