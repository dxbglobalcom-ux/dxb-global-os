"""Where this run has put the keyboard. Pure.

Where the keyboard is when a run begins is the user's place and not the task's: a chat box, a note, a terminal. What is typed
there can be sent in the user's name. So a line that writes goes out only where the run itself has put the keyboard: its seat.
"""
import re

EMPTY_TABS = {"New Tab", "Yeni Sekme"}
# With several profiles the title ends in the profile's name, as in `New Tab - Google Chrome - Work` (measured).
_BROWSER = re.compile(r" - Google Chrome(?: - .+| \(.+\))?$|(?:^| — )Mozilla Firefox(?: Private Browsing)?$")
_FRESH = re.compile(r"(?:Untitled|Adsız|İsimsiz|Unbenannt|Sans nom|Sin título|Senza nome) \d+ — LibreOffice \w+")


class Seat:
    def __init__(self):
        self._window = None     # the window that has the keyboard, by its id
        self.programs = set()  # whose windows it may go along to
        self.takes_texts = True     # `False`: a window that came up under another name than the run's step has called: it gets keys alone
        self._clicked = False   # a click has put it into a field; else a program was only brought to the front
        self._field = None      # the text field in it the run's last step has left the keyboard in, where the desktop tells it
        self._tab = False       # ctrl+t has opened an empty tab there, and nothing but text went out since
        self._granted = set()   # the windows the user has said yes to: the run's place until it ends
        self._was_his = False   # it was taken away by the user's own hand

    def given(self, look, clicked=True, takes_texts=True):
        """The run has put the keyboard into the window that has it now. `clicked`: into a field of it. `takes_texts`: only for a window that
        was not `clicked` into it can be `False`."""
        # A click inside a file window does not change who has asked for it.
        self.programs = {look.program} | (self.programs if look.holder == self._window else set())
        self._window, self._field = look.holder, None
        self._clicked, self._tab, self._was_his, self.takes_texts = clicked, False, False, takes_texts

    def granted(self, look):
        """The user has said yes to this window: whatever happens, it is the run's place until the run ends."""
        self._granted.add(look.holder)
        self.given(look)

    def is_granted(self, look):
        return look.holder in self._granted

    def goes_along_to(self, look):
        """This window is of a program the seat may follow by itself (`moved`)."""
        return self._window is not None and look.program in self.programs

    def moved(self, look, own_step, file_window=False):
        """Another window may have the keyboard now. The seat goes along when the run's `own_step` has brought it up and it is one
        of the same program, or GNOME's `file_window`; from there it also finds its way back."""
        if self._window is None or look.holder == self._window:
            return
        if own_step and look.holder is not None and (look.program in self.programs or file_window):
            self._window = look.holder
            self.programs.add(look.program)
        else:
            self.lost()

    def lost(self, his=False):
        """`his`: the user has touched mouse or keyboard."""
        self._was_his = his and self._window is not None or self._was_his
        self._window, self._field, self._clicked, self._tab = None, None, False, False

    def left_in(self, field):
        """Where the run's step has left the keyboard in its window: the `asking.Field`, `None` when the desktop does not tell."""
        self._field = field.id if self._window is not None and _is_text(field) else None

    def why_not(self, look, his=False, field=None):
        """Why nothing may be written now, or `None`: `"never"` was the keyboard put anywhere, another `"window"` has it, or another
        `"field"` of it than the run has left it in, or it was `"his"` hand that had it last. `field`: the one that has it now, where
        the desktop tells it."""
        if self.is_granted(look):
            return None
        if his or self._was_his:
            return "his"
        if self._window is None:
            return "never"
        if look.holder != self._window:
            return "window"
        if self._field is None:     # it was left in no text field: an empty one holds nothing of the user's
            return "field" if _is_text(field) and field.text else None
        return None if field is None or field.id == self._field else "field"

    # --- what stands in a program that was only opened ----------------------------------
    @property
    def clicked(self):
        return self._clicked

    def pressed(self, keys, new_tab=False):
        """These keys went out here, no text. `new_tab`: the window has shown one more behind them."""
        self._tab = new_tab and set(keys) in ({"ctrl", "t"}, {"rightctrl", "t"})

    def wrote(self):
        """A text went out here: from now on this is the run's own."""
        self._clicked = self._window is not None

    def in_a_new_tab(self, title):
        """The run has opened this empty tab and only typed there since: its address line has the keyboard."""
        return self._tab and is_an_empty_tab(title)


def is_an_empty_tab(title):
    name = _BROWSER.sub("", title)
    return name in EMPTY_TABS or bool(title) and not name       # Firefox has no name for one


def has_tabs(title):
    """The title of a browser's window with tabs and an address bar; a page in a window of its own has its name alone."""
    return bool(_BROWSER.search(title))


def is_fresh(title):
    """The title is that of a document nobody has named or saved yet."""
    return bool(_FRESH.fullmatch(title))


def _is_text(field):
    return field is not None and field.role == "text"
