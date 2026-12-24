#!/usr/bin/env python3
"""The fast hand: hand a small screen task over in one sentence.

  run "<request>"   do it; blocks, prints questions, words and the end as JSON lines
  answer yes|no [N] [--run ID]   answer the open question (its number and run stand in it)
  stop              stop the running run and let go of everything
  status            the running run, its question, the brain, the last end
  up, down          start or stop the brain (a run starts it by itself)

Exit codes of `run`: 0 done, 2 stopped by a no or by `stop`, 3 anything else; 137 or 138 (killed): it
stood still and was ended from outside, the log's last lines say why.
"""
import time
CALLED = time.monotonic()   # first of all: the log shows how long the start took

import argparse  # noqa: E402
from contextlib import contextmanager, nullcontext, suppress  # noqa: E402
import json  # noqa: E402
import math  # noqa: E402
import os  # noqa: E402
from pathlib import Path  # noqa: E402
import signal  # noqa: E402
import sys  # noqa: E402

import brain  # noqa: E402
import guard  # noqa: E402
import ways  # noqa: E402
from client import FastHand, Settings, serve_control  # noqa: E402
from control import call_control  # noqa: E402
from eye import PictureEye, frame_size  # noqa: E402
from locks import Taken, alone  # noqa: E402
from names import Reader, named_at  # noqa: E402
from runlog import RunLog, events  # noqa: E402
from sign import Sign  # noqa: E402

MODEL = "gpt-6.1-terra"
LANGUAGES = ("tur", "eng")      # what the picture reader reads; the data of each lies in <home>/tessdata
STOP_ANSWER_S = 2       # a living run answers a `stop` at once
OPENING_S = 30          # the desktop is open by then,
CLOSING_S = 20          # and after its closing the whole program is gone by then: past them the guard ends the run
LEAST_WIDTH = 800       # pixels of a frame: a smaller picture of a whole screen cannot be read
FAILED = 3


class Refused(Exception):
    """The command cannot be done; the text says why."""


class Arguments(argparse.ArgumentParser):
    def error(self, message):
        self.print_usage(sys.stderr)
        self.exit(FAILED, f"{self.prog}: {message}\n")


def arguments(argv):
    parser = Arguments(prog="fasthand.py", description=__doc__,
                       formatter_class=argparse.RawDescriptionHelpFormatter)
    verbs = parser.add_subparsers(dest="verb", required=True)
    run = verbs.add_parser("run", help="do a request")
    run.add_argument("request")
    run.add_argument("--dry-run", action="store_true", help="nothing reaches the hand")
    run.add_argument("--picture", metavar="FILE", help="show the brain this picture instead of the screen")
    run.add_argument("--approve", action="append", choices=("return", "unnamed"), default=[],
                     help="do not ask for a plain Return / for a click on something only read from the picture")
    run.add_argument("--model", default=MODEL)
    run.add_argument("--scale", type=float, default=0.5, help="size of the frames, above 0, at most 1")
    run.add_argument("--ask-timeout", type=float, default=Settings.ask_timeout_s, metavar="S",
                     help="seconds a question waits; silence is a no")
    answer = verbs.add_parser("answer", help="answer the open question")
    answer.add_argument("word", choices=("yes", "no"))
    answer.add_argument("number", nargs="?", type=int)
    answer.add_argument("--run", metavar="ID", help="only if the question is this run's")
    verbs.add_parser("stop", help="stop the running run")
    verbs.add_parser("status", help="show how things stand")
    verbs.add_parser("up", help="start the brain").add_argument("--model", default=MODEL)
    verbs.add_parser("down", help="stop the brain")
    args = parser.parse_args(argv)
    if args.verb == "run":
        if not args.request.strip():
            parser.error("the request is empty")
        if args.picture and not args.dry_run:
            parser.error("--picture is for --dry-run only")
        if not 0 < args.scale <= 1:
            parser.error("--scale must be above 0 and at most 1")
        if not 0 < args.ask_timeout < math.inf:
            parser.error("--ask-timeout must be a number above 0")
    return args


# --- the verbs: each gives the exit code ----------------------------------------
def run(args, home):
    ending = _Ending()
    path = home / "logs" / f"{time.strftime('%Y%m%d-%H%M%S')}-{os.getpid()}.jsonl"
    with (_alone(home), _whole_desktop(args), guard.at_work(home, path),
          _desktop(args, home, path) as (eye, hand, namer, search, front)):
        if frame_size(eye.screen, args.scale)[0] < LEAST_WIDTH:
            raise Refused(f"--scale {args.scale:g} gives a picture too small to read: at least {LEAST_WIDTH} pixels wide")
        awake = _awake(home, args.model)
        log = RunLog(path)
        fast_hand = FastHand(
            url=awake.url, token=awake.token, eye=eye, hand=hand, namer=namer, log=log,
            settings=Settings(ask_timeout_s=args.ask_timeout), dry_run=args.dry_run,
            approve=frozenset(args.approve), scale=args.scale, out=_print_event, search=search, called=CALLED,
            front=front, ways=ways.told())
        ending.fast_hand = fast_hand
        door = serve_control(fast_hand, home / "control.sock")
        try:
            return fast_hand.run(args.request).exit_code
        finally:
            door.close()
            log.close()
            brain.used(home)


def answer(args, home):
    given = call_control(home / "control.sock", "answer", approved=args.word == "yes", number=args.number,
                         run=args.run)
    return 0 if given else 1


def stop(args, home):
    at_work = guard.running(home)
    answer = call_control(home / "control.sock", "stop", patience=STOP_ANSWER_S)
    if at_work:
        at_work.see_it_stop(answer)
    return 0 if at_work or answer else 1


def status(args, home):
    now = call_control(home / "control.sock", "status") or {"run": None, "question": None}
    state = brain.running(home)
    now["brain"] = state and {name: state[name] for name in ("model", "port", "pid")}
    now["last"] = _last_end(home / "logs")
    print(json.dumps(now, ensure_ascii=False))
    return 0


def up(args, home):
    with _alone(home):
        _awake(home, args.model)
    return 0


def down(args, home):
    with _alone(home):
        brain.down(home)
    return 0


# --- what they need ---------------------------------------------------------------
@contextmanager
def _alone(home):
    """One run at a time: the lock is on the folder itself. Whoever stops the brain takes it too."""
    try:
        with alone(home):
            yield
    except Taken:
        raise Refused("another run is going on") from None


@contextmanager
def _whole_desktop(args):
    """One hand on one mouse, whatever home it was started with: the lock lies with the login
    session, where the desktop itself lives. A dry run moves nothing and needs none."""
    session = Path(os.environ.get("XDG_RUNTIME_DIR") or f"/run/user/{os.getuid()}")
    try:
        with nullcontext() if args.dry_run else alone(session / "dxb-fast-hand.lock"):
            yield
    except Taken:
        raise Refused("another fast hand is at work on this desktop") from None


@contextmanager
def _desktop(args, home, log):
    """`(eye, hand, namer, search, front)`: a picture, or the real screen, with a guard over its hand."""
    reader = Reader(home, LANGUAGES)
    if args.picture:
        try:
            eye = PictureEye(args.picture)
        except OSError as exc:
            raise Refused(f"the picture cannot be read: {exc}") from exc
        yield eye, None, lambda x, y: named_at(reader, eye.look().picture, x, y), None, None
        return
    sign = Sign() if args.dry_run else guard.start(log)
    sign.busy("opening the desktop", OPENING_S)
    from desktop import Desktop  # only a real run touches the desktop's own modules
    with Desktop(reader, sign) as desktop:
        sign.idle()
        try:
            yield desktop.eye, None if args.dry_run else desktop.hand, desktop.namer, desktop.search, desktop.front
        finally:
            sign.busy("closing the desktop", CLOSING_S)


def _awake(home, model):
    awake = brain.ensure(home, model)
    print(f"brain: {'started' if awake.cold else 'running'}, {awake.model}, {awake.seconds:.2f} s", file=sys.stderr)
    return awake


class _Ending:
    """SIGINT and SIGTERM work as `stop`; while there is no run yet they end the program."""

    def __init__(self):
        self.fast_hand = None
        for sign in (signal.SIGINT, signal.SIGTERM):
            signal.signal(sign, self._called)

    def _called(self, *_):
        if self.fast_hand is None:
            raise SystemExit(2)
        self.fast_hand.stop()


def _print_event(event):
    print(json.dumps(event, ensure_ascii=False), flush=True)


def _last_end(logs):
    for path in sorted(logs.glob("*.jsonl"), reverse=True):
        rows = events(path)
        if rows and rows[-1]["ev"] == "end":
            return rows[-1]
    return None


def _private(home):
    """Our folders, for their owner only, whatever they were before. The brain's own Codex home
    is not ours to touch."""
    folders = [home, *(home / name for name in ("work", "logs", "tessdata"))]
    for folder in folders:
        folder.mkdir(parents=True, exist_ok=True)
        folder.chmod(0o700)
    for log in (home / "logs").iterdir():
        with suppress(FileNotFoundError):   # a guard has just cleared its run's stack file away
            log.chmod(0o600)


def main(argv=None):
    args = arguments(argv)
    home = Path(os.environ.get("FASTHAND_HOME") or Path.home() / ".local/share/dxb/fast-hand")
    _private(home)
    verbs = {"run": run, "answer": answer, "stop": stop, "status": status, "up": up, "down": down}
    try:
        return verbs[args.verb](args, home)
    except (Refused, brain.BrainError, guard.NoGuard) as exc:
        print(f"fasthand: {exc}", file=sys.stderr)
        return FAILED


if __name__ == "__main__":
    sys.exit(main())
