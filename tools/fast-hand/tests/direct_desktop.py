"""`made_up_desktop.py` as a direct run opens it: it is told the mark of the box's windows, and knows the keyboard."""
import sys
import types

import made_up_desktop as made_up


class Keyboard:
    def __init__(self, hand):
        self._hand = hand

    def field(self):
        return None

    def text_of(self, id):
        return None

    def selected(self):
        return None

    def program(self):
        return "Files"

    def last_input(self):
        return self._hand.last_input or 0


class Desktop(made_up.Desktop):
    def __init__(self, reader, sign=None, mark=None):
        super().__init__(reader, sign)
        self.eye.set(holder="w1", place="w1")
        self.keyboard = Keyboard(self.hand)


if __name__ == "__main__":
    sys.modules["desktop"] = types.SimpleNamespace(Desktop=Desktop)
    sys.exit(made_up.fasthand.main())
