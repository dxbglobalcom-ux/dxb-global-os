#!/usr/bin/env python3
"""Stop hook: a reply to a message the CEO typed that does not open by addressing him goes back to its writer.

His standing rule (~/.claude/CLAUDE.md, "Talking to the CEO"): every answer opens by addressing him, "Muhittin Bey"
or "CEO Bey". Written for months and still broken: over the 30 days to 2026-12-19, 275 of 976 replies to him in
this project's records opened without it. The CEO approved this guard on 2026-12-19.

What counts as an answer to HIM. Claude Code writes every prompt that starts a turn into the transcript as a
`user` line that carries `origin` or `promptSource`; a message he types or queues has origin.kind "human"
(promptSource "typed" or "queued"); a message he types while the turn runs arrives as a `queued_command`
attachment with the same origin. Task notifications, cross-session messages, prompts a launching agent sends
through the SDK, delivery notices and wake-ups carry other kinds. Skill bodies, local-command records and
stop-hook feedback carry neither key and start no turn. A hand-over note one session pastes into its successor's
tab is recorded as typed too; it opens by naming a door in tool-call form, `Skill("dxb-team3")`, which he never
types, so a prompt whose first 400 characters hold `Skill("` is not his. So the transcript is read backwards from its end to the
line that started this turn; the reply answers him when that line, or a message queued after it, is his.
Shapes read from this project's records, Claude Code 2.1.326-2.1.353.

The opening is the first 300 characters; a short bold level line such as "**high: plan.**" may stand before them.
Let through: a reply that is empty or the warm-wait dot "."; any subagent (agent_id, SubagentStop) or sidechain
turn; a turn another stop hook is already continuing (stop_hook_active, and this gate has not returned it); a
turn this gate has already sent back twice. Any error in this file lets the reply through.
Test: tools/tests/hooks/dxb-address-gate.test.py in the holding's repository.
"""
import json
import os
import re
import sys
import tempfile

ADDRESS = re.compile(r"\b(?:muhittin|ceo)\s+bey\b", re.I)
LEVEL_LINE = re.compile(r"\s*\*\*[^*\n]{1,80}\*\*[ \t]*\n?")
OPENING = 300
MAX_RETURNS = 2
CHUNK = 1 << 18
MAX_SCAN = 64 << 20  # a turn longer than this on disk is let through rather than read whole
MAX_LINE = 3 << 20  # longer lines (pasted images) are judged by their last bytes, where origin is written
KEYS = (b'"origin"', b'"promptSource"', b"queued_command")
TAIL_ORIGIN = re.compile(rb'"origin"\s*:\s*\{\s*"kind"\s*:\s*"([^"\\]+)"')
TAIL_SOURCE = re.compile(rb'"promptSource"\s*:\s*"([^"\\]+)"')
TAIL_UUID = re.compile(rb'"uuid"\s*:\s*"([^"\\]+)"')
HANDOVER = re.compile(r'Skill\(\s*\\?"')


def addressed(text):
    lead = LEVEL_LINE.match(text)
    return bool(ADDRESS.search(text[: (lead.end() if lead else 0) + OPENING]))


def lines_backward(path):
    """Yield (line, whole) from the end of the file; an overlong line comes once as its last 16 KB, whole=False."""
    with open(path, "rb") as f:
        pos = f.seek(0, 2)
        buf, scanned, skipping = b"", 0, False
        while pos > 0 and scanned < MAX_SCAN:
            n = min(CHUNK, pos)
            pos -= n
            f.seek(pos)
            data = f.read(n)
            scanned += n
            if skipping:
                cut = data.rfind(b"\n")
                if cut < 0:
                    continue
                skipping, buf = False, data[:cut]
                parts = buf.split(b"\n")
            else:
                buf = data + buf
                parts = buf.split(b"\n")
            buf = parts[0]
            for line in reversed(parts[1:]):
                yield line, True
            if len(buf) > MAX_LINE:
                yield buf[-16384:], False
                buf, skipping = b"", True
        if pos == 0 and buf and not skipping:
            yield buf, True


def is_tool_result(content):
    return isinstance(content, list) and any(isinstance(b, dict) and b.get("type") == "tool_result" for b in content)


def words_of(content):
    if isinstance(content, str):
        return content
    if isinstance(content, list):
        return " ".join(b.get("text", "") for b in content if isinstance(b, dict) and isinstance(b.get("text"), str))
    return ""


def his(origin, source, content=None):
    """A hand-over note a session pastes into a successor's tab is recorded as typed; its first lines name a
    door in tool-call form (dxb-team3 handover.md), which he never types — that prompt is not his."""
    if isinstance(origin, dict) and origin.get("kind"):
        mine = origin.get("kind") == "human"
    else:
        mine = source in ("typed", "queued")
    return mine and not HANDOVER.search(words_of(content)[:400])


def this_turn(path):
    """(turn id, whether it answers him) for the turn the transcript ends in; None when no turn start is found."""
    queued_his = False
    for raw, whole in lines_backward(path):
        if not any(k in raw for k in KEYS):
            continue
        if not whole:
            o, s = TAIL_ORIGIN.search(raw), TAIL_SOURCE.search(raw)
            if not (o or s) or b'"tool_use_id"' in raw:
                continue
            u = TAIL_UUID.search(raw)
            mine = his({"kind": o.group(1).decode()} if o else None, s.group(1).decode() if s else None)
            return (u.group(1).decode() if u else "?"), mine or queued_his
        try:
            line = json.loads(raw)
        except ValueError:
            continue
        if not isinstance(line, dict):
            continue
        attachment = line.get("attachment")
        if line.get("type") == "attachment" and isinstance(attachment, dict):
            if attachment.get("type") == "queued_command" and his(attachment.get("origin"), None, attachment.get("prompt")):
                queued_his = True
            continue
        if line.get("type") != "user" or not (line.get("origin") or line.get("promptSource")):
            continue
        message = line.get("message") if isinstance(line.get("message"), dict) else {}
        if is_tool_result(message.get("content")):
            continue
        if line.get("isSidechain"):
            return None
        return str(line.get("uuid") or "?"), his(line.get("origin"), line.get("promptSource"), message.get("content")) or queued_his
    return None


def main():
    event = json.load(sys.stdin)
    if not isinstance(event, dict) or event.get("agent_id") or event.get("hook_event_name", "Stop") != "Stop":
        return
    session = re.sub(r"[^A-Za-z0-9-]", "", str(event.get("session_id", "")))
    count_file = os.path.join(tempfile.gettempdir(), f"dxb-address-gate-{os.getuid()}-{session}")
    text = event.get("last_assistant_message")
    if not isinstance(text, str) or text.strip() in ("", ".") or addressed(text):
        if os.path.exists(count_file):
            os.remove(count_file)
        return
    turn = this_turn(event["transcript_path"])
    if not turn or not turn[1]:
        return
    count = 0
    if event.get("stop_hook_active"):
        try:
            with open(count_file) as f:
                n, turn_id = f.read().split(" ", 1)
            count = int(n) if turn_id == turn[0] else 0
        except (OSError, ValueError):
            count = 0
        if count == 0:  # another stop hook is continuing this turn; this gate does not pile on
            return
        if count >= MAX_RETURNS:
            os.remove(count_file)
            return
    with open(count_file, "w") as f:
        f.write(f"{count + 1} {turn[0]}")
    print(json.dumps({"decision": "block", "reason": (
        "This reply answers a message the CEO typed, and its opening does not address him — his standing rule is that "
        'every answer opens with "Muhittin Bey" or "CEO Bey". Send it again opening with "Muhittin Bey," — the same '
        "answer, shortened if it was long, with no word about this correction.")}, ensure_ascii=False))


if __name__ == "__main__":
    try:
        main()
    except Exception:
        pass
