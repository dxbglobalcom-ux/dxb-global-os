#!/usr/bin/env python3
"""Task hints and activity markers for the project's two interactive terminals."""
from contextlib import ExitStack
import fcntl
import hashlib
import json
import os
from pathlib import Path
import re
import sqlite3
import subprocess
import sys
import threading
import time

from dxb_continuity import Conflict, Registry, ROOT, identity
from dxb_context_usage import thread_usage
from dxb_project_memory import project_references
from dxb_decisions import follow_up
from dxb_effort import apply_turn, continuation, selection
from dxb_recall import suggestions
from dxb_roster import model_id
from dxb_standby import fable_prompt, wake_standby


RUNTIME = Path(f"/run/user/{os.getuid()}/dxb-astra")
REGISTRY_ERRORS = (Conflict, KeyError, ValueError, OSError, sqlite3.Error)
FROZEN = ("Offer unaccepted. The offered job is frozen. Verify receipt and acceptance by the "
          "exact recipient or cancel the offer as sender after checking their status. Do not write that job.")
UNAVAILABLE = "Local handoff status unavailable. Verify ownership before writing."


def active_goal(sid):
    """Bound even socket writes. Only the exact thread's active goal can extend a turn."""
    deadline = time.monotonic() + 0.75
    active = False

    def probe():
        nonlocal active
        try:
            from websockets.sync.client import unix_connect
            path = Path.home() / ".codex/app-server-control/app-server-control.sock"
            if os.environ.get("DXB_ASTRA_INTERACTIVE") == "1":
                path = RUNTIME / "interactive.sock"
            init = {"clientInfo": {"name": "dxb_session", "version": "1"},
                    "capabilities": {"experimentalApi": True, "requestAttestation": False}}
            with unix_connect(str(path), open_timeout=0.4, close_timeout=0.05, proxy=None) as ws:
                for number, (method, params) in enumerate((
                        ("initialize", init), ("thread/goal/get", {"threadId": sid})), 1):
                    ws.send(json.dumps(dict(id=number, method=method, params=params)))
                    while True:
                        left = deadline - time.monotonic()
                        if left <= 0:
                            return
                        reply = json.loads(ws.recv(timeout=left))
                        if type(reply.get("id")) is int and reply["id"] == number and "method" not in reply:
                            break
                    if "error" in reply:
                        return
                    if number == 1:
                        ws.send(json.dumps({"method": "initialized", "params": {}}))
                goal = reply["result"]["goal"]
                active = bool(goal and goal["threadId"] == sid and goal["status"] == "active")
        except Exception:
            # Missing client, disconnected server and malformed responses cannot grant a continuation.
            return

    try:
        worker = threading.Thread(target=probe, daemon=True)
        worker.start()
        worker.join(max(0, deadline - time.monotonic()))
        return not worker.is_alive() and active
    except RuntimeError:
        return False


PLAN_PERCENT = 40
HANDOVER_PERCENT = 45
DEADLINE_PERCENT = 50


def check_break(band):
    if band < HANDOVER_PERCENT:
        return ("Plan the handover now. Check remaining context before each operation and bound outputs. "
                "Transfer early if work, checks and records cannot finish by 45% with receipt and acceptance by 50%.")
    action = ("Deadline reached. No further project work. Preserve state at the last clean break. "
              "Only safe recovery and immediate transfer remain. " if band >= DEADLINE_PERCENT else
              "Close at the first clean break and complete transfer including acceptance by 50%. ")
    return ("Handover pending. For assigned work only, check ownership and dxb-team3 §7. "
            "No new phase. " + action +
            "If assigned and unregistered, claim the job before handover. "
            "For unfinished work, follow handover.md on the phone-connected server. "
            "Verify receipt and acceptance by the exact successor. "
            "Never interrupt an operation or assume authority. Respect stops and approvals. "
            "If waiting, report the blocker and stop.")


def prior_band(sid):
    try:
        # Legacy empty 50% markers establish that preparation is due.
        return int((RUNTIME / f"{sid}.handover-50").read_text() or "50")
    except (OSError, ValueError):
        return 0


def turn_key(data):
    turn = data.get("turn_id")
    if isinstance(turn, str) and turn:
        return hashlib.sha256(turn.encode()).hexdigest()


def check_stop(data, registry, owner, sid):
    """Request one review, never a transfer. Codex marks its own continuation."""
    turn = turn_key(data)
    if data.get("stop_hook_active") is not False or not turn:
        return
    with ExitStack() as stack:
        hint, marker = handover_hint(sid, stack, planning=False)
        band = prior_band(sid)
        if not hint and band < HANDOVER_PERCENT:
            return
        # A duplicate Stop for the same turn must not enqueue another review.
        last = stack.enter_context((RUNTIME / f"{sid}.handover-stop").open("a+"))
        fcntl.flock(last, fcntl.LOCK_EX | fcntl.LOCK_NB)
        last.seek(0)
        if last.read() == turn:
            return
        try:
            phases = {j["phase"] for j in registry.snapshot(owner=owner).values()}
        except REGISTRY_ERRORS:
            phases = {"unknown"}
        if "active" not in phases and ("offered" in phases or not active_goal(sid)):
            return
        reason = hint or check_break(band)
        if "offered" in phases:
            reason = FROZEN + " For other active assignments: " + reason
        if "unknown" in phases:
            reason = UNAVAILABLE + " " + reason
        print(json.dumps({"decision": "block", "reason": reason}), flush=True)
        last.truncate(0)
        last.write(turn)
        if marker:
            marker()


def handover_hint(sid, stack, *, planning=True):
    """Reserve this session's reminder only for the duration of output."""
    try:
        path = RUNTIME / (sid + ".json")
        RUNTIME.mkdir(mode=0o700, exist_ok=True)
        marker = RUNTIME / f"{sid}.handover-50"
        # The footer can be replaced while hooks overlap. Lock a stable file per session.
        lock = stack.enter_context((RUNTIME / f"{sid}.handover.lock").open("a"))
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        usage = thread_usage(sid)
        if usage:
            tokens, window = usage
            pct = 100 * tokens // window
            reading = f"{tokens}/{window} tokens"
        else:
            # Older clients may only have a live terminal footer.
            with path.open() as stream:
                if not -5 <= time.time() - os.fstat(stream.fileno()).st_mtime < 45:
                    return "", None
                state = json.load(stream)
            pct = state.get("used_pct") if isinstance(state, dict) else None
            if type(pct) not in (int, float) or not 0 <= pct <= 100:
                return "", None
            reading = f"{pct:g}%"
        if pct < PLAN_PERCENT:
            marker.unlink(missing_ok=True)
            return "", None
        if not planning and pct < HANDOVER_PERCENT:
            if prior_band(sid) >= HANDOVER_PERCENT:
                marker.unlink(missing_ok=True)
            return "", None
        band = int(pct // 5) * 5
        threshold = min(band, DEADLINE_PERCENT)
        reading += f" (threshold {threshold}%)"

        def delivered():
            fd = os.open(marker, os.O_CREAT | os.O_WRONLY | os.O_TRUNC | os.O_NOFOLLOW, 0o600)
            with os.fdopen(fd, "w") as out:
                out.write(str(band))

        if marker.exists():
            if band == prior_band(sid):
                return "", None
            return f"Context {reading}. {check_break(band)}", delivered
    except (OSError, ValueError):
        return "", None
    return f"Astra context {reading}. {check_break(band)}", delivered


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


def _project_references(registry, owner, prompt):
    if follow_up(prompt):
        try:
            jobs = list(registry.snapshot(owner=owner).values())
            if len(jobs) == 1 and jobs[0]["phase"] == "active" and jobs[0]["owner"] == owner:
                return project_references(prompt, registry.root, jobs[0].get("paths", []))
        except REGISTRY_ERRORS:
            pass
    return project_references(prompt, registry.root)


def _references(registry, owner, prompt):
    """Keep live records first. Both interactive clients see the same local hints."""
    primary = _project_references(registry, owner, prompt)
    notes = suggestions(prompt, registry.root)
    try:
        from dxb_shared_memory import archive_hint
        history = archive_hint(prompt, registry.root)
    except (ImportError, OSError, ValueError, sqlite3.Error):
        history = ""
    return "\n".join(filter(None, (primary, notes, history)))


def _conversation_level(sid, prompt, leading):
    """Carry a reasoning floor for a short follow-up. Store no prompt or decision."""
    level, explicit = selection(prompt, leading=leading)
    if prompt.lstrip().lower().startswith("warm_ping"):
        return level, explicit
    # identity() has checked the session UUID. An empty marker lasts only in the user runtime.
    marker = RUNTIME / f"{sid}.effort-topic"
    try:
        if not explicit and level == "medium" and continuation(prompt):
            if marker.exists() and 0 <= time.time() - marker.stat().st_mtime < 1800:
                level = "high"
        if not explicit and level in ("high", "xhigh", "max"):
            RUNTIME.mkdir(mode=0o700, exist_ok=True)
            marker.touch(mode=0o600)
        else:
            marker.unlink(missing_ok=True)
    except OSError:
        pass  # The current message still has its own independent selection.
    return level, explicit


def handle(client, data, registry):
    """Prepare context and the session eligible for a reminder, if any."""
    if (not isinstance(data, dict) or data.get("agent_id") or data.get("agent_type")
            or not data.get("cwd") or not Path(data["cwd"]).resolve().is_relative_to(registry.root)):
        return
    # Auditors and other models must never inherit the interactive seat's switch.
    if client == "astra" and (not data.get("model") or data["model"] != model_id("astra")):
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
            refs = _references(registry, owner, prompt) if valid else ""
            warning = ""
            try:
                warning = fable_prompt(registry, owner, data.get("prompt_id"))
                related = registry.related(prompt) if valid else ""
            except REGISTRY_ERRORS:
                related = UNAVAILABLE
            return "\n".join(filter(None, (warning, refs, related))), None
        if not valid:
            return
        unavailable = False
        try:
            jobs = registry.snapshot(owner=owner).values()
            active = [v for v in jobs if v["phase"] == "active"]
            offered = any(v["phase"] == "offered" for v in jobs)
        except REGISTRY_ERRORS:
            active, offered, unavailable = [], False, True
        level, explicit = _conversation_level(sid, prompt, any(v["lane"] != "regular" for v in active))
        applied = apply_turn(sid, data.get("turn_id"), level, cwd=data["cwd"], explicit=explicit)
        if applied is None:
            context = ["Selected effort persistent. No automatic change requested."]
        elif applied:
            context = [f"Task effort {level}. Requested for subsequent model steps only."]
        else:
            context = [f"No runtime change confirmed for {level}. Actual effort unknown."]
        if prompt.lstrip().startswith("WARM_PING"):
            if (turn := turn_key(data)) and RUNTIME.is_dir():
                (RUNTIME / f"{sid}.handover-stop").write_text(turn)
            return context[0], None
        if not explicit and level in ("high", "xhigh", "max") and applied is not None:
            context.append("Before advising, check the relevant source first. A level request is not proof of use.")
        if offered:
            context.append(FROZEN)
        if refs := _references(registry, owner, prompt):
            context.append(refs)
        if not unavailable:
            try:
                if related := registry.related(prompt):
                    context.append(related)
            except (Conflict, ValueError, OSError, sqlite3.Error):
                unavailable = True
        if unavailable:
            context.append(UNAVAILABLE)
        return "\n".join(context), sid
    if event == "StopFailure" and client == "fable" and data.get("error") == "rate_limit":
        wake_standby(registry, owner, data.get("prompt_id"))
    elif event == "Stop":
        try:
            registry.observe(owner, "stop")
        except REGISTRY_ERRORS:
            if client != "astra":
                raise
        if client == "astra":
            check_stop(data, registry, owner, sid)
    elif event == "PostToolUse":
        try:
            warning = registry.observe(owner, EVENTS.get(data.get("tool_name")), test_counts(data),
                                       data.get("prompt_id"))
        except REGISTRY_ERRORS:
            if client == "astra":
                return UNAVAILABLE, sid
            raise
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
        registry = Registry(ROOT)
        result = handle(sys.argv[1], data, registry)
        if not result:
            return
        text, sid = result
        with ExitStack() as stack:
            hint, marker = handover_hint(sid, stack) if sid else ("", None)
            if sid and data["hook_event_name"] == "UserPromptSubmit":
                if FROZEN in text:
                    hint, marker = "", None
                elif not hint and (band := prior_band(sid)) >= HANDOVER_PERCENT:
                    hint = check_break(band)
            elif hint:
                try:
                    jobs = registry.snapshot(owner=identity("astra", sid))
                    if any(job["phase"] == "offered" for job in jobs.values()):
                        hint = FROZEN
                except REGISTRY_ERRORS:
                    text = UNAVAILABLE
            if text or hint:
                context = "\n".join(filter(None, (text, hint)))
                print(json.dumps({"hookSpecificOutput": {"hookEventName": data["hook_event_name"],
                                                         "additionalContext": context}}), flush=True)
                if marker:
                    marker()
    except (Conflict, KeyError, TypeError, ValueError, OSError, sqlite3.Error, subprocess.SubprocessError):
        print("DxB session hints unavailable. Verify local job status before any transfer.", file=sys.stderr)


if __name__ == "__main__":
    main()
