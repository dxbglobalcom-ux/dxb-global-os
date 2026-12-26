#!/usr/bin/env python3
"""The fast hand: hand a small screen task over in one sentence.

  run "<request>"   do it; blocks, prints questions, words and the end as JSON lines
  answer yes|no [N] [--run ID]   answer the open question (its number and run stand in it)
  stop              stop the running run and let go of everything
  status            the running run, its question, the brain, the last end
  up, down          start or stop the brain (a run starts it by itself)
  brains            what the user's plan offers, and which one he has chosen
  choose NAME [LEVEL]   the brain for the runs to come

Exit codes of `run`: 0 done, 2 stopped by a no or by `stop`, 3 anything else; 137 or 138 (killed): it
stood still and was ended from outside, the log's last lines say why.
"""
import time
CALLED, STARTED = time.monotonic(), time.time()     # first of all: the log shows how long the start took

import argparse  # noqa: E402
from contextlib import contextmanager, nullcontext, suppress  # noqa: E402
from functools import partial  # noqa: E402
import json  # noqa: E402
import math  # noqa: E402
import os  # noqa: E402
from pathlib import Path  # noqa: E402
import select  # noqa: E402
import signal  # noqa: E402
import sys  # noqa: E402

import brain  # noqa: E402
import choice  # noqa: E402
import guard  # noqa: E402
import ways  # noqa: E402
from client import Direct, FastHand, Settings, serve_control  # noqa: E402
from control import call_control  # noqa: E402
from eye import PictureEye, frame_size  # noqa: E402
from locks import NotThisLock, Taken, alone, handed_over, holder  # noqa: E402
from names import Reader, named_at  # noqa: E402
from runlog import RunLog, events  # noqa: E402
from sign import Sign  # noqa: E402

LANGUAGES = ("tur", "eng")      # what the picture reader reads; the data of each lies in <home>/tessdata
STOP_ANSWER_S = 2       # a living run answers a `stop` at once
OPENING_S = 30          # the desktop is open by then,
CLOSING_S = 20          # and after its closing the whole program is gone by then: past them the guard ends the run
LEAST_WIDTH = 800       # pixels of a frame: a smaller picture of a whole screen cannot be read
HANDED_OVER_S = 2       # the user's box hands over what is for nobody else's eyes, on standard input
FAILED, STOPPED = 3, 2


class Refused(Exception):
    """The command cannot be done; the text says why, `code` in one word."""

    def __init__(self, why, code="arguments"):
        super().__init__(why)
        self.code = code


class Arguments(argparse.ArgumentParser):
    def error(self, message):
        self.print_usage(sys.stderr)
        raise Refused(message)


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
    run.add_argument("--direct", action="store_true", help="for the user's own box: its key, mark and lock come on standard input")
    _brain_options(run)
    run.add_argument("--scale", type=float, default=0.5, help="size of the frames, above 0, at most 1")
    run.add_argument("--ask-timeout", type=float, default=Settings.ask_timeout_s, metavar="S",
                     help="seconds a question waits; silence is a no")
    answer = verbs.add_parser("answer", help="answer the open question")
    answer.add_argument("word", choices=("yes", "no"))
    answer.add_argument("number", nargs="?", type=int)
    answer.add_argument("--run", metavar="ID", help="only if the question is this run's")
    verbs.add_parser("stop", help="stop the running run")
    verbs.add_parser("status", help="show how things stand")
    _brain_options(verbs.add_parser("up", help="start the brain"))
    verbs.add_parser("down", help="stop the brain")
    verbs.add_parser("brains", help="show the brains to choose from")
    choose = verbs.add_parser("choose", help="choose the brain for the runs to come")
    choose.add_argument("model")
    choose.add_argument("effort", nargs="?")
    args = parser.parse_args(argv)
    if args.verb == "run":
        if not args.request.strip():
            parser.error("the request is empty")
        if args.picture and not args.dry_run:
            parser.error("--picture is for --dry-run only")
        if args.direct and (args.dry_run or args.picture):
            parser.error("--direct is a real run")
        if not 0 < args.scale <= 1:
            parser.error("--scale must be above 0 and at most 1")
        if not 0 < args.ask_timeout < math.inf:
            parser.error("--ask-timeout must be a number above 0")
    return args


def _brain_options(parser):
    parser.add_argument("--model", metavar="NAME", help="the brain; without it the one the user has chosen")
    parser.add_argument("--effort", metavar="LEVEL", help="how hard it thinks")


# --- the verbs: each gives the exit code ----------------------------------------
def run(args, home):
    ending = _Ending()
    args.model, args.effort = _offered(args)
    path = _log_of_this_run(home)
    handed_over = _handed_over() if args.direct else None
    with (_whole_desktop(args, home, handed_over), _alone(home), guard.at_work(home, path),
          _desktop(args, home, path, handed_over) as desktop):
        if frame_size(desktop["eye"].screen, args.scale)[0] < LEAST_WIDTH:
            raise Refused(f"--scale {args.scale:g} gives a picture too small to read: at least {LEAST_WIDTH} pixels wide")
        awake = _awake(home, args.model, args.effort)
        log, door_at = RunLog(path), home / "control.sock"
        ending.fast_hand = fast_hand = FastHand(
            url=awake.url, token=awake.token, log=log,
            settings=Settings(ask_timeout_s=args.ask_timeout), dry_run=args.dry_run,
            approve=frozenset(args.approve), scale=args.scale, out=args.told, called=CALLED, ways=ways.told(), brain=(args.model, args.effort),
            direct=handed_over and Direct(handed_over["key"], handed_over["mark"], str(door_at)), **desktop)
        door = serve_control(fast_hand, door_at)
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
    model, effort = _offered(args)
    with _alone(home):
        _awake(home, model, effort)
    return 0


def down(args, home):
    with _alone(home):
        brain.down(home)
    return 0


def brains(args, home):
    print(json.dumps(choice.shown(), ensure_ascii=False))
    return 0


def choose(args, home):
    with _known_brain():
        choice.choose(args.model, args.effort)
    return 0


# --- what they need ---------------------------------------------------------------
@contextmanager
def _known_brain():
    try:
        yield
    except choice.NotOffered as exc:
        raise Refused(str(exc), "model") from None


def _offered(args):
    """The model and level this call is to work with, and the user's plan offers."""
    model, effort = choice.chosen(args.model, args.effort)
    with _known_brain():
        choice.check(model, effort)
    return model, effort


def _log_of_this_run(home):
    return home / "logs" / f"{time.strftime('%Y%m%d-%H%M%S', time.localtime(STARTED))}-{os.getpid()}.jsonl"


def _handed_over():
    """`{"key", "mark", "lock"}`: the one line the user's box writes on our standard input, taken only whole, with its end. It is on no
    command line and in no log."""
    line, until = b"", time.monotonic() + HANDED_OVER_S
    while not line.endswith(b"\n"):
        if not select.select([0], [], [], max(until - time.monotonic(), 0))[0] or not (more := os.read(0, 4096)):
            break
        line += more
    try:
        if line.count(b"\n") != 1 or not line.endswith(b"\n"):
            raise ValueError
        given = json.loads(line)
        key, mark, lock = given["key"], given["mark"], given["lock"]
        if not (_is_hex(key, 64) and _is_hex(mark, 8) and type(lock) is int):
            raise ValueError
    except (ValueError, KeyError, TypeError):
        raise Refused("--direct needs the box's key, mark and lock on standard input") from None
    return given


def _is_hex(text, length):
    return isinstance(text, str) and len(text) == length and set(text) <= set("0123456789abcdef")


@contextmanager
def _alone(home):
    """One run at a time: the lock is on the folder itself. Whoever stops the brain takes it too."""
    try:
        with alone(home):
            yield
    except Taken:
        raise Refused("another run is going on", "busy") from None


@contextmanager
def _whole_desktop(args, home, given):
    """One hand on one mouse, whatever home it was started with: the lock lies with the login
    session, where the desktop itself lives. A dry run moves nothing and needs none. The user's box holds it already and has handed
    it over (`given`)."""
    lock = Path(os.environ.get("XDG_RUNTIME_DIR") or f"/run/user/{os.getuid()}") / "dxb-fast-hand.lock"
    try:
        with (nullcontext() if args.dry_run else handed_over(lock, given["lock"]) if given
              else alone(lock, {"who": "run", "pid": os.getpid(), "home": str(home)})):
            yield
    except NotThisLock as exc:
        raise Refused(str(exc)) from None
    except Taken:
        his = holder(lock).get("who") == "box"
        raise Refused("the user's own box has the desktop" if his else "another fast hand is at work on this desktop", "busy") from None


@contextmanager
def _desktop(args, home, log, given):
    """What a `FastHand` is told of the desktop, by the names of its arguments: a picture, or the real screen, with a guard over its hand."""
    reader = Reader(home, LANGUAGES)
    if args.picture:
        try:
            eye = PictureEye(args.picture)
        except OSError as exc:
            raise Refused(f"the picture cannot be read: {exc}") from exc
        yield {"eye": eye, "hand": None, "namer": lambda x, y: named_at(reader, eye.look().picture, x, y)}
        return
    sign = Sign() if args.dry_run else guard.start(log)
    sign.busy("opening the desktop", OPENING_S)
    from desktop import Desktop  # only a real run touches the desktop's own modules
    with Desktop(reader, sign, **({"mark": given["mark"]} if given else {})) as desktop:
        sign.idle()
        # What the desktop tells of the keyboard, and what opens a page there, for a hand that uses it.
        for_the_hand = {"hand": None} if args.dry_run else {
            "hand": desktop.hand, "keyboard": getattr(desktop, "keyboard", None), "opener": getattr(desktop, "opener", None),
            "glimpse": getattr(desktop, "glimpse", None), "read": reader.words_in}
        try:
            yield {"eye": desktop.eye, "namer": desktop.namer, "search": desktop.search, "front": desktop.front, **for_the_hand}
        finally:
            sign.busy("closing the desktop", CLOSING_S)


def _awake(home, model, effort):
    awake = brain.ensure(home, model, effort)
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
            raise SystemExit(STOPPED)
        self.fast_hand.stop()


class _Told:
    """What the caller reads on our standard output. A run has one `end`: whatever goes wrong behind it is told on standard error."""

    def __init__(self):
        self.ended = None       # with which exit code, once the end is told

    def __call__(self, event):
        if self.ended is not None:
            return
        if event["ev"] == "end":
            self.ended = event["exit_code"]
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


def _never_began(home, args, outcome, code, exit_code, message):
    """The user's box reads one `end` of every run, also of one that never began; one that has told its end already tells no other."""
    if args is not None and args.told.ended is not None:
        return
    log = RunLog(_log_of_this_run(home))
    end = log.end(outcome, exit_code, message, code, model=getattr(args, "model", None), effort=getattr(args, "effort", None))
    log.close()
    _Told()(end)


def main(argv=None):
    argv = sys.argv[1:] if argv is None else argv
    home = Path(os.environ.get("FASTHAND_HOME") or Path.home() / ".local/share/dxb/fast-hand")
    verbs = {"run": run, "answer": answer, "stop": stop, "status": status, "up": up, "down": down, "brains": brains, "choose": choose}
    args, direct = None, argv[:1] == ["run"] and "--direct" in argv
    if direct:
        _private(home)
    never_began = partial(_never_began, home) if direct else lambda *_: None
    try:
        args = arguments(argv)
        args.told = _Told()
        _private(home)
        return verbs[args.verb](args, home)
    except (Refused, brain.BrainError, guard.NoGuard) as exc:
        code = {brain.BrainError: "brain", guard.NoGuard: "desktop"}.get(type(exc)) or exc.code
        print(f"fasthand.py: {exc}" if args is None else f"fasthand: {exc}", file=sys.stderr)
        never_began(args, "error", code, FAILED, str(exc))
        return FAILED
    except SystemExit as exc:
        if exc.code == STOPPED and args is not None:      # SIGTERM before there was a run
            never_began(args, "stopped", None, STOPPED, "stopped by the caller")
        raise
    except Exception as exc:
        if args is not None and args.told.ended is not None:
            print(f"fasthand: after the run's end: {exc!r}", file=sys.stderr)
            return args.told.ended
        never_began(args, "error", "desktop", FAILED, repr(exc))
        raise


if __name__ == "__main__":
    sys.exit(main())
