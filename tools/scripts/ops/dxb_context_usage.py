"""Read only the current Codex thread's most recent context meter."""
import json
import os
from pathlib import Path
import stat
import uuid

from dxb_continuity import ROOT

SESSIONS = Path.home() / ".codex/sessions"
TRANSFER_AT = 450_000


def thread_usage(sid):
    """The last token count measures occupancy. Lifetime usage includes prior turns."""
    try:
        if str(uuid.UUID(sid)) != sid:
            return
        path, = SESSIONS.glob(f"*/*/*/rollout-*-{sid}.jsonl")
        if path.resolve() != path or not path.is_file():
            return
        with os.fdopen(os.open(path, os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK), "rb") as source:
            info = os.fstat(source.fileno())
            if not stat.S_ISREG(info.st_mode) or info.st_uid != os.getuid() or info.st_nlink != 1:
                return
            first = json.loads(source.readline(262144))
            meta = first["payload"]
            if first["type"] != "session_meta" or meta["id"] != sid or Path(meta["cwd"]) != ROOT:
                return
            source.seek(max(0, info.st_size - 1048576))
            for line in reversed(source.read(1048576).splitlines()):
                if b'"token_count"' not in line or len(line) > 32768:
                    continue
                try:
                    record = json.loads(line)
                except (ValueError, RecursionError):
                    continue
                if record.get("type") == "event_msg" and record["payload"].get("type") == "token_count":
                    usage = record["payload"].get("info")
                    if not usage:
                        continue
                    count = usage["last_token_usage"]["total_tokens"]
                    window = usage["model_context_window"]
                    if type(count) is int and type(window) is int and 0 <= count <= window:
                        return count, window
                    return
    except (OSError, ValueError, TypeError, KeyError, AttributeError, RecursionError):
        return
