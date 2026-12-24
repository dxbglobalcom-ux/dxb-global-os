"""Carries one step out with a real mouse and keyboard.

`op` is a `core.Operator` (or a test's double): only `move`, `button`, `scroll` and
`_ks` of it are used. Whatever is down is remembered, so that it can always be let go.
"""
import time

from lines import KEYSYMS

BUTTONS = {name: f"mouse_{name}" for name in ("left", "right", "middle")}
TYPED_AT_MOST = 100     # letters of one piece; longer pieces are pasted
TYPED_IN_ALL = 400      # a longer text is pasted piece by piece: the brain waits 30 s for a line
NOTCH = 120             # what the brain scrolls by for one notch of the wheel
MOST_NOTCHES = 100
DRAG_STEPS = 25

# Seconds, as `core.Operator` waits them on this desktop.
HOVER_S = 0.03
CLICK_S = 0.05
BETWEEN_CLICKS_S = 0.09
KEY_S = 0.04
LETTER_S = 0.02
DRAG_REST_S = 0.12
DRAG_MOVE_S = 0.012
PASTE_S = 0.4           # a program reads the clipboard after ctrl+v, not during it


def screen_point(x, y, frame_size, screen):
    """The screen pixel a frame pixel stands for."""
    return tuple(min(int(value * whole / part + 0.5), whole - 1)
                 for value, whole, part in zip((x, y), screen, frame_size))


class Hand:
    def __init__(self, op, clipboard, screen, sleep=time.sleep):
        self.clipboard = clipboard
        self.pointer = None     # the last screen pixel the pointer was moved to
        self._op = op
        self._screen = screen
        self._sleep = sleep
        self._down = {}         # name -> the pointer's place when it went down, oldest first

    @property
    def held(self):
        """Names of the keys and buttons that are down, oldest first."""
        return list(self._down)

    @property
    def dragging(self):
        """A button is down and the pointer has moved since."""
        return any(self._down[name] != self.pointer for name in self._buttons())

    def carry(self, step, frame_size, go_on=lambda: True):
        """Do the whole step: `True`. `False`: `go_on` cut it short, in a text between two
        letters, in a drag on its way: the button is then still down, for `release_all`."""
        if step.x is not None:
            self._move(screen_point(step.x, step.y, frame_size, self._screen))
        match step.verb:
            case "move":
                pass
            case "click":
                self._click(step.button, step.count)
            case "drag":
                return self._drag(screen_point(step.x2, step.y2, frame_size, self._screen), go_on)
            case "scroll":
                self._scroll(step.dx, step.dy)
            case "press":
                self._press(step.keys)
            case "hold":
                self._hold(step)
            case "release":
                self._release(step)
            case "type":
                return self._type(step.text, go_on)
            case _:
                raise ValueError(f"{step.verb} is not for the hand")
        return True

    def release_all(self):
        """Let go of everything, the last key first. A button goes back to where it went
        down before it is let go, so that a stopped drag drops nothing on a new place."""
        released = [name for name in reversed(self._down) if name not in self._buttons()]
        for name in released:
            self._key_up(name)
        for name in self._buttons():
            if self._down[name] not in (None, self.pointer):
                self._move(self._down[name])
            self._button_up(name)
            released.append(name)
        return released

    # --- mouse --------------------------------------------------------------
    def _buttons(self):
        return [name for name in reversed(self._down) if name in BUTTONS.values()]

    def _move(self, point):
        self._op.move(*point)
        self.pointer = point

    def _button_down(self, button):
        self._down[BUTTONS[button]] = self.pointer
        self._op.button(button, True)

    def _button_up(self, name):
        self._op.button(name.removeprefix("mouse_"), False)
        del self._down[name]

    def _click(self, button, count):
        self._sleep(HOVER_S)
        for n in range(count):
            if n:
                self._sleep(BETWEEN_CLICKS_S)
            self._button_down(button)
            self._sleep(CLICK_S)
            self._button_up(BUTTONS[button])

    def _drag(self, end, go_on):
        start = self.pointer
        self._sleep(DRAG_REST_S)
        self._button_down("left")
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

    def _scroll(self, dx, dy):
        for amount, forward, back in ((dy, "down", "up"), (dx, "right", "left")):
            if amount:
                notches = min(max(int(abs(amount) / NOTCH + 0.5), 1), MOST_NOTCHES)
                self._op.scroll(forward if amount > 0 else back, notches)

    # --- keys ---------------------------------------------------------------
    def _key_down(self, name):
        self._down[name] = None
        self._op._ks(KEYSYMS[name], True)

    def _key_up(self, name):
        self._op._ks(KEYSYMS[name], False)
        del self._down[name]

    def _press(self, keys):
        pressed = []
        try:
            for name in keys:
                if name not in self._down:
                    pressed.append(name)
                    self._key_down(name)
                    self._sleep(KEY_S)
        finally:
            for name in reversed(pressed):
                self._key_up(name)
                self._sleep(KEY_S)

    def _hold(self, step):
        if step.button is None:
            if step.keys[0] not in self._down:
                self._key_down(step.keys[0])
        elif BUTTONS[step.button] not in self._down:
            self._button_down(step.button)

    def _release(self, step):
        everything = step.keys == ("all",)
        for name in reversed(self.held):
            if name in BUTTONS.values():
                if everything or step.button is not None:
                    self._button_up(name)
            elif everything or name in step.keys:
                self._key_up(name)

    # --- text ---------------------------------------------------------------
    def _type(self, text, go_on):
        paste_all = len(text) > TYPED_IN_ALL
        saved = []
        try:
            for piece in _pieces(text):
                if piece in _AS_KEYS:
                    if not go_on():
                        return False
                    self._press((_AS_KEYS[piece],))
                elif paste_all or len(piece) > TYPED_AT_MOST or not (piece.isascii() and piece.isprintable()):
                    if not go_on():
                        return False
                    if not saved:
                        saved.append(self.clipboard.save())
                    self._paste(piece)
                else:
                    for letter in piece:
                        if not go_on():
                            return False
                        self._letter(ord(letter))
            return True
        finally:
            for before in saved:
                self.clipboard.restore(before)

    def _letter(self, keysym):
        """One typed letter. Not kept in `held`: it is down for an instant."""
        try:
            self._op._ks(keysym, True)
            self._sleep(LETTER_S)
        finally:
            self._op._ks(keysym, False)
        self._sleep(LETTER_S)

    def _paste(self, piece):
        self.clipboard.put_text(piece)
        self._press(("ctrl", "v"))
        self._sleep(PASTE_S)


_AS_KEYS = {"\n": "return", "\t": "tab"}


def _pieces(text):
    """The text cut at newlines and tabs, which stay as pieces of their own."""
    piece = ""
    for ch in text:
        if ch in _AS_KEYS:
            if piece:
                yield piece
            yield ch
            piece = ""
        else:
            piece += ch
    if piece:
        yield piece
