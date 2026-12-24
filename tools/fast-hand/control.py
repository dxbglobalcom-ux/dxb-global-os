"""The small door of a running run: a Unix socket through which another process asks how
it stands, answers its question or stops it. One JSON line in, one JSON line out.
"""
import json
import os
from pathlib import Path
import socket
import threading

PATIENCE_S = 5


def serve_control(fast_hand, path):
    """Open the door of `fast_hand` at `path`; `close()` of what comes back shuts it."""
    return _Door(fast_hand, Path(path))


def call_control(path, verb, patience=PATIENCE_S, **request):
    """What the running run says, or `None` when there is none, or it says nothing for `patience` seconds."""
    with socket.socket(socket.AF_UNIX) as link:
        link.settimeout(patience)
        try:
            link.connect(os.fspath(path))
            link.sendall(json.dumps({"verb": verb, **request}).encode() + b"\n")
            return json.loads(link.makefile().readline())
        except (OSError, ValueError):
            return None


class _Door:
    def __init__(self, fast_hand, path):
        self._path = path
        self._verbs = {
            "status": lambda request: fast_hand.status(),
            "answer": lambda request: fast_hand.answer(request["approved"] is True, request.get("number"),
                                                       request.get("run"), request.get("key")),
            "stop": lambda request: fast_hand.stop(),
        }
        self._socket = socket.socket(socket.AF_UNIX)
        os.fchmod(self._socket.fileno(), 0o600)  # before bind: the file is never open to others
        path.unlink(missing_ok=True)
        self._socket.bind(os.fspath(path))
        self._socket.listen()
        self._thread = threading.Thread(target=self._serve, name="fast-hand-control", daemon=True)
        self._thread.start()

    def close(self):
        self._path.unlink(missing_ok=True)
        self._socket.shutdown(socket.SHUT_RDWR)
        self._thread.join()
        self._socket.close()

    def _serve(self):
        while True:
            try:
                link, _ = self._socket.accept()
            except OSError:
                return
            # Each caller by itself: one that has not finished its word must not hold up a stop.
            threading.Thread(target=self._serve_one, args=(link,), name="fast-hand-caller", daemon=True).start()

    def _serve_one(self, link):
        with link:
            link.settimeout(PATIENCE_S)
            try:
                request = json.loads(link.makefile().readline())
                answer = self._verbs[request["verb"]](request)
                link.sendall(json.dumps(answer).encode() + b"\n")
            except (OSError, ValueError, KeyError, TypeError):
                pass  # a caller that breaks off or speaks nonsense changes nothing
