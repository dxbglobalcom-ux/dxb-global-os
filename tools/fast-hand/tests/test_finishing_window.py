"""Finishing pass: the way through a file window (contract 8.6)."""
from pathlib import Path
import sys
import time
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from harness import Isolated, NoDesktop, picture
with NoDesktop():
    from eye import Look
    import filewindow
    from scene import SceneGuard
from audit_bench import FIRST, SECOND
from finishing_bench import BOTH, CTRL, RETURN, FinishingRun, Front


class Paths(Isolated):
    def test_D1_what_is_a_path(self):
        self.assertEqual(filewindow.path_in("/a/b.txt"), Path("/a/b.txt"))
        self.assertEqual(filewindow.path_in("~/b.txt"), Path.home() / "b.txt")
        for text in ("b.txt", "/a\n", "/a\t", "a /b", "Merhaba, bu bir denemedir."):
            with self.subTest(text=text):
                self.assertIsNone(filewindow.path_in(text))


class Follow(Isolated):
    def test_D10_keys_follow_and_points_do_not(self):
        guard = SceneGuard()
        planned = Look(picture=picture((1720, 720)), front="files", overview=False, t=1)
        walked = Look(picture=picture((1720, 720), gray=60), front="files", overview=False, t=2)
        for look in (planned, walked):
            guard.observe(look)
        guard.planned(1, planned)
        self.assertEqual(guard.changed(1, walked, keys=True), "picture")
        guard.follow(1, walked)
        self.assertIsNone(guard.changed(1, walked, keys=True))
        self.assertEqual(guard.changed(1, walked, keys=False), "picture")
        self.assertEqual(guard.changed(1, planned, keys=True), "picture")


class Settled(Isolated):
    """S42: what moved before the screen stood still again was the step's own doing."""

    def judged(self, *grays, again=0):
        """Ten full changes of the screen in the last second, then pictures of these greys; judged as a plan of the last one."""
        guard = SceneGuard()
        shades = [250 - 90 * (n % 2) for n in range(10)] + list(grays)
        for n, gray in enumerate(shades):
            shown = Look(picture=picture((1720, 720), gray=gray), front="files", overview=False, t=n / 10)
            guard.observe(shown)
        for n in range(again):
            guard.observe(shown)
        guard.stands_still()
        guard.planned(1, shown)
        return guard.changed(1, shown, keys=True)

    def test_S42_a_screen_that_stands_still_is_not_restless(self):
        self.assertIsNone(self.judged(160, 160))

    def test_S42_nor_when_the_stream_is_silent_and_one_picture_is_looked_at_twice(self):
        self.assertIsNone(self.judged(160, again=1))

    def test_S42_holds_one_that_goes_on_moving_is(self):
        self.assertEqual(self.judged(160, 250), "restless")


class Way(FinishingRun):
    def setUp(self):
        super().setUp()
        self.enterContext(patch.object(filewindow, "SHOWN_S", 0.3))
        self.folder = self.home / "dxb-bench"
        self.folder.mkdir()
        self.file = self.folder / "not.txt"

    def go(self, front, *lines, **more):
        self.front = front
        self.op.after = front.key
        self.with_client(front=front)
        self.launch([[*lines]], approve=BOTH, **more)

    def test_D2_saving(self):
        self.go(Front(), f'type "{self.file}"')
        self.finish()
        self.results(True)
        self.assertEqual(self.typed(), f"<ctrl+a>not.txt<ctrl+l>{self.folder}<Return>")
        [row] = self.events("file_window")
        self.assertEqual((row["path"], row["saves"], row["shown"]), (str(self.file), True, True))

    def test_D3_the_name_box_is_opened_when_it_is_closed(self):
        self.go(Front(typing=None), f'type "{self.file}"')
        self.finish()
        self.assertEqual(self.front.opened, 1)
        self.assertEqual(self.typed(), f"<ctrl+a>not.txt<ctrl+l>{self.folder}<Return>")

    def test_D3_a_folder_alone(self):
        self.go(Front(name="kalir.txt"), f'type "{self.folder}/"')
        self.finish()
        self.assertEqual(self.typed(), f"<ctrl+l>{self.folder}<Return>")
        self.assertEqual(self.front.name, "kalir.txt")

    def test_D4_opening(self):
        self.file.write_text("x")
        self.go(Front(saves=False, typing=None), f'type "{self.file}"')
        self.finish()
        self.assertEqual(self.typed(), f"<ctrl+l>{self.file}<Return>")

    def test_D5_typed_as_it_is(self):
        gone = self.home / "yok" / "not.txt"
        for front, text in ((Front(), str(gone)), (Front(), "not.txt"), (Front(saves=False), str(self.file))):
            with self.subTest(text=text, saves=front.saves):
                self.setUp_again()
                self.go(front, f'type "{text}"')
                self.finish()
                self.assertEqual(self.typed(), text)

    def setUp_again(self):
        self.calls.clear()
        if hasattr(self, "client"):
            self.doCleanups()
            self.setUp()

    def test_D5_no_file_window_or_a_desktop_that_cannot_tell(self):
        front = Front()
        front.file_window = lambda: None
        self.go(front, f'type "{self.file}"')
        self.finish()
        self.assertEqual(self.typed(), str(self.file))

    def test_D5_holds_no_front(self):
        self.launch([[f'type "{self.file}"']])
        self.finish()
        self.assertEqual(self.typed(), str(self.file))

    def refused(self, front, why="file_window"):
        self.go(front, f'type "{self.file}"')
        self.finish()
        self.results("stale_target")
        self.refusal(why)

    def test_D6_the_name_stays(self):
        self.refused(Front(stuck="letters"))

    def test_D6_the_address_box_stays_open(self):
        self.refused(Front(stuck="return"))

    def test_D6_another_folder(self):
        self.refused(Front(stuck="elsewhere"))
        self.assertFalse(self.events("file_window")[0]["shown"])

    def test_D7_another_window_comes(self):
        front = Front()
        self.front = front

        def key(call):
            front.key(call)
            if front.place == "/":
                self.eye.set(front="code")
        self.op.after = key
        self.with_client(front=front)
        self.launch([[f'type "{self.file}"']], approve=BOTH)
        self.finish()
        self.refusal("front")
        self.assertEqual(self.typed(), "<ctrl+a>not.txt<ctrl+l>/")

    def test_D9_the_address_box_does_not_open(self):
        self.refused(Front(stuck="ctrl+l"))
        self.assertEqual(self.typed(), "<ctrl+a>not.txt<ctrl+l>")

    def changing(self, front):
        """The window shows another folder once the way has been gone."""
        def key(call):
            front.key(call)
            if call == ("_ks", RETURN, False) and front.typing is None:
                self.eye.set(picture=picture(gray=60))
        return key

    def test_D8_return_after_the_way(self):
        front = Front()
        self.with_client(front=front)
        self.op.after = self.changing(front)
        self.launch([[f'type "{self.file}"', "press return"]], approve=BOTH)
        self.finish()
        self.results(True, True)
        self.assertTrue(self.typed().endswith("<Return><Return>"))

    def test_D8_a_click_after_the_way(self):
        front = Front()
        self.with_client(front=front)
        self.op.after = self.changing(front)
        self.launch([[f'type "{self.file}"', "click 860 360"]], approve=BOTH)
        self.finish()
        self.results(True, "stale_target")
        self.refusal("picture", SECOND)

    def test_D8_return_when_another_window_came(self):
        front = Front()
        self.with_client(front=front)
        self.op.after = self.changing(front)
        self.before_line("press return", lambda: self.eye.set(front="code"))
        self.launch([[f'type "{self.file}"', "press return"]], approve=BOTH)
        self.finish()
        self.results(True, "stale_target")
        self.refusal("front", SECOND)
