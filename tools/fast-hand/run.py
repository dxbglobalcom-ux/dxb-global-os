"""One run, as everybody in it shares it: its clock, its open question and its end. The
first to decide how the run ends wins; all others learn of it here and wind down.
"""
import asyncio
from contextlib import suppress
from dataclasses import dataclass
import threading
import time

from asking import Question

EXIT_CODES = {"done": 0, "no": 2, "stopped": 2, "asked": 3, "error": 3}


@dataclass(frozen=True, kw_only=True)
class Settings:
    """Seconds, except `stale_limit`."""
    ask_timeout_s: float = 120     # a question waits this long; silence is a no
    patience_s: float = 20         # the brain waits this long for an answer, then its task is parked
    heartbeat_s: float = 1.0       # a frame goes out at least this often
    min_gap_s: float = 0.1         # between two frames, and between two looks
    settle_min_s: float = 0.3      # after a step, before the next acting line is judged
    settle_max_s: float = 1.5      # the longest wait for the picture to stand still
    look_age_s: float = 2.0        # an older look is not trusted
    window_s: float = 2.5          # after `open`, until the program's window is in front
    stale_limit: int = 6           # refusals in a row before the run gives up
    silence_s: float = 100         # no word from the brain for this long ends the run
    answer_within_s: float = 30    # the brain gives a line up after this long


@dataclass(frozen=True)
class Result:
    outcome: str
    exit_code: int
    message: str


class Over(Exception):
    """The run has ended: nothing more is done."""


@dataclass
class Open:
    """A question that waits for its answer."""
    event: dict
    question: Question
    since: float
    until: float        # a later answer is refused
    closed: asyncio.Future
    word: str | None = None


class Run:
    def __init__(self, settings, log, out, hand):
        self.settings = settings
        self.log = log
        self.out = out or (lambda event: None)
        self._hand = hand

        self.lock = threading.RLock()        # guards the next four: other threads reach them
        self.result = None
        self.open = None
        self._running = False
        self.halted = threading.Event()

        self.request = None
        self.may_write = []                  # the files the save windows were filled in with, or a yes was given for
        self.over = asyncio.Event()
        self.lines = asyncio.Queue()         # the brain's lines, message by message; `None` ends them

    # --- for the caller, from any thread (`FastHand` says what each does) -------
    @property
    def question(self):
        waiting = self.open
        return waiting and waiting.question

    def answer(self, approved, number, run):
        with self.lock:
            waiting = self.open
            if waiting is None or time.monotonic() >= waiting.until:
                return False
            if number not in (None, waiting.event["n"]) or run not in (None, waiting.event["run"]):
                return False
            waiting.word = "yes" if approved else "no"
            self.open = None
        self.loop.call_soon_threadsafe(self._close, waiting)
        return True

    @staticmethod
    def _close(waiting):
        if not waiting.closed.done():
            waiting.closed.set_result(None)

    def stop(self):
        if not self.decide("stopped", "stopped by the caller"):
            return False
        self.loop.call_soon_threadsafe(self.finish)
        return True

    def status(self):
        with self.lock:
            waiting = self.open
            run = {"request": self.request, "seconds": round(self.clock(), 1),
                   "log": str(self.log.path)} if self._running else None
        return {"run": run, "question": waiting and waiting.event}

    # --- its beginning and its end ----------------------------------------------
    def begin(self, request):
        self.loop = asyncio.get_running_loop()
        self.began = time.monotonic()
        self.began_at = time.time()     # on the clock of the disk
        self.request = request
        with self.lock:
            self._running = True

    def close(self):
        with self.lock:
            self._running = False
        self.let_go()

    def decide(self, outcome, message):
        """Fix how the run ends. The first to decide wins; from then on the hand does nothing new."""
        with self.lock:
            if self.result is not None or not self._running:
                return False
            self.result = Result(outcome, EXIT_CODES[outcome], message)
            self.open = None
        self.halted.set()
        return True

    def finish(self):
        """Wake everything that waits, so that it sees the run is over."""
        self.over.set()
        self.lines.put_nowait(None)

    def end(self, outcome, message):
        if self.decide(outcome, message):
            self.finish()

    def fail(self, code, message):
        """End with an error of our own."""
        if self.result is None:
            self.log.write("error", code=code, message=message)
        self.end("error", message)

    def let_go(self):
        """Release everything that is down; the names of what came up. When something does
        not, the desktop session is closed, which lets go of it, and the run is over."""
        if self._hand is None:
            return []
        released = self._hand.release_all()
        if released:
            self.log.write("released", names=released)
        if stuck := self._hand.held:
            self._hand.cut_off()
            message = f"could not be released: {', '.join(stuck)}; the desktop session was closed, which lets go of it"
            self.log.write("error", code="hand", message=message)
            self.end("error", message)
        return released

    def check(self):
        """Raise when the run is decided: a stop may be known before everybody has woken up."""
        if self.result is not None:
            raise Over

    # --- its time ---------------------------------------------------------------
    async def nap(self, seconds):
        """Sleep, or raise at once when the run is over."""
        with suppress(TimeoutError):
            await asyncio.wait_for(self.over.wait(), max(seconds, 0))
            raise Over

    def clock(self):
        return time.monotonic() - self.began
