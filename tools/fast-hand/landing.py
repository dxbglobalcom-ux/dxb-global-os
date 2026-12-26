"""Where a line goes when the run knows its place: a key and a text by the window alone, a click also by what stands at its place and
around it. What nobody planned on is a reason to refuse it."""
from hand import screen_point
from places import ends
from steps import only_keys

SAME_PLACE = 4      # screen pixels between two clicks at one place


class Landing:
    def __init__(self, watch, hand, desk, places):
        self._watch = watch
        self._guard = watch.guard
        self._hand = hand
        self._desk = desk
        self._places = places
        self._clicked = None        # `(frame, screen pixel)` of the last step, when it was a left click

    def planned(self, step, seq, places):
        """`(scene, place)`, as in `Permit`, for a step that was planned on the frame `seq` and acts at these screen pixels."""
        def plan():
            return self._guard.planned_on(seq, keys=only_keys(step))      # what the run's own steps change goes into it

        if plan() is None:
            return [lambda look: "unknown_frame"] * 2
        if places and not plan().windows:       # nobody tells where the window in front ends: then all of the screen counts
            return (lambda look: self._guard.anything_changed(seq, look)), lambda look: None
        points = [screen_point(x, y, *self._watch.sizes(seq)) for x, y in ends(step)] or places
        self._desk.spot.clicks_on = self._is_the_click_before(step, seq, places)
        around, at_its_place = self._click(plan, places if step.verb in ("click", "drag", "hold") else [], seq, self._desk.spot.clicks_on)

        def known(why, look, again):
            """Late work of the run's own steps, and a hint under the mouse, are no news."""
            if why == "picture" and (late := self._desk.changed_beside(plan(), look)):
                self._guard.own(seq, look, late)
                return again(look)
            return why
        return (lambda look: self._guard.goes_elsewhere(plan(), look, points) or known(around(look), look, around),
                lambda look: known(at_its_place(look), look, at_its_place))

    def allowed(self, scene, places, whole):
        """The same for a step the user has said yes to, when the screen stood like this `scene`. `whole`: as in
        `SceneGuard.yes_differs`."""
        around, at_its_place = self._click(lambda: scene, places, None, False)
        return (lambda look: self._guard.yes_differs(scene, look, places, whole, self._desk.texts_in(scene.holder)) or around(look),
                at_its_place)

    def shows(self, before, look, seq):
        """What the step has done is seen. A window that it has brought up is what the keys behind it, planned on the same frame, are for."""
        if look.holder != before.holder and self._desk.seat.why_not(look) is None:
            self._guard.follow(seq, look)

    def went(self, step, seq):
        """The step has gone out."""
        self._clicked = (seq, self._hand.pointer) if step.verb == "click" and step.button == "left" else None

    def _is_the_click_before(self, step, seq, places):
        """It goes to the place of the click right before it, and was planned on the same picture."""
        if step.verb != "click" or step.button != "left" or self._clicked is None or self._clicked[0] != seq:
            return False
        return all(abs(a - b) <= SAME_PLACE for a, b in zip(self._clicked[1], places[0]))

    def _click(self, plan, points, seq, clicks_on):
        """What a click at these points rests on: `(around, at its place)`; the first is asked again once the pointer is there. `seq`: the
        frame, `None`: he was asked, and a button may have another ground since his mouse has left it."""
        guard, spot = self._guard, self._desk.spot

        def around(look):
            return _first(guard.pointed_differs(plan(), look, point, spot.button, pressed=clicks_on) for point in points)

        def at_its_place(look):
            if clicks_on:
                return _first(guard.pointed_differs(plan(), look, point, spot.button, pressed=True) for point in points)
            return _first(guard.click_differs(plan(), look, point, shaded=seq is None) for point in points
                          if not self._places.is_the_pointers_doing(point, seq, look, guard.click_differs))
        return around, at_its_place


def _first(reasons):
    return next(filter(None, reasons), None)
