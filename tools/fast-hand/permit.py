"""May the hand go on? Asked by the hand itself, in its own thread, before every press: the
last word on a line, after all reading, asking and waiting.
"""


class Permit:
    """For one step. A stop always says no. Until the first press the scene is judged again
    each time; from then on only in a text, against the look the typing began on: the rest
    of a click, a drag or a combination is one gesture."""

    def __init__(self, watch, halted, step, reason, place, lively=None, own_window=False):
        """`reason(look)`: why the scene is no longer the one the line was meant for;
        `place(look)`: the same for the place it acts at, asked only before the pointer goes
        there, because its arrival may change what it points at; `lively`: an area that may
        change while a text is typed (see `popped_up`); `own_window`: the hand itself is changing
        the front window, so `reason` alone is asked, before every press."""
        self.why = None         # why the last answer was no; `None` then means a stop
        self.popped_up = None   # the area where something opened during a text, if that was why
        self._watch = watch
        self._halted = halted
        self._reasons = [lambda look: reason(look) or place(look)] + [reason] * _comes_to_a_point(step)
        self._typing = step.verb == "type"
        self._own_window = own_window
        self._lively = lively
        self._begun = None      # the scene a text began on

    def __call__(self):
        if self._halted.is_set():
            return False
        if self._own_window:
            _, self.why = self._watch.glance(self._reasons[0])
        elif self._reasons:
            look, self.why = self._watch.glance(self._reasons.pop(0))
            if self._typing:
                self._begun = self._watch.guard.scene(look, self._lively)
        elif self._typing:
            guard = self._watch.guard
            look, self.why = self._watch.glance(lambda look: guard.differs(self._begun, look, keys=True))
            if self.why == "picture":
                self.popped_up = guard.area_changed(self._begun, look, self._lively)
        return self.why is None and not self._halted.is_set()


def _comes_to_a_point(step):
    """The hand asks once before the pointer goes to its place, and once more there."""
    return step.verb in ("click", "drag", "scroll") or step.verb == "hold" and step.button is not None
