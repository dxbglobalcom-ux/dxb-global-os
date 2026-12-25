#!/usr/bin/env python3
"""The stage-table rule: a table of a job's stages goes back to its writer, to be sent as a "Kısa Haber".

The CEO's rule of 2026-12-25 (~/.claude/CLAUDE.md, "News of a job is short"), in place of the table he had
ordered on 2026-12-17: the result first, then who works at which level and what it does, then what is next.
Only the reply that ends a turn is read. This file holds the rule; the Stop decision — one per stop, shared with
the address rule, at most two returns per turn, an exhausted limit kept until the turn ends — is
dxb-reply-gate.py's, and running this file alone applies only this rule through it. Any error lets the reply
through.
Test: tools/tests/hooks/dxb-table-gate.test.py in the holding's repository.
"""
import importlib.util
import os
import re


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
    return ["it holds a table of the job's stages" for head, _ in tables(text) if head and head[0].startswith("Aşama")][:1]


def what_is_wrong(found):
    return "the news of the job is not in the CEO's short form (his rule, 2026-12-25): " + "; ".join(found)


def how_to_send(form_only):
    """The rewrite; form_only=False when the whole reply goes again for another rule too."""
    form = ('the news as a "Kısa Haber", without the table: the result in a line or two; then "Şu an", who works (the '
            "model by name, its level in brackets) and what it does, in at most three short points; then what is next.")
    return form + (" Take the levels from what really ran; do not guess." if form_only else "")


def main():
    here = os.path.dirname(os.path.realpath(__file__))
    spec = importlib.util.spec_from_file_location("dxb_reply_gate", os.path.join(here, "dxb-reply-gate.py"))
    gate = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(gate)
    gate.main(rules=("table",))


if __name__ == "__main__":
    try:
        main()
    except Exception:  # noqa: BLE001 — any error lets the reply through
        pass
