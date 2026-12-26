"""The user's own hands on mouse and keyboard while the run works, told from the hand's by the clock."""
import math
import time

SLACK_S = 0.1       # the desktop notes an input of the hand's own this much later at most
BETWEEN_S = 0.02    # and mostly at once (measured: within 0.001 s of 120): between two presses that are 0.09 s apart this has to do
TRIES = 2


class NoClock(RuntimeError):
    """The desktop does not say when it was last touched: it is the same program that moves the mouse."""


class HisHands:
    def __init__(self, last_input, hand):
        """`last_input()`: time.monotonic() of the newest input of anybody; `hand`: the `hand.Hand` of the run."""
        self._last_input = last_input
        self._hand = hand
        self._not_before = time.monotonic()     # what came until then does not count: the sentence, the key, an answer
        self.touched_at = None      # his newest input that counts

    def look(self, slack=SLACK_S):
        """Whether he has touched anything since the last `look`. `NoClock` when the desktop does not say. `slack`: seconds behind the
        hand's own last input that count as its own."""
        newest, before, own = self._newest(), self.touched_at, self._hand.last_input
        if newest > self._not_before and (own is None or newest > own + slack):
            self.touched_at = newest
        return self.touched_at != before

    def touched_since(self, moment):
        return self.touched_at is not None and self.touched_at > moment

    def still_for(self):
        """Seconds since he touched anything."""
        return math.inf if self.touched_at is None else time.monotonic() - self.touched_at

    def excuse(self):
        """What he has touched until now was his answer to a question."""
        self._not_before = time.monotonic()

    def _newest(self):
        for attempt in range(TRIES):
            try:
                return self._last_input()
            except Exception as exc:
                if attempt == TRIES - 1:
                    raise NoClock("the desktop does not say when it was last touched") from exc
