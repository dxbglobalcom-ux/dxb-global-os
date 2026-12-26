"""Where a press, a key or a text goes, right before it goes: points 2, 3, 4, 6, 7 and 9 of the audit of DIRECT-AMENDMENT-REAL-SCREEN.md."""
import ctypes
import inspect
from pathlib import Path
import sys
import time
import unittest
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from harness import Isolated
from real_bench import BOTTOM, ESCAPE, LEFT, RETURN, TOP, V, W1, W9, Browser, Document, Field, Named, Place, RealRun, letters

AT = (LEFT + 840, TOP + 1050)
HERE = f"click {AT[0] // 2} {AT[1] // 2}"
THE_DOCK = (0, 1397, 3440, 1440)


class OnePlaceAgain(RealRun):
    """A picture without words that keeps its colours; behind the first press something else is written on it."""

    def setUp(self):
        super().setUp()
        self.ground = ((AT[0] - 90, AT[1] - 80, AT[0] + 90, AT[1] + 80), 150)
        self.page.still = [self.ground]
        self.page.draw()

    def says(self, words):
        self.namer.default = Named(None, words)
        self.page.still = [self.ground, *letters(AT[0] - 18, AT[1] - 8, len(words))]
        self.page.draw()

    def test_a_label_that_comes_up_behind_the_first_press(self):
        self.page.on_click = lambda n: self.says("Pay")
        self.go([f"{HERE} x3"], ["wait 1"])
        self.over()
        self.assertEqual((self.presses(), self.lines(), self.kinds()), (1, ["place", "acknowledged"], []))

    def test_a_label_that_comes_up_between_two_lines(self):
        self.page.on_click = lambda n: self.presses() == 3 and self.says("Pay")
        self.go([f"{HERE} x3"] * 20)
        self.asked("pays")
        self.assertEqual((self.presses(), self.lines()), (3, ["carried"]))

    def test_a_label_that_asks_for_nothing(self):
        """As in the game: `+1` flies up at every press."""
        self.page.on_click = lambda n: self.says("+" + "1" * (self.presses() % 3 + 1))
        self.go([f"{HERE} x3"] * 4)
        self.over()
        self.assertEqual((self.presses(), self.lines(), self.kinds()), (12, ["carried"] * 4, []))

    def test_his_own_mouse_between_two_presses(self):
        self.page.on_click = lambda n: setattr(self.keyboard, "his", time.monotonic() + 0.06)
        self.go([f"{HERE} x3"], ["wait 1"])
        self.over()
        self.assertEqual((self.presses(), self.lines()), (1, ["hands", "acknowledged"]))

    def test_where_a_drag_is_dropped_other_words_have_come(self):
        def after(call, before=self.page.after):
            before(call)
            if call == ("button", "left", True):
                self.says("Sil")
        self.op.after = after
        self.go([f"drag 600 300 {AT[0] // 2} {AT[1] // 2}"], ["wait 1"])
        self.over()
        self.assertEqual((self.lines(), self.pressed(ESCAPE), self.calls[-1]), (["place", "acknowledged"], 1, ("button", "left", False)))
        self.assertEqual(self.calls[-2], ("move", 1200, 600))       # it was let go of where it was taken


class WhoseSeat(RealRun):
    """His own window is in front, his keyboard behind half a sentence."""

    def setUp(self):
        super().setUp()
        self.page.focus, self.page.texts[0] = 0, "onun yarim cumlesi"
        self.page.draw()
        self.shows(bars=(THE_DOCK,))

    def test_an_empty_place_of_the_dock_under_his_windows_box(self):
        """The shell gives no name there, and his window's box reaches over the dock."""
        self.go([f"click 700 {1420 // 2}"], ['type "abc"'], then=[['type "abc"']])
        self.asked("elsewhere")
        self.assertEqual((self.lines(), self.letters(), self.page.texts[0]), (["carried", "keyboard"], "", "onun yarim cumlesi"))

    def the_dock(self, brings, **window):
        self.namer.points[(2800, 1420)] = Named("LibreOffice Writer", None)
        def comes():
            self.keyboard.name, self.keyboard.told = brings, Field("f", "text", "Mesaj", "")
            self.comes(**window)
        self.page.on_click = lambda n: self.soon(0.8, comes)
        self.go(["click 1400 710"], ["wait 1200"], ["press ctrl+t"], ['type "abc"'], then=[["wait 1"]])
        self.wait(lambda: len(self.lines()) > 3)
        return self.lines()[2:4], self.letters()

    def test_another_program_comes_up_behind_the_click_on_the_dock(self):
        self.assertEqual(self.the_dock("Sohbet", program="sohbet", title="Sohbet"), (["carried", "keyboard"], "t"))

    def test_the_program_that_was_clicked(self):
        self.assertEqual(self.the_dock("LibreOffice Writer", program="libreoffice-writer", title="Rapor"), (["carried"] * 2, "tabc"))

    def test_the_program_that_was_clicked_comes_behind_another(self):
        def follows():
            self.comes(Place("w7", W1.size, W1.at), program="libreoffice-writer", title="Rapor")
            self.keyboard.name = "LibreOffice Writer"
        self.soon(1.6, follows)
        self.assertEqual(self.the_dock("Sohbet", program="sohbet", title="Sohbet")[0], ["carried", "carried"])


class TheBarAndThePaste(RealRun):
    def address(self, told=None, bar=None, tells=False):
        """`told`, `bar`: what the browser tells by the Return; `tells`: it tells its bar and what stands there all the time."""
        browser = Browser(self, " - Google Chrome - dxb")
        if tells:
            told = bar = lambda: Field("b", "text", "Address", browser.bar) if browser.in_the_bar else None
            self.keyboard.told = self.keyboard.in_the_bar = bar
        self.opens(browser, program="Google Chrome", title="Uçuş - Google Chrome - dxb")

        def by_then():
            self.keyboard.told, self.keyboard.in_the_bar = told, bar
        self.before_line("press return", by_then)
        self.go(['open "Program"'], ["press ctrl+l", 'type "https://a.example/"', "press return"], then=[["wait 1"]])
        self.wait(lambda: self.client.question or len(self.lines()) > 3)
        return self.pressed(RETURN) - 1         # one is that of `open`

    def test_the_keyboard_is_in_the_page_by_the_return(self):
        """Its field is empty: one with a text of his has always been refused."""
        self.assertEqual(self.address(told=Field("p", "text", "Mesaj", "")), 0)

    def test_the_bar_holds_another_text(self):
        self.assertEqual(self.address(bar=Field("b", "text", "Address and search bar", "onun yazdigi")), 0)

    def test_the_bar_holds_the_address(self):
        self.assertEqual(self.address(tells=True), 1)
        self.assertEqual(self.kinds(), [])

    def test_a_browser_that_tells_nothing(self):
        self.assertEqual((self.address(), self.kinds()), (1, []))

    def test_the_keyboard_is_in_a_terminal_by_the_paste(self):
        """Behind the first letter another part of the same window has it, and there each line would run."""
        page = self.show(Document(self))
        page.on_key = lambda name: name == "l" and setattr(self.keyboard, "told", Field("t", "terminal", "", None))
        self.go([f"click {(LEFT + 500) // 2} {(TOP + 230) // 2}", 'type "ls\\npwd\\ndate"'], ["wait 1"])
        self.over()
        self.assertEqual((page.text, self.pressed(V), self.lines()), ("l", 0, ["carried", "keyboard", "acknowledged"]))


class Opener:
    def __init__(self, does):
        self.opened, self.does, self.looked_up = [], does, lambda: None

    def browser(self, scheme="https"):
        self.looked_up()
        return {"https": "Google Chrome", "http": "Lynx"}[scheme]

    def open(self, address):
        self.opened.append(address)
        self.does()


class Addresses(RealRun):
    def opening(self, line, looked_up=lambda: None):
        opener = Opener(self.comes)
        opener.looked_up = looked_up
        self.with_client(opener=opener)
        self.go([line])
        return opener

    def test_the_program_for_this_very_scheme(self):
        opener = self.opening('open "http://example.org/"')
        self.until(self.lines, label="the refusal")
        self.assertEqual((self.lines()[0], opener.opened), ("result", []))

    def test_an_address_without_a_host(self):
        for address in ("https://?q=x", "https:///x", "http://:80/", "https://#x"):
            with self.subTest(address=address):
                run = Addresses("opening")
                try:
                    run.setUp()
                    opener = run.opening(f'open "{address}"')
                    result = run.future.result(10)
                    self.assertEqual((result.outcome, opener.opened, run.calls), ("error", [], []))
                    self.assertIn("open takes the name of a program or the https:// address of a page", run.lines()[0])
                finally:
                    run.doCleanups()

    def test_a_stop_while_the_browser_is_looked_up(self):
        opener = self.opening('open "https://example.org/"', looked_up=lambda: self.client.stop())
        self.over("stopped")
        self.assertEqual(opener.opened, [])


class ATip(RealRun):
    def closes(self, owner):
        self.opens(Document(self), window=Place("tip", (700, 400), (1300, 500)), program="libreoffice-writer", title="Tip", belongs=True, owner=owner)
        self.go(['open "Program"'], ["press alt+f4"])
        self.wait(lambda: len(self.lines()) > 1)
        return self.lines()[1]

    def test_a_dialog_of_his_own_window(self):
        self.assertEqual(self.closes("w1"), "window")

    def test_one_that_nobody_knows_the_owner_of(self):
        self.assertEqual(self.closes(None), "window")

    def test_the_tip_of_the_runs_own_window(self):
        self.assertEqual(self.closes("w8"), "carried")


class TheXServer(Isolated):
    """`xwindow`, with a library that answers what it is told to: `properties[(window, name)] = (type, form, bytes)`."""
    ROOT, WINDOW, OWNER, TITLE = 1, 0x400007, 0x400001, "Untitled 1 — LibreOffice Writer"

    def library(self, properties):
        asked = []

        def of(display, window, name, offset, words, delete, kind, its_kind, its_form, count, after, data):
            found = properties.get((window, name))
            if found:
                its_kind._obj.value, its_form._obj.value, value = found
                self.kept = ctypes.create_string_buffer(value, len(value) + 8)
                count._obj.value, data._obj.value = len(value) // (8 if found[1] == 32 else found[1] // 8), ctypes.addressof(self.kept)
            return 0

        def class_of(display, window, hint):
            asked.append(window)
            self.cls = ctypes.create_string_buffer(b"libreoffice-writer")
            hint._obj.cls = ctypes.addressof(self.cls)
            return 1

        class Function:
            def __init__(self, does):
                self.does = does

            def __call__(self, *given):
                return self.does(*given)

        names = {b"_NET_ACTIVE_WINDOW": "active", b"_NET_WM_NAME": "name", b"WM_NAME": "old name", b"UTF8_STRING": 300, b"WM_TRANSIENT_FOR": "owner"}
        library = type("Library", (), {})()
        for name, does in {"XOpenDisplay": lambda name: 5, "XDefaultRootWindow": lambda display: self.ROOT, "XGetWindowProperty": of,
                           "XInternAtom": lambda display, name, only: names[name], "XGetClassHint": class_of, "XFree": lambda data: 0,
                           "XGetTransientForHint": lambda *about: 0, "XSetErrorHandler": lambda handler: 0}.items():
            setattr(library, name, Function(does))
        import xwindow
        with patch.object(ctypes, "CDLL", lambda path: library):
            return xwindow.XWindow(), asked

    def told(self, *about, active=(33, 32, WINDOW), title=TITLE):
        number = lambda window: window.to_bytes(8, "little")
        kind, form, window = active
        x, asked = self.library({(self.ROOT, "active"): (kind, form, number(window)), (self.WINDOW, "name"): (300, 8, title.encode()),
                                 (self.WINDOW, "owner"): (33, 32, number(self.OWNER))})
        takes = len(inspect.signature(x.in_front).parameters)       # an older tool asks for no title
        return x.in_front(*about[:takes]), asked

    def test_a_property_of_another_type_or_form_is_no_window(self):
        for active in ((31, 8, self.WINDOW), (6, 32, self.WINDOW), (33, 16, self.WINDOW)):
            with self.subTest(active=active):
                self.assertEqual(self.told(active=active), (None, []))

    def test_another_window_than_accessibility_names_is_not_told_of(self):
        self.assertEqual(self.told("Welcome to LibreOffice!"), (None, []))

    def test_the_same_window_and_whose_it_is(self):
        self.assertEqual(self.told(self.TITLE), (("libreoffice-writer", self.OWNER), [self.WINDOW]))


class TheBars(Isolated):
    def test_what_lies_along_an_edge(self):
        """As the shell of his desktop tells them (measured): the top bar, the dock, a box for messages, one of no height, the ground."""
        from front import is_a_bar
        boxes = {(0, 0, 3440, 32): True, (0, 1397, 3440, 1440): True, (0, 1398, 36, 1440): True, (1459, 32, 1980, 140): False,
                 (0, 1440, 3440, 1440): False, (0, 32, 3440, 1397): False, (0, 0, 3440, 1440): False}
        self.assertEqual({box: is_a_bar(box, (3440, 1440)) for box in boxes}, boxes)


class TheRequest(RealRun):
    def test_a_stop_while_the_window_in_front_is_looked_up(self):
        import client
        def looked_up(run, new):
            run.stop()
            return ""
        self.enterContext(patch.object(client.FastHand, "_in_front", looked_up))
        self.go(["press a"])
        self.over("stopped")
        self.assertEqual(self.texts_told(), [])


if __name__ == "__main__":
    unittest.main()
