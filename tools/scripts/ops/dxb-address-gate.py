#!/usr/bin/env python3
"""The address rule: a reply to a message the CEO typed opens by addressing him, "Muhittin Bey" or "CEO Bey".

His standing rule (~/.claude/CLAUDE.md, "Talking to the CEO"). Written for months and still broken: over the 30 days
to 2026-12-19, 275 of 976 replies to him in this project's records opened without it. The CEO approved this guard on
2026-12-19. This file holds the rule; the Stop decision — one per stop, shared with the stage-table rule, at most two
returns per turn — is dxb-reply-gate.py's, and running this file alone applies only this rule through it.

The opening is the first 300 characters, fixed; markdown emphasis inside it does not hide the address
(`**Muhittin** Bey`).

Who the turn answers is read from structured fields only (Claude Code 2.1.326-2.1.353, this project's records,
measured 2026-12-19). The transcript is read backwards from its end:
  * the line that started the turn is the last `user` line carrying `origin` or `promptSource`; it is his when
    origin.kind is "human" (any promptSource — typed, queued, a suggestion he accepted, the VS Code panel), or,
    on lines without origin, when promptSource is "typed" or "queued". A `queued_command` attachment with a human
    origin inside the turn is his message too.
  * Stop runs after the final reply is written: in all 7 stop-hook returns of the month the feedback line follows
    the reply directly. So between the last assistant line and the end only bookkeeping may stand — tool results,
    attachments, stop-hook feedback, `stop_hook_summary`, `informational`, `away_summary`, `api_error`.
    A local-command record (/model, /effort), an interrupt marker or any other system line there means the
    reply belongs to a turn that already ended: uncertain.
  * a `turn_duration` line is written when a turn ends (2617 times in the month); meeting one before the turn's
    start means the start is not known: uncertain.
  * a line that is not whole JSON, a line over 16 MiB, or more than 64 MiB or 1.5 s of reading: uncertain.
  * a hand-over note one session pastes into its successor's tab is recorded exactly as his typing. The one
    structural mark it has: it is always the session's first turn (turnPosition promptIndex 1, turnIndex 1 — all
    79 notes of the month) and opens by naming a door in tool-call form, `Skill("`. Only that pair is uncertain;
    `Skill("` in any later message of his is no evidence of anything, and the reply to it is judged.
Uncertain lets the reply through. Any error lets it through.
Test: tools/tests/hooks/dxb-address-gate.test.py in the holding's repository.
"""
import importlib.util
import json
import os
import re
import time

ADDRESS = re.compile(r"\b(?:muhittin|ceo)\s+bey\b", re.I)
EMPHASIS = re.compile(r"[*_~`]")
OPENING = 300
CHUNK = 1 << 18
MAX_SCAN = 64 << 20
MAX_LINE = 16 << 20
BUDGET = 1.5
HANDOVER = re.compile(r'Skill\(\s*\\?"')
BOOKKEEPING_SYSTEM = {"stop_hook_summary", "informational", "away_summary", "api_error"}
LOCAL_COMMAND = ("<command-name>", "<local-command-stdout>", "<local-command-stderr>", "<local-command-caveat>",
                 "<bash-input>", "<bash-stdout>", "<bash-stderr>", "[Request interrupted")
NEEDLES = (b'"origin"', b'"promptSource"', b"queued_command", b"turn_duration")
HIS, OTHER, UNCERTAIN = "his", "other", "uncertain"
OVERLONG = object()


def addressed(text):
    return bool(ADDRESS.search(EMPHASIS.sub("", text[:OPENING])))


def lines_backward(path, end=None):
    """Yield non-empty lines (bytes) from `end` (default: the end of the file) back to its start. Past MAX_LINE in
    one line or MAX_SCAN in all, yield OVERLONG and stop. Each byte is copied once: chunks of the line being
    assembled are kept in a list and joined when its start is found."""
    with open(path, "rb") as f:
        pos = f.seek(0, 2) if end is None else end
        pending, pending_len, scanned = [], 0, 0  # the line whose end is known, latest chunk first
        while pos > 0:
            n = min(CHUNK, pos)
            pos -= n
            f.seek(pos)
            data = f.read(n)
            scanned += n
            parts = data.split(b"\n")
            if len(parts) > 1:
                line = parts[-1] + b"".join(reversed(pending))
                if line.strip():
                    yield line
                for line in reversed(parts[1:-1]):
                    if line.strip():
                        yield line
                pending, pending_len = [parts[0]], len(parts[0])
            else:
                pending.append(data)
                pending_len += n
            if pending_len > MAX_LINE or scanned >= MAX_SCAN and pos > 0:
                yield OVERLONG
                return
        line = b"".join(reversed(pending))
        if line.strip():
            yield line


def words_of(content):
    if isinstance(content, str):
        return content
    if isinstance(content, list):
        return " ".join(b.get("text", "") for b in content if isinstance(b, dict) and isinstance(b.get("text"), str))
    return ""


def is_tool_result(content):
    return isinstance(content, list) and any(isinstance(b, dict) and b.get("type") == "tool_result" for b in content)


def sender(line, content):
    origin = line.get("origin")
    if isinstance(origin, dict) and origin.get("kind"):
        mine = origin.get("kind") == "human"
    else:
        mine = line.get("promptSource") in ("typed", "queued")
    if not mine:
        return OTHER
    place = line.get("turnPosition") if isinstance(line.get("turnPosition"), dict) else {}
    if place.get("promptIndex") == 1 and place.get("turnIndex") == 1 and HANDOVER.search(words_of(content)[:400]):
        return UNCERTAIN  # the measured hand-over shape: recorded as typed, written by a session
    return HIS


def find_turn(path, end=None):
    """(turn id or None, HIS / OTHER / UNCERTAIN) for the turn the transcript ends in."""
    deadline = time.monotonic() + BUDGET
    trailing, queued_his = True, False  # trailing: still after the last assistant line
    for raw in lines_backward(path, end):
        if raw is OVERLONG or time.monotonic() > deadline:
            return None, UNCERTAIN
        body = raw.strip()
        if not (body.startswith(b"{") and body.endswith(b"}")):
            return None, UNCERTAIN  # a broken or half-written line
        if not trailing and not any(k in raw for k in NEEDLES):
            continue  # inside the turn only its start, a queued message of his and a turn end matter
        try:
            line = json.loads(raw)
        except ValueError:
            return None, UNCERTAIN
        if not isinstance(line, dict):
            return None, UNCERTAIN
        if line.get("isSidechain"):
            continue
        kind = line.get("type")
        if kind == "assistant":
            trailing = False
            continue
        if kind == "system":
            subtype = line.get("subtype")
            if subtype == "turn_duration" or (trailing and subtype not in BOOKKEEPING_SYSTEM):
                return None, UNCERTAIN
            continue
        if kind == "attachment":
            attachment = line.get("attachment")
            if isinstance(attachment, dict) and attachment.get("type") == "queued_command":
                origin = attachment.get("origin")
                if isinstance(origin, dict) and origin.get("kind") == "human":
                    queued_his = True
            continue
        if kind != "user":
            continue
        message = line.get("message") if isinstance(line.get("message"), dict) else {}
        content = message.get("content")
        if is_tool_result(content):
            continue
        if line.get("origin") or line.get("promptSource"):
            who = HIS if queued_his else sender(line, content)
            return str(line.get("promptId") or line.get("uuid") or "?"), who
        if trailing and words_of(content).lstrip().startswith(LOCAL_COMMAND):
            return None, UNCERTAIN  # a slash command or an interrupt came after the reply
    return None, UNCERTAIN if queued_his else None


def this_turn(path, end=None):
    """Compatibility for the replay scripts: (turn id, whether it answers him) or None."""
    turn, who = find_turn(path, end)
    return None if who is None else (turn, who == HIS)


def main():
    here = os.path.dirname(os.path.realpath(__file__))
    spec = importlib.util.spec_from_file_location("dxb_reply_gate", os.path.join(here, "dxb-reply-gate.py"))
    gate = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(gate)
    gate.main(rules=("address",))


if __name__ == "__main__":
    try:
        main()
    except Exception:  # noqa: BLE001 — any error lets the reply through
        pass
