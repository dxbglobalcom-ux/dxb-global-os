"""What the audit asked of the box's windows and only a desktop can show: audit.py <grounds folder> <out folder> [scene ...]

held      a key is down before the question comes: a modifier, a letter
lost      the question loses the keyboard with `Evet` chosen, and gets it back
outside   the speak button is pressed with the mouse and let go outside the window
spoken    the speak key is held for 3 s while the desktop, busy, tells once that it came up and went down again
first     the first click after a question appears: which window gets it, from 0 to 0.6 s after the call
(STEPS="8 10 12": only these, in steps of 0.02 s)
second    a second program at the face's door while the box has it; the box speaks to no stranger
"""
import ctypes
import json
from pathlib import Path
import re
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "face"))
from stage import *  # noqa: F403
from consent import Consent
from face import Face
import telling

grounds, out, scenes = Path(sys.argv[1]), Path(sys.argv[2]), sys.argv[3:] or ["held", "lost", "outside", "spoken", "first", "second"]
out.mkdir(parents=True, exist_ok=True)
op, loop = keyboard(), Loop()
back = Ground(grounds / "editor.png", BASE / "ground.log")
op.move(600, 900)
op.click()
loop.run(0.3)


desktop = take_the_desktop(loop)
face = Face(deliver=loop.deliver)


class Question:
    """A question on the real windows, heard by the real `Consent`."""

    def __init__(self, **about):
        self.consent, self.given, self.heard = Consent(), None, []
        about = dict.fromkeys(telling.ABOUT) | (about or {"kind": "opens", "act": "open", "name": "Hesap Makinesi"})
        self.asked = time.monotonic()
        self.window = face.question(telling.question({"line": "x", "about": about}), time.monotonic() + 60, self._input)

    def _input(self, what, *how):
        self.heard.append((round(time.monotonic() - self.asked, 2), what, *how))
        given = getattr(self.consent, what)(*how)
        if given is None:
            self.window.stand(self.consent.on)
        elif self.given is None:
            self.given = given

    def stands(self):
        end = time.monotonic() + 5
        while not any(row[1] == "shown" for row in self.heard) and time.monotonic() < end:
            loop.run(0.02)
        loop.run(0.6)
        return self


def gone():
    face.gone(lambda there: loop.note("gone", there))
    loop.run(2, "gone")
    loop.run(0.2)


def ours():
    """(x, y, width, height) of the window in the middle."""
    for line in subprocess.run(["xwininfo", "-root", "-tree"], capture_output=True, text=True).stdout.splitlines():
        if '"dxb-fast-hand' in line:
            said = subprocess.run(["xwininfo", "-id", line.split()[0]], capture_output=True, text=True).stdout
            x, y, w, h = (int(re.search(rf"{name}:\s+(-?\d+)", said)[1]) for name in ("Absolute upper-left X", "Absolute upper-left Y", "Width", "Height"))
            if "IsViewable" in said and h > 250 and y > 0:
                return x, y, w, h
    return None


def yes_at():
    x, y, w, h = ours()
    return x + w - 48 - 80, y + h - 72 - 45


def keep(name):
    camera = Camera(900, 300, 1640, 840)
    loop.run(0.2)
    camera.now.save(out / f"{name}.png")
    camera.close()


def x_knows():
    """What another X program is told of the keyboard: keycodes down, modifiers down."""
    x = ctypes.CDLL("libX11.so.6")
    x.XOpenDisplay.restype = ctypes.c_void_p
    display = ctypes.c_void_p(x.XOpenDisplay(None))
    down, state = (ctypes.c_ubyte * 32)(), (ctypes.c_ubyte * 32)()
    x.XQueryKeymap(display, down)
    x.XkbGetState(display, 0x100, state)
    x.XCloseDisplay(display)
    return [n * 8 + bit for n in range(32) for bit in range(8) if down[n] >> bit & 1], bytes(state[:12]).hex(" ")


def held():
    for name, sym in (("ctrl", core.MODS["ctrl"]), ("a letter", ord("a"))):
        print(f"{name} goes down over another window, then the question comes")
        op._ks(sym, True)
        loop.run(1.2)
        question = Question().stands()
        print("   the X server says:", x_knows()[0], "| shown, held:", [row[2:] for row in question.heard if row[1] == "shown"])
        op.key("tab")
        loop.run(0.7)
        op.key("return")
        loop.run(0.3)
        print("   Tab, Enter with it held ->", question.given)
        op._ks(sym, False)
        loop.run(0.7)
        if question.given is None:
            op.key("tab")
            loop.run(0.2)
            op.key("return")
            loop.run(0.3)
            print("   after it came up, Tab, Enter ->", question.given)
        gone()


def lost():
    question = Question().stands()
    op.key("tab")
    loop.run(0.3)
    print("chosen before:", question.consent.on)
    op.move(600, 900)
    op.click()
    loop.run(0.5)
    keep("audit-lost-away")
    x, y, w, h = ours()
    op.move(x + 200, y + 120)
    op.click()
    loop.run(1)
    print("the keyboard is back; chosen now:", question.consent.on, "|", question.heard[-6:])
    keep("audit-lost-back")
    op.key("return")
    loop.run(0.3)
    print("Enter alone ->", question.given)
    gone()
    question = Question().stands()
    op.move(*yes_at())
    op.button("left", True)
    loop.run(0.1)
    other = Ground(grounds / "wallpaper.png", BASE / "ground2.log")
    loop.run(0.3)
    op.button("left", False)
    loop.run(0.3)
    print("the mouse went down on Evet, another window took the keyboard, it came up on Evet ->", question.given, "|", question.heard[-5:])
    other.close()
    loop.run(0.5)
    gone()


def outside():
    for name, to in (("inside", None), ("beside the glass, in the window", (30, 260)), ("outside the window", (-500, 300)), ("the top bar", (300, -460)),
                     ("in the overview", "super")):
        face.ask(lambda text: loop.note("text", text), lambda down: loop.note("speak", down), lambda: loop.note("close"))
        loop.run(1.3)
        x, y, w, h = ours()
        op.move(x + w - 48 - 75, y + 44 + 75)
        op.button("left", True)
        loop.run(0.6)
        if to == "super":       # the compositor takes the mouse away: nobody is told that it lets go
            op.key("super")
            loop.run(0.6)
        elif to:
            op.move(x + to[0], y + to[1])
            loop.run(0.2)
        t = time.monotonic()
        op.button("left", False)
        loop.run(1)
        print(f"let go {name}:", [(round(e[0] - t, 2), e[2]) for e in loop.log if e[1] == "speak"])
        loop.log.clear()
        if to == "super":
            op.key("escape")
            loop.run(0.6)
        gone()


def spoken():
    for n in range(4):
        face.ask(lambda text: None, lambda down: loop.note("speak", down), lambda: None)
        loop.run(0.8)
        t = time.monotonic()
        op._ks(core.NAMED["f8"], True)
        loop.run(1.5)
        op._ks(core.NAMED["f8"], False)
        op._ks(core.NAMED["f8"], True)
        loop.run(1.5)
        op._ks(core.NAMED["f8"], False)
        loop.run(0.4)
        print("held for 3 s:", [(round(e[0] - t, 2), e[2]) for e in loop.log if e[1] == "speak"])
        loop.log.clear()
        gone()


def first():
    camera = None
    beneath, swallowed, early = [], [], []
    question = Question().stands()
    at = yes_at()
    gone()
    op.move(*at)
    for step in map(int, os.environ.get("STEPS", " ".join(map(str, range(31)))).split()):
        camera = Camera(at[0] - 60, at[1] - 60, 120, 120)
        before = camera.now.tobytes()
        question = Question()
        loop.run(step * 0.02)
        clicked = time.monotonic()
        op.click()
        loop.run(1.4)
        seen = next((t for t, picture in list(camera.frames) if t > question.asked and picture.tobytes() != before), None)
        camera.close()
        fell = any(what[0] == "click" for _, *what in back.heard(clicked - 0.01))
        after = clicked - seen if seen else -1
        (beneath if fell and after > 0 else early if fell else swallowed).append(round(after, 3))
        assert question.given is None, question.heard
        gone()
        op.move(600, 900)
        op.click()
        op.move(*at)
        loop.run(0.2)
    print("clicks beneath before anything was seen, s:", sorted(early))
    print("clicks that fell through after it was seen, s after its first pixel:", sorted(beneath))
    print("clicks the question took, s after its first pixel:", sorted(swallowed))


def second():
    question = Question().stands()
    stranger = subprocess.run([sys.executable, "-B", "-c", STRANGER, str(HERE.parents[5] / "tools/fast-hand")], capture_output=True, text=True)
    print("a second program calls:", stranger.stdout.strip() or stranger.stderr[-300:])
    loop.run(1)
    print("the first one's question still stands:", bool(ours()), "|", question.given, question.heard[-2:])
    keep("audit-second")
    op.key("tab")
    loop.run(0.2)
    op.key("return")
    loop.run(0.3)
    print("and hears his yes:", question.given)
    gone()


STRANGER = """
import os, socket, sys, time
link = socket.socket(socket.AF_UNIX)
link.connect(os.environ["XDG_RUNTIME_DIR"] + "/dxb-fast-hand-face.sock")
link.sendall(b'{"moment": "gone", "n": 1}\\n')
link.settimeout(1.5)
try:
    print("it is told:", link.recv(200))
except OSError as error:
    print("it is told nothing:", repr(error))
"""

try:
    for scene in scenes:
        print(f"--- {scene}", flush=True)
        {"held": held, "lost": lost, "outside": outside, "spoken": spoken, "first": first, "second": second}[scene]()
finally:
    face.close()
    desktop.free()
    back.close()
    op.stop()
