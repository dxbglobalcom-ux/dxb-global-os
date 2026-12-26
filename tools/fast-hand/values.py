"""The texts a run has written: do they stand where they were written, and which of them would leave by a Return or a click.

At the end a word misread by one letter still counts (`ink.stands`). Before a text leaves nothing does: every word and every sign of it
has to be read as it was typed (`ink.exactly`), or accessibility tells it.
"""
from concurrent.futures import ThreadPoolExecutor
from dataclasses import dataclass, replace
import re

from PIL import Image

import ink
from names import Unread

ONE_LINE = 60       # letters: a longer text may go on in the next line
LINE_WIDE = 300     # pixels: a text of several lines is read back so wide at least, whatever its first line is
SIDE_BY_SIDE = 6
READ_AROUND = (10, 8, 60, 8)        # pixels to the left, above, to the right and below of a value that is read back
BEFORE_IT_GOES = (40, 24, 60, 24)   # of a text that is about to leave: what stood there before must be seen
ONE_WORD_ON = 24    # pixels behind a text: there a word more in it would begin
SIZES = (2, 3, 4)   # how many times larger a text that is about to leave is read again: small signs are misread at their own size
PROMPT = re.compile(r"[$#%>❯»]\s*$")


@dataclass(frozen=True)
class Value:
    """A text this run has written, and where it stands."""
    text: str
    box: tuple              # of its ink, in screen pixels
    window: str | None
    field: str | None       # as accessibility names it, or `None`
    before: str = ""        # what stood in that field before
    chain: int = 0          # the fields a run goes through by Tab from one click on are one form
    in_sight: bool = True   # `False`: the page has moved since, nobody knows where it stands now

    @property
    def has_lines(self):
        return has_lines(self.text)


class Values:
    def __init__(self, keyboard, read):
        """`keyboard`: what the desktop tells of the keyboard; `read(picture, box)`: the words there, or `None`: nothing can be read."""
        self._keyboard = keyboard
        self._read = read
        self.all = []
        # Set by the typist: the picture with nothing in it that lives beside this box; a look in which the writing mark is away, or `None`.
        self.without_what_lives, self.markless = lambda look, box: look.picture, lambda: None
        self.with_the_keyboard = True    # `False`: at the last `outgoing` nothing showed that the keyboard stood in a text of the run

    @property
    def last(self):
        return self.all[-1] if self.all else None

    # --- what becomes of them ---------------------------------------------------------------
    def add(self, value, written_over):
        """`written_over`: what stood in its place goes, on purpose and not by a Tab that went round."""
        if written_over:
            self.all = [old for old in self.all if not (old.window == value.window and _same_place(old, value))]
        self.all.append(value)

    def goes_on(self, value):
        """The last one goes on with this text, in the same field."""
        former = self.last
        self.all[-1] = replace(former, text=former.text + value.text, box=ink.around([former.box, value.box]))

    def new_line(self):
        if self.all:
            self.all[-1] = replace(self.last, text=self.last.text + "\n")

    def used_up(self):
        """The run's own step has sent them, saved them, or left the page."""
        self.all.clear()

    def lost_sight(self):
        """The page has moved."""
        self.all = [replace(value, in_sight=False) for value in self.all]

    # --- do they stand there? -----------------------------------------------------------------
    def read_back(self, look):
        """`[(value, "whole" | "else" | "unread")]`."""
        with ThreadPoolExecutor(SIDE_BY_SIDE) as side_by_side:
            return list(zip(self.all, side_by_side.map(lambda value: self._stands(value, look), self.all)))

    def still_there(self, look):
        """As `read_back`, without a text of which nothing is left."""
        return [(value, how) for value, how in self.read_back(look) if not self._is_gone(value, look)]

    def _is_gone(self, value, look):
        now = value.field and self._keyboard.text_of(value.field)
        if now is not None:
            return not now.strip()
        left, top, right, bottom = value.box
        # Its right half alone: in an emptied field the mark blinks at the left end.
        return value.in_sight and value.window == look.holder and ink.is_flat(look.picture, ((left + right) // 2, top, right, bottom))

    def _stands(self, value, look):
        now = value.field and self._keyboard.text_of(value.field)
        if now is not None:
            return "whole" if is_added(value.text, value.before, now) else "else"
        if value.window != look.holder:
            return "unread"
        if value.has_lines:
            # A headline that was made larger behind it has moved it: then the whole window is read.
            there = value.in_sight and self._most_is_there(value, look, value.box) or self._most_is_there(value, look, look.area)
            return "whole" if there else "unread"
        if not value.in_sight:
            return "unread"
        if ink.is_flat(look.picture, value.box):
            return "else"
        return ink.stands(value.text, self._words(look.picture, value.box, READ_AROUND))

    def _most_is_there(self, value, look, box):
        left, top, right, bottom = box
        box = left, top, min(max(right, left + LINE_WIDE), look.area[2]), bottom
        return ink.most_of(value.text, self._words_of(_plain(look.picture, box, READ_AROUND)))

    def outgoing(self, look, has_the_keyboard, in_a_terminal=False):
        """The text that would leave from here, whole, or `None` when it cannot be shown whole; `""`: the run has written none.
        `has_the_keyboard(value)`: the field this one stands in has it now. What the run has written elsewhere in the window, behind
        another click, is no part of it."""
        there = [value for value in self.all if value.window == look.holder]
        self.with_the_keyboard = bool(there) and has_the_keyboard(there[-1])
        if not there:
            return ""
        form = [value for value in there if value.chain == there[-1].chain]
        look = self.markless() or look
        picture = self.without_what_lives(look, there[-1].box)
        if not self.with_the_keyboard or not all(
                self._is_all(value, picture, look.area, len(form) == 1, in_a_terminal) for value in form):
            return None
        return "\n".join(value.text for value in form)

    def _is_all(self, value, picture, area, alone, in_a_terminal):
        """This very text stands there, and nothing beside it."""
        now = value.field and self._keyboard.text_of(value.field)
        if now is not None:
            return now.strip() == value.text.strip()
        if not value.in_sight:
            return False
        if in_a_terminal:
            box = area[0], value.box[1], *value.box[2:]
            return any(_is_the_command(value.text.strip(), line or "") for line in self._readings(picture, box, READ_AROUND))
        return ink.exactly(value.text, self._readings(picture, value.box, BEFORE_IT_GOES if alone else READ_AROUND))

    def _readings(self, picture, box, around):
        """The words there, read as they stand, and then again and again, each time larger, without the red of a spelling checker."""
        yield self._words(picture, box, around)
        plain = _plain(picture, box, around)
        for times in SIZES:
            yield self._words_of(plain.resize((plain.width * times, plain.height * times), Image.Resampling.LANCZOS))

    def _words_of(self, picture):
        return self._words(picture, (0, 0, *picture.size), (0, 0, 0, 0))

    def are_told_as_written(self, window):
        """Of the texts that would leave from this window none is told by its program to be another one now. A program that tells nothing
        says nothing against it."""
        there = [value for value in self.all if value.window == window]
        told = ((value.text, value.field and self._keyboard.text_of(value.field)) for value in there if value.chain == there[-1].chain)
        return all(now is None or now.strip() == text.strip() for text, now in told)

    def stand_as_they_stood(self, window, before, now):
        """The run's texts in this window look as they did, but for a writing mark that comes and goes: then they are the same texts."""
        return all(all(map(ink.is_a_mark, ink.boxes(ink.red(before.picture), ink.red(now.picture), ink.with_its_mark(value.box))))
                   for value in self.all if value.window == window and value.in_sight)

    def nothing_new_beside(self, window, before, now, lives_at):
        """Since a look of a moment ago nothing has come to the run's texts in this window, nor to where a reading of them reaches, but a
        writing mark and, not right behind a text, what lives there: `lives_at(look, box)`."""
        def is_new(box, text):
            goes_on = text[0] < box[2] and box[0] < text[2] + ONE_WORD_ON and text[1] < box[3] and box[1] < text[3]
            return not ink.is_a_mark(box) and (goes_on or not lives_at(now, box))
        return not any(is_new(box, value.box) for value in self.all if value.window == window and value.in_sight
                       for box in ink.boxes(ink.red(before.picture), ink.red(now.picture), _wider(value.box, BEFORE_IT_GOES, now.picture.size)))

    def _words(self, picture, box, around):
        if self._read is None:
            return None
        try:
            return self._read(picture, _wider(box, around, picture.size))
        except Unread:
            return None


def has_lines(text):
    """It stands in more than one line, or may."""
    return "\n" in text or len(text) > ONE_LINE


def told(found):
    """What the `end` of a run says of its texts. `found`: as `read_back` gives them."""
    unseen = [value.text for value, how in found if how != "whole"]
    return {"typed": len(found), "seen": len(found) - len(unseen), "unseen": unseen}


def _plain(picture, box, around):
    return ink.red(picture.crop(_wider(box, around, picture.size))).convert("RGB")


def _wider(box, around, size):
    return (max(box[0] - around[0], 0), max(box[1] - around[1], 0), min(box[2] + around[2], size[0]), min(box[3] + around[3], size[1]))


def _is_the_command(text, line):
    before, typed, after = line.rpartition(text)
    return bool(typed and PROMPT.search(before)) and not after.strip()


def _same_place(old, new):
    return old.field == new.field if old.field and new.field else ink.touches(old.box, new.box, 0)


def is_added(text, before, now):
    """What stands in the field `now` is this text alone, or this text put into what stood there `before`."""
    text = text.strip()
    if now.strip() == text:
        return True
    return any(now[:at] + now[at + len(text):] in (before, before + "\n") for at in _places(text, now))


def _places(text, now):
    at = now.find(text)
    while at >= 0:
        yield at
        at = now.find(text, at + 1)
