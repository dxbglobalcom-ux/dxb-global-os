"""His key stops a run whatever the hand types or holds: what is bound, what a key held down does, and where the desktop gives it to nobody."""
import ast
import json
import os
from pathlib import Path
import socket
import subprocess
import sys
import tempfile
import threading
import time
import unittest
from unittest import mock

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))
from direct_bench import CLICK, DirectRun
import keypress
import test_direct_command

KEYS = "org.gnome.settings-daemon.plugins.media-keys"
HIS = "/org/gnome/settings-daemon/plugins/media-keys/custom-keybindings/custom0/"
# `gsettings` for a test: what is set lies in $SETTINGS, {schema: {name: value as GNOME writes it}}.
SETTINGS = """#!/usr/bin/python3
import json, os, sys
path = os.environ["SETTINGS"]
kept = json.load(open(path))
verb, schema, *rest = sys.argv[1:]
if verb == "get":
    value = kept.get(schema, {}).get(rest[0], "''")
    print(value)
elif verb == "set":
    value = rest[1]
    kept.setdefault(schema, {})[rest[0]] = value if value[:1] == "[" else repr(value)
elif verb == "reset-recursively":
    kept.pop(schema, None)
elif verb == "list-recursively":
    for name, value in kept.get(schema, {}).items():
        print(schema, name, value)
json.dump(kept, open(path, "w"))
"""


class TheBinding(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory(prefix="fhbind", dir="/tmp")
        self.addCleanup(folder.cleanup)
        self.folder = Path(folder.name)
        (self.folder / "gsettings").write_text(SETTINGS)
        (self.folder / "gsettings").chmod(0o755)
        self.env = {**os.environ, "PATH": f"{self.folder}:{os.environ['PATH']}", "SETTINGS": str(self.folder / "settings.json")}
        self.before = {KEYS: {"custom-keybindings": f"['{HIS}']", "terminal": "['<Primary><Alt>t']"},
                       f"{KEYS}.custom-keybinding:{HIS}": {"name": "'his own'", "command": "'true'", "binding": "'<Super>F9'"},
                       "org.gnome.mutter.wayland.keybindings": {"switch-to-session-9": "['<Primary><Alt>F9']"}}
        (self.folder / "settings.json").write_text(json.dumps(self.before))

    def bind(self, *arguments, code=0):
        done = subprocess.run([sys.executable, "-B", str(HERE.parent / "bind.py"), *arguments], env=self.env, capture_output=True, text=True)
        self.assertEqual(done.returncode, code, done.stderr)
        return done.stdout + done.stderr

    def settings(self):
        return json.loads((self.folder / "settings.json").read_text())

    def bound(self):
        """The combinations that start the box, in the order GNOME has them."""
        kept = self.settings()
        ours = [kept[f"{KEYS}.custom-keybinding:{path}"] for path in ast.literal_eval(kept[KEYS]["custom-keybindings"]) if path != HIS]
        self.assertTrue(all("direct.py" in entry["command"] for entry in ours))
        return [ast.literal_eval(entry["binding"]) for entry in ours]

    def test_the_key_is_bound_with_all_the_hand_can_hold(self):
        self.bind("set")
        bound = self.bound()
        held = [frozenset(combination.removesuffix("Pause").strip("<>").split("><")) - {""} for combination in bound]
        self.assertEqual((bound[0], len(bound), len(set(held))), ("Pause", 32, 32))
        self.assertEqual(frozenset().union(*held), {"Shift", "Mod5", "Control", "Alt", "Super"})

    def test_a_key_with_modifiers_of_its_own(self):
        self.bind("set", "<Control><Alt>j")
        bound = self.bound()
        self.assertEqual((bound[0], len(bound)), ("<Control><Alt>j", 8))
        self.assertIn("<Control><Alt><Shift><Mod5>j", bound)

    def test_what_something_else_has_is_left_alone_and_named(self):
        said = self.bind("set", "F9")
        self.assertEqual(len(self.bound()), 30)
        self.assertIn("<Control><Alt>F9", said)
        self.assertIn("<Super>F9", said)
        self.assertIn("nothing was bound", self.bind("set", "<Super>F9", code=1))

    def test_it_is_taken_back_and_nothing_else(self):
        self.bind("set")
        self.bind("set", "F9")      # another key takes its place
        self.assertNotIn("Pause", self.bound())
        self.bind("unset")
        self.assertEqual({name: held for name, held in self.settings().items() if held}, self.before)
        self.bind("unset")


class HeldDown(unittest.TestCase):
    """The desktop repeats the key's command, 0.5 s after the press and then every 0.03 s, as long as he holds it (measured)."""
    setUp, play, press = (getattr(test_direct_command.Seam, name) for name in ("setUp", "play", "press"))

    def presses(self, *at):
        """What the presses at these seconds have done to the box."""
        began, started = time.monotonic(), []
        for moment in at:
            time.sleep(max(began + moment - time.monotonic(), 0))
            started.append(self.press())
        time.sleep(0.6)
        for process in started:
            process.kill()
        said = [json.loads(line)[1] for process in started for line in process.communicate(timeout=10)[0].splitlines()]
        return [what for what in said if what in ("box", "gone")]

    def test_the_box_he_opens_stays(self):
        self.assertEqual(self.presses(0, 0.5, 0.53, 0.56, 0.59, 0.62), ["box"])

    def test_the_box_he_closes_stays_closed(self):
        self.assertEqual(self.presses(0, 1.2, 1.7, 1.73, 1.76, 1.79), ["box", "gone"])

    def test_repeats_that_come_out_of_their_order(self):
        """Measured on a busy machine: a process that was started later can be the first to look."""
        def taken(*started):
            note = self.folder / "pressed"
            note.unlink(missing_ok=True)
            given = []
            for moment in started:
                with mock.patch.object(keypress.processes, "born", lambda pid: int(moment * keypress.TICKS)):
                    given.append(keypress.is_a_repeat(note))
            return given
        self.assertEqual(taken(100, 100.51, 100.57, 100.54, 100.6, 100.63), [False] + [True] * 5)
        self.assertEqual(taken(100, 101, 100.95, 103), [False] * 4)       # two of his, and one much later
        self.assertEqual(taken(9000, 9000.5, 20), [False, True, False])     # the machine was started anew

    def test_two_presses_of_his_are_two(self):
        self.assertEqual(self.presses(0, 0.9), ["box", "gone"])


class ThePressThatClosesTheBox(unittest.TestCase):
    setUp, play = test_direct_command.Seam.setUp, test_direct_command.Seam.play

    def test_it_is_answered_before_the_box_has_gone(self):
        """Measured on a busy machine: the box's process had ended before its answer was out, and the same press opened the next box."""
        self.assertTrue(self.desktop.take())
        self.desktop.on_press = self.desktop.free       # it closes the box, and that was all there was
        done, send = [], socket.socket.sendall

        def sends_late(link, data):
            if data == b"true\n":
                time.sleep(0.3)
            send(link, data)
            done.append("answered" if data == b"true\n" else "asked")
        with mock.patch.object(socket.socket, "sendall", sends_late):
            passer = threading.Thread(target=lambda: done.append(self.desktop.pass_on()))
            passer.start()
            self.loop.run(lambda: self.desktop.lock is None)
            done.append("the box has gone")
            passer.join()
        self.assertLess(done.index("answered"), done.index("the box has gone"))
        self.assertIn(True, done)


class WhereTheDesktopGivesTheKeyToNobody(DirectRun):
    """Measured: while a menu or dialog of the desktop's own is open no bound key starts anything. There his touch itself counts."""

    def a_menu_opens(self, touched_after, menu=True):
        self.go([CLICK, "press ctrl+f", "wait 2500"])
        self.until(lambda: len(self.lines()) == 2, label="the key")
        self.eye.set(front="", holder="?w1", title="", program="", menu=menu)
        time.sleep(0.4)
        self.keyboard.his = time.monotonic() + touched_after

    def test_he_touches_something(self):
        self.a_menu_opens(0)
        began = time.monotonic()
        self.over("yielded", "hands")
        self.assertLess(time.monotonic() - began, 1)

    def test_what_he_did_before_does_not_count(self):
        self.a_menu_opens(-1)
        self.over()

    def test_on_an_empty_desktop_his_key_works(self):
        self.a_menu_opens(0, menu=False)
        self.over()


if __name__ == "__main__":
    unittest.main()
