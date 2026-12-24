"""Where this run has put the keyboard. Pure.

Where the keyboard is when a run begins is the user's place and not the task's: a chat box, a note, a terminal. What is typed
there can be sent in the user's name. So a line that writes goes out only where the run itself has put the keyboard: its seat.
"""
EMPTY_TABS = {"New Tab", "Yeni Sekme"}
_BROWSER = " - Google Chrome"


class Seat:
    def __init__(self):
        self._window = None     # the window that has the keyboard, by its id
        self.programs = set()  # whose windows it may go along to
        self._clicked = False   # a click has put it into a field; else a program was only brought to the front
        self._tab = False       # ctrl+t went out there, and nothing but text since
        self._was_his = False   # it was taken away by the user's own hand

    def given(self, look, clicked=True):
        """The run has put the keyboard into the window that has it now. `clicked`: into a field of it."""
        self._window, self.programs = look.holder, {look.program}
        self._clicked, self._tab, self._was_his = clicked, False, False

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
        self._window, self._clicked, self._tab = None, False, False

    def why_not(self, look, his=False):
        """Why nothing may be written now, or `None`: `"never"` was the keyboard put anywhere, another `"window"` has it, or it was
        `"his"` hand that had it last."""
        if his or self._was_his:
            return "his"
        if self._window is None:
            return "never"
        return None if look.holder == self._window else "window"

    # --- what stands in a program that was only opened ----------------------------------
    @property
    def clicked(self):
        return self._clicked

    def pressed(self, keys):
        """These keys went out here, no text."""
        self._tab = set(keys) in ({"ctrl", "t"}, {"rightctrl", "t"})

    def wrote(self):
        """A text went out here: from now on this is the run's own."""
        self._clicked = self._window is not None

    def in_a_new_tab(self, title):
        """The run has opened this empty tab and only typed there since: its address line has the keyboard."""
        return self._tab and title.removesuffix(_BROWSER) in EMPTY_TABS
