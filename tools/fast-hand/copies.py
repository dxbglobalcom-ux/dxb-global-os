"""What this run itself has put on the clipboard: what the user has copied is his, and is not pasted for him."""
import time

from target import SHIFTS

COPIES, PASTES = [{"ctrl", "c"}, {"ctrl", "x"}], [{"ctrl", "v"}, {"insert"}]


class Copies:
    def __init__(self, hand, touched_since):
        """`touched_since(moment)`: the user has touched mouse or keyboard since."""
        self._hand = hand
        self._touched_since = touched_since
        self._ours = None       # "picture", or the count of copies before the run's ctrl+c
        self._at = 0.0
        self._before = 0

    @staticmethod
    def pastes(step, held):
        """The brain's own ctrl+v, or one of its like."""
        return _is_one_of(PASTES, step, held)

    def may_paste(self, step, held):
        """Whether the clipboard holds what this run has put there; a step that pastes nothing always may."""
        if not self.pastes(step, held):
            return True
        clipboard = self._hand.clipboard
        if self._ours is None or self._touched_since(self._at):
            return False
        # Its ctrl+c has brought one copy. A second one is somebody else's.
        return clipboard.is_ours if self._ours == "picture" else clipboard.copies == self._ours + 1

    def about_to_press(self):
        self._before = getattr(self._hand.clipboard, "copies", 0)

    def pressed(self, step):
        """This step has gone out."""
        if _is_one_of(COPIES, step, self._hand.held):
            self._ours, self._at = self._before, time.monotonic()

    def a_picture(self):
        """The brain's own `copy`."""
        self._ours, self._at = "picture", time.monotonic()


def _is_one_of(some, step, held):
    if step.verb != "press":
        return False
    down = {*held, *step.keys}
    keys = {key.removeprefix("right") if key == "rightctrl" else key for key in down - SHIFTS}
    return keys in some and (bool(down & SHIFTS) or keys != {"insert"})
