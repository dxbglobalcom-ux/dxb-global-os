"""What a step of the hand's own is known to change in the window it works in, beside what it was meant to: a text's own rows, the
title a program makes of it, the list that opens under it, the row a click selects. Pure.

In a window of normal size each of these is news by its size alone. Only what is named here is the step's own; whatever else has
changed at the same moment still counts.
"""
from dataclasses import dataclass

import ink
from target import ADDRESS_BOX

ROW = 30            # pixels above and below a text that are its row
CLICK_ROW = 40      # pixels above and below a click
HEADER = 48         # pixels: the title bar of a window (measured: 46 in Files and the text editor, 41 in Chrome)
FOOT = 48           # pixels from the lower edge: there Files says what is selected
SHADOW = 16         # pixels: a list counts its shadow to its size, which lies over the row it hangs from
OUTLINE_HIGH = 80   # pixels: of a button at most
ALIKE = 12          # pixels: a row that is not selected any more has the size of the one that is


@dataclass(frozen=True)
class Doing:
    drawn: tuple = ()       # boxes whose contents are the step's work, as they stand now
    lively: tuple = ()      # boxes that go on changing while the hand types: a list

    def and_also(self, other):
        return Doing(self.drawn + other.drawn, self.lively + other.lively) if other else self


class Trail:
    """What the steps of a run have changed, one behind the other."""

    def __init__(self):
        self._row = None        # the box the last click has selected
        self._pressing = None   # the look right before the present step
        self._clicked = None    # of a click that only selects a row: the look before it, its place, the row before; until the next step

    def about_to_press(self, look):
        self._pressing = look

    def did(self, step, before, look, *, point, selects, field):
        """A step is done: a `Doing`. `point`: where the pointer is, `selects`: the desktop tells that the click only selects a row,
        `field`: what has the keyboard now."""
        self._clicked = self._pressing = None
        if step.verb != "click":
            return of_a_key(before, look, field) if step.verb == "press" else Doing()
        former = self._row
        done, self._row = of_a_click(before, look, point, selects, former)
        if selects:
            self._clicked = before, point, former
        return done

    def late(self, look):
        """What the hand has changed beside the steps that are done, or `None`: a click on a row, which the program may take its time to
        shade and to name; or the present step, when the pointer's arrival has taken the outline from the button that had the
        keyboard."""
        if self._clicked:
            before, point, former = self._clicked
            done, self._row = of_a_click(before, look, point, True, former)
            return done
        before = self._pressing
        return before and Doing(tuple(box for box in ink.outlines(before.picture, look.picture, look.area)
                                      if box[3] - box[1] <= OUTLINE_HIGH))


def of_a_text(before, look, text):
    """`before`: the look the typing began on, `text`: the box of its ink so far."""
    left, _, right, _ = look.area
    row = left, text[1] - ROW, right, text[3] + ROW
    return Doing((row, *_title(before, look)), tuple(lists(look, row)))


def of_a_click(before, look, point, selects, former):
    """`(Doing, row)`. `selects`: the desktop tells that this click only selects a row; `row`: the box of the changes at it, `former`:
    that of the click before."""
    left, _, right, bottom = look.area
    x, y = point
    band = left, y - CLICK_ROW, right, y + CLICK_ROW
    if not selects:
        return Doing((band,)), None
    changed = ink.boxes(before.picture, look.picture, look.area)
    here = [box for box in changed if ink.touches(box, (x, y, x, y))]
    row = ink.around(here) if here else None
    own = [box for box in changed if box in here or box[1] >= bottom - FOOT or former and ink.touches(box, former, 0)
           or row and _same_size(box, row)]
    return Doing((band, *own)), row


def of_a_key(before, look, field):
    """`field`: what has the keyboard now. The address box of Files takes the place of the path in the title bar; and a hint that
    stood under the pointer goes away: what it has hidden nobody has seen, so it counts as a place that moves by itself."""
    left, top, right, _ = look.area
    shown = lists(look, look.area)
    gone = tuple(box for box in lists(before, before.area) if box not in shown) if before.holder == look.holder else ()
    return Doing(((left, top, right, top + HEADER),) if field and field.part == ADDRESS_BOX else (), gone)


def lists(look, row):
    """The boxes of what stands over the window in front, smaller than it and without a title, and hangs from this row: the list a
    program opens under a text."""
    ids = [window.id for window in look.windows]
    if look.holder not in ids:
        return []
    above = look.windows[ids.index(look.holder) + 1:]
    width = look.area[2] - look.area[0]
    return [window.box for window in above if not window.title and window.size[0] <= width and ink.touches(window.box, row, 0)
            and window.box[1] >= row[1] - ROW]


def in_a_list(look, box):
    """This patch lies inside such a list, and not in the row under its shadow."""
    return any(left <= box[0] and top + SHADOW <= box[1] and box[2] <= right and box[3] <= bottom
               for left, top, right, bottom in lists(look, look.area))


def in_the_title(before, look, box):
    return any(box[3] <= bottom for _, _, _, bottom in _title(before, look))


def _title(before, look):
    """The title bar, when the program has written another title into it."""
    left, top, right, _ = look.area
    same = (before.holder, before.place) == (look.holder, look.place)
    return ((left, top, right, top + HEADER),) if same and before.title != look.title else ()


def _same_size(box, row):
    return all(abs((box[n + 2] - box[n]) - (row[n + 2] - row[n])) <= ALIKE for n in (0, 1))
