#!/usr/bin/env python3
"""Stop hook: ONE decision per stop for the CEO's two reply rules — the address rule (dxb-address-gate.py) and the
stage-table rule (dxb-table-gate.py). Both rules are read from their own files, never copied here.

Why one decision (the blind audit of 2026-12-19, A5, A6, C): as two hooks, each sent the same reply back with its
own request — one asked for the whole answer again, the other for only the table — and each kept its own limit
on its own `stop_hook_active` reading, so a reply the table hook had sent back slipped past the address hook, and
the table hook's spent limit came back within the same turn. Here, on every stop:
  * both rules are judged on the reply that ends the turn, every time, whatever `stop_hook_active` says;
  * a reply that breaks either goes back with one request naming everything to fix;
  * the turn — the id of the line that started it, read from the transcript — is sent back at most twice, by
    the two rules together; a spent limit stays spent until a new turn starts, which starts a new count.
    Only when the transcript names no turn (absent, unreadable, or the turn's start is uncertain) does
    `stop_hook_active` stand in: false starts a new count.
  * the counter is written before the reply is sent back; if it cannot be written, the reply goes through, so
    the gate can never hold a session in a loop.
Let through: a subagent (agent_id, SubagentStop); any error in this file or in the rules.
Installed as the only Stop entry of the two rules: `python3 ~/.claude/hooks/dxb-reply-gate.py`, with
dxb-address-gate.py and dxb-table-gate.py beside it in ~/.claude/hooks/.
Tests: tools/tests/hooks/dxb-reply-gate.test.py, dxb-address-gate.test.py, dxb-table-gate.test.py.
"""
import importlib.util
import json
import os
import re
import sys
import tempfile

HERE = os.path.dirname(os.path.realpath(__file__))
RULES = ("address", "table")
MAX_RETURNS = 2
ADDRESS_FIX = ('This reply answers a message the CEO typed, and its opening does not address him — his standing rule '
               'is that every answer opens with "Muhittin Bey" or "CEO Bey".')


def load(name):
    spec = importlib.util.spec_from_file_location(name.replace("-", "_"), os.path.join(HERE, name + ".py"))
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def count_file(event):
    session = re.sub(r"[^A-Za-z0-9-]", "", str(event.get("session_id", "")))
    return os.path.join(tempfile.gettempdir(), f"dxb-reply-gate-{os.getuid()}-{session}")


def take_a_return(event, turn):
    """True when this turn may be sent back once more, and the return is recorded; False otherwise."""
    path, key = count_file(event), turn or "?"
    count = 0
    try:
        with open(path) as f:
            n, stored = f.read().split(" ", 1)
        count = int(n) if stored == key else 0
    except (OSError, ValueError):
        count = 0
    if turn is None and not event.get("stop_hook_active"):
        count = 0  # no turn id: the flag is the only sign of a new turn
    if count >= MAX_RETURNS:
        return False
    scratch = f"{path}.{os.getpid()}"
    try:
        with open(scratch, "w") as f:
            f.write(f"{count + 1} {key}")
        os.replace(scratch, path)
    except OSError:
        try:
            os.remove(scratch)
        except OSError:
            pass
        return False
    return True


def decide(event, rules=RULES):
    """The one correction request for this stop, or None to let the reply through."""
    if not isinstance(event, dict) or event.get("agent_id") or event.get("hook_event_name", "Stop") != "Stop":
        return None
    text = event.get("last_assistant_message")
    text = text if isinstance(text, str) else ""
    address, table = load("dxb-address-gate"), load("dxb-table-gate")
    address_due = "address" in rules and text.strip() not in ("", ".") and not address.addressed(text)
    table_faults = table.faults(text) if "table" in rules else []
    if not address_due and not table_faults:
        return None
    path = event.get("transcript_path")
    try:
        turn, who = address.find_turn(path) if isinstance(path, str) and path else (None, None)
    except OSError:
        turn, who = None, None
    address_fault = address_due and who == address.HIS
    if not address_fault and not table_faults:
        return None
    if not take_a_return(event, turn):
        return None
    if address_fault and table_faults:
        return (f"Two of the CEO's rules are not met. {ADDRESS_FIX} And {table.what_is_wrong(table_faults)}. Send the "
                f'reply again, once: open with "Muhittin Bey," and give {table.how_to_send(False)} The same answer '
                "otherwise, shortened if it was long, with no word about this correction.")
    if address_fault:
        return (f'{ADDRESS_FIX} Send it again opening with "Muhittin Bey," — the same answer, shortened if it was '
                "long, with no word about this correction.")
    wrong = table.what_is_wrong(table_faults)
    reason = f"{wrong[0].upper()}{wrong[1:]}. Send {table.how_to_send(True)}"
    if "address" in rules and who == address.HIS:
        reason += ' That line opens with "Muhittin Bey," — the reply answers a message he typed.'
    return reason


def main(rules=RULES):
    reason = decide(json.load(sys.stdin), rules)
    if reason:
        print(json.dumps({"decision": "block", "reason": reason}, ensure_ascii=False))


if __name__ == "__main__":
    try:
        main()
    except Exception:  # noqa: BLE001 — any error lets the reply through
        pass
