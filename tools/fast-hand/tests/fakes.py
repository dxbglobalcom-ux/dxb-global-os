"""Small recording doubles. Look and Named are supplied by the test."""
import dataclasses
import time
from types import SimpleNamespace


class Operator:
    def __init__(self):
        self.calls = []
        self.after = lambda call: None

    def _record(self, *call):
        self.calls.append(call)
        self.after(call)

    def move(self, x, y):
        self._record("move", x, y)

    def button(self, name, pressed):
        self._record("button", name, pressed)

    def scroll(self, direction, amount):
        self._record("scroll", direction, amount)

    def _ks(self, keysym, pressed):
        self._record("_ks", keysym, pressed)


class Clipboard:
    def __init__(self, op):
        self.calls = op.calls
        self.saved = object()
        self.is_ours = True     # nobody has copied anything after us

    def save(self):
        self.calls.append(("save",))
        return self.saved

    def put_text(self, text):
        self.calls.append(("put_text", text))

    def put_png(self, data):
        self.calls.append(("put_png", data))

    def restore(self, saved):
        self.calls.append(("restore", saved))


class Eye:
    screen = (3440, 1440)

    def __init__(self, look):
        self.current = look
        self.age = 0
        self.restarts = self.closes = self.count = 0
        self.before = self.on_restart = lambda: None

    def set(self, **fields):
        if fields.get("overview"):
            fields = {"searching": True, **fields}      # as the real one (measured)
        self.current = dataclasses.replace(self.current, **fields)

    def look(self):
        self.before()
        self.count += 1
        return dataclasses.replace(self.current, t=time.monotonic() - self.age)

    def restart(self):
        self.restarts += 1
        self.on_restart()

    def close(self):
        self.closes += 1


class Namer:
    def __init__(self, named):
        self.default = named(name="Dosyalar", written=None)
        self.points = {}
        self.calls = []

    def __call__(self, x, y):
        self.calls.append((x, y))
        return self.points.get((x, y), self.default)


class OCR:
    def __init__(self):
        self.calls = []
        self.response = SimpleNamespace(returncode=0, stdout=b"Ad  Soyad\n")

    def __call__(self, command, **options):
        self.calls.append((command, options))
        if isinstance(self.response, Exception):
            raise self.response
        return self.response
