#!/usr/bin/env python3
"""Task hints and activity markers for the project's two interactive terminals."""
import json
from pathlib import Path
import re
import sqlite3
import subprocess
import sys

from dxb_continuity import Conflict, Registry, ROOT, identity
from dxb_effort import apply_turn, choose
from dxb_recall import suggestions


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
    if (not isinstance(data, dict) or data.get("agent_id") or data.get("agent_type")
            or not data.get("cwd") or not Path(data["cwd"]).resolve().is_relative_to(registry.root)):
        return ""
    # Auditors and other models must never inherit the interactive seat's switch.
    if client == "astra" and data.get("model") != "gpt-6.3-astra":
        return ""
    sid = data.get("session_id")
    if not isinstance(sid, str):
        return ""
    owner = identity(client, sid)
    event = data.get("hook_event_name")
    if event == "UserPromptSubmit":
        prompt = data.get("prompt")
        if not isinstance(prompt, str) or not prompt or len(prompt) > 32768:
            return ""
        if client == "fable":
            return registry.related(prompt)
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
        if not prompt.lstrip().startswith("WARM_PING"):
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
        return "\n".join(context)
    if event == "Stop":
        registry.observe(owner, "stop")
    elif event == "PostToolUse":
        registry.observe(owner, EVENTS.get(data.get("tool_name")), test_counts(data))
    return ""


def main():
    if len(sys.argv) != 2 or sys.argv[1] not in ("astra", "fable"):
        return
    try:
        # Never retain prompts, tool payloads, result text, or the assistant's reply.
        raw = sys.stdin.buffer.read(2_000_001)
        if len(raw) > 2_000_000:
            return
        text = handle(sys.argv[1], json.loads(raw), Registry(ROOT))
        if text:
            print(json.dumps({"hookSpecificOutput": {"hookEventName": "UserPromptSubmit",
                                                     "additionalContext": text}}))
    except (Conflict, KeyError, TypeError, ValueError, OSError, sqlite3.Error, subprocess.SubprocessError):
        print("DxB session hints unavailable. Verify local job status before any transfer.", file=sys.stderr)


if __name__ == "__main__":
    main()
