"""What the compositor itself can tell about the window that has the keyboard (contract 7.1, the note under "An unclear front"). No brain.

  walled.sh run <base> python3 -B probe-front.py

Prints the shell's own list of windows before and after two of them change places, and the answer of every interface that might name the front.
"""
import subprocess
import time

from rehearse import CTRL, H, keep, key, quiet_desktop, start
from tree import below, children, size
from windows import Atspi, Gio, GLib, Windows

ALT, TAB, SHIFT, F10, ESC = 0xFFE9, 0xFF09, 0xFFE1, 0xFFC7, 0xFF1B
quiet_desktop()
bus, windows = keep.bus, Windows(keep.bus)


def listed():
    for stage in [thing for thing in below(windows._shell(), 4) if thing.get_name() in windows._WINDOWS_OF_PROGRAMS]:
        for window in children(stage):
            window.clear_cache_single()
            place = window.get_extents(Atspi.CoordType.SCREEN)
            print("    ", window.path, size(window), (place.x, place.y), repr(window.get_name()),
                  [state.value_nick for state in window.get_state_set().get_states()])


def show(what):
    time.sleep(1.5)
    print(what, windows.now[0][:2], flush=True)
    windows._asker.ask(listed)


start("nautilus", "--new-window", H + "/dxb-bench")
subprocess.run(["gapplication", "launch", "org.gnome.TextEditor"])
time.sleep(2)
key(CTRL, ord("n"))
show("two editor windows of one size, the second in front")
key(ALT, ord("`"))
show("the first in front")
key(ALT, TAB)
show("Files in front")
key(SHIFT, F10)
show("a menu in it")
key(ESC)


def asked(what, *call):
    try:
        print(what, bus.call_sync(*call, None, 0, 1000, None), flush=True)
    except GLib.Error as exc:
        print(what, "refused:", exc.message, flush=True)


for method in ("GetWindows", "GetRunningApplications"):
    asked(method, "org.gnome.Shell", "/org/gnome/Shell/Introspect", "org.gnome.Shell.Introspect", method, None)
asked("Eval", "org.gnome.Shell", "/org/gnome/Shell", "org.gnome.Shell", "Eval", GLib.Variant("(s)", ("global.display.focus_window.title",)))
cast = "org.gnome.Mutter.ScreenCast"
session = bus.call_sync(cast, "/org/gnome/Mutter/ScreenCast", cast, "CreateSession", GLib.Variant("(a{sv})", ({},)), None, 0, 1000, None).unpack()[0]
stream = bus.call_sync(cast, session, f"{cast}.Session", "RecordWindow", GLib.Variant("(a{sv})", ({},)), None, 0, 1000, None).unpack()[0]
asked("RecordWindow without an id", cast, stream, "org.freedesktop.DBus.Properties", "GetAll", GLib.Variant("(s)", (f"{cast}.Stream",)))
windows.close()
quiet_desktop()
