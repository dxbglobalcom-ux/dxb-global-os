"""What a step of the hand's own changes on the screen in windows of normal size, and when: the list a letter opens in Files' address
box, a menu, a row that is selected, the editor's title bar, the window that asks before a file is replaced.

  walled.sh run <base> python3 -B direct/own-doing.py [files] [editor] [replace]
"""
from pathlib import Path
import sys
import time

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from rehearse import CTRL, H, Desktop, Reader, click, keep, key, quiet_desktop, start  # noqa: E402
from finishing import fresh  # noqa: E402

import ink  # noqa: E402

BENCH = Path(H, "dxb-bench")
RETURN, BACK = 0xFF0D, 0xFF08


def film(desktop, label, seconds=1.6):
    """Prints every change of the picture, of the windows shown and of the title for so long."""
    before, began = desktop.eye.look(), time.monotonic()
    yield before
    print("==", label, "area", before.area, "title", repr(before.title), flush=True)
    last, known = before, [(w.id[-5:], w.box) for w in before.windows]
    while time.monotonic() - began < seconds:
        look = desktop.eye.look()
        now = [(w.id[-5:], w.box, w.title) for w in look.windows]
        if [row[:2] for row in now] != known or look.title != last.title or look.holder != last.holder:
            print(f"   {time.monotonic() - began:5.2f} windows", now[1:], "title", repr(look.title), "holder", look.holder and look.holder[-5:], "front", str(look.front)[-8:], flush=True)
            known = [row[:2] for row in now]
        if look.picture is not last.picture and (found := ink.boxes(last.picture, look.picture)):
            print(f"   {time.monotonic() - began:5.2f} changed", len(found), found[:9], flush=True)
        last = look
        time.sleep(.01)
    print("   in all", ink.boxes(before.picture, last.picture)[:14], flush=True)


def doing(desktop, label, call, seconds=1.6):
    film_ = film(desktop, label, seconds)
    next(film_)
    call()
    for _ in film_:
        pass


def letter(sym):
    keep._ks(sym, True)
    time.sleep(.02)
    keep._ks(sym, False)


def files(desktop):
    fresh(**{"dxb-bench__sil-beni": "x\n", "dxb-bench__not": "stays\n"})
    start("nautilus", "--new-window", str(BENCH))
    left, top = desktop.eye.look().area[:2]
    doing(desktop, "a click on a file", lambda: click(left + 430, top + 110))
    doing(desktop, "the right button on it", lambda: click(left + 430, top + 110, "right"))
    desktop.eye.look().picture.save(f"{H}/menu.png")
    key(0xFF1B)
    time.sleep(.5)
    doing(desktop, "ctrl+l", lambda: key(CTRL, ord("l")))
    doing(desktop, "/", lambda: letter(ord("/")))
    desktop.eye.look().picture.save(f"{H}/list.png")
    print("   field", desktop.keyboard.field(), "| dialog", desktop.front.dialog(), flush=True)
    doing(desktop, "h", lambda: letter(ord("h")))
    doing(desktop, "ome", lambda: [letter(ord(ch)) for ch in "ome"])
    print("   field", desktop.keyboard.field(), flush=True)


def editor(desktop):
    fresh()
    start("gnome-text-editor")
    doing(desktop, "Mer", lambda: [letter(ord(ch)) for ch in "Mer"], 2)
    doing(desktop, "haba", lambda: [letter(ord(ch)) for ch in "haba"], 2)
    print("   field", desktop.keyboard.field(), flush=True)


def replace(desktop):
    fresh(**{"dxb-bench__not": "the old note\n"})
    start("gnome-text-editor")
    letter(ord("x"))
    time.sleep(1)
    key(CTRL, ord("s"))
    time.sleep(2.5)
    print("==", desktop.front.file_window(), flush=True)
    key(CTRL, ord("l"))
    time.sleep(.5)
    for ch in str(BENCH):
        letter(ord(ch))
    time.sleep(.5)
    key(RETURN)
    time.sleep(1)
    desktop.front.edit_name()
    time.sleep(.6)
    key(CTRL, ord("a"))
    for ch in "not.txt":
        letter(ord(ch))
    time.sleep(.8)
    print("==", desktop.front.file_window(), flush=True)
    doing(desktop, "Return", lambda: key(RETURN))
    print("  ", desktop.front.dialog(), desktop.front.file_window(), flush=True)
    desktop.eye.look().picture.save(f"{H}/replace.png")

    def words():
        from gi.repository import Atspi
        desktop._windows._active()
        for thing, _ in desktop.front._shown(desktop._windows._front.window):
            if thing.get_role_name() in ("alert", "dialog"):
                for inner, states in desktop.front._shown(thing):
                    if inner.get_name():
                        print("     ", inner.get_role_name(), repr(inner.get_name()), inner.get_accessible_id(), states.contains(Atspi.StateType.FOCUSED))
    desktop._windows._asker.ask(words)


SCENES = {"files": files, "editor": editor, "replace": replace}
with Desktop(Reader("/home/dxb/.local/share/dxb/fast-hand", ("tur", "eng"))) as desktop:
    for name in sys.argv[1:] or SCENES:
        SCENES[name](desktop)
quiet_desktop()
