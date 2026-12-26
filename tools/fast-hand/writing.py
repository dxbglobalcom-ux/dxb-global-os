"""One text's way into its field, from the first letter to the last.

The right to type is the field's, not the window's: a page can move the keyboard to a button while the hand types. Where accessibility
names the field, it is asked before every letter. Elsewhere the first letter goes out alone and the rest follows its ink; before a
blank, which would press a button, the letter in front of it must have been seen; and what is pasted is seen to have come.
"""
import doing
from hand import goes_by_letters
import ink
from permit import Permit
from values import has_lines

INK_S = 0.6         # from the first letter to its ink (measured: 0.05 to 0.11 s)
PASTED_S = 1.0      # a pasted word (measured: 0.17 s)


class Writing:
    """The leave for one text without a Return or Tab to be pressed in it, asked before every press as a `Permit`."""

    def __init__(self, typist, watch, halted, step, reason, hand):
        self._typist = typist
        self._hand = hand
        self._text = step.text
        self._scene = Permit(watch, halted, step, reason, lambda look: None)
        self._mine = None       # why the text was cut short, when the letters themselves said so
        self._before = None     # the look before the first press
        self._before_piece = None   # before the last press with nothing held down
        self._began = typist.begins()
        self._ink = ()          # of what went in first
        self._presses = 0       # as many as letters, when it goes by letters
        self._by_letters = goes_by_letters(step.text, lines=True)
        self.first_alone = self._field is None      # whether the first letter goes out by itself, whatever way the rest takes

    @property
    def why(self):
        return self._mine or self._scene.why

    @property
    def popped_up(self):
        return self._scene.popped_up

    @property
    def _field(self):
        return self._began[0]

    def __call__(self):
        if self._presses and not self._hand.held and not self._goes_on():
            return False
        if self._field is not None and not self._typist.is_in(self._field):
            self._mine = "keyboard"
            return False
        if "\n" in self._text and self._typist.is_in_a_terminal():      # it was cut where its line breaks run nothing: each would now
            self._mine = "keyboard"
            return False
        if not self._scene():
            return False
        self._before = self._before or self._scene.look
        if not self._hand.held:
            self._before_piece = self._scene.look
        self._presses += 1
        return True

    def _goes_on(self):
        """What went out so far stands where it was meant to go."""
        if not self._ink and self._hand.first_input is not None and self._text[:self._presses].strip() and not self._appears(INK_S):
            return False
        blank = self.first_alone and self._by_letters and self._text[self._presses:self._presses + 1].isspace()
        return not blank or self._last_letter_shows()

    def pasted(self):
        """The text, or a piece of it, went in as a whole: until its ink is seen."""
        if not self._ink:
            return self._appears(PASTED_S)
        return self._more_shows(PASTED_S, _is_no_mark)

    def finish(self):
        """All of it is out. Whether it stands there."""
        if not self._text.strip():
            return True
        if not self._ink and not self._appears(INK_S):
            return False
        if not self._text[-1].isspace() and not self._last_letter_shows():
            return False
        look = self._typist.shown()
        box = self._box(look)
        mark = ink.mark(self._before_piece.picture, look.picture, box)
        self._typist.wrote(self._text, box, mark, look, self._began)
        return True

    def _appears(self, limit):
        self._ink, self._mine = self._typist.first_ink(self._before, limit, lambda: self._is_told(self._text[:1]))
        return self._mine is None

    def _is_told(self, text):
        """The desktop tells that this stands in the field now, and did not when the typing began."""
        field, before = self._began
        now = field and before is not None and self._typist.text_in(field)
        return bool(now) and now != before and text.strip() in now

    def _last_letter_shows(self):
        so_far = self._text[:self._presses] if self._by_letters else self._text
        if len(so_far.strip()) == 1 and self._ink:
            return True     # it is the first one
        return self._more_shows(INK_S, lambda patch, stood: True)

    def _more_shows(self, limit, counts):
        """The last piece, a letter or a paste, has written something at the end of the ink of before. `counts(patch, stood)`."""
        was, stood = self._before_piece, self._box(self._before_piece)
        look = was
        for look in self._typist.looks(after=self._hand.last_input, until=self._hand.last_input + limit):
            if self._is_told(self._text[:self._presses]) or any(
                    ink.touches(patch, stood, ink.LINE) and counts(patch, stood) for patch in self._typist.letters(was, look)):
                return True
        # A browser completes an address by itself, and draws its list right under it: there the first letter has shown that it goes in.
        if self._typist.in_the_bar or self._typist.narrow_letters(was, look, [stood]):
            return True
        self._mine = "no_ink"
        return False

    def _box(self, look):
        """The box around the text so far."""
        first, letters = ink.around(self._ink), self._typist.letters(self._before, look)
        if has_lines(self._text):
            return ink.whole_text(first, letters, lines=True)
        # A text of one line begins with its first letter: what changes to the left of it is none of it.
        return ink.whole_text(first, [box for box in letters if box[2] > first[0]])

    def own_doing(self, look):
        """What the letters so far have changed (`doing.Doing`), `None` while none was seen."""
        if not self._ink:
            return None
        return doing.of_a_text(self._before, look, self._box(look)).and_also(self._typist.hints.come_or_gone(self._before, look))


def _is_no_mark(patch, stood):
    """It is wider than a writing mark that comes and goes, or reaches further than the text of before and its mark did."""
    return patch[2] - patch[0] > 2 * ink.SQUARE or patch[2] > stood[2] or patch[3] > stood[3]
