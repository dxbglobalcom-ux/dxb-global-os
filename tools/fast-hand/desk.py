"""Where this run may write and what it may do there, once the desktop can tell who has the keyboard. Without that there is no
`Desk`, and a run goes by the scene and the rules for asking alone.

It keeps what the run has done with the keyboard: its place (`seat`, `seating`), its texts (`typist`), what it copied (`copies`), and
the user's own hand.
"""
import asyncio
from dataclasses import replace
import time

from asking import words_in
from copies import Copies
import doing
from filewindow import is_shown
from front import top_at
from hands import HisHands
from hints import Hints
from pagewords import PageWords
from seat import Seat
from seating import Seating
from standing import same_colours
import target
from typist import Typist

READING_S = 2       # a click waits this long at most for what the page around it says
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
        self.seating = Seating(self.seat, self.hands.touched_since)
        self.copies = Copies(hand, self.hands.touched_since)
        self._run = run
        self._watch = watch
        self._hand = hand
        self._front = front
        self._settled = None        # the scene the run's last step has left
        self._home = None           # the window it left in front: `(front, holder)`
        self._home_at = 0.0
        self._went_free = False     # the last step waited for nothing
        self._effect = None         # what the last key looked at does (`effect`),
        self._button = None         # what the last click looked at says (`target.button`),
        self._under = None          # and what it only selects (`only_selects`)
        self.lands_on_the_shell = False     # it lands on a thing of the desktop's own: the dock, the top bar
        self.clicks_on = False      # the present line is a click at the place of the one before, planned on the same picture (`landing`)
        self.goes_on_clicking = False       # and so is the next one (`again`)
        self.typist.is_a_fresh_document = self.seating.is_a_fresh_document
        watch.guard.last_input = lambda: hand.last_input
        self.trail = doing.Trail()  # what the run's steps have changed on the screen

    # --- before a line ------------------------------------------------------------------
    def why_not_here(self, step, look):
        """Why this step may not write or press keys where the keyboard is, or `None`."""
        if step.verb == "press":
            if set(step.keys) in target.WITHOUT_A_SEAT or look.menu and set(step.keys) == {"escape"}:
                return None     # Escape closes a menu or dialog of the desktop's own, and nothing else has the keyboard then
        elif step.verb != "type":
            return None
        if look.overview is True and look.searching:
            return None     # keys go to its search alone
        if self.seating.has_come(look, self.keyboard.program()):
            self._home = look.front, look.holder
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

    def begins(self, look):
        """The run begins on this screen: what has the keyboard now is the user's."""
        self.seating.begins(look)
        self.settled(look)

    def take_the_seat(self, look):
        """The user has said yes to this place, for the rest of the run."""
        self.seat.granted(look)
        self.seat.left_in(self.keyboard.field())

    def _is_the_runs_own(self, look, field):
        """What the run writes into is no text of the user's: a program that is opened brings back what he had in it. The address box
        of Files holds none."""
        if (self.seat.clicked or self.seat.is_granted(look) or self.seat.in_a_new_tab(look.title) or self.typist.to_the_bar
                or self.seating.is_a_fresh_document(look)):
            return True
        address = look.program == target.FILES and field is not None and field.part == target.ADDRESS_BOX
        return field is not None and field.role == "text" and (field.text == "" or address)

    def is_the_same_picture_again(self, look, points):
        """The click before it, at this very place, went to a picture without words, and that has kept its colours."""
        return (self.clicks_on and self._button == "none" and self._settled is not None
                and same_colours(self._settled, self._watch.guard.scene(look).squares, points[0]))

    def may_click_on(self, step):
        """The click may be the first of many at one place: on a picture without words, or three at once on words that ask for nothing.
        Not where the desktop tells of a text field: there it puts the keyboard."""
        many = self._button == "none" and step.count != 2 or self._button == "other" and step.count == 3
        if step.verb != "click" or step.button != "left" or not many or self._under:
            return False
        return (field := self.keyboard.field()) is None or field.role != "text"

    def words(self):
        """What those say that the last click looked at lands on (`target.button`)."""
        return self._button

    def only_selects(self, step, look, points):
        """`"row"` or `"text"` when the desktop tells that this click does no more than select a row of a list, or put the keyboard
        into a text field: it sends, deletes and overwrites nothing. Else `None`."""
        self._under, self.lands_on_the_shell = None, False
        window = next((window for window in look.windows if window.id == look.holder), None)
        plain = step.verb == "click" and step.button == "left" and step.count == 1 and set(self._hand.held) <= target.CTRL | target.SHIFTS
        if plain and window and top_at(look.windows, points[0]) == window.id:
            self._under = self.keyboard.under(points[0][0] - window.at[0], points[0][1] - window.at[1])
        return self._under

    def looks_at(self, step, held):
        """The next step: does what comes behind it wait for nothing?"""
        self._went_free = self._is_free(step, held)

    def shows_at_once(self, step):
        """What comes behind the step waits for nothing: a Tab was seen to arrive, an arrow is followed by the next one, a click by the
        next one at its place."""
        return self.typist.moved if "tab" in step.keys else self._went_free or self.goes_on_clicking

    def _is_free(self, step, held):
        """An arrow behind a click or another arrow, in no window that asks."""
        if step.verb != "press" or held or self.hands.touched_since(self._home_at) or self._watch.peek().overview is True:
            return False
        arrow = len(step.keys) == 1 and set(step.keys) <= target.ARROWS and self.typist.last in ("click", "arrow")
        return arrow and not (self._front and self._front.dialog())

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
        if self.seating.is_its_tip(look) and target.closes_the_window(keys):
            return "closes"
        if self.copies.pastes(step, held) or {"s"} < set(keys) and target.CTRL & set(keys):
            return "its own rule"
        if dialog is None and self.seating.is_a_fresh_document(look) and target.shapes_a_document(keys):
            return "plain"
        if dialog is None and set(keys) - target.SHIFTS == {"return"} and self._is_in_the_bar(look):
            return "address"
        return target.does(replace(step, keys=keys), look.program, self.keyboard.field(), dialog, look.title, self.seat,
                           saving=self.saving() if "return" in keys else None)

    def _is_in_a_field(self):
        """The desktop tells of a text field, or the keyboard is in a text of the run's own."""
        field = self.keyboard.field()
        if field:
            return field.role == "text"
        return self.seating.is_a_fresh_document(self._watch.peek()) or self.typist.is_in_a_text_of_ours()

    def _is_in_the_bar(self, look):
        """The run's text was seen to go into a browser's address bar, and nothing but text went out since."""
        last = self.typist.texts.last
        return self.typist.in_the_bar and target.has_an_address_bar(look) and last is not None and last.window == look.holder

    def is_in_a_terminal(self):
        return target.in_a_terminal(self._watch.look().program, self.keyboard.field())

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

    def the_text_still_stands(self, asked_on, look):
        """What the run has written looks as it did then, and the keyboard is in it."""
        texts = self.typist.texts
        return bool(texts.all) and texts.stand_as_they_stood(look.holder, asked_on, look) and self.typist.has_the_keyboard(texts.last)

    def texts_in(self, window):
        """The boxes of the run's own texts there."""
        return [value.box for value in self.typist.texts.all if value.window == window and value.in_sight]

    def text_waits(self, look):
        """The run has written something in this window that has not gone yet."""
        last = self.typist.texts.last
        return last is not None and last.window == look.holder

    async def lands(self, step, named, look, point):
        """The kind of question a click calls for by what is written under it and around it, or `None`."""
        self._button = target.button(named.name or named.alone or named.written) if step.verb == "click" else None
        self.lands_on_the_shell = named.name is not None
        if self.clicks_on and self._button in ("none", "other"):
            return None     # the click before it at this very place has been looked at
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
        window = look.holder != before.holder and self._front and self._front.file_window()
        self.seating.did(step, before, look, pointer=self._hand.pointer, on_the_shell=self.lands_on_the_shell, opened=opened or (),
                         program=self.keyboard.program(), file_window=bool(window))
        self._keep_the_texts(step, before, look, page)
        self.copies.pressed(step)
        self.settled(look, known=not self.seating.awaits_a_window)
        field = self.keyboard.field()
        self.seat.left_in(field)
        return self.trail.did(step, before, look, point=self._hand.pointer, selects=self._under == "row", field=field)

    def settled(self, look, known=True):
        """The run leaves the screen like this. `known`: `False` when the window it has opened is still to come."""
        self._settled = self._watch.guard.scene(look)
        self._home, self._home_at = (look.front, look.holder) if known else None, time.monotonic()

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
            typist.to_the_bar = target.has_an_address_bar(look) and target.leads_to_the_bar(step.keys) or target.shows_an_empty_tab(look)
        elif step.verb not in ("type", "press"):
            typist.went_on()
        if page and step.verb in MOVES_THE_PAGE and keys != {"tab"}:
            typist.texts.lost_sight()

    def changed_beside(self, scene, look):
        """What has changed since this scene without being news (`doing.Doing`), or `None`: late work of the run's own steps, and hints
        that have come or gone."""
        late, hints = self.trail.late(look), scene and self.hints.come_or_gone(scene, look)
        return late.and_also(hints) if late else hints

    def about_to_press(self):
        self.trail.about_to_press(self._watch.peek())
        self.copies.about_to_press()

    # --- the user's own hand --------------------------------------------------------------
    async def his_hand(self):
        """Whether he has touched mouse or keyboard since the run's last step. Then the place is not the run's any more."""
        if await asyncio.to_thread(self.hands.look):
            self.seat.lost(his=True)
        return self.hands.touched_since(self._home_at)

    def is_elsewhere(self, look):
        """Another window has the keyboard than the one the run's last step has left in front."""
        return self._home is not None and (look.front, look.holder) != self._home


def _written_kind(named):
    """What the words themselves say. When the thing under the point can be read alone, a neighbour's word asks, but it is not what
    the click sends or pays."""
    itself = named.name and target.effect(named.name) or named.alone and target.effect(named.alone, misread=True)
    around = named.written and target.effect(named.written, misread=True)
    return itself or around and ("risk_name" if named.name or named.alone else around) or None


def _first(kinds, wanted):
    return next((kind.removeprefix("weak_") for kind in wanted if kind in kinds), None)

