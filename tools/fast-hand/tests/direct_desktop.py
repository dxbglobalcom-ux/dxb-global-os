"""`made_up_desktop.py` as a direct run opens it: it is told the mark of the box's windows, and knows the keyboard. FAKE_DESKTOP may say
too: `closing_fails` true: the closing raises; `slow_door_s`: the control door opens this late, before the run begins."""
import sys
import time
import types

import made_up_desktop as made_up


class Keyboard:
    def __init__(self, hand):
        self._hand = hand

    def field(self):
        return None

    def text_of(self, id):
        return None

    def has_it(self, id):
        return False

    def folder(self):
        return None

    def names_under(self, x, y):
        return ()

    def under(self, x, y):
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

    def __exit__(self, *about):
        super().__exit__(*about)
        if made_up.PLAN.get("closing_fails"):
            raise RuntimeError("the session does not close")


def slow_door(open_door):
    def opened(*about):
        print("at the door", file=sys.stderr, flush=True)
        time.sleep(made_up.PLAN["slow_door_s"])
        return open_door(*about)
    return opened


if __name__ == "__main__":
    sys.modules["desktop"] = types.SimpleNamespace(Desktop=Desktop)
    if "slow_door_s" in made_up.PLAN:
        made_up.fasthand.serve_control = slow_door(made_up.fasthand.serve_control)
    sys.exit(made_up.fasthand.main())
