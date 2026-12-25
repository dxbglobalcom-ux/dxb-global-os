"""What counts as his yes to a question. Pure.

A question can come while he is typing or clicking somewhere else. So what began before he could have read it, and what follows
that at once, is dead: it means neither yes nor no. A yes that is lost costs him one more click; a yes he never gave can send
something in his name.
"""
import math

QUIET_S = 0.5       # so long the question has stood there whole, and so long nothing dead has happened, before an input counts
ENTERS = {"return", "enter", "space"}
MOVES = {"tab", "left", "right", "up", "down"}      # from one button to the other: there are two


class Consent:
    """Hears every key and button of one question, in the order they came. `key`, `button` and `closed` give `True`, his yes,
    `False`, his no, or `None`, nothing yet. All times are seconds of one clock."""

    def __init__(self, shown_at=math.inf, long=False):
        """`shown_at`: when the question had come wholly on the screen. `long`: something of it lies out of view; no yes before
        `end_seen()`."""
        self._dead_at = -math.inf       # the newest moment of an input that counts for nothing
        self.lost()
        self.shown(shown_at, long)

    def shown(self, at, long=False, held=False):
        """It stands there whole and has the keyboard, for the first time or again. `held`: a key is down that went down elsewhere, a
        modifier perhaps, of which nobody hears; until `all_up` nothing is a yes."""
        self._shown_at, self._unread, self._held = at, long, held

    def all_up(self, t):
        """The keys that were down when it was shown have come up."""
        self._held = False
        self._bury(t)

    def lost(self):
        """The keyboard has gone to another window, and what he does there nobody tells: all that was half given is forgotten, until it is
        `shown` again."""
        self.on = "no"          # which button has the keyboard
        self._down = {}         # the keys that are down -> whether they began alive and mean something here
        self._pressed = None    # the button that a living press of the mouse went down on
        self._shown_at = math.inf

    def end_seen(self):
        """The end of what did not fit has been in view."""
        self._unread = False

    def key(self, name, down, t, repeat=False):
        """`repeat`: the desktop itself says that the key has been down for a while, wherever it went down."""
        name = name.lower()
        if not down:
            if not self._down.pop(name, False):
                self._bury(t)
            return None
        if name == "escape":
            return False
        if repeat or name in self._down:
            if not self._down.setdefault(name, False):
                self._bury(t)
            return None
        alive = self._down[name] = self._alive(t) and (name in ENTERS or name in MOVES)
        if not alive:
            self._bury(t)
        elif name in MOVES:
            self.on = "no" if self.on == "yes" else "yes"
        else:
            return self._answer(self.on)
        return None

    def button(self, down, t, on):
        """The left button; `on`: `"yes"`, `"no"`, or `None` beside both."""
        if down:
            self._pressed = None
            if self._alive(t):
                # What he presses before he has seen the end is no yes when he lets go of it after.
                self._pressed = None if on == "yes" and self._unread else on
                self._down["button"] = True
            else:
                self._down["button"] = False
                self._bury(t)
            return None
        pressed, self._pressed = self._pressed, None
        if not self._down.pop("button", False):
            self._bury(t)
        return self._answer(on) if on and pressed == on else None

    def closed(self):
        return False

    def _alive(self, t):
        return (not self._held and t >= self._shown_at + QUIET_S and t - self._dead_at >= QUIET_S
                and all(self._down.values()))      # a key held down from before, or one that means nothing: he is still typing

    def _bury(self, t):
        self._dead_at = max(self._dead_at, t)
        self._pressed = None

    def _answer(self, on):
        if on == "no":
            return False
        return None if self._unread else True
