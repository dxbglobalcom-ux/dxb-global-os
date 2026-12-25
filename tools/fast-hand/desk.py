"""Where this run may write and what it may do there, once the desktop can tell who has the keyboard. Without that there is no
`Desk`, and a run goes by the scene and the rules for asking alone.

It keeps what the run has done with the keyboard: its place (`seat`), its texts (`typist`), what it copied, and the user's own hand.
"""
import asyncio
from dataclasses import replace
import time

from asking import words_in
import doing
from filewindow import is_shown
from front import top_at
from hands import HisHands
from hints import Hints
from pagewords import PageWords
import ink
from seat import Seat, is_an_empty_tab
import target
from typist import Typist

READING_S = 2       # a click waits this long at most for what the page around it says
TABS = 44           # pixels: the strip at the upper edge of a browser's window that holds its tabs (measured: 41)
COPIES, PASTES = [{"ctrl", "c"}, {"ctrl", "x"}], [{"ctrl", "v"}, {"insert"}]
MOVES_THE_PAGE = {"scroll", "press"}


class Desk:
    def __init__(self, keyboard, read, *, run, watch, hand, front):
        """`keyboard`: what the desktop tells of the keyboard, `read(picture, box, page=False)`: the words in a box of the screen,
        `front`: what it knows of the window in front, each `None` when there is none."""
        self.keyboard = keyboard
        self.seat = Seat()
        self.hints = Hints(run, watch, keyboard, read, hand)
        self.typist = Typist(watch, keyboard, read, hand, run.halted, self.hints)
        self.pages = PageWords(run, watch, read)
        self.hands = HisHands(keyboard.last_input, hand)
        self._run = run
        self._watch = watch
        self._hand = hand
        self._front = front
        self._settled = None        # the scene the run's last step has left
        self._home = None           # the window it left in front: `(front, holder)`
        self._home_at = 0.0
        self._copied = None         # what the run itself has put on the clipboard: "copy", or the count of copies before its ctrl+c
        self._copied_at = 0.0
        self._copies_before = 0
        self._went_free = False     # the last step waited for nothing
        self._effect = None         # what the last key looked at does (`effect`),
        self._button = None         # what the last click looked at says (`target.button`),
        self._under = None          # and what it only selects (`only_selects`)
        self.trail = doing.Trail()  # what the run's steps have changed on the screen

    # --- before a line ------------------------------------------------------------------
    def why_not_here(self, step, look):
        """Why this step may not write or press keys where the keyboard is, or `None`."""
        if step.verb == "press":
            if set(step.keys) in target.WITHOUT_A_SEAT:
                return None
        elif step.verb != "type":
            return None
        if look.overview is True and look.searching:
            return None     # keys go to its search alone
        field = self.keyboard.field()
        if why := self.seat.why_not(look, field=field):
            if why != "never" or not self._is_for_the_list_in_front(step, look, field):
                return why
            self.seat.given(look, clicked=False)
        if step.verb != "type" and not target.is_a_letter(step.keys):
            return None
        if self.typist.astray or field and field.role in target.BUTTONS:
            return "button"
        return None if self._is_the_runs_own(look, field) else "never"

    @staticmethod
    def _is_for_the_list_in_front(step, look, field):
        """The desktop tells that the keyboard is in the list of Files the user has in front: a shortcut there is for Files, and
        Delete is asked with the names. No text of his is near."""
        keys = set(step.keys)
        return (step.verb == "press" and look.program == target.FILES and field is not None and field.role in target.FILE_ROLES
                and (keys == {"forwarddelete"} or bool(keys & target.CTRL) and "return" not in keys))

    def take_the_seat(self, look):
        """The user has said yes to this place."""
        self.seat.given(look)
        self.seat.left_in(self.keyboard.field())

    def _is_the_runs_own(self, look, field):
        """What the run writes into is no text of the user's: a program that is opened brings back what he had in it. The address box
        of Files holds none."""
        if self.seat.clicked or self.seat.in_a_new_tab(look.title):
            return True
        address = look.program == target.FILES and field is not None and field.part == target.ADDRESS_BOX
        return field is not None and field.role == "text" and (field.text == "" or address)

    def only_selects(self, step, look, points):
        """`"row"` or `"text"` when the desktop tells that this click does no more than select a row of a list, or put the keyboard
        into a text field: it sends, deletes and overwrites nothing. Else `None`."""
        self._under = None
        window = next((window for window in look.windows if window.id == look.holder), None)
        plain = step.verb == "click" and step.button == "left" and step.count == 1 and set(self._hand.held) <= target.CTRL | target.SHIFTS
        if plain and window and top_at(look.windows, points[0]) == window.id:
            self._under = self.keyboard.under(points[0][0] - window.at[0], points[0][1] - window.at[1])
        return self._under

    def goes_at_once(self, step, held):
        """The step waits for no standing picture, because the run knows where the keyboard is."""
        self._went_free = self._is_free(step, held)
        return self._went_free or step.verb == "type" and self.typist.moved

    def shows_at_once(self, step):
        """Nor does what comes behind the step: a Tab was seen to arrive, an arrow is followed by the next one."""
        return self.typist.moved if "tab" in step.keys else self._went_free

    def _is_free(self, step, held):
        if step.verb != "press" or held or self.hands.touched_since(self._home_at) or self._watch.peek().overview is True:
            return False
        keys = set(step.keys) - {"shift", "rightshift"}
        if keys == {"tab"}:
            free = self.typist.last in ("type", "tab", "click")
        else:
            free = len(step.keys) == 1 and keys <= target.ARROWS and self.typist.last in ("click", "arrow")
        return free and not (self._front and self._front.dialog())

    def compares_the_window_only(self, step, held):
        """What this step does depends on the window alone, not on what it shows."""
        return step.verb in ("scroll", "move") and not self._hand.dragging or self._is_free(step, held)

    @staticmethod
    def pastes(step, held):
        """The brain's own ctrl+v, or one of its like."""
        return _is_one_of(PASTES, step, held)

    def may_paste(self, step, held):
        """Whether the clipboard holds what this run has put there; a step that pastes nothing always may."""
        if not self.pastes(step, held):
            return True
        clipboard = self._hand.clipboard
        if self._copied is None or self.hands.touched_since(self._copied_at):
            return False
        # Its ctrl+c has brought one copy. A second one is somebody else's.
        return clipboard.is_ours if self._copied == "copy" else clipboard.copies == self._copied + 1

    # --- what it would do there ---------------------------------------------------------
    def effect(self, step, held, look, dialog):
        """What a key does here (`target.does`), and `None` when nobody can show it."""
        self._effect = self._what_it_does(step, held, look, dialog)
        return self._effect

    def _what_it_does(self, step, held, look, dialog):
        if step.verb == "type":
            if not step.text[:1].isspace():
                return "text"
            step = replace(step, verb="press", keys=("space",))
        keys = (*held, *step.keys)
        if step.verb == "press" and target.on_the_text(keys) and look.program not in target.KNOWN and not self._is_in_a_field():
            return None
        if step.verb != "press" or target.plain(keys) or target.is_a_letter(keys):
            return "plain"
        if _is_one_of(PASTES, step, held) or {"s"} < set(keys) and {"ctrl", "rightctrl"} & set(keys):
            return "its own rule"
        return target.does(replace(step, keys=keys), look.program, self.keyboard.field(), dialog, look.title, self.seat,
                           saving=self.saving() if "return" in keys else None)

    def _is_in_a_field(self):
        """The desktop tells of a text field, or the keyboard is in a text of the run's own."""
        field = self.keyboard.field()
        return field.role == "text" if field else self.typist.is_in_a_text_of_ours()

    def saving(self):
        """As `target.does` wants it. The window has to show the folder still, not only the name: he, or a click, may have changed it."""
        window = self._front and self._front.file_window()
        if not window or window.typing == "place":      # its address box only goes to a folder
            return None
        if not window.saves:
            return False
        file = next(iter(self._run.files.filled[-1:]), None)
        shown = file and window.name == file.name and is_shown(file.parent, window.places)
        return True if shown and not file.exists() else target.UNSURE

    def may_choose(self):
        """A file may be chosen in GNOME's file window for the program that has asked for it: a browser may send it at once."""
        return target.EDITOR in self.seat.programs

    def _chooses_for_a_browser(self, step, named, look):
        """The click can choose a file in a file window that was not asked for by the text editor: a second press on it, or its Open."""
        if step.verb != "click" or look.program != target.FILES or self.may_choose():
            return False
        window = self._front and self._front.file_window()
        if not window or window.saves:
            return False
        said, opens = words_in(named.name or named.alone or named.written or ""), words_in(window.accepts or "")
        return step.count > 1 or not said or not opens or set(opens) <= set(said)

    def text_that_leaves(self, look, in_a_terminal):
        """All that would leave from here now, `None` when it cannot be shown whole, `""` when the run has written none; blocks for a
        moment."""
        return self.typist.texts.outgoing(look, self.typist.has_the_keyboard, in_a_terminal)

    def text_waits(self, look):
        """The run has written something in this window that has not gone yet."""
        last = self.typist.texts.last
        return last is not None and last.window == look.holder

    async def lands(self, step, named, look, point):
        """The kind of question a click calls for by what is written under it and around it, or `None`."""
        self._button = target.button(named.name or named.alone or named.written) if step.verb == "click" else None
        if kind := _written_kind(named):
            return kind
        if await asyncio.to_thread(self._chooses_for_a_browser, step, named, look):
            return "risk_name" if named.name or named.written else "no_name"
        if not named.read:
            return None
        until = time.monotonic() + READING_S
        match self._button:
            case "goes_on":
                page = await self.pages.speaks_of(look, until)
                near = await self.pages.around(look, point, until) if page is not None else None
                if page is None or near is None:
                    return "page_unread"
                return _first(page, ("pays", "signs_in")) or _first(near, ("weak_pays", "weak_signs_in", "weak_send", "weak_risk_name"))
            case "none":
                return _first(await self.pages.speaks_of(look, until) or (), ("pays", "signs_in"))
        return None

    # --- after a step -------------------------------------------------------------------
    def pressed_a_tab(self, permit):
        self.typist.after_tab(permit)
        look = self._watch.peek()
        self.typist.look_after_the_last_text(permit.look, look)
        return look, self.typist.own_rows(look)

    def did(self, step, before, look, opened=None):
        """The step was carried out and the screen shows its result. `before`, `look`: the looks before and after it, `opened`: the
        names of the program an `open` has started. Gives what the step is known to have changed (`doing.Doing`)."""
        page = self._watch.guard.another_page(before, look) if step.verb != "type" else False
        self._keep_the_seat(step, before, look, opened)
        self._keep_the_texts(step, before, look, page)
        self._note_a_copy(step)
        self.settled(look, known=step.verb != "open" or self.seat.why_not(look) is None)
        field = self.keyboard.field()
        self.seat.left_in(field)
        return self.trail.did(step, before, look, point=self._hand.pointer, selects=self._under == "row", field=field)

    def settled(self, look, known=True):
        """The run leaves the screen like this. `known`: `False` when the window it has opened is still to come."""
        self._settled = self._watch.guard.scene(look)
        self._home, self._home_at = (look.front, look.holder) if known else None, time.monotonic()

    def _keep_the_seat(self, step, before, look, opened):
        if step.verb == "open" or before.overview is True and look.overview is not True and "return" in step.keys:
            if look.holder != before.holder or opened and _is_called(self.keyboard.program(), opened):
                self.seat.given(look, clicked=False)
            else:
                self.seat.lost()
        elif step.verb == "click" and step.button == "left":
            top = top_at(before.windows, self._hand.pointer)
            self.seat.given(look, clicked=top in (None, look.holder, look.place) or look.holder == before.holder)
        else:
            self.seat.moved(look, own_step=True, file_window=bool(look.holder != before.holder and self._front
                                                                  and self._front.file_window()))
            if step.verb == "press":
                self.seat.pressed(step.keys, new_tab=_shows_a_new_tab(before, look))
            elif step.verb == "type":
                self.seat.wrote()

    def _keep_the_texts(self, step, before, look, page):
        typist, keys = self.typist, set(step.keys) - {"shift", "rightshift"}
        if step.verb == "press" and "return" in keys:
            if self._effect == "newline":
                typist.new_line()
            else:
                typist.texts.used_up()
                typist.went_on()
        elif step.verb == "click" and step.button == "left":
            if page and self._button in ("asked", "goes_on"):
                typist.texts.used_up()
            typist.clicked(self._hand.pointer, before, look)
        elif step.verb == "press" and keys != {"tab"}:
            arrow = "arrow" if keys <= target.ARROWS and typist.last in ("click", "arrow") else None
            typist.went_on(arrow, stays=target.on_the_text(keys) or keys <= target.ARROWS)
        elif step.verb not in ("type", "press"):
            typist.went_on()
        if page and step.verb in MOVES_THE_PAGE and keys != {"tab"}:
            typist.texts.lost_sight()

    def _note_a_copy(self, step):
        if _is_one_of(COPIES, step, self._hand.held):
            self._copied, self._copied_at = self._copies_before, time.monotonic()

    def changed_beside(self, scene, look):
        """What has changed since this scene without being news (`doing.Doing`), or `None`: late work of the run's own steps, and hints
        that have come or gone."""
        late, hints = self.trail.late(look), scene and self.hints.come_or_gone(scene, look)
        return late.and_also(hints) if late else hints

    def about_to_press(self):
        self.trail.about_to_press(self._watch.peek())
        self._copies_before = getattr(self._hand.clipboard, "copies", 0)

    def copied_a_picture(self):
        self._copied, self._copied_at = "copy", time.monotonic()

    def refused(self, why, look):
        """A line was refused. When something has changed that the run's own step did not bring, the keyboard may be anywhere."""
        if why == "picture" and self._settled and self._watch.guard.differs(self._settled, look, keys=False):
            self.seat.lost()

    # --- the user's own hand --------------------------------------------------------------
    async def his_hand(self):
        """Whether he has touched mouse or keyboard since the run's last step. Then the place is not the run's any more."""
        if await asyncio.to_thread(self.hands.look):
            self.seat.lost(his=True)
        return self.hands.touched_since(self._home_at)

    def is_elsewhere(self, look):
        """Another window has the keyboard than the one the run's last step has left in front."""
        return self._home is not None and (look.front, look.holder) != self._home


def _shows_a_new_tab(before, look):
    """The title is that of an empty tab now. When it was before too, a tab more in the strip at the upper edge tells."""
    if not is_an_empty_tab(look.title):
        return False
    left, top, right, _ = look.area
    return not is_an_empty_tab(before.title) or len(ink.boxes(before.picture, look.picture, (left, top, right, top + TABS))) > 1


def _is_one_of(some, step, held):
    if step.verb != "press":
        return False
    keys = {key.removeprefix("right") if key in ("rightctrl", "rightshift") else key for key in (*held, *step.keys)}
    return keys - {"shift"} in some and ("shift" in keys or keys != {"insert"})


def _written_kind(named):
    """What the words themselves say. When the thing under the point can be read alone, a neighbour's word asks, but it is not what
    the click sends or pays."""
    itself = named.name and target.effect(named.name) or named.alone and target.effect(named.alone, misread=True)
    around = named.written and target.effect(named.written, misread=True)
    return itself or around and ("risk_name" if named.name or named.alone else around) or None


def _first(kinds, wanted):
    return next((kind.removeprefix("weak_") for kind in wanted if kind in kinds), None)


def _is_called(program, names):
    return any(program.casefold() == name.casefold() for name in names)

