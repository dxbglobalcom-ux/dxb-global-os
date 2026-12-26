"""Going from field to field on evidence instead of waits: has the keyboard left the field, is it still there, do the letters appear.

It keeps where the run's own keyboard stands. One text's way from its first letter to its last is `writing`'s, what the run has
written and whether it stands there is `values`'. Where accessibility names the field, that is the evidence; a browser tells nothing,
and there the picture has to show it, near the place the keyboard was put. All of it runs in the hand's thread.
"""
import time

import doing
import ink
from target import has_an_address_bar, shows_an_empty_tab
from values import Value, Values
from writing import Writing

LOOKS_APART_S = 0.005
MARK_STANDS_S = 0.45    # the mark stands still for 0.6 s after a key, then it blinks,
TAB_S = 0.25        # and what a Tab shows at the field it goes to comes this soon (measured: 0.09 to 0.11 s)
BLINK_S = 1.3       # a mark comes and goes once in this time (measured in Chrome: 0.5 s each)
SHOWN_S = 0.2       # until the last letter is on the screen at most:
EYE_S = 0.05        # a new picture comes at most this often (`windows.LOOKS_APART_S`)
FIELD_HIGH, FIELD_WIDE = 80, 100    # pixels: what a Tab changes at the field it goes to is no higher, and an outline as wide at least
NEAR_THE_FIELD = 40     # pixels around what a Tab, or a click, has changed: there the first letter appears
BAR = 41, 97        # pixels below the upper edge of a browser's window: its address bar (measured in Chrome, 41 to 85, and 12 of its shadow)
BESIDE_THE_BAR = 150, 300   # pixels from the window's left and right edge: there its buttons stand (measured in Chrome, 135 and 160)
SETTLED_S = 0.2     # what a first letter changes has come by then (measured: 0.05 to 0.18 s)
HIGHER = 20         # pixels: a field further up than the one before is not the next one


class Typist:
    def __init__(self, watch, keyboard, read, hand, halted, hints):
        """`keyboard`: what the desktop tells of the keyboard; `read(picture, box)`: the words there, or `None`: nothing can be read.
        `hints`: `hints.Hints`."""
        self.hints = hints
        self._watch = watch
        self._keyboard = keyboard
        self._hand = hand
        self._halted = halted
        self.texts = Values(keyboard, read)
        self.texts.markless = lambda: self.markless
        self.texts.without_what_lives = watch.guard.standing.without_what_lives
        self.moved = False      # after the last Tab the keyboard was seen in another field: the next text need not wait
        self.astray = False     # and there it is on a button
        self.last = None        # what the run did last here: "type", "tab", "click", "arrow" or None
        self._proven = False    # the run's own writing was seen where the keyboard is
        self._mark = None       # where the writing mark stands, or stood before the Tab
        self._row = self._row_before = None     # where the last text stands, and the one before it
        self._typed_at = 0.0
        self._drawn_after = 0.0     # how long the program took to draw the last first letter
        self._near = ()         # what the last Tab or click has changed: the field that has the keyboard now
        self.is_in_a_terminal = lambda: False       # set by the desk too
        self.is_a_fresh_document = lambda look: False     # set by the desk: the run has opened it, and nothing of the user's stands in it
        self.to_the_bar = False     # the run's last key or click leads to a browser's address bar,
        self.in_the_bar = False     # and its text was seen to go there
        self.markless = None    # the look in which the mark that was last seen to blink is away: there the last letter is read best
        self._lived_before = None   # what moved by itself before the last click: none of it is the writing mark the click has brought
        self._chain = 0         # counts the clicks: what follows one of them by Tab belongs together

    # --- what the run did, in order -------------------------------------------------------
    def clicked(self, point, before, look):
        """`before`, `look`: the looks around the click."""
        left_there = self._mark
        self._start_anew("click")
        self._lived_before = self._watch.guard.standing.life(before)
        (left, top, right, _), y = look.area, point[1]
        on_it = left + BESIDE_THE_BAR[0] <= point[0] < right - BESIDE_THE_BAR[1] and top + BAR[0] <= y < top + BAR[1]
        self.to_the_bar = has_an_address_bar(look) and on_it or shows_an_empty_tab(look)
        self._near = ((left, y - NEAR_THE_FIELD, right, y + NEAR_THE_FIELD),
                      *ink.fields(before.picture, look.picture, look.area, but=left_there))

    def went_on(self, last=None, stays=False):
        """The run did something else: an `"arrow"`, or what tells nothing of the keyboard. `stays`: it does not leave the field."""
        proven = self._proven and stays
        self._start_anew(last)
        self._proven = proven

    def _start_anew(self, last):
        self.last, self._mark, self._row, self._row_before, self._near = last, None, None, None, ()
        self._lived_before = None
        self.moved = self.astray = self._proven = self.to_the_bar = self.in_the_bar = False
        self._chain += 1

    def new_line(self):
        """The text goes on in the next line of the same field."""
        self.texts.new_line()
        self.last = "type"

    # --- a Tab ----------------------------------------------------------------------------
    def after_tab(self, permit):
        """The Tab is out: has the keyboard left the field? `permit`: the one it went out with."""
        before, mark, value = permit.look, self._mark if self.last == "type" else None, self.texts.last
        field = value and value.field
        self.last, self.moved, self.astray, self._proven, self._near = "tab", False, False, False, ()
        self.to_the_bar = self.in_the_bar = False
        if mark is None:
            return
        until = max(self._typed_at + MARK_STANDS_S, self._hand.first_input + TAB_S)
        for look in self.looks(after=self._hand.first_input, until=until):
            if field is not None:
                if (now := self._keyboard.field()) and now.id != field:
                    self.moved, self.astray = now.role == "text", now.role != "text"
            else:
                self.moved = ink.left(before.picture, look.picture, mark, look.area)
            if self.moved or self.astray:
                self._near = tuple(ink.fields(before.picture, look.picture, look.area, but=mark))
                return

    def look_after_the_last_text(self, before, look):
        """When the last text does not stand where it stood, the Tab has moved the page and all others with it."""
        value = self.texts.last
        if value is None or not value.in_sight:
            return
        left, top, right, bottom = value.box
        if self._mark:      # it has gone, and it stood at the end of the text
            right = min(right, self._mark[0])
        if left < right and ink.boxes(before.picture, look.picture, (left, top, right, bottom)):
            self.texts.lost_sight()

    def own_rows(self, look):
        """A `Doing`: the rows whose changes are the hand's own doing: of the last text and of the one before it, or of the field a Tab has
        gone to."""
        rows = [self._row, self._row_before if self.last == "type" else None]
        found = [(look.area[0], row[1] - doing.ROW, look.area[2], row[3] + doing.ROW) for row in rows if row]
        return doing.Doing((*found, *((look.area[0], row[1], look.area[2], row[3]) for row in self._next_row())))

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

    # --- where the keyboard is ---------------------------------------------------------------
    def begins(self):
        """The field that has the keyboard, and the text that stands in it, where accessibility tells them; what a terminal shows is
        not the text of a field: `None`."""
        field = self._keyboard.field()
        if field is None or field.role not in ("text", "terminal"):
            return None, ""
        return field.id, (field.text or "") if field.role == "text" else None

    def is_in(self, field):
        """This field of before still has the keyboard."""
        return self._keyboard.has_it(field)

    def text_in(self, field):
        return self._keyboard.text_of(field)

    def has_the_keyboard(self, value):
        """The field this text stands in has it now: the desktop says so, or a writing mark is seen to come and go in the text."""
        self.markless = None
        if value.field is not None:
            return self.is_in(value.field)
        return value.in_sight and self._blinks_in([value.box]) is not None

    def is_in_a_text_of_ours(self):
        """The run's own writing was seen where the keyboard is, or a mark comes and goes in one of its texts."""
        window = self._watch.peek().holder
        return self._proven or self._blinks_in(
            [value.box for value in self.texts.all if value.in_sight and value.window == window]) is not None

    def _blinks_in(self, boxes):
        """The one of these boxes of text in which a writing mark is seen to come and go, or `None`."""
        first = None
        for look in self.looks(after=0, until=time.monotonic() + BLINK_S) if boxes else ():
            first = first or look
            for box in boxes:
                changed = ink.boxes(ink.red(first.picture), ink.red(look.picture), ink.with_its_mark(box))
                if changed and all(map(ink.is_a_mark, changed)):
                    self.markless = min((first, look), key=lambda seen: ink.contrast(seen.picture, changed[0]))
                    return box
        return None

    # --- a text ---------------------------------------------------------------------------
    def writing(self, step, reason):
        """The leave for this text (`writing.Writing`); blocks for a moment."""
        return Writing(self, self._watch, self._halted, step, reason, self._hand)

    def first_ink(self, before, limit, text_shows):
        """`(patches, why)` of what the presses since `before` have written: why it is not where the text was meant to go.
        `text_shows()`: the desktop tells that it stands in its field, wherever that is."""
        letters, doubtful, look = [], [], before
        for look in self.looks(after=self._hand.first_input, until=self._hand.last_input + limit):
            if patches := self._in_the_bar(before, look):
                self.in_the_bar = True
            else:
                letters = self.letters(before, look)
                doubtful = self._near_the_field(letters, look)
                if self.to_the_bar:     # a new tab goes on drawing itself: what else has changed there is no letter of the address
                    continue
                patches = self._surely(before, doubtful) or letters and text_shows() and letters
            if patches:
                self._drawn_after = look.t - self._hand.first_input
                return patches, self._why_wrong(patches)
            if letters and self._may_stand_anywhere(look) and time.monotonic() > self._hand.last_input + SETTLED_S:
                break
        if doubtful:
            life = [self._life_in(before, box) for box in doubtful]
            doubtful = [box for box, its in zip(doubtful, life) if its == min(life)]
            return doubtful, self._why_wrong(doubtful)
        for _ in range(2):      # the other changes may have come before the letter
            # Of all that has changed, the letter is what the writing mark blinks behind.
            if letters and self._may_stand_anywhere(look) and (box := self._blinks_in(letters)):
                return [box], self._why_wrong([box])
            letters = self.letters(before, look := self._watch.peek())
        narrow = self.narrow_letters(before, look, None if self._may_stand_anywhere(look) else self._near)
        return (narrow, self._why_wrong(narrow)) if narrow else ((), "no_ink")

    def _life_in(self, look, box):
        return self._watch.guard.standing.life_in(look, box, self._lived_before)

    def _surely(self, before, patches):
        """Those that stand where the click has shown the writing mark, or in which nothing has lived."""
        marks = [box for box in self._near if ink.is_a_mark(box) and not self._life_in(before, box)]
        return [patch for patch in patches if any(ink.touches(patch, mark) for mark in marks)] or [
            patch for patch in patches if not self._life_in(before, patch)]

    def _may_stand_anywhere(self, look):
        """No click tells where the first letter has to appear, and the desktop tells of no field: a key has led there, or it is a
        document the run itself has opened."""
        return (self.last != "click" or self.is_a_fresh_document(look)) and self._keyboard.field() is None

    def narrow_letters(self, before, look, at=None):
        """The patches that are no wider than a writing mark, and stay while that comes and goes: an `l`, an `İ`. `at`: boxes, near which
        alone they count."""
        found = [box for box in self._written(before, look) if box[2] - box[0] <= ink.SQUARE
                 and (at is None or any(ink.touches(box, one, ink.LINE) for one in at))]
        # Where the letter has come in the place of the mark only its two ends have changed.
        narrow = {ink.around([other for other in found if other[0] == box[0] and ink.touches(other, box, ink.LINE)]) for box in found}
        first, blinks = None, False
        for look in self.looks(after=0, until=time.monotonic() + BLINK_S) if narrow else ():
            first = first or look
            narrow = [box for box in narrow if not ink.is_ground(look.picture, box)]
            blinks = blinks or any(ink.boxes(first.picture, look.picture, ink.with_its_mark(box)) for box in narrow)
            if blinks or not narrow:
                break
        return narrow if blinks else []

    def _written(self, before, look):
        return ink.written(before.picture, look.picture, look.area, self._watch.guard.standing.lived(before))

    def _in_the_bar(self, before, look):
        """What has been written into the browser's address bar, when a key has led there."""
        if not (self.to_the_bar or self.in_the_bar):
            return []
        left, top, right, _ = look.area
        written = ink.boxes(before.picture, look.picture, (left, top + BAR[0], right, top + BAR[1]))
        return [box for box in written if box[2] - box[0] > ink.SQUARE]

    def letters(self, before, look):
        """The patches that can be letters of a text: no outline, no mark that has only come or gone, nothing that lives, and neither the
        title the program makes of the text nor the list it opens under it."""
        lived_at = self._watch.guard.standing.lived_at
        return [box for box in self._written(before, look) if box[2] - box[0] > ink.SQUARE
                and not (lived_at(before, box) or doing.in_the_title(before, look, box) or doing.in_a_list(look, box))]

    def _near_the_field(self, patches, look):
        """Those at the place the keyboard was put. When nobody has seen that place, what has changed in one row alone, and nowhere else
        in the window, is the letter: with it goes the hint that stood in the empty field. Not in a new document, which goes on drawing
        its own bars."""
        if not self._near and self.is_a_fresh_document(look):
            return []
        if not self._near:
            in_a_row = patches and ink.whole_text(patches[0], patches) == ink.around(patches)
            return patches if in_a_row and patches[0][3] - patches[0][1] <= FIELD_HIGH else []
        marks = [box for box in self._near if ink.is_a_mark(box)]
        return [patch for patch in patches if any(ink.touches(patch, box, NEAR_THE_FIELD) for box in self._near)
                and not any(box[0] <= patch[0] and patch[2] <= box[2] for box in marks)]

    def _why_wrong(self, patches):
        if self.last != "tab":
            return None
        if self._mark and any(ink.touches(patch, self._mark, ink.SQUARE) for patch in patches):
            return "mark"
        higher = self._row and max(patch[1] for patch in patches) < self._row[1] - HIGHER
        return "order" if higher else None

    def wrote(self, text, box, mark, look, began):
        """A whole text stands there. `began`: the field and what stood in it, as `begins` told."""
        value, former = Value(text, box, look.holder, *began, chain=self._chain), self.texts.last
        if former and self.last == "type" and (former.window, former.field) == (value.window, value.field):
            self.texts.goes_on(value)
        else:
            self.texts.add(value, written_over=self.last != "tab")
        self._row_before, self._row = self._row, box
        self.last, self._mark, self._typed_at = "type", mark, self._hand.last_input
        self.moved = self.astray = False
        self._proven = True

    # --- the screen meanwhile ------------------------------------------------------------------
    def looks(self, after, until):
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
