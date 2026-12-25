"""May the hand go on? Asked by the hand itself, in its own thread, before every press: the
last word on a line, after all reading, asking and waiting.
"""
from hand import DRAG_STEPS


class Permit:
    """For one step. A stop always says no. Until the first press the scene is judged again
    each time; from then on in a text, against the look the typing began on, and before the later
    presses of a click and the end of a drag, against the look its button went down on."""

    def __init__(self, watch, halted, step, reason, place, lively=None, own_window=False, pointer=lambda: None):
        """`reason(look)`: why the scene is no longer the one the line was meant for;
        `place(look)`: the same for the place it acts at, asked only before the pointer goes
        there, because its arrival may change what it points at; `lively`: an area that may
        change while a text is typed (see `popped_up`); `own_window`: the hand itself is changing
        the front window, so `reason` alone is asked, before every press; `pointer()`: where it is."""
        self.why = None         # why the last answer was no; `None` then means a stop
        self.popped_up = None   # the area where something opened during a text, if that was why
        self.look = None        # what the last answer rested on
        self._watch = watch
        self._halted = halted
        self._pointer = pointer
        self._reasons = ([lambda look: reason(look) or place(look)] + [reason] * _comes_to_a_point(step)
                         + _rest_of_the_gesture(step, self._gone_on))
        self._typing = step.verb == "type"
        self._clicks = step.verb == "click"
        self._own_window = own_window
        self._lively = lively
        self._begun = None      # the scene a text began on, or a button went down on

    def __call__(self, own=lambda look: None):
        """`own(look)`: what the text typed so far has changed beside itself (`doing.Doing`), or `None`. It is not kept: whoever types
        holds this permit and pictures of the screen, and the two would hold each other."""
        if self._halted.is_set():
            return False
        if self._own_window:
            self.look, self.why = self._watch.glance(self._reasons[0])
        elif self._reasons:
            if reason := self._reasons.pop(0):
                self.look, self.why = self._watch.glance(reason)
                self._begun = self._begun_on(reason)
        elif self._typing:
            self.look, self.why = self._watch.glance(lambda look: self._other_than_begun(look, own))
            if self.why == "picture":
                self.popped_up = self._watch.guard.area_changed(self._begun, self.look, self._lively)
        return self.why is None and not self._halted.is_set()

    def _begun_on(self, reason):
        if reason == self._gone_on:
            return self._begun
        return self._watch.guard.scene(self.look, self._lively if self._typing else None)

    def _other_than_begun(self, look, own):
        guard = self._watch.guard
        why = guard.differs(self._begun, look, keys=True)
        if why != "picture" or not (doing := own(look)):
            return why
        self._begun = guard.with_own(self._begun, look, doing)
        return guard.differs(self._begun, look, keys=True)

    def _gone_on(self, look):
        return self._watch.guard.gesture_differs(self._begun, look, self._pointer(), again=self._clicks)


def _comes_to_a_point(step):
    """The hand asks once before the pointer goes to its place, and once more there."""
    return step.verb in ("click", "drag", "scroll") or step.verb == "hold" and step.button is not None


def _rest_of_the_gesture(step, gone_on):
    """What the hand asks after its first press; `None`: only a stop counts, as on the way of a drag."""
    if step.verb == "click":
        return [gone_on] * (step.count - 1)
    return [None] * DRAG_STEPS + [gone_on] if step.verb == "drag" else []
