"""ZA7 to ZA12 of DIRECT.md, as they stand after his first trial: what is news to a click, and that keys and texts wait for nothing."""
from pathlib import Path
import sys
import threading
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from direct_bench import CLICK, SIGN, W1, W2, DirectRun, Place, at
from harness import decode

RETURN = 0xFF0D


class Guard(DirectRun):
    def news_after_a_value(self, block, next_line=f"click {at(1)}"):
        self.page.on_key = lambda key: key == "t" and self.page.blocks.extend(block)
        self.go([CLICK, 'type "Ahmet"', next_line])
        self.over()
        return self.lines()[-1]

    def test_ZA7_a_block_that_appears_is_news_to_a_click_beside_it(self):
        self.assertEqual(self.news_after_a_value([((1000, 700, 1199, 999), 100)], "click 550 325"), "picture")

    def test_ZA7_and_none_to_a_key(self):
        self.assertEqual(self.news_after_a_value([((1000, 700, 1199, 999), 100)], "press ctrl+f"), "carried")

    def test_ZA7_a_little_text_to_the_side_is_none(self):
        self.assertEqual(self.news_after_a_value([((2100, 200 + 20 * n, 2107, 215 + 20 * n), 100) for n in range(3)]), "carried")

    def moving_neighbour(self):
        self.shift = 0
        def before():
            self.shift ^= 1
            self.page.blocks = [((100, 100 + 40 * self.shift, 700, 1100 + 40 * self.shift), 200 * self.shift)]
            self.page.draw()
        self.eye.before = before

    def test_ZA8_a_neighbour_that_streams(self):
        self.moving_neighbour()
        self.eye.set(title="New Tab")
        self.go([CLICK, 'type "Ahmet"', "press return"], ["wait 1"])
        about = self.asked("send")
        self.assertEqual(about["text"], "Ahmet")
        self.say(True)
        self.over()
        self.assertEqual(self.lines()[:3], ["carried"] * 3)
        lines = [event["m"] - self.client._run.began for event in self.events("line")][:3]
        lines[2] = self.events("answer")[0]["m"] - self.client._run.began       # the Return waits for him before
        for line, event in zip(lines, self.events("input")):
            self.assertLess(event["at"] - line, 0.5 if line != lines[2] else 2, lines)     # and then for the mark in the text, twice

    def test_ZA8_without_windows_it_is_the_whole_screen(self):
        self.moving_neighbour()
        self.eye.set(windows=())
        self.go([CLICK])
        self.over()
        self.assertIn(self.lines()[0], ("picture", "restless"))

    def headline(self):
        self.page.blocks += [((1000 + 40 * n, 700 + 30 * row, 1001 + 40 * n, 720 + 30 * row), 0) for n in range(12) for row in range(5)]
        self.page.draw()

    def test_ZA9_other_words_around_the_button(self):
        self.before_line("click 550 450", self.headline)
        self.go(["click 550 450"])
        self.over()
        self.assertEqual((self.lines(), self.calls), (["picture"], []))

    def test_ZA9_other_words_before_a_text(self):
        self.before_line("wait 200", self.headline)
        self.go([CLICK], ["wait 200", 'type "ab"'])
        self.over()
        self.assertEqual((self.lines()[-1], self.letters()), ("carried", "ab"))

    def rows(self, down=0):
        """A list of ten rows with free ground to the right of the words."""
        self.page.blocks = [((1000 + 12 * k, 640 + 36 * n + down, 1007 + 12 * k, 655 + 36 * n + down), 0)
                            for n in range(10) for k in range(5 + 3 * (n % 4))]
        self.page.draw()

    def test_ZA9_a_list_one_row_lower(self):
        self.rows()
        self.before_line("click 640 400", lambda: self.rows(down=36))
        self.go(["click 640 400"])
        self.over()
        self.assertEqual((self.lines(), self.calls), (["picture"], []))

    def test_ZA9_a_change_after_the_first_press_ends_the_gesture(self):
        for line in ("double 700 600", "click 700 600 x3"):
            with self.subTest(line=line):
                run = Guard("headline")
                try:
                    run.setUp()
                    run.page.on_click = lambda n: (run.page.blocks.append(((1100, 700, 1520, 920), 90)), run.page.draw())
                    run.go([line])
                    run.over()
                    self.assertEqual(run.lines(), ["picture"])
                    self.assertEqual(run.calls.count(("button", "left", True)), 1)
                finally:
                    run.doCleanups()

    def test_ZA9_the_second_click_of_one_answer(self):
        self.page.on_click = lambda n: self.headline()
        self.go(["click 550 450", "click 550 450"])
        self.over()
        self.assertEqual(self.lines(), ["carried", "picture"])

    def test_ZA11_another_window_over_the_point(self):
        self.before_line(CLICK, lambda: self.eye.set(windows=(W2, W1, Place("w3", (400, 300), (1100, 100)))))
        self.go([CLICK])
        self.over()
        self.assertEqual(self.lines(), ["under"])

    def sign(self, title=SIGN):
        return Place("s", (300, 80), (1100, 190), title)

    def test_ZA11_the_sign_is_asked_away(self):
        self.eye.set(windows=(W2, W1, self.sign()))
        self.client_out = []
        self.go([CLICK], [CLICK])
        self.until(lambda: self.events("clear"), label="clear")
        left, top, right, bottom = self.events("clear")[0]["box"]
        self.assertTrue(left <= 1208 < right and top <= 230 < bottom)
        grey = [decode(raw) for raw in list(self.peer.sessions[0].frames.values())[0][:1]][0]
        self.assertAlmostEqual(grey.getpixel((600, 110))[0], 128, delta=3)
        self.eye.set(windows=(W2, W1))
        self.over()
        self.assertEqual(self.lines(), ["sign", "carried"])

    def test_ZA11_the_sign_that_stays(self):
        self.eye.set(windows=(W2, W1, self.sign()))
        self.go([CLICK])
        self.over()
        self.assertEqual((self.lines(), self.calls), (["sign"], []))

    def test_ZA11_a_strangers_sign_is_a_window(self):
        self.eye.set(windows=(W2, W1, self.sign("dxb-fast-hand-ffffffff")))
        self.go([CLICK])
        self.over()
        self.assertEqual((self.lines(), self.events("clear")), (["carried"], []))

    def test_ZA11_the_motion_of_the_sign_is_not_seen(self):
        self.eye.set(windows=(W2, W1, self.sign()))
        greys = iter(range(10**6))
        self.eye.before = lambda: (setattr(self.page, "blocks", [((1100, 190, 1399, 269), next(greys) * 40 % 250)]), self.page.draw())
        self.go(["wait 700"])
        self.over()
        self.assertEqual(len({raw[13:] for raw, _ in self.peer.sessions[0].frames.values()}), 1)

    def test_ZA12_arrows_go_free_behind_a_click(self):
        self.page.on_key = lambda key: key == "down" and (self.page.blocks.append(
            ((1000, 700, 1500, 1000), 40 * len(self.page.blocks) % 250)), self.page.draw())
        judged = []
        self.go([CLICK, *["press down"] * 4])
        self.note_what_waits(judged)
        self.over()
        self.assertEqual((self.lines(), judged), (["carried"] * 5, []))

    def test_ZA12_and_behind_a_tab(self):
        self.page.on_key = lambda key: key == "down" and (self.page.blocks.append(((1000, 700, 1500, 1000), 90)), self.page.draw())
        self.go([CLICK, "press tab", "press down", "press down"])
        self.over()
        self.assertEqual(self.lines(), ["carried"] * 4)

    def test_ZA12_no_key_waits(self):
        """Nor an arrow with shift held, Escape, or a Tab as the first key behind ctrl+f."""
        for before, line in ((["hold shift"], "press down"), ([], "press escape"), (["press ctrl+f"], "press tab")):
            with self.subTest(line=line):
                run = Guard("headline")
                try:
                    run.setUp()
                    judged = []
                    run.go([CLICK, *before, line])
                    run.note_what_waits(judged)
                    run.over()
                    self.assertEqual((judged, set(run.lines())), ([], {"carried"}))
                finally:
                    run.doCleanups()


class Moving(DirectRun):
    """ZA10: an area of 300 x 600 changes without the hand."""

    def change(self):
        lines = [((1400 + 24 * k, 1100 + 40 * n, 1407 + 24 * k, 1115 + 40 * n), 0) for n in range(8) for k in range(45)]
        self.page.blocks = [((950, 700, 1249, 1299), 100 + 80 * (len(self.changes) % 2)), *lines]
        self.changes.append(1)
        self.page.draw()

    def clicks(self, line):
        """One click behind each of three changes."""
        self.changes = []
        self.change()
        def before(event):
            if event["type"] == "computer.commands" and event["data"]["cmds"][0]["line"] == line:
                self.change()
        self.peer.before_send = before
        self.go(*[["wait 500"], [line]] * 3)
        self.over(timeout=20)
        return [line for line in self.lines() if line != "acknowledged"]

    def test_ZA10_seven_hundred_pixels_away_nothing_is_refused(self):
        self.assertEqual(self.clicks("click 1050 500"), ["carried"] * 3)

    def test_ZA10_beside_it_the_first_change_is_news(self):
        self.assertEqual(self.clicks("click 650 400")[0], "picture")

    def test_ZA10_what_moves_by_itself_spends_no_yes(self):
        self.changes, more = [], threading.Event()
        def again_and_again():
            while not more.wait(0.35):
                self.change()
        threading.Thread(target=again_and_again, daemon=True).start()
        self.addCleanup(more.set)
        self.go([CLICK, 'type "ab"'], ["wait 1500"], ["press return"])
        self.asked("send")
        self.change()
        self.say(True)
        self.over()
        self.assertEqual((self.lines()[-1], self.pressed(RETURN)), ("carried", 1))


if __name__ == "__main__":
    unittest.main()
