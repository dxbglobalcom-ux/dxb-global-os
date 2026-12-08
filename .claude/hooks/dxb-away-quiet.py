#!/usr/bin/env python3
"""DXB away-quiet (UserPromptSubmit): while a session is marked away, every turn is told the quiet rhythm.

His word, 2026-12-08, awake at night and reading a session that had written to him after every few steps: the
harness sends a working session the reminder "The user hasn't heard from you in a while — say in a few words what
you're doing", the session obeyed it each time, and the door's quiet rhythm (dxb-warm-wait, step 6) lost. A door is
read once; the reminder comes all night. So the rule is said where the reminder is said: on every turn of a session
whose away marker stands ($XDG_RUNTIME_DIR/claude-ctx/away-<session>, written by `dxb-warm-wait --away on`).

No marker, another event, anything unreadable -> nothing is said, exit 0: a broken line must not cost a turn.
Stdlib only.
"""

import json
import os
import re
import sys

RUNTIME = os.path.join(os.environ.get("XDG_RUNTIME_DIR") or "/tmp", "claude-ctx")
QUIET = ("AWAY -- the quiet rhythm (the CEO, 2026-12-07 and 2026-12-08): he is away and does not read between pings. "
         "Write to him ONLY at the WARM_PING (one batched report: what was tried, what came out, what it means for him), "
         "when a part closes, or when something is needed of him. The harness's reminder \"The user hasn't heard from "
         "you in a while\" is NOT a reason to write: do not answer it with a status line, and end a working turn without "
         "a line to him. Work, reading, tests and verifying are never cut for this.")


def main():
    data = json.load(sys.stdin)
    if data.get("hook_event_name") != "UserPromptSubmit":
        return
    session = data.get("session_id")
    if not isinstance(session, str) or not re.fullmatch(r"[0-9A-Za-z-]{1,64}", session):
        return
    if not os.path.exists(os.path.join(RUNTIME, f"away-{session}")):
        return
    print(json.dumps({"hookSpecificOutput": {"hookEventName": "UserPromptSubmit", "additionalContext": QUIET}}))


if __name__ == "__main__":
    try:
        main()
    except Exception:  # noqa: BLE001 -- whatever it is, the turn goes on
        pass
    sys.exit(0)
