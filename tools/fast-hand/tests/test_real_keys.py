"""ZC1 to ZC7, ZC12, ZC13, ZC16 to ZC18, ZC21 of DIRECT-AMENDMENT-REAL-SCREEN.md: keys go by the window, and what makes a window the run's."""
from pathlib import Path
import sys
import time
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from real_bench import (BOTTOM, CLICK, ESCAPE, LEFT, RETURN, RIGHT, TOP, W1, W9, Browser, Document, Named, Place, RealRun,
                        letters)

ON_THE_DOCK, AT_THE_DOCK = "click 1400 700", (2800, 1400)     # beside every window
MIDDLE = (LEFT + 440, TOP + 450, LEFT + 1240, TOP + 950)


class ByTheWindow(RealRun):
    def test_ZC1_a_window_that_lives(self):
        self.page.on_click = lambda n: setattr(self.page, "lively", [(LEFT + 20, TOP + 660, RIGHT - 20, TOP + 1250)])
        self.go([CLICK], ["press ctrl+f", 'type "ab cd"', "press down"], think=2)
        self.over()
        self.assertEqual((self.lines(), self.kinds(), self.letters()), (["carried"] * 4, [], "fab cd"))
        begun = [event["m"] - self.client._run.began for event in self.events("line")]
        waited = [event["at"] - line for line, event in zip(begun, self.events("input"))]
        self.assertLess(max(waited[1:]), 1, waited)

    def test_ZC2_a_window_that_changes_once(self):
        def changes(event):
            if event["type"] == "computer.commands" and "ctrl" in event["data"]["cmds"][0]["line"]:
                self.page.blocks = [(MIDDLE, 40 + 60 * len(self.lines()))]
                self.page.draw()
        self.peer.before_send = changes
        self.go([CLICK], ["press ctrl+t"], ["press ctrl+t"], ["press ctrl+l"])
        self.over()
        self.assertEqual(self.lines(), ["carried"] * 4)


class WhoseWindow(RealRun):
    """The user's own window is in front, his keyboard in a text."""

    def setUp(self):
        super().setUp()
        self.page.focus, self.page.texts[0] = 0, "onun yarim cumlesi"
        self.page.draw()
        self.namer.points[AT_THE_DOCK] = Named("Google Chrome", None)

    def the_dock(self, brings_after):
        def comes():
            self.comes(program="code", title="Başka")
        self.page.on_click = lambda n: self.soon(brings_after, comes) if brings_after else comes()
        seen = f"wait {brings_after * 1000 or 300}"
        self.go([ON_THE_DOCK], [seen], ["press ctrl+t"], ['type "abc"'], silence_s=8)
        self.until(lambda: "keyboard" in self.lines(), 15, "the refusal")
        self.assertEqual((self.lines(), self.letters()), (["carried", "acknowledged", "carried", "keyboard"], "t"))

    def test_ZC4_the_dock_brings_a_window(self):
        self.the_dock(0)

    def test_a_window_that_only_loses_the_keyboard(self):
        """Measured: a program that takes its time leaves nobody in front for seconds. No key goes there, and he is not asked for a window nobody sees."""
        self.page.on_click = lambda n: self.eye.set(front="", place="w1", holder="?w1", program="", title="")
        self.go([ON_THE_DOCK], ["press ctrl+t"], then=[["press ctrl+t"]])
        self.over()
        self.assertEqual((self.lines(), self.letters(), self.kinds()), (["carried", "keyboard", "keyboard"], "", []))

    def test_ZC4_the_dock_brings_it_late(self):
        self.the_dock(4)

    def test_the_keys_behind_the_click_that_brings_the_window(self):
        """One answer of the brain: a click on the window behind his, and ctrl+t for it."""
        self.page.on_click = lambda n: self.comes()
        self.go([ON_THE_DOCK, "press ctrl+t", "click 900 400"])
        self.over()
        self.assertEqual(self.lines(), ["carried", "carried", "front"])

    def test_ZC4_a_click_that_brings_nothing_gives_nothing(self):
        """The worst of the faults: the letters went into his half-written sentence."""
        self.go([ON_THE_DOCK], ["press escape"], ['type "abc"'], then=[['type "abc"']])
        self.asked("elsewhere")
        self.assertEqual((self.lines(), self.letters(), self.page.texts[0]), (["carried", "keyboard"], "", "onun yarim cumlesi"))
        self.assertEqual([call for call in self.calls if call[0] == "_ks"], [])

    def test_ZC5_alt_tab_there_and_back(self):
        front = []

        def on_key(name):
            if name == "tab":
                front.append(1)
                self.comes() if len(front) % 2 else self.goes_back()
        self.page.on_key = on_key
        self.go(["press alt+tab"], ["press ctrl+t"], ["press alt+tab"], ["press ctrl+t"], then=[["press ctrl+t"]])
        self.asked("elsewhere")
        self.assertEqual(self.lines(), ["carried"] * 3 + ["keyboard"])

    def test_ZC6_one_yes_for_the_whole_run(self):
        self.page.lively = [(LEFT + 20, TOP + 500, RIGHT - 20, BOTTOM - 20)]
        self.page.on_key = lambda name: name == "t" and self.eye.set(title=f"Başlık {len(self.calls)}")
        again = ["press ctrl+t"]
        self.go(again, then=[again, again], first=1, patience_s=0.5)
        self.peer.scripts = (*self.peer.scripts[:2], self.plays(["wait 100"], again, again), *self.peer.scripts[3:])
        self.asked("elsewhere")
        time.sleep(1)               # the task is parked, and begins anew behind his yes
        self.say(True)
        self.until(lambda: self.lines().count("carried") == 1, label="the first key")
        self.keyboard.his = time.monotonic() + 0.3
        self.over()
        self.assertEqual((self.kinds(), [line for line in self.lines() if line != "acknowledged"]),
                         (["elsewhere"], ["keyboard", "carried", "carried", "carried"]))

    def test_ZC7_the_window_of_the_question_fades_away(self):
        again = ["press ctrl+t"]
        self.go(again, then=[again])
        self.asked("elsewhere")
        self.page.blocks = [(MIDDLE, 90)]
        self.page.draw()
        self.soon(0.4, lambda: (self.page.blocks.clear(), self.page.draw()))
        self.say(True)
        self.over()
        self.assertEqual(self.lines(), ["keyboard", "carried"])

    def test_ZC7_the_window_does_not_come_back(self):
        again = ["press ctrl+t"]
        self.go(again, then=[again])
        self.asked("elsewhere")
        self.comes()
        self.say(True)
        self.over("no", "front")


class TheBar(RealRun):
    def address(self, keys, ends, program):
        browser = Browser(self, ends)
        self.opens(browser, program=program, title="Uçuş" + ends if ends.startswith(" ") else ends)
        self.go(['open "Program"'], [f"press {keys}", 'type "https://a.example/x?y=1"', "press return"])
        self.wait(lambda: self.client.question)
        return browser

    def test_ZC12_an_address_in_the_bar(self):
        for keys in ("ctrl+t", "ctrl+l"):
            for ends, program in ((" - Google Chrome - dxb", "Google Chrome"), (" - Google Chrome (Guest)", "Google Chrome"),
                                  (" — Mozilla Firefox", "Firefox"), ("Mozilla Firefox", "Firefox")):
                with self.subTest(keys=keys, ends=ends):
                    run = TheBar("address")
                    try:
                        run.setUp()
                        browser = run.address(keys, ends, program)
                        self.assertEqual((run.lines(), run.kinds(), browser.bar), (["carried"] * 4, [], "https://a.example/x?y=1"))
                    finally:
                        run.doCleanups()

    def test_an_address_the_browser_completes_by_itself(self):
        """Measured in Chrome: behind the fourth letter the rest stands there already, and the last one changes nothing."""
        browser = Browser(self, " - Google Chrome - dxb")
        browser.completes = "https://a.example/"
        self.opens(browser, program="Google Chrome", title="Uçuş - Google Chrome - dxb")
        self.go(['open "Program"'], ["press ctrl+t", 'type "https://a.example/"', "press return"])
        self.over()
        self.assertEqual((self.lines(), browser.bar), (["carried"] * 4, "https://a.example/"))

    def test_a_new_tab_that_goes_on_drawing_itself(self):
        """Measured in Chrome, once in sixty: something in the tab had changed before the first letter stood in the bar, and was taken for it."""
        browser = Browser(self, " - Google Chrome - dxb")
        self.opens(browser, program="Google Chrome", title="Uçuş - Google Chrome - dxb")
        def on_key(name, before=browser.on_key):
            before(name)
            if name == "h" and browser.bar == "h":
                browser.bar = ""
                browser.still = letters(1300, 900, 6)
                self.soon(0.15, lambda: (setattr(browser, "bar", "h"), browser.draw()))
        browser.on_key = on_key
        self.go(['open "Program"'], ["press ctrl+t", 'type "https://a.example/x"', "press return"])
        self.wait(lambda: self.client.question)
        self.assertEqual((self.lines(), self.kinds(), browser.bar), (["carried"] * 4, [], "https://a.example/x"))

    def test_an_address_behind_a_click_on_the_bar(self):
        """Measured with the real brain: it clicked the bar and typed; the Return was asked as `send`, and left to him."""
        browser = self.show(Browser(self))
        browser.on_click = lambda n: setattr(browser, "in_the_bar", True)
        self.go([f"click {(LEFT + 300) // 2} {(TOP + 62) // 2}", 'type "https://a.example/"', "press return"])
        self.wait(lambda: self.client.question)
        self.assertEqual((self.lines(), self.kinds(), browser.bar), (["carried"] * 3, [], "https://a.example/"))

    def test_an_address_behind_a_click_that_opens_a_tab(self):
        """Measured with the real brain: it clicked the plus beside the tabs."""
        browser = self.show(Browser(self, " - Google Chrome - dxb"))
        def plus(n):
            browser.in_the_bar = True
            self.eye.set(title="New Tab - Google Chrome - dxb")
        browser.on_click = plus
        self.go([f"click {(LEFT + 500) // 2} {(TOP + 20) // 2}", 'type "https://a.example/"', "press return"])
        self.wait(lambda: self.client.question)
        self.assertEqual((self.lines(), self.kinds(), browser.bar), (["carried"] * 3, [], "https://a.example/"))

    def test_a_click_on_the_button_beside_the_bar_is_none(self):
        """Back, or load anew: the icon there changes, and the letters go into the page."""
        page = self.show(Document(self))
        page.on_key = lambda name: name == "e" and page.blocks.append(((LEFT + 90, TOP + 60, LEFT + 110, TOP + 80), 60))
        self.go([f"click {(LEFT + 100) // 2} {(TOP + 62) // 2}", 'type "example.org"', "press return"], then=[["wait 1"]])
        self.wait(lambda: self.client.question or len(self.lines()) > 2)
        self.assertEqual(self.pressed(RETURN), 0, self.lines())

    def test_ZC13_a_page_in_a_window_without_a_bar(self):
        page = Document(self)
        self.eye.set(title="Yazışma")
        self.show(page)
        self.go([CLICK], ["press ctrl+l", 'type "example.org"', "press return"])
        self.assertEqual(self.asked("send")["text"], "example.org")
        self.assertEqual(page.text, "example.org")

    def test_a_tab_behind_the_address_leaves_the_bar(self):
        browser = Browser(self, " - Google Chrome - dxb")
        self.opens(browser, program="Google Chrome", title="Uçuş - Google Chrome - dxb")
        self.go(['open "Program"'], ["press ctrl+l", 'type "https://a.example/"', "press tab", "press return"])
        self.wait(lambda: self.client.question)
        self.assertEqual(self.pressed(RETURN), 1, self.lines())      # the one of `open`


class Shortcuts(RealRun):
    def test_ZC16_in_a_document_of_the_runs_own(self):
        self.opens(Document(self), program="libreoffice-writer", title="Untitled 1 — LibreOffice Writer")
        self.go(['open "Program"'], ["press ctrl+a", "press ctrl+1", "press ctrl+b", "press ctrl+p"])
        self.assertEqual(self.asked("key_unseen")["keys"], ["ctrl", "p"])
        self.assertEqual(self.lines(), ["carried"] * 4)

    def test_ZC16_in_one_of_his(self):
        self.show(Document(self)).text = "onun raporu"
        self.eye.set(program="libreoffice-writer", title="Rapor.odt — LibreOffice Writer")
        select = "press ctrl+a"
        self.go([CLICK, select], then=[[CLICK, select], [select]])
        self.asked("key_unseen")
        self.say(True)
        self.over()
        self.assertEqual((self.lines(), self.kinds()), (["carried", "field", "carried", "carried", "carried"], ["key_unseen"]))


class Opener:
    def __init__(self, does, browser="Google Chrome"):
        self.opened, self._does, self._browser = [], does, browser

    def browser(self, scheme=None):
        return self._browser

    def open(self, address):
        self.opened.append(address)
        self._does()


class Addresses(RealRun):
    def opening(self, does, line='open "https://example.org/"', browser="Google Chrome", then="press ctrl+l"):
        opener = Opener(does, browser)
        self.with_client(opener=opener)
        self.go([line], [then])
        return opener

    def test_ZC17_the_browser_comes(self):
        opener = self.opening(lambda: self.soon(0.3, self.comes))
        self.over()
        self.assertEqual((opener.opened, self.lines(), self.kinds(), self.pressed(RETURN)), (["https://example.org/"], ["carried"] * 2, [], 0))

    def test_ZC17_it_was_in_front(self):
        self.opening(lambda: self.soon(0.3, lambda: self.eye.set(title="Example - Google Chrome")))
        self.over()
        self.assertEqual((self.lines(), self.kinds()), (["carried"] * 2, []))

    def test_ZC17_nothing_comes(self):
        import opening
        from unittest.mock import patch
        self.enterContext(patch.object(opening, "WINDOW_S", 0.5))
        self.opening(lambda: None)
        self.until(lambda: self.lines(), label="the refusal")
        self.assertEqual(self.lines()[0], "result")

    def test_ZC17_a_program_nobody_knows_opens_nothing(self):
        opener = self.opening(self.comes, browser="Lynx")
        self.until(lambda: self.lines(), label="the refusal")
        self.assertEqual((self.lines()[0], opener.opened), ("result", []))

    def test_ZC17_no_other_address(self):
        for line in ('open "file:///x"', 'open "mailto:a@b"', 'open "https://a b"', 'open "/etc"'):
            with self.subTest(line=line):
                run = Addresses("opening")
                try:
                    run.setUp()
                    opener = run.opening(run.comes, line)
                    result = run.future.result(10)
                    self.assertEqual((result.outcome, opener.opened, run.calls), ("error", [], []))
                    self.assertIn("open takes the name of a program or the https:// address of a page", run.lines()[0])
                finally:
                    run.doCleanups()


class X11Programs(RealRun):
    def test_ZC18_called_by_the_x_server(self):
        """Accessibility knows of the frame alone, and calls it by the program that draws it."""
        from types import SimpleNamespace
        import xwindow
        told = SimpleNamespace(in_front=lambda: ("libreoffice-writer", True))
        silent = SimpleNamespace(in_front=lambda: None)
        self.assertEqual(xwindow.whose("mutter-x11-frames", told), ("libreoffice-writer", True))
        self.assertEqual(xwindow.whose("mutter-x11-frames", silent), ("mutter-x11-frames", False))
        self.assertEqual(xwindow.whose("gnome-text-editor", told), ("gnome-text-editor", False))

    def test_ZC18_a_window_of_another_one_is_not_the_runs(self):
        self.opens(Document(self), program="libreoffice-writer", title="Untitled 1 — LibreOffice Writer")
        self.keyboard.name = "LibreOffice Writer"
        self.go(['open "Program"'], ["press ctrl+p"])
        self.assertEqual(self.asked("key_unseen")["program"], "LibreOffice Writer")

    def test_ZC18_no_seat_in_the_window_that_comes_up_by_itself(self):
        self.opens(Document(self), program="libreoffice-writer", title="Untitled 1 — LibreOffice Writer")
        self.go(['open "Program"'], ["wait 600"], ["press ctrl+b"])
        self.until(lambda: self.lines() == ["carried"], label="the window")
        self.comes(Place("w7", W1.size, W1.at), program="gimp", title="GIMP")
        self.wait(lambda: len(self.lines()) > 2)
        self.assertNotIn("carried", self.lines()[1:])


class TheDesktopsOwn(RealRun):
    def test_no_command_line_and_no_question_about_one(self):
        """Measured with the real brain: it pressed alt+f2 for `libreoffice`, and he was asked twice whether to press that."""
        again = ["press alt+f2"]
        self.go(again, then=[again])
        self.over()
        self.assertEqual((self.lines(), self.kinds(), self.pressed(0xFFBF)), (["command_line"] * 2, [], 0))
        self.assertIn('Write open "<the program>"', self.texts_told()[1])

    def test_a_menu_of_its_own_can_be_closed(self):
        self.eye.set(front="", holder="?w1", place="w1", program="", menu=True)
        self.go(["press escape"])
        self.over()
        self.assertEqual((self.lines(), self.pressed(ESCAPE)), (["carried"], 1))


class ATip(RealRun):
    TIP = Place("tip", (700, 400), (1300, 500))

    def closes(self, line, belongs):
        self.opens(Document(self), window=self.TIP if belongs else W9, program="libreoffice-writer", title="Tip of the Day", belongs=belongs)
        self.go(['open "Program"'], [line])
        self.wait(lambda: len(self.lines()) > 1)
        return self.lines()[1]

    def test_ZC21_the_tip_that_came_with_the_window(self):
        for line in ("press alt+f4", "click 985 260"):
            for belongs in (True, False):
                with self.subTest(line=line, belongs=belongs):
                    run = ATip("closes")
                    try:
                        run.setUp()
                        corner = line if belongs or "click" not in line else f"click {(RIGHT - 30) // 2} {(TOP + 20) // 2}"
                        self.assertEqual(run.closes(corner, belongs), "carried" if belongs else "window")
                    finally:
                        run.doCleanups()


if __name__ == "__main__":
    unittest.main()
