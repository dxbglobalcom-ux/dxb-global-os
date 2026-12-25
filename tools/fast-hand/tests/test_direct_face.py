"""The face's two sides after the audit (A7, B2, B9 of `audits/auditor-direct.md`, ZB8 of DIRECT.md): `Face` with made-up windows, and the
process of the windows with made-up pages."""
from contextlib import suppress
import json
import os
from pathlib import Path
import socket
import subprocess
import sys
import tempfile
import time
import unittest
import warnings
from unittest import mock

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))
import face
import telling

STRANGER = """
import socket, sys
link = socket.socket(socket.AF_UNIX)
link.connect(sys.argv[1])
link.sendall(b'{"moment": "gone", "n": 1}\\n')
link.settimeout(3)
print(link.recv(99))
"""
# No test may open a window on the desktop of the one who runs it, whatever is wrong with the code.
NOWHERE = {"DISPLAY": ":none", "WAYLAND_DISPLAY": "none", "DBUS_SESSION_BUS_ADDRESS": "unix:path=/nowhere"}
ASKED = telling.Asked("“x” açılsın mı?")


class Caller(unittest.TestCase):
    """`Face`: what comes back belongs to the window it names."""

    def setUp(self):
        folder = tempfile.TemporaryDirectory(prefix="fhface", dir="/tmp")
        self.addCleanup(folder.cleanup)
        self.folder = Path(folder.name)
        for patch in (mock.patch.dict(os.environ, NOWHERE, MADE_UP=folder.name, XDG_RUNTIME_DIR=folder.name),
                      mock.patch.object(face, "WINDOWS", HERE / "made_up_windows.py", create=True)):
            patch.start()
            self.addCleanup(patch.stop)
        self.enterContext(warnings.catch_warnings(action="ignore", category=ResourceWarning))      # the windows' process is to stay
        self.heard = []
        self.face = face.Face()
        self.addCleanup(self.face.close)

    def until(self, there, seconds=5):
        end = time.monotonic() + seconds
        while not there() and time.monotonic() < end:
            time.sleep(0.005)
        self.assertTrue(there())

    def orders(self, moment):
        noted = self.folder / "orders.jsonl"
        return [order for order in map(json.loads, noted.read_text().splitlines()) if order["moment"] == moment] if noted.exists() else []

    def windows_say(self, **what):
        with open(self.folder / "says.jsonl", "a") as says:
            says.write(json.dumps(what) + "\n")

    def test_B2_a_late_gone_is_not_taken_for_the_window_that_stands(self):
        gone = lambda n: lambda there: self.heard.append((n, there))
        self.face.question(ASKED, 0, lambda *what: None)
        self.face.gone(gone(1))
        self.face.question(ASKED, 0, lambda *what: None)
        self.face.gone(gone(2))
        self.until(lambda: len(self.orders("gone")) == 2)
        first, second = (order["n"] for order in self.orders("gone"))
        self.windows_say(gone=True, n=first)
        self.until(lambda: self.heard)
        time.sleep(0.05)
        self.assertEqual(self.heard, [(1, True)])
        self.windows_say(gone=False, n=second)
        self.until(lambda: len(self.heard) == 2)
        self.assertEqual(self.heard[1], (2, False))

    def test_A7_the_box_speaks_to_no_stranger(self):
        with socket.socket(socket.AF_UNIX) as stranger:
            stranger.bind(os.path.join(self.folder, face.SOCKET))
            stranger.listen()
            self.face.question(ASKED, 0, lambda *what: self.heard.append(what))
            self.until(lambda: self.orders("question"))
            stranger.setblocking(False)
            with self.assertRaises(BlockingIOError):
                while True:     # it was looked at, and left without a word
                    link, _ = stranger.accept()
                    with link:
                        self.assertEqual(link.recv(100), b"")


class Windows(unittest.TestCase):
    """`facewindows._Face` and `pane.Pane`, with a page that does only what a test tells it."""

    @classmethod
    def setUpClass(cls):
        with mock.patch.dict(os.environ):
            import facewindows
        from PyQt6.QtCore import QCoreApplication
        cls.facewindows, cls.app = facewindows, QCoreApplication.instance() or QCoreApplication([])

    def setUp(self):
        import made_up_page
        import direct
        folder = tempfile.TemporaryDirectory(prefix="fhface", dir="/tmp")
        self.addCleanup(folder.cleanup)
        self.enterContext(mock.patch.dict(os.environ, NOWHERE, XDG_RUNTIME_DIR=folder.name))
        self.desktop = direct.Desktop(Path(folder.name), Path(folder.name), direct.Loop(), None)
        self.x = made_up_page.X()
        self.panes = [made_up_page.pane(self.x, "front"), made_up_page.pane(self.x, "aside")]
        self.front, self.aside = (pane.page for pane in self.panes)
        self.server = self.facewindows.QLocalServer()
        self.assertTrue(self.server.listen(self.facewindows.address()))
        self.addCleanup(self.server.close)
        self.windows = self.facewindows._Face(self.panes, self.server)
        self.addCleanup(self.go, 0.05)      # the links are closed by then: it hears of it while it is there

    def go(self, seconds=0.0, until=lambda: False):
        end = time.monotonic() + seconds
        while True:
            self.app.processEvents()
            if until() or time.monotonic() >= end:
                return
            time.sleep(0.002)

    def call(self):
        link = socket.socket(socket.AF_UNIX)
        self.addCleanup(link.close)
        link.connect(self.facewindows.address())
        link.setblocking(False)
        self.go(0.05)
        return link

    def order(self, link, moment, **said):
        link.sendall(json.dumps({"moment": moment, "lang": "tr", **said}).encode() + b"\n")
        self.go(0.05)

    def told(self, link):
        """Everything it says until now; `None` when it has hung up."""
        self.go(0.02)
        try:
            said = link.recv(1 << 16)
        except BlockingIOError:
            return []
        return [json.loads(line) for line in said.splitlines()] if said else None

    def question(self, n=1):
        box = self.call()
        self.order(box, "question", n=n, sentence="?", text=None, picture=None, until=time.monotonic() + 60)
        self.front.stands()
        self.go(0.4)
        return box

    def test_A7_it_obeys_only_the_box_that_has_the_desktop(self):
        stranger = self.call()
        with suppress(BrokenPipeError):
            self.order(stranger, "question", n=1, sentence="?", text=None, picture=None, until=0)
        self.assertEqual((self.told(stranger), self.front.shown), (None, False))

    def test_A7_a_second_program_does_not_throw_out_the_box(self):
        self.desktop.take()
        self.addCleanup(self.desktop.free)
        box = self.question()
        other = subprocess.Popen([sys.executable, "-c", STRANGER, self.facewindows.address()], stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
        self.go(5, lambda: other.poll() is not None)
        self.assertNotIn("gone", other.communicate()[0])
        self.assertTrue(self.front.shown)
        self.front.says(input=["key", "tab", True, 1.0, False], n=1)
        self.assertEqual(self.told(box)[-1]["input"][0], "key")

    def test_A7_what_the_page_says_of_an_earlier_question_is_dropped(self):
        self.desktop.take()
        self.addCleanup(self.desktop.free)
        box = self.question()
        self.order(box, "question", n=2, sentence="?", text=None, picture=None, until=time.monotonic() + 60)
        self.front.goes()
        self.front.stands()
        self.told(box)
        self.front.says(input=["button", False, 1.0, "yes"], n=1)
        self.assertEqual(self.told(box), [])
        self.front.says(input=["button", False, 1.0, "yes"], n=2)
        self.assertEqual(self.told(box), [{"input": ["button", False, 1.0, "yes"], "n": 2}])

    def test_A7_keys_that_are_down_when_it_is_shown(self):
        self.desktop.take()
        self.addCleanup(self.desktop.free)
        self.x.keys = {37}
        box = self.question()
        self.front.says(input=["shown", 1.0, False], n=1)
        self.assertEqual(self.told(box), [{"input": ["shown", 1.0, False, True], "n": 1}])
        self.x.keys = {37, 23}      # he presses more
        self.go(0.1)
        self.assertNotIn("up", self.front.more)
        self.x.keys = {23}
        self.go(0.1)
        self.assertIn("up", self.front.more)
        self.x.keys = set()
        self.front.says(input=["shown", 9.0, False], n=1)
        self.assertEqual(self.told(box), [{"input": ["shown", 9.0, False, False], "n": 1}])

    def test_B2_gone_names_what_it_closed(self):
        self.desktop.take()
        self.addCleanup(self.desktop.free)
        box = self.question(n=7)
        self.order(box, "gone", n=7)
        self.front.goes()
        self.go(0.1)
        self.assertEqual([said for said in self.told(box) if "gone" in said], [{"gone": True, "n": 7}])

    def test_B9_a_question_is_seen_only_when_it_takes_the_click(self):
        self.desktop.take()
        self.addCleanup(self.desktop.free)
        box = self.call()
        self.order(box, "question", n=1, sentence="?", text=None, picture=None, until=time.monotonic() + 60)
        self.front.is_drawn()
        self.go(0.05)
        self.assertEqual(self.front.opacity, 0)     # drawn, but the pointer over it is still with the window beneath
        self.front.pointer_comes()
        self.go(0.02)
        self.assertEqual(self.front.opacity, 1)

    def test_B9_a_question_beside_the_pointer_is_seen_soon_too(self):
        self.desktop.take()
        self.addCleanup(self.desktop.free)
        box = self.call()
        self.order(box, "question", n=1, sentence="?", text=None, picture=None, until=time.monotonic() + 60)
        self.front.is_drawn()
        self.go(0.4)
        self.assertEqual(self.front.opacity, 1)

    def test_ZB8_the_sign_is_off_within_half_a_second_also_when_its_page_hangs(self):
        self.desktop.take()
        self.addCleanup(self.desktop.free)
        box = self.call()
        self.order(box, "working", on=True, since=time.monotonic(), stop="F9")
        self.aside.stands()
        self.go(0.05)
        self.assertTrue(self.aside.shown)
        since = time.monotonic()
        self.order(box, "clear", box=[0, 0, 3440, 300])
        self.go(2, lambda: not self.aside.shown)
        self.assertLess(time.monotonic() - since, 0.5)
        self.order(box, "clear", box=None)
        self.aside.stands()
        self.go(0.05)
        self.assertTrue(self.aside.shown)


if __name__ == "__main__":
    unittest.main()
