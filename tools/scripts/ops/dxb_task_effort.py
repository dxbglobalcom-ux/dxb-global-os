"""Let the interactive lead select this turn's work level using the conversation."""
from contextlib import contextmanager
import fcntl
import hashlib
import os
from pathlib import Path
import shlex
import sys
import tempfile
import time

from dxb_effort import _UUID, apply_turn, probe_turn

LEVELS = ("low", "medium", "high", "xhigh")
RUNTIME = Path(f"/run/user/{os.getuid()}/dxb-astra")
UNKNOWN = "No runtime change confirmed. Actual effort unknown."


def _write(path, value):
    path.parent.mkdir(mode=0o700, parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(dir=path.parent, delete=False, mode="w") as f:
        f.write(value)
    os.replace(f.name, path)


def _key(turn):
    return hashlib.sha256(turn.encode()).hexdigest()


@contextmanager
def _lock(runtime, sid):
    runtime.mkdir(mode=0o700, parents=True, exist_ok=True)
    with (runtime / f"{sid}.effort-lock").open("a") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        yield runtime / f"{sid}.effort-choice"


def fixed_turn(sid, turn, level, *, apply, runtime, cwd, explicit):
    """Serialize a direct instruction against any earlier offer on a steered turn."""
    if not all(isinstance(s, str) and _UUID.fullmatch(s) for s in (sid, turn)):
        return False
    try:
        with _lock(runtime, sid) as path:
            _write(path, "fixed:" + _key(turn))
            if explicit:
                (runtime / f"{sid}.effort-topic").unlink(missing_ok=True)
            return apply(sid, turn, level, cwd=cwd, explicit=explicit)
    except OSError:
        return apply(sid, turn, level, cwd=cwd, explicit=explicit)


def prepare_choice(sid, turn, *, runtime, cwd, cover=False):
    """Offer the command only to the same validated interactive turn."""
    ready = probe_turn(sid, turn, cwd)
    if ready is None:
        return "Selected effort persistent. No automatic change requested."
    if not ready:
        return UNKNOWN
    try:
        with _lock(runtime, sid) as path:
            if path.exists() and path.read_bytes() == ("fixed:" + _key(turn)).encode():
                return "Keep the direct instruction for this turn. Verify actual effort."
            _write(path, _key(turn))
    except OSError:
        return UNKNOWN
    topic = runtime / f"{sid}.effort-topic"
    previous = ""
    try:
        if 0 <= time.time() - topic.stat().st_mtime < 1800:
            level = topic.read_text().strip()
            if level in LEVELS:
                previous = f"Previous choice: {level}. "
    except (OSError, UnicodeError):
        pass
    if cover:
        previous += "Registered cover: use xhigh for lead work. "
    return (previous + "Judge the actual task from the full conversation before replying or working. "
            "Keep the work level across a short approval or follow-up, reassess a change of topic. "
            "Choose low for trivial tasks, medium for routine work, high for important questions, "
            "evaluation, planning and engineering, xhigh for critical decisions or complex architecture. "
            "As your first action, replace LEVEL with your choice and run "
            f"`python3 -B {shlex.quote(str(Path(__file__).resolve()))} {turn} LEVEL`. "
            "Check the relevant source before advice. Verify step_effort on a subsequent step "
            "with ~/.local/bin/dxb-astra ctx. A request alone is not proof.")


def choose_for_turn(sid, turn, level, *, runtime, cwd):
    if level not in LEVELS or not all(isinstance(s, str) and _UUID.fullmatch(s) for s in (sid, turn)):
        return False
    try:
        with _lock(runtime, sid) as path:
            if path.read_bytes() != _key(turn).encode():
                return False
            result = apply_turn(sid, turn, level, cwd=cwd)
            if result is True:
                try:
                    _write(runtime / f"{sid}.effort-topic", level)
                except OSError:
                    pass  # The hint is optional. The verified request already succeeded.
            return result
    except OSError:
        return False


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit("Expected TURN LEVEL")
    turn, level = sys.argv[1:]
    result = choose_for_turn(os.environ.get("CODEX_THREAD_ID"), turn, level,
                             runtime=RUNTIME, cwd=Path.cwd())
    if result is False:
        sys.exit(UNKNOWN)
    print("Persistent preserved." if result is None else f"Requested {level} for subsequent steps only.")
