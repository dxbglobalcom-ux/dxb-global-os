"""The places a line acts at: where they are on the screen, and whether they still look as
they did on the frame the line was planned on.
"""
from dataclasses import dataclass

from hand import screen_point
from steps import only_keys


@dataclass
class _Rest:
    """Where a `move` has put the pointer, and the scene as it stood after its arrival."""
    point: tuple[int, int]
    frame_seq: int      # the move was planned on this frame, and the place still looked like it
    scene: object = None


class Places:
    def __init__(self, watch, hand):
        self._watch = watch
        self._guard = watch.guard
        self._hand = hand       # None in a dry run
        self._rest = None

    def of(self, step, seq):
        """The screen pixels where a click or a drop would act."""
        if step.verb in ("click", "drag"):
            return [screen_point(x, y, *self._watch.sizes(seq)) for x, y in ends(step)]
        if self._hand is None or self._hand.pointer is None:
            return []
        at_pointer = step.verb == "hold" and step.button or step.verb == "release" and self._hand.dragging
        return [self._hand.pointer] if at_pointer else []

    def planned(self, step, seq, places):
        """`(scene, place)`, as in `Permit`, for a step that was planned on the frame `seq` and acts at these screen pixels: by the picture
        alone. Where the run knows who has the keyboard, `landing.Landing` says it."""
        points = [screen_point(x, y, *self._watch.sizes(seq)) for x, y in ends(step)] or places
        return (lambda look: self._guard.changed(seq, look, only_keys(step)) or self._guard.under_changed(seq, look, points),
                lambda look: "place" if self.changed(places, seq, look) else None)

    def changed(self, places, seq, look):
        """Whether one of them looks different from the frame `seq`. A button may look
        different under the pointer: what its own arrival there has changed does not count."""
        return any(self._guard.place_changed(seq, look, point)
                   and not self.is_the_pointers_doing(point, seq, look, self._guard.place_differs) for point in places)

    def is_the_pointers_doing(self, point, seq, look, differs):
        """Nothing has changed there since a `move` planned on this frame has put the pointer there. `differs(scene, look, point)`."""
        rest = self._rest
        if not (rest and rest.scene and rest.frame_seq == seq and rest.point == self._hand.pointer == point):
            return False
        return not differs(rest.scene, look, point)

    def before_move(self, step, seq):
        """A `move` is about to go out: gives what to call once the pointer has arrived."""
        point = screen_point(step.x, step.y, *self._watch.sizes(seq))
        rest = None if self._guard.place_changed(seq, self._watch.look(), point) else _Rest(point, seq)

        def arrived():
            self._rest = rest
        return arrived

    def standing(self, look):
        """The screen stands still again after a step."""
        if self._rest and self._rest.scene is None:
            self._rest.scene = self._guard.scene(look)


def ends(step):
    """The points of a step, in frame pixels: none, one, or the two ends of a drag."""
    return [(x, y) for x, y in ((step.x, step.y), (step.x2, step.y2)) if x is not None]
