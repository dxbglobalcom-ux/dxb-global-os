"""Carries one step out with a real mouse and keyboard.

`op` is a `core.Operator` (or a test's double): only `move`, `button`, `scroll` and
`_ks` of it are used, and `stop` when something will not come up. Whatever is down is
remembered, so that it can always be let go.
"""
from contextlib import suppress
import re
import time

from lines import KEYSYMS, MODIFIERS
from sign import Sign

BUTTONS = {name: f"mouse_{name}" for name in ("left", "right", "middle")}
TYPED_AT_MOST = 100     # letters of one piece; longer pieces are pasted
TYPED_IN_ALL = 400      # a longer text is pasted piece by piece: the brain waits 30 s for a line
NOTCH = 120             # what the brain scrolls by for one notch of the wheel
MOST_NOTCHES = 100
DRAG_STEPS = 25

# Seconds until what a line puts down must be up again; past them the run's guard ends the run.
# The desktop begins to repeat a key after 0.5 s. A letter is down for 0.02 s; ctrl may wait
# 2 s for a young picture before its `v`, and a drag takes less than one.
REPEATING_S = 1     # a key that would be typed again and again
RESTING_S = 5       # a modifier or a button: down, it does nothing by itself

# Seconds, as `core.Operator` waits them on this desktop.
HOVER_S = 0.03
CLICK_S = 0.05
BETWEEN_CLICKS_S = 0.09
KEY_S = 0.04
LETTER_S = 0.02
DRAG_REST_S = 0.12
DRAG_MOVE_S = 0.012
PASTE_S = 0.4           # a program reads the clipboard after ctrl+v, not during it
SCROLL_S = 0.06         # `core.Operator.scroll` itself waits this long after a notch
STEP_S = 10             # over what a step needs; past it the session does not answer any more
SLACK = 1.4             # what a text really takes, over the waits alone (measured)


def screen_point(x, y, frame_size, screen):
    """The screen pixel a frame pixel stands for."""
    return tuple(min(int(value * whole / part + 0.5), whole - 1)
                 for value, whole, part in zip((x, y), screen, frame_size))


def seconds(step):
    """How long the hand needs for this step, not less than it really takes."""
    if step.verb == "type":
        return _typing_seconds(step.text)
    if step.verb == "scroll":
        return 1 + SCROLL_S * (_notches(step.dx) + _notches(step.dy))
    return 1


class Hand:
    def __init__(self, op, clipboard, screen, sleep=time.sleep, sign=None):
        """`sign`: a `Sign` the run's guard reads; it is told of everything that goes down or comes up."""
        self.clipboard = clipboard
        self.pointer = None     # the last screen pixel the pointer was moved to
        self._op = op
        self._screen = screen
        self._sleep = sleep
        self._sign = sign or Sign()
        self._down = {}         # name -> the pointer's place when it went down, oldest first
        self.first_input = None     # time.monotonic() of the present step's first input,
        self.first_deed = None      # and of the first that can do something by itself: a button, or a key that is no modifier
        self.last_input = None      # and of the newest one of all
        self.why = None             # why the last step was cut short, when it was the hand's own doing

    @property
    def held(self):
        """Names of the keys and buttons that are down, oldest first."""
        return list(self._down)

    @property
    def dragging(self):
        """A button is down and the pointer has moved since."""
        return any(self._down[name] != self.pointer for name in self._buttons())

    def carry(self, step, frame_size, go_on=lambda: True, screen=None, pasted=None, first_alone=False, lines=False):
        """Do the whole step: `True`. `False`: `go_on` cut it short. It is asked before the
        pointer goes to its place, before every single press (a letter, a key of a
        combination, a click of several, a notch of the wheel), before the clipboard is
        changed, and on the way of a drag, whose button is then still down, for `release_all`.
        `screen`: its size when the frame was taken. `pasted()`: waits until a program has taken a pasted text, `False` when it
        shows none; without it that has a fixed time. `first_alone`: no more than the first letter of a text goes out at once.
        `lines`: the newlines in it are written with it and not pressed."""
        self.first_input = self.first_deed = self.why = None
        self._sign.busy(f"the hand's {step.verb}", seconds(step) + STEP_S)
        try:
            return self._carry(step, frame_size, go_on, screen or self._screen, pasted or self._leave_time_to_paste, first_alone, lines)
        finally:
            self._sign.idle()

    def _carry(self, step, frame_size, go_on, screen, pasted, first_alone, lines=False):
        match step.verb:
            case "move" | "click" | "drag" | "scroll":
                if not go_on():
                    return False
                if step.verb == "move":
                    self._input(does=False)
                self._move(screen_point(step.x, step.y, frame_size, screen))
        match step.verb:
            case "move":
                return True
            case "click":
                return self._click(step.button, step.count, go_on)
            case "drag":
                return self._drag(screen_point(step.x2, step.y2, frame_size, screen), go_on)
            case "scroll":
                return self._scroll(step.dx, step.dy, go_on)
            case "press":
                return self._press(step.keys, go_on)
            case "hold":
                return self._hold(step, go_on)
            case "release":
                self._release(step)
                return True
            case "type":
                return self._type(_pieces(step.text, first_alone, lines), go_on, pasted)
        raise ValueError(f"{step.verb} is not for the hand")

    def release_all(self):
        """Let go of everything, the last key first; the names of what came up. Each is tried
        by itself: what does not come up stays in `held`, for `cut_off`. A drag is cancelled:
        Escape first (a folder may have opened under the pointer, and would take the drop),
        then the button goes back to where it went down."""
        self._sign.busy("letting go", STEP_S)
        released = []
        for name in [name for name in reversed(self._down) if name not in self._buttons()]:
            with suppress(Exception):
                self._key_up(name)
                released.append(name)
        for name in self._buttons():
            if self._down[name] not in (None, self.pointer):
                with suppress(Exception):
                    self._letter(KEYSYMS["escape"])
                with suppress(Exception):
                    self._move(self._down[name])
            with suppress(Exception):
                self._button_up(name)
                released.append(name)
        self._sign.idle()
        return released

    def cut_off(self):
        """Close the session: the compositor then lets go of all that was down in it."""
        self._op.stop()
        self._down.clear()
        self._sign.all_up()

    def may_hold_until(self, moment):
        """What a `hold` line put down may stay down until then: the brain was heard just now."""
        self._sign.holds_until(moment)

    def _input(self, does=True):
        """A press goes out now. `does`: it can do something by itself."""
        now = time.monotonic()
        self.first_input = self.first_input or now
        self.first_deed = self.first_deed or (now if does else None)

    def _done(self):
        """An input has gone out, down or up."""
        self.last_input = time.monotonic()

    # --- mouse --------------------------------------------------------------
    def _buttons(self):
        return [name for name in reversed(self._down) if name in BUTTONS.values()]

    def _move(self, point):
        self._op.move(*point)
        self._done()
        self.pointer = point

    def _button_down(self, button, within):
        self._input()
        self._down[BUTTONS[button]] = self.pointer
        self._sign.down(BUTTONS[button], within)
        self._op.button(button, True)
        self._done()

    def _button_up(self, name):
        self._op.button(name.removeprefix("mouse_"), False)
        self._done()
        del self._down[name]
        self._sign.up(name)

    def _click(self, button, count, go_on):
        self._sleep(HOVER_S)
        for n in range(count):
            if n:
                self._sleep(BETWEEN_CLICKS_S)
            if not go_on():
                return False
            self._button_down(button, RESTING_S)
            self._sleep(CLICK_S)
            self._button_up(BUTTONS[button])
        return True

    def _drag(self, end, go_on):
        start = self.pointer
        self._sleep(DRAG_REST_S)
        if not go_on():
            return False
        self._button_down("left", RESTING_S)
        self._sleep(DRAG_REST_S)
        for n in range(1, DRAG_STEPS + 1):
            if not go_on():
                return False
            self._move(tuple(round(a + (b - a) * n / DRAG_STEPS) for a, b in zip(start, end)))
            self._sleep(DRAG_MOVE_S)
        self._sleep(DRAG_REST_S)
        if not go_on():
            return False
        self._button_up(BUTTONS["left"])
        return True

    def _scroll(self, dx, dy, go_on):
        for amount, forward, back in ((dy, "down", "up"), (dx, "right", "left")):
            for _ in range(_notches(amount)):
                if not go_on():
                    return False
                self._input()
                self._op.scroll(forward if amount > 0 else back, 1)
                self._done()
        return True

    # --- keys ---------------------------------------------------------------
    def _key_down(self, name, within):
        self._input(does=name not in MODIFIERS)
        self._down[name] = None
        self._sign.down(name, within)
        self._op._ks(KEYSYMS[name], True)
        self._done()

    def _key_up(self, name):
        self._op._ks(KEYSYMS[name], False)
        self._done()
        del self._down[name]
        self._sign.up(name)

    def _press(self, keys, go_on):
        pressed = []
        try:
            for name in keys:
                if name not in self._down:
                    if not go_on():
                        return False
                    pressed.append(name)
                    self._key_down(name, RESTING_S if name in MODIFIERS else REPEATING_S)
                    self._sleep(KEY_S)
            return True
        finally:
            for name in reversed(pressed):
                self._key_up(name)
                self._sleep(KEY_S)

    def _hold(self, step, go_on):
        name = step.keys[0] if step.button is None else BUTTONS[step.button]
        if name in self._down:
            return True
        if step.button is None:
            if not go_on():
                return False
            self._key_down(name, within=None)
            return True
        if self.pointer is None:
            raise ValueError("no place for the button: the pointer was not moved yet")
        if not go_on():
            return False
        self._move(self.pointer)    # somebody else may have moved it since
        self._sleep(HOVER_S)
        if not go_on():
            return False
        self._button_down(step.button, within=None)
        return True

    def _release(self, step):
        everything = step.keys == ("all",)
        for name in reversed(self.held):
            if name in BUTTONS.values():
                if everything or step.button is not None:
                    self._button_up(name)
            elif everything or name in step.keys:
                self._key_up(name)

    # --- text ---------------------------------------------------------------
    def _type(self, pieces, go_on, pasted):
        before = []             # what was on the clipboard, once we have changed it
        try:
            for piece, way in pieces:
                if way == "key":
                    if not self._press((_AS_KEYS[piece],), go_on):
                        return False
                elif way == "paste":
                    # What somebody has copied since our last piece is what the clipboard holds now.
                    kept = before if before and self.clipboard.is_ours else [self.clipboard.save()]
                    if not go_on():
                        return False
                    before = kept
                    self.clipboard.put_text(piece)
                    if not self._press(("ctrl", "v"), lambda: go_on() and self._still_offers_ours()) or not pasted():
                        return False
                else:
                    for letter in piece:
                        if not go_on():
                            return False
                        self._letter(ord(letter))
            return True
        finally:
            if before and self.clipboard.is_ours:
                self.clipboard.restore(*before)

    def _leave_time_to_paste(self):
        self._sleep(PASTE_S)
        return True

    def _still_offers_ours(self):
        """Somebody may have copied something since: that is not what was to be pasted."""
        if not self.clipboard.is_ours:
            self.why = "clipboard"
        return self.why is None

    def _letter(self, keysym):
        """One typed letter. Not kept in `held`: it is down for an instant."""
        name = _NAMES.get(keysym, chr(keysym))
        self._input()
        self._sign.down(name, REPEATING_S)
        try:
            self._op._ks(keysym, True)
            self._sleep(LETTER_S)
        finally:
            self._op._ks(keysym, False)
        self._done()
        self._sign.up(name)
        self._sleep(LETTER_S)


_AS_KEYS = {"\n": "return", "\t": "tab"}
_NAMES = {keysym: name for name, keysym in KEYSYMS.items()}


def _pieces(text, first_alone=False, lines=False):
    """`(piece, way)`: the text cut at newlines and tabs, and how each piece goes in: as a
    `key` of its own, by `paste`, or in `letters`. `first_alone`: before a piece that is pasted its first letter goes in by itself.
    `lines`: a newline is written like any letter, and a text with one in it goes in whole."""
    whole, paste_all = lines and "\n" in text, len(text) > TYPED_IN_ALL
    if first_alone and (whole or not goes_by_letters(text)):
        yield text[0], "letters" if goes_by_letters(text[0]) else "paste"
        text, paste_all = text[1:], True
    if whole:
        yield text, "paste"
        return
    for piece in re.split(r"([\n\t])", text):
        if piece in _AS_KEYS:
            yield piece, "key"
        elif paste_all or len(piece) > TYPED_AT_MOST or not (piece.isascii() and piece.isprintable()):
            if piece:
                yield piece, "paste"
        else:
            yield piece, "letters"


def goes_by_letters(text, lines=False):
    """No piece of it has to be pasted. `lines`: as in `_pieces`."""
    return all(way != "paste" for _, way in _pieces(text, lines=lines))


def _typing_seconds(text):
    waits = {"key": lambda piece: 2 * KEY_S, "paste": lambda piece: 4 * KEY_S + PASTE_S,
             "letters": lambda piece: 2 * LETTER_S * len(piece)}
    return SLACK * sum(waits[way](piece) for piece, way in _pieces(text))


def _notches(amount):
    """How many notches of the wheel a scroll by this amount is."""
    return min(max(int(abs(amount) / NOTCH + 0.5), 1), MOST_NOTCHES) if amount else 0
