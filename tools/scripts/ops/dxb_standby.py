"""Validate a managed standby and notify it of a single local interruption."""
import json
from pathlib import Path
import subprocess
from subprocess import run
import time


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
                    and thread["model"] == "gpt-6.3-astra"
                    and thread.get("canAcceptDirectInput") is True
                    and not thread.get("parentThreadId"))
    except (OSError, ValueError, KeyError, TypeError, WebSocketException):
        return False


def wake_standby(registry, owner):
    pending = registry.interrupt(owner)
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
    row = registry.snapshot(job=job)[job]
    if row["revision"] != revision or row.get("armed") != to:
        return
    result = run([str(Path.home() / ".local/bin/codex"), "queue", "--thread", to.split("/")[1],
                  "--resume", "--message", message], timeout=4, cwd=registry.root, stdin=subprocess.DEVNULL,
                 stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    # Queued means only that the queue command succeeded. Resume may still require intervention.
    if result.returncode == 0:
        with registry.records(True, job=job) as jobs:
            row = jobs[job]
            if row.get("armed") == to and row.get("rate_limit", {}).get("revision") == revision:
                row["rate_limit"]["delivery"] = "queued"
