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

START_S = 20
STOP_S = 5
IDLE_S = 15 * 60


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


def ensure(home, model):
    """A running brain with this model, started when there is none."""
    home, began = Path(home), time.monotonic()
    state = running(home)
    if state and state["model"] == model:
        used(home)
        return _brain(state, cold=False, began=began)
    down(home)
    state = _start(home, model)
    with os.fdopen(os.open(_state_file(home), os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600), "w") as out:
        json.dump(state, out)
    subprocess.Popen([sys.executable, __file__, str(home)], cwd="/", start_new_session=True,
                     stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    return _brain(state, cold=True, began=began)


def running(home):
    """`{pid, born, port, token, model}` of the running brain, or `None`."""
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


def _start(home, model):
    work, logs = home / "work", home / "logs"
    for folder in (work, logs):
        folder.mkdir(parents=True, exist_ok=True)
    port, token = _free_port(), secrets.token_hex(32)
    command = json.loads(os.environ.get("FASTHAND_BRAIN_COMMAND", "null")) or [str(home / "venv/bin/freefall")]
    command += ["serve", "--config", str(home / "brain.toml"), "--provider", f"chatgpt:{model}", "--port", str(port)]
    with open(logs / "brain.log", "ab") as log:
        try:
            process = subprocess.Popen(command, cwd=work, env=_environment(home, token), start_new_session=True,
                                       stdin=subprocess.DEVNULL, stdout=log, stderr=log)
        except OSError as exc:
            raise BrainError(f"the brain cannot be started: {exc}") from exc
    try:
        _wait_until_ready(process, port)
    except BaseException:
        process.kill()
        process.wait()
        raise
    return {"pid": process.pid, "born": _born(process.pid), "port": port, "token": token, "model": model}


def _environment(home, token):
    """The caller's, without other programs' keys and settings: the brain has its own sign-in."""
    kept = {name: value for name, value in os.environ.items()
            if not name.endswith("_API_KEY") and not name.startswith(("CLAUDE", "ANTHROPIC", "OPENAI", "FASTHAND_"))}
    return kept | {"CODEX_HOME": str(home / "codex-home"), "FREEFALL_OWNER_TOKEN": token}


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


def _born(pid):
    """When the process started (kernel ticks), so that a reused pid is not taken for it.
    `None` when it is gone."""
    try:
        fields = Path(f"/proc/{pid}/stat").read_text().rpartition(")")[2].split()
    except (FileNotFoundError, ProcessLookupError):
        return None
    return None if fields[0] == "Z" else int(fields[19])


def _stop(pid, born):
    # Asked first; then by force, with what it started (it leads its own process group).
    for send, sign in ((os.kill, signal.SIGINT), (os.killpg, signal.SIGKILL)):
        try:
            send(pid, sign)
        except ProcessLookupError:
            return
        deadline = time.monotonic() + STOP_S
        while time.monotonic() < deadline:
            if _born(pid) != born:
                return
            time.sleep(0.02)


def _stop_when_idle(home):
    state = running(home)
    if state is None:
        return
    process = os.pidfd_open(state["pid"])
    while True:
        idle = time.time() - _state_file(home).stat().st_mtime
        if idle >= IDLE_S:
            down(home)
            return
        if select.select([process], [], [], IDLE_S - idle)[0]:
            return  # it has ended by itself or was stopped


if __name__ == "__main__":
    try:
        _stop_when_idle(Path(sys.argv[1]))
    except (FileNotFoundError, ProcessLookupError):
        pass  # the brain went away while we looked
