"""ZC8 to ZC11, ZC23 of DIRECT-AMENDMENT-REAL-SCREEN.md: what a click is judged by, on pages that never stand still."""
from pathlib import Path
import sys
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from harness import Isolated, NoDesktop
from real_bench import BOTTOM, LEFT, RIGHT, TOP, Named, RealRun, letters

with NoDesktop():
    import grid

AT = (LEFT + 840, TOP + 1050)       # free ground of the page
HERE = f"click {AT[0] // 2} {AT[1] // 2}"


def around(point, width, height):
    return point[0] - width // 2, point[1] - height // 2, point[0] + width // 2, point[1] + height // 2


class ALivingPlace(RealRun):
    def button(self):
        return [(around(AT, 200, 60), 200), *letters(AT[0] - 40, AT[1] - 8, 6)]

    def test_ZC8_what_moves_around_a_button_that_stands(self):
        self.page.lively, self.page.still = [around(AT, 500, 300)], self.button()
        self.go([HERE], first=3, think=2)
        self.over()
        self.assertEqual(self.lines(), ["carried"])

    def test_ZC8_the_place_itself_moves(self):
        self.page.lively = [around(AT, 500, 300)]
        self.go([HERE], first=3, think=2)
        self.over()
        self.assertEqual(self.lines(), ["carried"])

    def test_ZC8_a_page_that_is_new(self):
        self.page.lively, self.page.still = [around(AT, 500, 300)], self.button()
        self.go([HERE], [HERE], first=1, think=2)
        self.over()
        self.assertIn(self.lines(), (["carried"] * 2, ["picture", "carried"]))

    def test_ZC23_what_shows_through_the_shadow(self):
        """Chrome and VS Code count their shadow to their window; behind it another one moves."""
        self.page.lively = [(LEFT, TOP, LEFT + 15, BOTTOM), (RIGHT - 15, TOP, RIGHT, BOTTOM), (LEFT, TOP, RIGHT, TOP + 15)]
        self.page.still = self.button()
        self.namer.default = Named(None, "Sil")
        self.go([HERE], first=0.5, think=0.5)
        self.asked("risk_name")
        self.say(True)
        self.over()
        self.assertEqual((self.lines(), self.presses()), (["carried"], 1))


class AnotherPage(RealRun):
    """Nobody touches anything; the page becomes another one while the brain thinks."""

    def refused(self, line, change):
        self.before_line(line, change)
        self.go([line], first=0.5, think=0.5)
        self.over()
        self.assertEqual((self.lines(), self.presses()), (["picture"], 0))

    def words(self, shift=0):
        """A headline and four lines, 650 pixels above the button."""
        self.page.still = [(around(AT, 200, 60), 200), *letters(AT[0] - 30, AT[1] - 8, 5)] + [
            letter for n in range(5) for letter in letters(LEFT + 60, AT[1] - 650 + 30 * n, 130, shift)]
        self.page.draw()

    def test_ZC9_other_words_far_above_the_button(self):
        self.words()
        self.refused(HERE, lambda: self.words(shift=6))

    def rows(self, down=0):
        self.page.still = [letter for n in range(10) for letter in letters(LEFT + 60, AT[1] - 200 + 36 * n + down, 40 + 7 * (n % 4))]
        self.page.draw()

    def test_ZC9_a_list_one_row_lower(self):
        self.rows()
        self.refused(f"click {(LEFT + 200) // 2} {(AT[1] - 48) // 2}", lambda: self.rows(down=36))

    def test_ZC9_a_box_that_opens_over_the_place(self):
        def opens():
            self.page.still = [(around(AT, 420, 220), 90)]
            self.page.draw()
        self.refused(HERE, opens)

    def test_ZC11_the_first_click_brings_another_page_with_the_same_button(self):
        self.words()
        self.namer.default = Named(None, "İleri")
        self.page.on_click = lambda n: self.words(shift=6)
        self.go([HERE, HERE])
        self.over()
        self.assertEqual((self.lines(), self.presses()), (["carried", "picture"], 1))

    def test_ZC11_the_first_press_brings_another_button_under_the_pointer(self):
        def brings(n):
            self.page.still = [(around(AT, 160, 60), 60), *[(box, 255) for box, _ in letters(AT[0] - 30, AT[1] - 8, 5)]]
            self.page.draw()
        self.page.on_click = brings
        self.go([HERE.replace("click", "double")])
        self.over()
        self.assertEqual((self.lines(), self.presses()), (["place"], 1))


class TheClicker(RealRun):
    def test_ZC10_twenty_lines_on_one_picture(self):
        """Each press lets the cookie grow and shrink, and brings a small box 500 pixels away."""
        def cookie(n=0):
            wide, high = 180 - 8 * (n % 3), 160 - 8 * (n % 3)
            chips = [(around((AT[0] - 40 + 40 * k, AT[1] - 20 + 20 * k), 14, 14), 60) for k in range(3)]
            self.page.still = [(around(AT, wide, high), 150), *chips] + ([(around((AT[0] + 500, AT[1]), 200, 90), 60 + 40 * (n % 3))] if n else [])
            self.page.draw()
        cookie()
        self.page.on_click = lambda n: cookie(self.presses())
        self.go([f"{HERE} x3"] * 20)
        watch, waits = self.client._watch, []
        for name in ("_standing", "answered_by"):
            def noted(*about, wait=getattr(watch, name), **more):
                waits.append(name)
                return wait(*about, **more)
            setattr(watch, name, noted)
        self.over(timeout=30)
        self.assertEqual((self.lines(), self.presses()), (["carried"] * 20, 60))
        self.assertLessEqual(len(waits), 2)     # around the first line and behind the last one


    def test_the_brain_sees_the_picture_it_knows_until_its_answer_has_ended(self):
        """Measured with the real brain: it takes back the rest of its answer when the newest picture shows other pixels at the place."""
        from harness import decode
        shades = iter(range(200, 0, -20))
        def cookie(n=0):
            self.page.still = [(around(AT, 180, 160), next(shades))]
            self.page.draw()
        cookie()
        at_the_place, seen = (AT[0] // 2, AT[1] // 2), []
        def before(event):
            if event["type"] == "computer.commands":
                frames = [data for _, data in list(self.peer.received) if isinstance(data, bytes)]
                seen.append(decode(frames[-1]).getpixel(at_the_place)[0])
        self.peer.before_send = before
        self.page.on_click = cookie
        self.go([f"{HERE} x3"] * 3, ["wait 300"], think=1)
        self.over()
        self.assertEqual(self.lines(), ["carried"] * 3 + ["acknowledged"])
        self.assertEqual([abs(shade - 200) < 4 for shade in seen], [True] * 3 + [False], seen)


class WhatLives(Isolated):
    """`living`, on small pictures that say themselves when they were taken."""

    def noted(self, shown, last_input=None, apart=0.3):
        from types import SimpleNamespace
        from PIL import Image
        from living import Living
        living = Living()
        for n, grey in enumerate(shown):
            squares = Image.new("L", (860, 360), 255)
            squares.paste(grey, (100, 100, 110, 110))
            look = SimpleNamespace(holder="w1", place="w1", area=(0, 0, 3440, 1440), t=n * apart)
            living.note(look, squares, last_input)
        return living, (len(shown) - 1) * apart

    def test_A1_twice_in_ten_seconds(self):
        from living import lived
        cell = grid.cell((420, 420), (3440, 1440))
        for shown, lives in (([0, 90, 0], True), ([0, 90, 90, 90], False), ([0] * 5, False), ([0, 90, 0] + [0] * 40, False)):
            with self.subTest(shown=len(shown)):
                living, now = self.noted(shown)
                self.assertEqual(bool(living.at(now).getpixel(cell)), lives)
                self.assertEqual(bool(lived(living.kept(), now).getpixel(cell)), lives)

    def test_A1_what_the_hand_does_is_not_counted(self):
        living, now = self.noted([0, 90, 0, 90], last_input=0.95)
        self.assertEqual(grid.marked(living.at(now)), 0)

    def test_A6_a_writing_mark_does_not_live(self):
        from types import SimpleNamespace
        from PIL import Image
        from living import Living
        living = Living()
        for n in range(6):
            squares = Image.new("L", (860, 360), 255)
            if n % 2:
                squares.paste(0, (100, 100, 101, 106))
            living.note(SimpleNamespace(holder="w1", place="w1", area=(0, 0, 3440, 1440), t=n * 0.3), squares)
        self.assertEqual((grid.marked(living.larger_than_a_mark(1.5)), grid.marked(living.at(1.5)) > 0), (0, True))


if __name__ == "__main__":
    unittest.main()
