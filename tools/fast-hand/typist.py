"""Writing from field to field on evidence instead of waits: has the keyboard left the field, do the letters appear, and do the
values stand there at the end.

The first letter of a text goes out alone and the rest follows its ink: a text meant for a field but landing on a button, on a
page that listens to letters or in the field before costs one letter. All of it runs in the hand's thread.
"""
from concurrent.futures import ThreadPoolExecutor
from dataclasses import dataclass, replace
import re
import time

import ink
from names import Unread
from permit import Permit

LOOKS_APART_S = 0.005
INK_S = 0.6         # from the first letter to its ink (measured: 0.05 to 0.11 s)
PASTED_S = 1.0      # a pasted word (measured: 0.17 s)
MARK_STANDS_S = 0.45    # the mark stands still for 0.6 s after a key, then it blinks: later it proves nothing
SHOWN_S = 0.2       # until the last letter is on the screen at most:
EYE_S = 0.05        # a new picture comes at most this often (`windows.LOOKS_APART_S`)
FIELD_HIGH, FIELD_WIDE = 80, 100    # pixels: what a Tab changes at the field it goes to is no higher, and an outline as wide at least
NEAR_THE_FIELD = 40     # pixels around what a Tab, or a click, has changed: there the first letter appears
HIGHER = 20         # pixels: a field further up than the one before is not the next one
ROW = 30            # pixels above and below a text that are its row
ONE_LINE = 60       # letters: a longer text may go on in the next line
MANY_WORDS = 20
SIDE_BY_SIDE = 6
READ_AROUND = (10, 8, 60, 8)        # pixels to the left, above, to the right and below of a value that is read back
BEFORE_IT_GOES = (40, 24, 60, 24)   # of a text that is about to leave: what stood there before must be seen
PROMPT = re.compile(r"[$#%>❯»]\s*$")


@dataclass(frozen=True)
class Value:
    """A text this run has written, and where it stands."""
    text: str
    box: tuple              # of its ink, in screen pixels
    window: str | None
    field: str | None       # as accessibility names it, or `None`
    before: str = ""        # what stood in that field before
    in_sight: bool = True   # `False`: the page has moved since, nobody knows where it stands now

    @property
    def has_lines(self):
        return "\n" in self.text or len(self.text) > ONE_LINE


class Typist:
    def __init__(self, watch, keyboard, read, hand, halted):
        """`keyboard`: what the desktop tells of the keyboard; `read(picture, box)`: the words there, or `None`: nothing can be read."""
        self._watch = watch
        self._keyboard = keyboard
        self._read = read
        self._hand = hand
        self._halted = halted
        self.values = []
        self.moved = False      # after the last Tab the keyboard was seen in another field: the next text need not wait
        self.astray = False     # and there it is on a button
        self.last = None        # what the run did last here: "type", "tab", "click", "arrow" or None
        self._mark = None       # where the writing mark stands, or stood before the Tab
        self._row = self._row_before = None     # where the last text stands, and the one before it
        self._typed_at = 0.0
        self._drawn_after = 0.0     # how long the program took to draw the last first letter
        self._near = ()         # what the last Tab or click has changed: the field that has the keyboard now

    # --- what the run did, in order -------------------------------------------------------
    def clicked(self, point, area):
        self._start_anew("click")
        x, y = point
        self._near = ((area[0], y - NEAR_THE_FIELD, area[2], y + NEAR_THE_FIELD),)

    def went_on(self, last=None):
        """The run did something else: an `"arrow"`, or what tells nothing of the keyboard."""
        self._start_anew(last)

    def _start_anew(self, last):
        self.last, self._mark, self._row, self._row_before, self._near = last, None, None, None, ()
        self.moved = self.astray = False

    def replaced(self):
        """The run's own step has used up what it had written: sent it, saved it, or left the page."""
        self.values.clear()

    def lost_sight(self):
        """The page has moved."""
        self.values = [replace(value, in_sight=False) for value in self.values]

    def new_line(self):
        """The text goes on in the next line of the same field."""
        if self.values:
            self.values[-1] = replace(self.values[-1], text=self.values[-1].text + "\n")
        self.last = "type"

    # --- a Tab ----------------------------------------------------------------------------
    def after_tab(self, permit):
        """The Tab is out: has the keyboard left the field? `permit`: the one it went out with."""
        before, mark, field = permit.look, self._mark if self.last == "type" else None, self._field_of_the_last_text()
        self.last, self.moved, self.astray, self._near = "tab", False, False, ()
        if mark is None:
            return
        deadline = self._typed_at + MARK_STANDS_S
        for look in self._looks(after=self._hand.first_input, until=deadline):
            if field is not None:
                if (now := self._keyboard.field()) and now.id != field:
                    self.moved, self.astray = now.role == "text", now.role != "text"
                    self._near = tuple(ink.boxes(before.picture, look.picture, look.area))
                    return
            elif ink.left(before.picture, look.picture, mark, look.area):
                self.moved = True
                self._near = tuple(ink.boxes(before.picture, look.picture, look.area))
                return

    def look_after_the_last_text(self, before, look):
        """When the last text does not stand where it stood, the Tab has moved the page and all others with it."""
        if not self.values or not self.values[-1].in_sight:
            return
        left, top, right, bottom = self.values[-1].box
        if self._mark:      # it has gone, and it stood at the end of the text
            right = min(right, self._mark[0])
        if left < right and ink.boxes(before.picture, look.picture, (left, top, right, bottom)):
            self.lost_sight()

    def _field_of_the_last_text(self):
        return self.values[-1].field if self.values else None

    def own_rows(self, look):
        """The rows whose changes are the hand's own doing: of the last text and of the one before it, or of the field a Tab has
        gone to."""
        rows = [self._row, self._row_before if self.last == "type" else None]
        found = [(look.area[0], row[1] - ROW, look.area[2], row[3] + ROW) for row in rows if row]
        return found + [(look.area[0], row[1], look.area[2], row[3]) for row in self._next_row()]

    def _next_row(self):
        """What the Tab has changed at the field that has the keyboard now, when that is in another row: its outline."""
        if self.last != "tab" or not self._row:
            return []
        flat = [box for box in self._near if box[3] - box[1] <= FIELD_HIGH and not (box[1] < self._row[3] and self._row[1] < box[3])]
        wide = [box for box in flat if box[2] - box[0] >= FIELD_WIDE]
        if not wide:
            return []
        outline = max(wide, key=lambda box: box[2] - box[0])
        near = [box for box in flat if abs(box[1] - outline[1]) < FIELD_HIGH and outline[0] <= box[0] < outline[2]]
        return [ink.around(near)]

    # --- a text ---------------------------------------------------------------------------
    def writing(self, step, reason, lively):
        return Writing(self, self._watch, self._halted, step, reason, lively, self._hand)

    def begins(self):
        """The field that has the keyboard, and the text that stands in it, where accessibility tells them."""
        field = self._keyboard.field()
        return (field.id, field.text or "") if field and field.role == "text" else (None, "")

    def first_ink(self, before, limit):
        """`(patches, why)` of what the presses since `before` have written: why it is not where the text was meant to go."""
        for look in self._looks(after=self._hand.first_input, until=self._hand.last_input + limit):
            if patches := self._near_the_field(ink.written(before.picture, look.picture, look.area)):
                self._drawn_after = look.t - self._hand.first_input
                return patches, self._why_wrong(patches)
        return (), "no_ink"

    def _near_the_field(self, patches):
        near = [patch for patch in patches if any(ink.touches(patch, box, NEAR_THE_FIELD) for box in self._near)]
        return near or patches

    def _why_wrong(self, patches):
        if self.last != "tab":
            return None
        if self._mark and any(ink.touches(patch, self._mark, ink.SQUARE) for patch in patches):
            return "mark"
        higher = self._row and max(patch[1] for patch in patches) < self._row[1] - HIGHER
        return "order" if higher else None

    def wrote(self, text, box, mark, look, began):
        """A whole text stands there. `began`: the field and what stood in it, as `begins` told."""
        field, before = began
        value = Value(text, box, look.holder, field, before)
        former = self.values[-1] if self.values and self.last == "type" else None
        if former and former.window == value.window and former.field == field:
            self.values[-1] = replace(former, text=former.text + text, box=ink.around([former.box, box]))
        else:
            if self.last != "tab":     # written over on purpose, not by a Tab that went round
                self.values = [old for old in self.values if not (old.window == value.window and _same_place(old, value))]
            self.values.append(value)
        self._row_before, self._row = self._row, box
        self.last, self._mark, self._typed_at = "type", mark, self._hand.last_input
        self.moved = self.astray = False

    def _looks(self, after, until):
        """The looks taken after one moment and until another, each picture once."""
        seen = None
        while not self._halted.is_set():
            look = self._watch.peek()
            if look.t > after and look.picture is not seen:
                seen = look.picture
                yield look
            if time.monotonic() >= until:
                return
            time.sleep(LOOKS_APART_S)

    def shown(self):
        """A look that shows the last letter: letters go out faster than they are drawn, and the last one takes as long as the first."""
        until = self._hand.last_input + min(self._drawn_after + EYE_S, SHOWN_S)
        self._halted.wait(max(until - time.monotonic(), 0))
        return self._watch.peek()

    # --- do the values stand there? ---------------------------------------------------------
    def read_back(self, look):
        """`[(value, "whole" | "else" | "unread")]`."""
        with ThreadPoolExecutor(SIDE_BY_SIDE) as side_by_side:
            return list(zip(self.values, side_by_side.map(lambda value: self._stands(value, look), self.values)))

    def _stands(self, value, look):
        now = value.field and self._keyboard.text_of(value.field)
        if now is not None:
            return "whole" if _is_added(value, now) else "else"
        if not value.in_sight or value.window != look.holder:
            return "unread"
        if ink.is_flat(look.picture, value.box):
            return "else"
        found = ink.stands(value.text, self._words(look.picture, value.box, READ_AROUND))
        return "unread" if found == "else" and value.has_lines else found

    def outgoing(self, look, in_a_terminal=False):
        """The text that would leave from here, whole, or `None` when it cannot be shown whole; `""`: the run has written none."""
        values = [value for value in self.values if value.window == look.holder]
        if not values:
            return ""
        whole = all(self._is_all(value, look, len(values) == 1, in_a_terminal) for value in values)
        return "\n".join(value.text for value in values) if whole else None

    def _is_all(self, value, look, alone, in_a_terminal):
        """This text stands there and nothing beside it."""
        now = value.field and self._keyboard.text_of(value.field)
        if now is not None:
            return now.strip() == value.text.strip()
        if not value.in_sight:
            return False
        if in_a_terminal:
            line = self._words(look.picture, (look.area[0], value.box[1], *value.box[2:]), READ_AROUND) or ""
            before, typed, after = line.rpartition(value.text.strip())
            return bool(typed and PROMPT.search(before)) and not after.strip()
        read = self._words(look.picture, value.box, BEFORE_IT_GOES if alone else READ_AROUND)
        if len(value.text.split()) >= MANY_WORDS:
            return ink.nearly_all(value.text, read)
        return ink.stands(value.text, read) == "whole"

    def _words(self, picture, box, around):
        if self._read is None:
            return None
        wider = (max(box[0] - around[0], 0), max(box[1] - around[1], 0),
                 min(box[2] + around[2], picture.width), min(box[3] + around[3], picture.height))
        try:
            return self._read(picture, wider)
        except Unread:
            return None


class Writing:
    """The leave for one text without a Return or Tab in it, asked before every press as a `Permit`."""

    def __init__(self, typist, watch, halted, step, reason, lively, hand):
        self._typist = typist
        self._hand = hand
        self._text = step.text
        self._scene = Permit(watch, halted, step, reason, lambda look: None, lively)
        self._mine = None       # why the text was cut short, when the letters themselves said so
        self._before = None     # the look before the first letter
        self._before_last = None    # and before the last press
        self._began = None, ""
        self._ink = ()          # of what went in first
        self._presses = 0

    @property
    def why(self):
        return self._mine or self._scene.why

    @property
    def popped_up(self):
        return self._scene.popped_up

    def __call__(self):
        if self._before is None:
            self._began = self._typist.begins()
        elif not self._ink and self._shows_by_now() and not self._appears(INK_S):
            return False
        if not self._scene():
            return False
        self._before = self._before or self._scene.look
        self._before_last = self._scene.look
        self._presses += 1
        return True

    def pasted(self):
        """The text went in as a whole: until its ink is seen."""
        return self._appears(PASTED_S)

    def finish(self):
        """All of it is out. Whether it stands there."""
        if not self._text.strip():
            return True
        if not self._ink and not self._appears(INK_S):
            return False
        look = self._typist.shown()
        patches = ink.written(self._before.picture, look.picture, look.area)
        box = ink.whole_text(ink.around(self._ink), patches, lines=len(self._text) > ONE_LINE)
        mark = ink.mark(self._before_last.picture, look.picture, box)
        self._typist.wrote(self._text, box, mark, look, self._began)
        return True

    def _shows_by_now(self):
        """A letter that can be seen has gone out by itself; before and while ctrl is down for a paste, none has."""
        return self._hand.first_input is not None and not self._hand.held and self._text[:self._presses].strip()

    def _appears(self, limit):
        self._ink, self._mine = self._typist.first_ink(self._before, limit)
        return self._mine is None


def _same_place(old, new):
    return old.field == new.field if old.field and new.field else ink.touches(old.box, new.box, 0)


def _is_added(value, now):
    """What stands in the field now is this text alone, or this text put into what stood there before."""
    text = value.text.strip()
    if now.strip() == text:
        return True
    return any(now[:at] + now[at + len(text):] in (value.before, value.before + "\n") for at in _places(text, now))


def _places(text, now):
    at = now.find(text)
    while at >= 0:
        yield at
        at = now.find(text, at + 1)
