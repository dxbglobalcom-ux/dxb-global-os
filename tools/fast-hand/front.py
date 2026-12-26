"""Which one window has the keyboard. Pure.

Accessibility lets every program say for itself that its window is active, and some say so for ever: on the CEO's desktop
a browser's window that the compositor does not even show (measured). The compositor knows which windows are shown and
which stands above which, but not whose they are. The two are matched by size, and where that leaves a doubt the front is
not known.
"""
from dataclasses import dataclass

SHADOW = 100    # pixels: a window with its own shadow is this much larger for the compositor at most (measured: 50)
BAR_AT_MOST = 120   # pixels: the desktop's top bar and its dock are no thicker (measured: 32 and 43)


@dataclass(frozen=True, kw_only=True)
class Claim:
    """A window that says it is active."""
    name: str           # its identity; a title changes while one types
    program: str        # as the silent ones are named
    title: str
    size: tuple[int, int]
    dialog: bool        # it calls itself a dialog or an alert
    window: object = None


@dataclass(frozen=True)
class Place:
    """A window as the compositor shows it."""
    id: str             # stays when the windows change their order
    size: tuple[int, int]
    at: tuple[int, int] = (0, 0)    # its upper left corner on the screen
    title: str = ""     # as the shell has it: our own windows are known by theirs

    @property
    def box(self):
        return *self.at, self.at[0] + self.size[0], self.at[1] + self.size[1]


def top_at(windows, point):
    """The id of the window that stands on top at a screen pixel, or `None`. `windows`: the lowest first."""
    x, y = point
    return next((window.id for window in reversed(windows)
                 if window.box[0] <= x < window.box[2] and window.box[1] <= y < window.box[3]), None)


def is_a_bar(box, screen):
    """This box of the desktop's own lies along an edge of the screen, as its top bar and its dock do."""
    (left, top, right, bottom), (width, height) = box, screen
    along = (top <= 0 or bottom >= height) and 0 < bottom - top <= BAR_AT_MOST, (left <= 0 or right >= width) and 0 < right - left <= BAR_AT_MOST
    return left < right and top < bottom and any(along)


def lies_on_a_bar(look, point):
    """The desktop's own bar has this screen pixel, whatever window's box covers it. Over a window in full screen it shows none."""
    x, y = point
    return any(left <= x < right and top <= y < bottom for left, top, right, bottom in look.bars)


NOBODY = Claim(name="", program="", title="", size=(0, 0), dialog=False)


class Front:
    def __init__(self):
        self.window = None      # the front window itself, a dialog too; `None`: nobody knows it, or no program says it is there
        self.place = None       # which of the compositor's windows the front is
        self.holder = None      # which one has the keyboard, a dialog too; one that nobody says is active has a `?` before its name
        self._claim = NOBODY    # the window whose name stands for the front

    def of(self, claims, silent, stack):
        """The `Claim` that stands for the front window now, or `None` when it is not clear which one it is. `silent`: the programs
        that did not answer. `stack`: a `Place` for each window on this workspace, from the lowest to the highest, `None` when
        nobody can tell."""
        self.window = self.holder = None
        if stack is None:
            return None
        there = [(level, claim) for claim in claims if (level := _level(claim.size, stack)) is not None]
        if not there:
            return self._without_a_claim(claims, silent, stack)
        level = max(level for level, _ in there)
        claim, *others = [claim for its, claim in there if its == level]
        above = stack[level + 1:]
        # A menu stands above its window too, and is smaller. What a silent program has there nobody knows.
        if others or above and silent or not all(_smaller(place, stack[level]) for place in above):
            return None
        self.window, self.holder = claim.window, stack[level].id
        if not (claim.dialog and claim.program == self._claim.program):
            self._claim, self.place = claim, stack[level].id
        return self._claim

    def _without_a_claim(self, claims, silent, stack):
        """Nobody on this workspace says it is active. The window in front stays the front as long as its program is silent,
        that is busy, and it still stands on top."""
        top = stack[-1].id if stack else None
        if self._claim.program in silent and top == self.place:
            self.holder = None if claims else top
            return None if claims else self._claim
        self._claim, self.place, self.holder = NOBODY, top, f"?{top}"
        return self._claim


def _level(size, stack):
    """How high in the stack a window of this size stands, or `None` when none is shown."""
    return max((level for level, place in enumerate(stack) if _fits(size, place)), default=None)


def _fits(size, place):
    return all(0 <= outer - inner <= SHADOW for inner, outer in zip(size, place.size))


def _smaller(place, other):
    return all(a < b for a, b in zip(place.size, other.size))
