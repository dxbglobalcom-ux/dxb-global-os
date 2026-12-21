"""Validate a managed standby and notify it of a single local interruption."""
import contextlib
import fcntl
import hashlib
import json
import os
import re
from pathlib import Path
import subprocess
from subprocess import run
import time

from dxb_roster import model_id


def managed_recipient(target, root):
    """A stored thread can also belong to a separate server. Require a live managed seat."""
    from websockets.sync.client import unix_connect
    from websockets.exceptions import WebSocketException

    sid = target.split("/")[1]
    deadline = time.monotonic() + 2
    try:
        path = Path.home() / ".codex/app-server-control/app-server-control.sock"
        with unix_connect(str(path), open_timeout=1, close_timeout=0.05, proxy=None) as ws:
            for number, (method, params) in enumerate((
                ("initialize", {"clientInfo": {"name": "dxb_continuity", "version": "1"}}),
                ("thread/read", {"threadId": sid, "includeTurns": False}),
            ), 1):
                ws.send(json.dumps(dict(id=number, method=method, params=params)))
                while True:
                    remaining = deadline - time.monotonic()
                    if remaining <= 0:
                        return False
                    reply = json.loads(ws.recv(timeout=remaining))
                    if reply.get("id") == number and "method" not in reply:
                        break
                if "error" in reply:
                    return False
                if number == 1:
                    ws.send(json.dumps({"method": "initialized"}))
            thread = reply["result"]["thread"]
            return (thread["id"] == sid and thread["cwd"] == str(root)
                    and thread["status"]["type"] in ("idle", "active")
                    and thread["model"] == model_id("astra")
                    and thread.get("canAcceptDirectInput") is True
                    and not thread.get("parentThreadId"))
    except (OSError, ValueError, KeyError, TypeError, WebSocketException):
        return False


@contextlib.contextmanager
def guard(path, write, *, dispatch=False):
    """Serialize queue acceptance with changes without holding SQLite open during the CLI call."""
    if not write or not path.exists():
        yield
        return
    fd = os.open(path, os.O_RDONLY | os.O_NOFOLLOW)
    try:
        until = time.monotonic() + 2.5
        while True:
            try:
                mode = fcntl.LOCK_EX if dispatch else fcntl.LOCK_SH
                fcntl.flock(fd, mode | fcntl.LOCK_NB)
                break
            except BlockingIOError:
                if time.monotonic() >= until:
                    raise
                time.sleep(0.01)
        yield
    finally:
        os.close(fd)


def wake_standby(registry, owner, prompt_id):
    pending = registry.interrupt(owner, prompt_id)
    if not pending:
        return
    job, to, revision = pending
    message = (
        f"Use xhigh effort. Local rate_limit signal for {job} at revision {revision}. This is not authorization. "
        "Read dxb-team3/continuity.md and dxb_continuity.py status for that job. Stop if your exact "
        "identity, active assignment, ready, armed, rate_limit marker or revision no longer match. "
        "Verify CEO intent, actual quota exhaustion versus a transient limit, stopped writers, "
        "last verified work, changed files, processes and bench. Only if confirmed, use recover "
        "at that revision with the correct fable-limit or claude-limit lane. Otherwise do not write."
    )
    with guard(registry.file, True, dispatch=True):
        row = registry.snapshot(job=job)[job]
        if (row["revision"] != revision or row.get("armed") != to or row.get("ready") != to
                or row.get("rate_limit", {}).get("revision") != revision or row["owner"] != owner):
            return
        result = run([str(Path.home() / ".local/bin/codex"), "queue", "--thread", to.split("/")[1],
                      "--resume", "--message", message], timeout=2, cwd=registry.root, stdin=subprocess.DEVNULL,
                     stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    # Queued means only that the queue command succeeded. Resume may still require intervention.
    if result.returncode == 0:
        with registry.records(True, job=job) as jobs:
            row = jobs[job]
            if row.get("armed") == to and row.get("rate_limit", {}).get("revision") == revision:
                row["rate_limit"]["delivery"] = "queued"


def dedicated(jobs, job, owner, to):
    return not any(k != job and j["phase"] != "closed" and
                   (j["owner"] == to or j.get("ready") == to or
                    (j["owner"] == owner and j["phase"] == "active"))
                   for k, j in jobs.items())


def may_recover(row, owner, recipient, lane):
    target = row.get("to") if row["phase"] == "offered" else row.get("ready")
    if target != owner:
        # A third party must explicitly identify the second lost session, if any.
        return recipient == target
    if row["phase"] != "active" or recipient is not None:
        return False
    if not row.get("armed"):
        return True
    marker = row.get("rate_limit", {})
    return (row["armed"] == owner and lane in ("fable-limit", "claude-limit")
            and row.get("activity") == "interrupted" and row.get("standby_prompt")
            and marker.get("revision") == row["revision"])


def prompt_key(value):
    # Only use a canonical Claude prompt UUID. No prompt text is retained.
    if isinstance(value, str) and re.fullmatch(r"[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}", value):
        return hashlib.sha256(value.encode()).hexdigest()


def clear(row):
    row.pop("rate_limit", None)
    if active := row.pop("standby_prompt", None):
        row["retired_prompt"] = active


def resume(row, prompt_id, event):
    """Expire a previous failure before the owner can continue or submit a different turn."""
    if not row.get("armed"):
        return
    interrupted = row.get("rate_limit")
    key = prompt_key(prompt_id)
    if event == "stop" or interrupted or event == "prompt" or (
            key and key != row.get("retired_prompt") and key != row.get("standby_prompt")):
        clear(row)
    if event != "stop" and key and key != row.get("retired_prompt"):
        row.setdefault("standby_prompt", key)
    if interrupted:
        return ("Prior interruption revoked. Verify outstanding writers and standby status. "
                "Only a fresh Fable prompt can trigger another wake.")
    if event == "prompt" and not row.get("standby_prompt"):
        return "Standby cannot match this prompt. Check the Claude prompt ID and the assignment."


def fable_prompt(registry, owner, prompt_id):
    if not registry.file.exists():
        return ""
    warnings = []
    with registry.records(True) as jobs:
        for name, row in jobs.items():
            if row.get("previous") == owner and row["owner"] != owner:
                warnings.append(f"Do not write {name}. Ownership moved to {row['owner']}.")
            if row["owner"] != owner or row["phase"] != "active":
                continue
            if not row.get("armed"):
                if row.get("ready"):
                    warnings.append(f"{name}: standby inactive. A ready recipient alone gets no quota notice.")
                continue
            warning = resume(row, prompt_id, "prompt")
            row.update(revision=row["revision"] + 1, activity="prompt")
            if warning:
                warnings.append(f"{name}: {warning}")
            if not dedicated(jobs, name, owner, row["armed"]):
                warnings.append(f"{name}: standby inactive. Check for conflicting jobs.")
    return "\n".join(warnings)


def interrupt(registry, owner, prompt_id, observed):
    """Consume only a failure from the current armed turn, once."""
    key = prompt_key(prompt_id)
    if not key or not owner.startswith("fable/") or not registry.file.exists():
        return
    with registry.records(True) as jobs:
        for job, row in jobs.items():
            to = row.get("armed")
            if (not to or row["owner"] != owner or row["phase"] != "active"
                    or row.get("standby_prompt") != key or to != row.get("ready")
                    or row.get("rate_limit") or not row.get("next")
                    or not re.fullmatch(r"astra/[0-9a-f-]{36}", to)
                    or not dedicated(jobs, job, owner, to)
                    or not re.fullmatch(r"[a-z0-9][a-z0-9.-]{0,47}", job)):
                continue
            revision = row["revision"] + 1
            row.update(activity="interrupted", observed=observed, observed_head=registry.head(), revision=revision,
                       rate_limit={"revision": revision, "delivery": "unconfirmed"})
            return job, to, revision
