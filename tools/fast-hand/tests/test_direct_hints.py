"""A hint that comes or goes under the hand's own resting mouse is no news; whatever else stands there is."""
from pathlib import Path
import sys
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from direct_bench import CLICK, W1, W2, DirectRun, Place

AT, SIZE = (1100, 700), (200, 60)
HINT = Place("w9", SIZE, AT)
BESIDE = "click 480 340"        # 140 pixels to the left of it
BOX = (*AT, AT[0] + SIZE[0] - 1, AT[1] + SIZE[1] - 1)


class Hints(DirectRun):
    says = "Open Personal Folder"

    def setUp(self):
        super().setUp()
        self.keyboard.names_under = lambda x, y: ("Home", "Open Personal Folder")
        read = self.page.read
        self.page.read = lambda picture, box, page=False: (
            self.says if box == HINT.box else read(picture, box, page))

    def comes(self, window=HINT, grey=60, **more):
        self.page.blocks.append((BOX, grey))
        self.page.draw()
        self.eye.set(windows=(W2, W1, window), **more)

    def goes(self):
        self.page.blocks.clear()
        self.page.draw()
        self.eye.set(windows=(W2, W1))

    def after(self, change, line="press ctrl+f"):
        """What becomes of a line when this has changed since its picture."""
        self.before_line(line, change)
        self.go([CLICK], ["wait 700", line])
        self.over()
        return self.lines()[-1]

    def test_it_comes(self):
        self.assertEqual(self.after(self.comes), "carried")

    def test_it_goes(self):
        self.page.on_click = lambda n: self.comes()
        self.assertEqual(self.after(self.goes), "carried")

    def test_it_comes_while_a_text_is_typed(self):
        self.page.on_key = lambda key: key == "c" and self.comes()
        self.go([CLICK, 'type "abcdef"'])
        self.over()
        self.assertEqual((self.lines()[-1], self.letters()), ("carried", "abcdef"))

    def test_it_is_misread_while_it_fades_in(self):
        words = iter(["Oper Persorai Foidr", ""])
        read = self.page.read
        self.page.read = lambda picture, box, page=False: next(words, self.says) if box == HINT.box else read(picture, box, page)
        self.page.on_click = lambda n: self.comes()
        self.assertEqual(self.after(self.goes), "carried")

    def test_a_mouse_at_the_edge_of_what_it_is_about(self):
        """Measured in Files: between two rows the program names the list alone."""
        y = 230 - 40
        self.keyboard.names_under = lambda *at: ("Open Personal Folder", "Sidebar") if at[1] < y else ("Sidebar",)
        self.assertEqual(self.after(self.comes), "carried")

    def test_it_goes_through_an_instant_without_a_size(self):
        self.page.on_click = lambda n: self.comes()
        def goes():
            self.goes()
            self.eye.set(windows=(W2, W1, Place("w9", (-1, -1), (-1, -1))))
        self.assertEqual(self.after(goes), "carried")

    def test_a_window_of_its_size_that_says_something_else(self):
        self.says = "Silinsin mi?"
        self.assertEqual(self.after(self.comes, BESIDE), "picture")

    def test_a_dialog_of_its_size_that_has_the_keyboard(self):
        self.assertEqual(self.after(lambda: self.comes(holder="w9")), "front")

    def test_a_window_in_the_place_of_the_hint_that_went(self):
        def another():
            self.says = "Silinsin mi?"
            self.comes(Place("w10", SIZE, AT), grey=200)
        self.page.on_click = lambda n: self.comes()
        self.assertEqual(self.after(another, BESIDE), "picture")

    def test_something_else_that_changes_with_it(self):
        def both():
            self.page.blocks.append(((700 + 300, 780, 1199, 829), 100))
            self.comes()
        self.assertEqual(self.after(both, BESIDE), "picture")

    def test_it_comes_beside_a_click(self):
        self.assertEqual(self.after(self.comes, BESIDE), "carried")

    def test_a_click_on_what_it_covers(self):
        self.assertIn(self.after(self.comes, "click 600 365"), ("place", "under"))


if __name__ == "__main__":
    unittest.main()
