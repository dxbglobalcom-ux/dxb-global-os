"""The brain: a separate local program (Freefall), started here, kept warm between runs
and stopped when nobody has used it for a while.

`<home>/brain.json` names the running one. Run as a program (`brain.py <home>`) this file
is the watch that stops an unused brain.
"""
from contextlib import suppress
from dataclasses import dataclass
import hashlib
import hmac
import json
import os
from pathlib import Path
import secrets
import select
import signal
import socket
import subprocess
import sys
import time

from locks import Taken, alone
from processes import born as _born

START_S = 20
STOP_S = 5
LEFT_OVER_S = 2     # what the brain has started may end by itself for this long after it
IDLE_S = 15 * 60
BUSY_S = 5          # while a run is going on the idle watch looks again this often
LEVEL_IN_ITS_SETTINGS = "low"   # `brain.toml`; another one is given to the process
# What the brain and the Codex it starts need of the caller's environment, and nothing else:
# no key, no other program's settings, no way to the desktop.
NEEDED = frozenset("""
    PATH HOME USER LOGNAME SHELL TMPDIR LANG LANGUAGE TERM SSL_CERT_FILE SSL_CERT_DIR
    HTTPS_PROXY HTTP_PROXY NO_PROXY ALL_PROXY https_proxy http_proxy no_proxy all_proxy""".split())


class BrainError(RuntimeError):
    """The brain did not start."""


@dataclass(frozen=True, kw_only=True)
class Brain:
    url: str
    token: str
    model: str
    pid: int
    cold: bool      # started for this call
    seconds: float  # until it was ready


def owner_proof(token, role, nonce):
    """What one side sends to show the other that it holds the token."""
    return hmac.new(token.encode(), f"freefall owner {role}\n{nonce}".encode("ascii"), hashlib.sha256).hexdigest()


def ensure(home, model, effort=LEVEL_IN_ITS_SETTINGS):
    """A running brain with this model that thinks at this level, started when there is none."""
    home, began = Path(home), time.monotonic()
    state = running(home)
    if state and (state["model"], state.get("effort", LEVEL_IN_ITS_SETTINGS)) == (model, effort):
        used(home)
        return _brain(state, cold=False, began=began)
    down(home)
    state = _start(home, model, effort)
    _state_file(home).unlink(missing_ok=True)   # made anew: only its owner may ever read it
    with os.fdopen(os.open(_state_file(home), os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600), "w") as out:
        json.dump(state, out)
    subprocess.Popen([sys.executable, __file__, str(home)], cwd="/", start_new_session=True,
                     stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    return _brain(state, cold=True, began=began)


def running(home):
    """`{pid, born, port, token, model, effort}` of the running brain, or `None`."""
    try:
        state = json.loads(_state_file(home).read_text())
    except (FileNotFoundError, ValueError):
        return None
    return state if _born(state["pid"]) == state["born"] else None


def used(home):
    """Note that the brain is wanted now: its idle time starts again."""
    with suppress(FileNotFoundError):  # stopped meanwhile
        os.utime(_state_file(home))


def down(home):
    """Stop the brain; whether there was one."""
    state = running(home)
    if state:
        _stop(state["pid"], state["born"])
    _state_file(home).unlink(missing_ok=True)
    return state is not None


def _state_file(home):
    return Path(home) / "brain.json"


def _brain(state, *, cold, began):
    return Brain(url=f"ws://127.0.0.1:{state['port']}/v1/session", token=state["token"], model=state["model"],
                 pid=state["pid"], cold=cold, seconds=time.monotonic() - began)


def _start(home, model, effort):
    work, logs = home / "work", home / "logs"
    for folder in (work, logs):
        folder.mkdir(parents=True, exist_ok=True)
    port, token = _free_port(), secrets.token_hex(32)
    command = json.loads(os.environ.get("FASTHAND_BRAIN_COMMAND", "null")) or [str(home / "venv/bin/freefall")]
    command += ["serve", "--config", str(home / "brain.toml"), "--provider", f"chatgpt:{model}", "--port", str(port)]
    with os.fdopen(os.open(logs / "brain.log", os.O_WRONLY | os.O_CREAT | os.O_APPEND, 0o600), "ab") as log:
        try:
            process = subprocess.Popen(command, cwd=work, env=_environment(home, token, effort), start_new_session=True,
                                       stdin=subprocess.DEVNULL, stdout=log, stderr=log)
        except OSError as exc:
            raise BrainError(f"the brain cannot be started: {exc}") from exc
    try:
        _wait_until_ready(process, port)
    except BaseException:
        started = _family(process.pid)
        process.kill()
        process.wait()
        _end(started)
        raise
    return {"pid": process.pid, "born": _born(process.pid), "port": port, "token": token, "model": model,
            "effort": effort}


def _environment(home, token, effort):
    """Of the caller's only what is needed: the brain has its own sign-in."""
    kept = {name: value for name, value in os.environ.items() if name in NEEDED or name.startswith("LC_")}
    return kept | {"CODEX_HOME": str(home / "codex-home"), "FREEFALL_OWNER_TOKEN": token} | (
        {} if effort == LEVEL_IN_ITS_SETTINGS else {"FREEFALL_CODEX_EFFORT": effort})


def _free_port():
    with socket.socket() as probe:
        probe.bind(("127.0.0.1", 0))
        return probe.getsockname()[1]


def _wait_until_ready(process, port):
    deadline = time.monotonic() + START_S
    while time.monotonic() < deadline:
        if process.poll() is not None:
            raise BrainError(f"the brain ended at its start with code {process.returncode}; see logs/brain.log")
        try:
            socket.create_connection(("127.0.0.1", port), timeout=1).close()
            return
        except OSError:
            time.sleep(0.05)
    raise BrainError(f"the brain did not answer within {START_S} s; see logs/brain.log")


def _stop(pid, born):
    """Asked first, then by force; what it had started goes with it either way."""
    started = _family(pid)
    for sign in (signal.SIGINT, signal.SIGKILL):
        with suppress(ProcessLookupError):
            os.kill(pid, sign)
        deadline = time.monotonic() + STOP_S
        while _born(pid) == born and time.monotonic() < deadline:
            time.sleep(0.02)
    _end(started)


def _family(pid):
    """`(pid, born)` of everything this process has started, and what that has started: a
    child may lead a session of its own, so the process group does not name them all. What
    has lost its parent already is known by the session the brain leads."""
    parents = {}
    for entry in Path("/proc").iterdir():
        if entry.name.isdigit():
            with suppress(FileNotFoundError, ProcessLookupError):
                fields = (entry / "stat").read_text().rpartition(")")[2].split()
                parents[int(entry.name)] = {int(fields[1]), int(fields[3])}
    family = {pid}
    while grown := {child for child, above in parents.items() if above & family} - family:
        family |= grown
    return [(child, _born(child)) for child in family - {pid}]


def _end(started):
    """See to it that none of these is left."""
    for sign in (signal.SIGTERM, signal.SIGKILL):
        for pid in _left(started):
            with suppress(ProcessLookupError):
                os.kill(pid, sign)
        deadline = time.monotonic() + LEFT_OVER_S
        while _left(started) and time.monotonic() < deadline:
            time.sleep(0.02)


def _left(started):
    return [pid for pid, born in started if born is not None and _born(pid) == born]


def _stop_when_idle(home):
    state = running(home)
    if state is None:
        return
    process = os.pidfd_open(state["pid"])
    while True:
        wait = IDLE_S - (time.time() - _state_file(home).stat().st_mtime)
        if wait <= 0:
            try:
                with alone(home):
                    down(home)
                    return
            except Taken:       # a run is going on, however long ago it began
                wait = min(BUSY_S, IDLE_S)
        if select.select([process], [], [], wait)[0]:
            return  # it has ended by itself or was stopped


if __name__ == "__main__":
    try:
        _stop_when_idle(Path(sys.argv[1]))
    except (FileNotFoundError, ProcessLookupError):
        pass  # the brain went away while we looked
