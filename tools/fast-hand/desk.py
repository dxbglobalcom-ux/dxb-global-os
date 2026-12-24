"""Where this run may write and what it may do there, once the desktop can tell who has the keyboard. Without that there is no
`Desk`, and a run goes by the scene and the rules for asking alone.

It keeps what the run has done with the keyboard: its place (`seat`), its texts (`typist`), what it copied, and the user's own hand.
"""
import asyncio
from dataclasses import replace
import time

from front import top_at
from hands import HisHands
from pagewords import PageWords
from seat import Seat
import target
from typist import Typist

CLICK_ROW = 40      # pixels above and below a click whose changes are its own doing
COPIES, PASTES = [{"ctrl", "c"}, {"ctrl", "x"}], [{"ctrl", "v"}, {"insert"}]
MOVES_THE_PAGE = {"scroll", "press"}


class Desk:
    def __init__(self, keyboard, read, *, run, watch, hand, front):
        """`keyboard`: what the desktop tells of the keyboard, `read(picture, box, page=False)`: the words in a box of the screen,
        `front`: what it knows of the window in front, each `None` when there is none."""
        self.keyboard = keyboard
        self.seat = Seat()
        self.typist = Typist(watch, keyboard, read, hand, run.halted)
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
        self._button = None         # and what the last click looked at says (`target.button`)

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
        if why := self.seat.why_not(look):
            return why
        if step.verb != "type" and not target.is_a_letter(step.keys):
            return None
        if self.typist.astray:
            return "button"
        return None if self._is_the_runs_own(look) else "never"

    def _is_the_runs_own(self, look):
        """What the run writes into is no text of the user's: a program that is opened brings back what he had in it."""
        if self.seat.clicked or self.seat.in_a_new_tab(look.title):
            return True
        field = self.keyboard.field()
        return bool(field and field.role == "text" and (field.text == "" or look.program == target.FILES))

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

    def may_paste(self, step, held):
        """Whether the clipboard holds what this run has put there; a step that pastes nothing always may."""
        if not _is_one_of(PASTES, step, held):
            return True
        clipboard = self._hand.clipboard
        if self._copied is None or self.hands.touched_since(self._copied_at):
            return False
        return clipboard.is_ours if self._copied == "copy" else clipboard.copies > self._copied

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
        if step.verb != "press" or target.plain(keys) or target.is_a_letter(keys):
            return "plain"
        if _is_one_of(PASTES, step, held) or {"s"} < set(keys) and {"ctrl", "rightctrl"} & set(keys):
            return "its own rule"
        return target.does(replace(step, keys=keys), look.program, self.keyboard.field(), dialog, look.title, self.seat,
                           saving=self._saving() if "return" in keys else None)

    def _saving(self):
        window = self._front and self._front.file_window()
        filled = self._run.files.filled
        if not window or not filled:
            return None
        if window.saves:
            return True if window.name == filled[-1].name and not filled[-1].exists() else None
        return False

    async def lands(self, step, named, look, point):
        """The kind of question a click calls for by what is written under it and around it, or `None`."""
        self._button = target.button(named.name or named.alone or named.written) if step.verb == "click" else None
        if kind := _written_kind(named):
            return kind
        if not named.read:
            return None
        match self._button:
            case "goes_on":
                page = await self.pages.speaks_of(look)
                near = await self.pages.around(look, point) if page is not None else None
                if page is None or near is None:
                    return "page_unread"
                return _first(page, ("pays", "signs_in")) or _first(near, ("weak_pays", "weak_signs_in", "weak_send", "weak_risk_name"))
            case "none":
                return _first(await self.pages.speaks_of(look) or (), ("pays", "signs_in"))
        return None

    # --- after a step -------------------------------------------------------------------
    def pressed_a_tab(self, permit):
        self.typist.after_tab(permit)
        look = self._watch.peek()
        self.typist.look_after_the_last_text(permit.look, look)
        return look, self.typist.own_rows(look)

    def did(self, step, before, look, opened=None):
        """The step was carried out and the screen shows its result. `before`, `look`: the looks before and after it, `opened`: the
        names of the program an `open` has started. Gives the rows whose changes are the step's own doing."""
        page = self._watch.guard.another_page(before, look) if step.verb != "type" else False
        self._keep_the_seat(step, before, look, opened)
        self._keep_the_texts(step, look, page)
        self._note_a_copy(step)
        self.settled(look, known=step.verb != "open" or self.seat.why_not(look) is None)
        if step.verb != "click":
            return []
        _, y = self._hand.pointer
        return [(look.area[0], y - CLICK_ROW, look.area[2], y + CLICK_ROW)]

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
                self.seat.pressed(step.keys)
            elif step.verb == "type":
                self.seat.wrote()

    def _keep_the_texts(self, step, look, page):
        typist, keys = self.typist, set(step.keys) - {"shift", "rightshift"}
        if step.verb == "press" and "return" in keys:
            if self._effect == "newline":
                typist.new_line()
            else:
                typist.replaced()
                typist.went_on()
        elif step.verb == "click" and step.button == "left":
            if page and self._button in ("asked", "goes_on"):
                typist.replaced()
            typist.clicked(self._hand.pointer, look.area)
        elif step.verb == "press" and keys != {"tab"}:
            typist.went_on("arrow" if keys <= target.ARROWS and typist.last in ("click", "arrow") else None)
        elif step.verb not in ("type", "press"):
            typist.went_on()
        if page and step.verb in MOVES_THE_PAGE and keys != {"tab"}:
            typist.lost_sight()

    def _note_a_copy(self, step):
        if _is_one_of(COPIES, step, self._hand.held):
            self._copied, self._copied_at = self._copies_before, time.monotonic()

    def about_to_press(self):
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

