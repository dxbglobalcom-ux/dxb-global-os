"""What accessibility tells of the things in Files and in the text editor: role, id, box, states, and what lies under a point.

  walled.sh run <base> python3 -B direct/under-point.py
"""
from pathlib import Path
import sys
import time

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from rehearse import CTRL, H, Desktop, Reader, click, key, quiet_desktop, start  # noqa: E402

from gi.repository import Atspi  # noqa: E402
from tree import all_children  # noqa: E402

BENCH = Path(H, "dxb-bench")
W, S = Atspi.CoordType.WINDOW, Atspi.CoordType.SCREEN


def box(thing, kind):
    try:
        found = thing.get_extents(kind)
        return found.x, found.y, found.width, found.height
    except Exception as exc:
        return repr(exc)[:40]


def told(desktop, label, wanted):
    windows = desktop._windows
    look = desktop.eye.look()
    print("==", label, "| program", look.program, "| area", look.area, "| places", [w.box for w in look.windows if w.id in (look.place, look.holder)], flush=True)

    def walk():
        windows._active()
        top = windows._front.window
        print("   window", top.get_role_name(), box(top, W), box(top, S), "id", top.get_accessible_id())
        waiting, shown = [top], 0
        while waiting:
            thing = waiting.pop()
            states = thing.get_state_set()
            if not states.contains(Atspi.StateType.SHOWING):
                continue
            waiting.extend(all_children(thing))
            role = thing.get_role_name()
            if role in wanted and shown < 40:
                shown += 1
                named = [name for name in ("FOCUSED", "SELECTED", "SELECTABLE", "FOCUSABLE", "EDITABLE") if states.contains(getattr(Atspi.StateType, name))]
                text = Atspi.Text.get_text(thing, 0, -1) if thing.get_text_iface() else None
                print("  ", role, repr(thing.get_name()), "id", repr(thing.get_accessible_id()), box(thing, W), named, repr(text)[:80])
    windows._asker.ask(walk)


def at(desktop, x, y):
    windows = desktop._windows
    look = desktop.eye.look()
    left, top = look.area[:2]

    def ask():
        windows._active()
        window = windows._front.window
        began = time.monotonic()
        try:
            found = window.get_accessible_at_point(x - left, y - top, W)
        except Exception as exc:
            return repr(exc)
        return found and (found.get_role_name(), found.get_name(), box(found, W)), round((time.monotonic() - began) * 1000, 1)
    print("   at", (x, y), windows._asker.ask(ask), flush=True)


quiet_desktop()
BENCH.mkdir(exist_ok=True)
(BENCH / "sil-beni.txt").write_text("x\n")
(BENCH / "not.txt").write_text("stays\n")
(BENCH / "alt").mkdir(exist_ok=True)
ROWS = {"table cell", "list item", "table row", "table", "list", "text", "tree table", "grid", "entry"}
with Desktop(Reader("/home/dxb/.local/share/dxb/fast-hand", ("tur", "eng"))) as desktop:
    start("nautilus", "--new-window", str(BENCH))
    told(desktop, "files", ROWS | {"button", "label"})
    desktop.eye.look().picture.save(f"{H}/files.png")
    left, top, right, bottom = desktop.eye.look().area
    for dx, dy in ((300, 100), (400, 130), (500, 300)):
        at(desktop, left + dx, top + dy)
    click(left + 400, top + 130)
    time.sleep(1)
    told(desktop, "files after a click", ROWS)
    desktop.eye.look().picture.save(f"{H}/files-clicked.png")
    key(CTRL, ord("l"))
    time.sleep(1)
    told(desktop, "files, ctrl+l", ROWS)
    print("   field", desktop.keyboard.field(), flush=True)
    quiet_desktop()
    start("gnome-text-editor")
    told(desktop, "editor", ROWS)
    desktop.eye.look().picture.save(f"{H}/editor.png")
    print("   field", desktop.keyboard.field(), flush=True)
    left, top, right, bottom = desktop.eye.look().area
    at(desktop, left + 200, top + 200)
quiet_desktop()
