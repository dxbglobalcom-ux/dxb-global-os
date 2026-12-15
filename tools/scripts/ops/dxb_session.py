#!/usr/bin/env python3
"""Task hints and activity markers for the project's two interactive terminals."""
from contextlib import ExitStack
import fcntl
import json
import os
from pathlib import Path
import re
import sqlite3
import subprocess
import sys
import time

from dxb_continuity import Conflict, Registry, ROOT, identity
from dxb_effort import apply_turn, choose
from dxb_recall import suggestions
from dxb_standby import fable_prompt, wake_standby


RUNTIME = Path(f"/run/user/{os.getuid()}/dxb-astra")


def handover_hint(sid, stack):
    """Reserve this session's reminder only for the duration of output."""
    try:
        path = RUNTIME / (sid + ".json")
        if not -5 <= time.time() - path.stat().st_mtime < 45:
            return "", None
        state = json.loads(path.read_text())
        pct = state.get("used_pct") if isinstance(state, dict) else None
        if type(pct) not in (int, float) or not 45 <= pct <= 100:
            return "", None
        level = 50 if pct >= 50 else 45
        marker = RUNTIME / f"{sid}.handover-{level}"
        # The footer can be replaced while hooks overlap. Lock a stable file per session.
        lock = stack.enter_context((RUNTIME / f"{sid}.handover.lock").open("a"))
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        if marker.exists() or (level == 45 and (RUNTIME / f"{sid}.handover-50").exists()):
            return "", None
    except (OSError, ValueError):
        return "", None
    return (f"Astra context {pct}% (threshold {level}%). Read dxb-team3 §7 and handover.md. "
            "Run ~/.local/bin/dxb-astra-handoff prepare from the project root now. "
            "Finish the current phase including its hands. At the first clean break, "
            "verify and hand over to a fresh Astra before starting another phase. "
            "Keep the exact transcript and verify the receiver. Do not interrupt ongoing work."), marker


EVENTS = {"Bash": "command", "exec_command": "command", "Edit": "edit", "Write": "edit",
          "apply_patch": "edit", "Agent": "worker", "spawn_agent": "worker"}


def test_counts(data):
    """Keep only numbers from an observed Vitest summary, never proof of completion."""
    spec = data.get("tool_input")
    if not isinstance(spec, dict):
        return None
    cmd = spec.get("command", spec.get("cmd"))
    if not isinstance(cmd, str) or not re.match(
            r"^\s*(?:pnpm\s+(?:(?:exec\s+)?vitest|tools:test|foundation:test)|vitest)\b", cmd):
        return None
    output = data.get("tool_response")
    if isinstance(output, dict):
        output = output.get("stdout", output.get("output"))
    if not isinstance(output, str):
        return None
    summary = re.sub(r"\x1b\[[0-9;]*m", "", output[-4096:])
    for line in reversed(summary.splitlines()):
        if not line.lstrip().startswith("Tests "):
            continue
        total = re.search(r"\(([0-9]{1,6})\)\s*$", line)
        passed = re.search(r"\b([0-9]{1,6}) passed\b", line)
        if total and passed:
            return int(passed[1]), int(total[1])
        break
    return None


def handle(client, data, registry):
    """Prepare context and the session eligible for a reminder, if any."""
    if (not isinstance(data, dict) or data.get("agent_id") or data.get("agent_type")
            or not data.get("cwd") or not Path(data["cwd"]).resolve().is_relative_to(registry.root)):
        return
    # Auditors and other models must never inherit the interactive seat's switch.
    if client == "astra" and data.get("model") != "gpt-6.3-astra":
        return
    sid = data.get("session_id")
    if not isinstance(sid, str):
        return
    owner = identity(client, sid)
    event = data.get("hook_event_name")
    if event == "UserPromptSubmit":
        prompt = data.get("prompt")
        valid = isinstance(prompt, str) and 0 < len(prompt) <= 32768
        if client == "fable":
            warning = fable_prompt(registry, owner, data.get("prompt_id"))
            return "\n".join(filter(None, (warning, registry.related(prompt) if valid else ""))), None
        if not valid:
            return
        unavailable = False
        try:
            active = [k for k, v in registry.snapshot(owner=owner).items()
                      if v["phase"] == "active" and v["lane"] != "regular"]
        except (Conflict, KeyError, ValueError, OSError, sqlite3.Error):
            active, unavailable = [], True
        level = choose(prompt, leading=bool(active))
        applied = apply_turn(sid, data.get("turn_id"), level)
        context = [f"Task effort {level}. " + ("Requested for subsequent model steps only." if applied else
                   "No runtime change confirmed. Use a matching writing or reasoning hand for substantial work.")]
        if prompt.lstrip().startswith("WARM_PING"):
            return context[0], None
        if level == "xhigh":
            context.append("Keep management separate from writing. Use high for substantial writers.")
        if not unavailable:
            try:
                if related := registry.related(prompt):
                    context.append(related)
            except (Conflict, ValueError, OSError, sqlite3.Error):
                unavailable = True
        if unavailable:
            context.append("Local handoff status unavailable. Verify ownership before writing.")
        if hint := suggestions(prompt, registry.root):
            context.append(hint)
        return "\n".join(context), sid
    if event == "StopFailure" and client == "fable" and data.get("error") == "rate_limit":
        wake_standby(registry, owner, data.get("prompt_id"))
    elif event == "Stop":
        registry.observe(owner, "stop")
    elif event == "PostToolUse":
        warning = registry.observe(owner, EVENTS.get(data.get("tool_name")), test_counts(data),
                                   data.get("prompt_id"))
        if warning:
            return warning, None
        if client == "astra":
            return "", sid


def main():
    if len(sys.argv) != 2 or sys.argv[1] not in ("astra", "fable"):
        return
    try:
        # Never retain prompts, tool payloads, result text, or the assistant's reply.
        raw = sys.stdin.buffer.read(2_000_001)
        if len(raw) > 2_000_000:
            return
        data = json.loads(raw)
        result = handle(sys.argv[1], data, Registry(ROOT))
        if not result:
            return
        text, sid = result
        with ExitStack() as stack:
            hint, marker = handover_hint(sid, stack) if sid else ("", None)
            if text or hint:
                context = "\n".join(filter(None, (text, hint)))
                print(json.dumps({"hookSpecificOutput": {"hookEventName": data["hook_event_name"],
                                                         "additionalContext": context}}), flush=True)
                if marker:
                    marker.touch(mode=0o600, exist_ok=False)
    except (Conflict, KeyError, TypeError, ValueError, OSError, sqlite3.Error, subprocess.SubprocessError):
        print("DxB session hints unavailable. Verify local job status before any transfer.", file=sys.stderr)


if __name__ == "__main__":
    main()
