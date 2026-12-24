#!/usr/bin/env python3
"""The fast hand: hand a small screen task over in one sentence.

  run "<request>"   do it; blocks, prints questions, words and the end as JSON lines
  answer yes|no [N] answer the open question of the running run
  stop              stop the running run and let go of everything
  status            the running run, its question, the brain, the last end
  up, down          start or stop the brain (a run starts it by itself)

Exit codes of `run`: 0 done, 2 stopped by a no or by `stop`, 3 anything else.
"""
import argparse
from contextlib import contextmanager
import fcntl
import json
import os
from pathlib import Path
import signal
import sys
import time

import brain
from asking import Named
from client import FastHand, Settings, serve_control
from control import call_control
from eye import PictureEye
from names import Reader, written_at
from runlog import RunLog, events

MODEL = "gpt-6.1-terra"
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
        if not args.ask_timeout > 0:
            parser.error("--ask-timeout must be above 0")
    return args


# --- the verbs: each gives the exit code ----------------------------------------
def run(args, home):
    ending = _Ending()
    with _alone(home), _desktop(args, home) as (eye, hand, namer):
        awake = _awake(home, args.model)
        log = RunLog(home / "logs" / f"{time.strftime('%Y%m%d-%H%M%S')}-{os.getpid()}.jsonl")
        fast_hand = FastHand(
            url=awake.url, token=awake.token, eye=eye, hand=hand, namer=namer, log=log,
            settings=Settings(ask_timeout_s=args.ask_timeout), dry_run=args.dry_run,
            approve=frozenset(args.approve), scale=args.scale, out=_print_event)
        ending.fast_hand = fast_hand
        door = serve_control(fast_hand, home / "control.sock")
        try:
            return fast_hand.run(args.request).exit_code
        finally:
            door.close()
            log.close()
            brain.used(home)


def answer(args, home):
    given = call_control(home / "control.sock", "answer", approved=args.word == "yes", number=args.number)
    return 0 if given else 1


def stop(args, home):
    return 0 if call_control(home / "control.sock", "stop") else 1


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
    brain.down(home)
    return 0


# --- what they need ---------------------------------------------------------------
@contextmanager
def _alone(home):
    """One run at a time: the lock is on the folder itself and ends with this process."""
    folder = os.open(home, os.O_RDONLY)
    try:
        try:
            fcntl.flock(folder, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            raise Refused("another run is going on") from None
        yield
    finally:
        os.close(folder)


@contextmanager
def _desktop(args, home):
    """`(eye, hand, namer)`: a picture, or the real screen."""
    reader = Reader(home)
    if args.picture:
        try:
            eye = PictureEye(args.picture)
        except OSError as exc:
            raise Refused(f"the picture cannot be read: {exc}") from exc
        yield eye, None, lambda x, y: Named(None, written_at(reader, eye.look().picture, x, y))
        return
    from desktop import Desktop  # only a real run touches the desktop's own modules
    with Desktop(reader) as desktop:
        yield desktop.eye, None if args.dry_run else desktop.hand, desktop.namer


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


def main(argv=None):
    args = arguments(argv)
    home = Path(os.environ.get("FASTHAND_HOME") or Path.home() / ".local/share/dxb/fast-hand")
    for folder in ("work", "logs", "tessdata"):
        (home / folder).mkdir(parents=True, exist_ok=True)
    verbs = {"run": run, "answer": answer, "stop": stop, "status": status, "up": up, "down": down}
    try:
        return verbs[args.verb](args, home)
    except (Refused, brain.BrainError) as exc:
        print(f"fasthand: {exc}", file=sys.stderr)
        return FAILED


if __name__ == "__main__":
    sys.exit(main())
