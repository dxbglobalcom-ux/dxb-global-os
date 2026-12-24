"""Which one window has the keyboard. Pure.

Accessibility lets every program say for itself that its window is active, and some say so for ever: on the CEO's desktop
a browser's window that the compositor does not even show (measured). The compositor knows which windows are shown and
which stands above which, but not whose they are. The two are matched by size.
"""
from dataclasses import dataclass

APPEARS = 40    # readings, two seconds: a window that says it is active and is not shown by then is no new one
SHADOW = 100    # pixels: a window with its own shadow is this much larger for the compositor at most (measured: 50)


@dataclass(frozen=True, kw_only=True)
class Claim:
    """A window that says it is active."""
    name: str           # its identity; a title changes while one types
    program: str        # as the silent ones are named
    title: str
    size: tuple[int, int]
    dialog: bool        # it calls itself a dialog or an alert
    window: object = None


NOBODY = Claim(name="", program="", title="", size=(0, 0), dialog=False)


class Front:
    def __init__(self):
        self.window = None      # the front window itself, a dialog too; `None`: no program says it is there
        self._claim = NOBODY    # the window whose name stands for the front
        self._since = {}        # claim -> at which reading it came
        self._readings = 0
        self._last = None       # what the last answer rests on, when it needs no second look

    def of(self, claims, silent, shown):
        """The `Claim` that stands for the front window now. `silent`: the programs that did not answer. `shown()`, asked only when
        something is new: the sizes of the windows on this workspace from the lowest to the highest, `None` when nobody can tell."""
        known = [claim.name for claim in claims], tuple(silent)
        if known == self._last:
            return self._claim
        self._readings += 1
        self._since = {name: self._since.get(name, self._readings) for name in known[0]}
        stack = shown()
        there = [(_level(claim.size, stack), self._since[claim.name], claim) for claim in claims]
        there = [found for found in there if found[0] is not None]
        if not there:
            # Nobody on this workspace says it is active. The window in front stays the front as long as its program is
            # silent, that is busy, and the compositor shows no other on top.
            self.window = self._last = None
            if not (self._claim.program in silent and stack and _fits(self._claim.size, stack[-1])):
                self._claim = NOBODY
            return self._claim
        # Two that fit the same place: the one that came later. An old claim that was never taken back is the false one.
        _, since, claim = max(there, key=lambda found: found[:2])
        self.window = claim.window
        # A window may say it is active before the compositor shows it: while a newer claim waits, look again.
        newest = max(self._since.values())
        waits = since < newest and self._readings - newest < APPEARS
        self._last = None if waits or stack is None else known
        if not (claim.dialog and claim.program == self._claim.program):
            self._claim = claim
        return self._claim


def _level(size, stack):
    """How high in the stack a window of this size stands, or `None` when none is shown."""
    if stack is None:
        return 0
    return max((level for level, place in enumerate(stack) if _fits(size, place)), default=None)


def _fits(size, place):
    return all(0 <= outer - inner <= SHADOW for inner, outer in zip(size, place))
