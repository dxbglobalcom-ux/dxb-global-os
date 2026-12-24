"""The guard over a run: a small process of its own, which cannot freeze with it. When the
run stops living, or a key it put down does not come up, the guard ends it. The desktop
session closes with the process, and the compositor lets go of every key and button.

Run as a program (`guard.py <page> <process> <log>`, the first two inherited descriptors)
this file is the guard. The run itself uses `start` and `at_work`; the `stop` command uses
`running`, so that it can end a run without its help too.
"""
from contextlib import contextmanager
import faulthandler
import json
import mmap
import os
from pathlib import Path
import select
import signal
import subprocess
import sys
import threading
import time

from locks import Taken, alone
from processes import born
from runlog import RunLog, events
from sign import PAGE_BYTES, Sign

PROGRAM = __file__
START_S = 5         # until the guard is there
BEAT_S = 0.2        # the run renews its sign of life this often
LOOK_S = 0.1        # the guard looks this often
LOOKS = 3           # one look too late may be the guard's own fault: the whole machine may have stood still
STACKS_S = 1        # until a process has written its stacks and ended
WIND_DOWN_S = 10    # a run that answers lets go, says goodbye to the brain and closes the desktop
KILLED_S = 5        # until a killed process is gone; one that hangs in the kernel does nothing more either way
NO_ANSWER_S = 3     # one that says nothing may still be starting: it ends by SIGTERM, if it lives
WRITES_STACKS = signal.SIGUSR1


class NoGuard(RuntimeError):
    """The guard did not start: there must be no run without one."""


# --- the run's side ---------------------------------------------------------------
def start(log):
    """Put a guard over this process; `log` is the log the run writes or will write. Gives the
    `Sign` on which the hand notes what it has put down. The guard ends with the process."""
    shared = os.memfd_create("fast-hand-sign")
    os.truncate(shared, PAGE_BYTES)
    sign = Sign(mmap.mmap(shared, PAGE_BYTES))
    # Written from the signal handler, without the interpreter; `chain`: the signal then ends the process.
    stacks = os.open(_stacks_of(log), os.O_WRONLY | os.O_CREAT | os.O_APPEND, 0o600)
    faulthandler.register(WRITES_STACKS, file=stacks, all_threads=True, chain=True)
    sign.alive()
    itself = os.pidfd_open(os.getpid())
    guard = subprocess.Popen([sys.executable, PROGRAM, str(shared), str(itself), str(log)], cwd="/",
                             pass_fds=(shared, itself), start_new_session=True, stdin=subprocess.DEVNULL,
                             stderr=subprocess.DEVNULL)
    os.close(shared)
    os.close(itself)
    threading.Thread(target=_beat, args=(sign, guard), name="fast-hand-alive", daemon=True).start()
    deadline = time.monotonic() + START_S
    while not sign.watched:
        if guard.poll() is not None or time.monotonic() >= deadline:
            _clear_away(log)
            raise NoGuard("the guard over the run did not start")
        time.sleep(0.005)
    return sign


def _beat(sign, guard):
    while guard.poll() is None:
        sign.alive()
        time.sleep(BEAT_S)
    # It outlives a run by itself: somebody has ended it. No hand without a guard.
    print("fasthand: the guard over the run is gone, the run is stopped", file=sys.stderr)
    os.kill(os.getpid(), signal.SIGTERM)


@contextmanager
def at_work(home, log):
    """This process is the running run of `home`, as `running` finds it."""
    note = _note(home)
    note.unlink(missing_ok=True)    # of a run that was killed
    with os.fdopen(os.open(note, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600), "w") as out:
        json.dump({"pid": os.getpid(), "born": born(os.getpid()), "log": str(log)}, out)
    try:
        yield
    finally:
        note.unlink(missing_ok=True)


# --- from outside -----------------------------------------------------------------
def running(home):
    """The process of the running run, or `None`."""
    try:
        state = json.loads(_note(home).read_text())
        process = os.pidfd_open(state["pid"])
    except (OSError, ValueError):
        return None
    if born(state["pid"]) != state["born"]:
        os.close(process)
        return None
    return RunProcess(process, Path(state["log"]))


class RunProcess:
    """A run seen from another process, held by a descriptor: a signal sent here reaches that
    very process or none, even when its pid has been given away."""

    def __init__(self, process, log):
        self._process = process
        self.log = log

    def gone(self, within=0):
        """Whether it has ended, `within` seconds at the latest."""
        return bool(select.select([self._process], [], [], within)[0])

    def see_it_stop(self, answer):
        """It was told to stop: come back when it is gone. `answer`: what it said, `None` when nothing."""
        if not answer:
            self._signal(signal.SIGTERM)
        if not self.gone(NO_ANSWER_S if answer is None else WIND_DOWN_S):
            self.put_down("it was told to stop and did not end")

    def put_down(self, why):
        """End it, with its stacks if it can still write them, and close its log. Gives the
        log's `end`; `None` when it had one already. The guard and a `stop` may both come: the
        second finds the process gone."""
        with _one_at_a_time(self.log):
            if self.gone():
                return None
            self._signal(WRITES_STACKS)
            self._signal(signal.SIGCONT)    # a process that was stopped takes no signal until it is woken
            ended_by = WRITES_STACKS
            if not self.gone(STACKS_S):
                ended_by = signal.SIGKILL
                self._signal(ended_by)
                self.gone(KILLED_S)
            return self._close_log(f"the run stood still and was ended from outside: {why}", 128 + ended_by)

    def _signal(self, sign):
        try:
            signal.pidfd_send_signal(self._process, sign)
        except ProcessLookupError:
            pass

    def _close_log(self, message, exit_code):
        if any(row["ev"] == "end" for row in events(self.log)):
            return None
        log = RunLog(self.log)
        log.write("error", code="frozen", message=message,
                  stacks=str(_stacks_of(self.log)) if _stacks_written(self.log) else None)
        end = log.end("frozen", exit_code, message, "frozen")
        log.close()
        return end


@contextmanager
def _one_at_a_time(log):
    while True:
        try:
            with alone(log):
                yield
                return
        except Taken:
            time.sleep(LOOK_S)


def _note(home):
    return Path(home) / "run.json"


def _stacks_of(log):
    return Path(log).with_suffix(".stacks")


def _stacks_written(log):
    try:
        return _stacks_of(log).stat().st_size > 0
    except FileNotFoundError:
        return False


def _clear_away(log):
    """The stack file is there from the start; of a run that needed none nothing is left."""
    if not _stacks_written(log):
        _stacks_of(log).unlink(missing_ok=True)


# --- the guard itself ---------------------------------------------------------------
def _watch(sign, run):
    """Until the run's process is gone, by itself or by our hand; what we wrote as its `end`."""
    sign.watch()
    late = 0
    while not run.gone(LOOK_S):
        why = sign.overdue(time.monotonic())
        late = late + 1 if why else 0
        if late == LOOKS:
            return run.put_down(why)
    return None


def _guard(page, process, log):
    end = _watch(Sign(mmap.mmap(page, PAGE_BYTES)), RunProcess(process, log))
    _clear_away(log)
    # The run's caller reads our standard output too. If it does not, we do not wait for it.
    if end and select.select([], [sys.stdout], [], 0)[1]:
        print(json.dumps(end, ensure_ascii=False), flush=True)


if __name__ == "__main__":
    _guard(int(sys.argv[1]), int(sys.argv[2]), Path(sys.argv[3]))
