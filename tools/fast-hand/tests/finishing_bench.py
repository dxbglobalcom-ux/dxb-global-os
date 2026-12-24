"""What the finishing pass's tests share: a run that is told more, and a desktop with a file window in front."""
import functools
from unittest.mock import patch

from audit_bench import AuditRun
from harness import NoDesktop

with NoDesktop():
    from document import Document
    from filewindow import FileWindow

BOTH = {"return", "unnamed"}
CTRL, RETURN = 0xFFE3, 0xFF0D


class FinishingRun(AuditRun):
    def with_client(self, **more):
        """The run's `FastHand` gets these too."""
        import client
        self.enterContext(patch.object(client, "FastHand", functools.partial(client.FastHand, **more)))

    def typed(self):
        """Everything typed, `<ctrl+l>` for a combination and `<Return>` for that key."""
        written, ctrl = "", False
        for name, *what in self.calls:
            if name != "_ks":
                continue
            sym, down = what
            if sym == CTRL:
                ctrl = down
            elif down:
                written += f"<ctrl+{chr(sym)}>" if ctrl else "<Return>" if sym == RETURN else chr(sym)
        return written


class Front:
    """GNOME's file window as it answers to keys, and what the desktop tells of it. `stuck`: what does not work."""

    def __init__(self, *, saves=True, name="taslak.txt", typing="name", stuck=None):
        self.saves, self.name, self.typing, self.stuck = saves, name, typing, stuck
        self.place, self.places, self.ready = "", ("Home Home",), saves
        self.opened, self.asks = 0, False
        self._ctrl = False

    def file_window(self):
        return FileWindow(saves=self.saves, name=self.name if self.saves else None, typing=self.typing,
                          places=self.places, ready=self.ready, **({"asks": True} if self.asks else {}))

    def has_the_keys(self, field):
        return self.typing == field

    def dialog(self):
        return None

    def focused(self):
        return None

    def document(self):
        return Document(None)

    def edit_name(self):
        self.opened += 1
        if self.stuck != "name":
            self.typing = "name"

    def key(self, call):
        """To be hung on the operator: each key goes where the keyboard is."""
        if call[0] != "_ks":
            return
        sym, down = call[1:]
        if sym == CTRL:
            self._ctrl = down
        elif down and self._ctrl:
            self._shortcut(chr(sym))
        elif down and sym == RETURN:
            self._go()
        elif down and self.typing == "place":
            self.place += chr(sym)
        elif down and self.typing == "name" and self.stuck != "letters":
            self.name += chr(sym)

    def _shortcut(self, letter):
        if letter == "l" and self.stuck != "ctrl+l":
            self.typing, self.place = "place", ""
        elif letter == "a" and self.typing == "name":
            self.name = ""
        elif letter == "a" and self.typing == "place":
            self.place = ""

    def _go(self):
        if self.typing != "place" or self.stuck == "return":
            return
        self.typing = None
        self.places = ("Ubuntu", *filter(None, self.place.split("/"))) if self.stuck != "elsewhere" else ("Ubuntu", "tmp")
        self.ready = True
