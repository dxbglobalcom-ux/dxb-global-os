"""The second audit, A4, A6 and B4: the way through a file window, step by step (contract 8.6)."""
from pathlib import Path
import sys
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from harness import NoDesktop, K
with NoDesktop():
    import filewindow
from audit_bench import SECOND
from finishing_bench import BOTH, RETURN, FinishingRun, Front

RETURN_DOWN = ("_ks", RETURN, True)


class Way(FinishingRun):
    def setUp(self):
        super().setUp()
        self.enterContext(patch.object(filewindow, "SHOWN_S", 0.3))
        self.folder = self.home / "right" / "reports"
        self.folder.mkdir(parents=True)
        self.file = self.folder / "not.txt"

    def go(self, front, *lines, key=None, path=None):
        self.front, self.op.after = front, key or front.key
        self.with_client(front=front)
        self.launch([[f'type "{path or self.file}"', *lines]], approve=BOTH)
        self.finish()

    def leaves_after(self, done, change):
        """`change(front)` once `done(front)` holds, after a key."""
        front = Front()

        def key(call):
            front.key(call)
            if done(front):
                change(front)
        return front, key

    def test_D11_the_keyboard_leaves_the_address_box(self):
        front, key = self.leaves_after(lambda front: front.place == "/", lambda front: setattr(front, "typing", None))
        self.go(front, key=key)
        self.refusal("file_window")
        self.assertTrue(self.typed().endswith("<ctrl+l>/"), self.typed())

    def test_D11_before_the_folders_return(self):
        front, key = self.leaves_after(lambda front: front.place == str(self.folder), lambda front: setattr(front, "typing", None))
        self.go(front, key=key)
        self.refusal("file_window")
        self.assertNotIn(RETURN_DOWN, self.calls)

    def test_D12_a_window_that_asks_appears_inside(self):
        front, key = self.leaves_after(lambda front: front.typing == "place", lambda front: setattr(front, "asks", True))
        self.go(front, key=key)
        self.refusal("file_window")
        self.assertTrue(self.typed().endswith("<ctrl+l>"), self.typed())

    def test_D13_the_whole_folder_counts(self):
        shown = ("Ubuntu Ubuntu", *self.folder.parts[1:-2], "wrong", "reports")
        front, key = self.leaves_after(lambda front: front.places[-1] == "reports", lambda front: setattr(front, "places", shown))
        self.go(front, key=key)
        self.refusal("file_window")

    def test_D13_what_the_path_bar_starts_at_counts(self):
        for folder, places, wanted in (
                ("/tmp/a", ("Ubuntu Ubuntu", "tmp", "a"), True), ("/tmp/a", ("Home Home", "tmp", "a"), False),
                (Path.home() / "a", ("Home Home", "a"), True), (Path.home() / "a", ("Ubuntu Ubuntu", "a"), False),
                (Path.home(), ("Home Home",), True), ("/", ("Ubuntu Ubuntu",), True), ("/tmp/a", ("a",), False), ("/tmp/a", (), False)):
            with self.subTest(folder=folder, places=places):
                self.assertIs(filewindow.is_shown(Path(folder), places), wanted)

    def test_D14_the_name_comes_last_and_keeps_the_keyboard(self):
        self.go(Front())
        self.assertEqual(self.typed(), f"<ctrl+l>{self.folder}<Return><ctrl+a>not.txt")
        self.assertEqual((self.front.typing, self.front.opened), ("name", 1))

    def test_D15_another_window_comes_after_the_last_key(self):
        front, last = Front(), K(ord("t"))[1]

        def key(call):
            front.key(call)
            if call == last and front.name == "not.txt" and front.ready and len(front.places) > 1:
                self.eye.set(front="code")
        self.go(front, "press return", key=key)
        self.results(True, "stale_target")
        self.refusal("front", SECOND)

    def test_D16_a_folder_in_a_window_that_opens(self):
        front, key = self.leaves_after(lambda front: True, lambda front: setattr(front, "ready", False))
        front.saves, front.typing = False, None
        self.go(front, key=key, path=self.folder)
        self.results(True)
        self.assertTrue(self.events("file_window")[0]["shown"])
