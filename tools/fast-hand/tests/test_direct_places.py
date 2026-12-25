"""After the audit, A3 to A6 and B3 to B6: a step goes only to the very field, file, folder and place it was meant for, as it is at the
moment of its last press."""
from pathlib import Path
import sys
import threading
import time

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from direct_bench import CLICK, SIGN, W1, W2, DirectRun, Field, Found, Named, Place, at
from finishing_bench import Front
from harness import Isolated, NoDesktop

with NoDesktop():
    import ink

RETURN, CTRL, DELETE, SPACE, V = 0xFF0D, 0xFFE3, 0xFFFF, 0x20, 0x76


class Deletion(DirectRun):
    """A3."""

    def test_A3_for_ever_and_nobody_can_tell_of_what(self):
        self.go([CLICK, "press shift+delete"], then=[["press shift+delete"]])
        self.over("left", "selection")
        self.assertEqual((self.pressed(DELETE), self.events("question"), self.lines()), (0, [], ["carried", "selection"]))
        self.assertIn("Nothing was removed: what is selected cannot be read", self.texts_told()[1])

    def test_A3_the_question_has_the_folder_beside_the_name(self):
        self.keyboard.files, self.keyboard.place = ("Teklif.pdf",), Path("/home/dxb/Belgeler")
        self.go([CLICK, "press delete"])
        about = self.asked("delete")
        self.assertEqual((about["selected"], about["file"]), (["Teklif.pdf"], "/home/dxb/Belgeler"))

    def test_A3_another_folder_spends_the_yes(self):
        self.keyboard.files, self.keyboard.place = ("Teklif.pdf",), Path("/home/dxb/Belgeler")
        self.go([CLICK, "press delete"])
        self.asked("delete")
        self.keyboard.place = Path("/home/dxb/Arsiv")
        self.say(True)
        self.over()
        self.assertEqual((self.lines()[-1], self.pressed(DELETE)), ("question", 0))


class TheField(DirectRun):
    """A4: the right to type is the field's."""

    def goes_to_a_button_behind(self, letters, told=False):
        """The page moves the keyboard to a button of the same window behind so many letters."""
        if told:
            self.keyboard.told = lambda: (Field("f0", "text", "", self.page.texts[0]) if self.page.focus == 0
                                          else Field("b", "button", "Sil", None))
        typed = []
        def on_key(key):
            typed.append(key)
            if len(typed) == letters:
                self.page.focus = "button"
        self.page.on_key = on_key

    def test_A4_a_blank_does_not_press_the_button_the_page_went_to(self):
        for told in (False, True):
            with self.subTest(told=told):
                run = TheField("goes_to_a_button_behind")
                try:
                    run.setUp()
                    run.goes_to_a_button_behind(3, told)
                    run.go([CLICK, 'type "abcd ef"'])
                    run.over()
                    self.assertEqual((run.pressed(SPACE), run.lines()[-1]), (0, "keyboard" if told else "no_ink"))
                finally:
                    run.doCleanups()

    def test_A4_where_the_field_is_named_not_one_letter_goes_elsewhere(self):
        self.goes_to_a_button_behind(2, told=True)
        self.go([CLICK, 'type "abcdef"'])
        self.over()
        self.assertEqual(self.letters(), "ab")

    def test_A4_nothing_is_pasted_before_the_first_letter_stands(self):
        self.page.tab = "button"
        for text, typed in (("Türkiye", "aT"), ("x" * 120, "ax")):
            with self.subTest(text=text[:9]):
                run = TheField("goes_to_a_button_behind")
                try:
                    run.setUp()
                    run.page.tab = "button"
                    run.go([CLICK, 'type "a"', "press tab", f'type "{text}"'])
                    run.over()
                    self.assertEqual((run.letters(), run.pressed(V), run.lines()[-1]), (typed, 0, "no_ink"))
                finally:
                    run.doCleanups()

    def test_A4_keys_that_change_a_text_wait_for_the_runs_own_ink(self):
        """In the chat box of an editor that tells nothing of its inside."""
        for keys in ("ctrl+x", "ctrl+a", "backspace", "ctrl+z"):
            with self.subTest(keys=keys):
                run = TheField("goes_to_a_button_behind")
                try:
                    run.setUp()
                    run.eye.set(program="code")
                    run.page.texts[0] = "onun taslagi"
                    run.go([CLICK, f"press {keys}"], then=[[CLICK, f"press {keys}"]])
                    self.assertEqual(run.asked("key_unseen")["keys"], keys.split("+"))
                    self.assertEqual((run.lines(), run.pressed(CTRL)), (["carried", "field", "carried"], 0))
                    self.assertIn("three times (click X Y x3)", run.texts_told()[1])
                finally:
                    run.doCleanups()

    def test_A4_behind_its_own_ink_they_go(self):
        self.go([CLICK, 'type "ab"', "press backspace"], [CLICK, "press ctrl+a", 'type "c"'])
        self.over()
        self.assertEqual(self.lines(), ["carried"] * 6)

    def test_A4_the_field_has_changed_between_two_lines(self):
        self.keyboard.told = lambda: Field(f"f{self.page.focus}", "text", "", self.page.texts[self.page.focus or 0])
        self.page.texts[1] = "eski"
        self.before_line("wait 300", lambda: (setattr(self.page, "focus", 1), self.page.draw()))
        self.go([CLICK], ["wait 300"], ['type "ab"'], direct=False)
        self.until(lambda: len(self.lines()) > 2, label="the refusal")
        self.assertEqual((self.lines()[-1], self.letters()), ("keyboard", ""))

    def test_B9_only_the_address_box_of_files_may_be_written_over(self):
        for part, goes in (("location_entry", True), ("", False)):
            with self.subTest(part=part):
                run = TheField("goes_to_a_button_behind")
                try:
                    run.setUp()
                    run.eye.set(program="org.gnome.Nautilus")
                    run.with_client(search=lambda: Found(("Files",), True))
                    run.page.focus = 0
                    run.page.texts[0] = "eski"
                    run.keyboard.told = lambda: Field("f", "text", "", run.page.texts[0], part)
                    def on_key(key):
                        if key == "super":
                            run.eye.set(overview=True)
                        elif key == "return":
                            run.eye.set(overview=False, holder="w9", place="w9", front="files", windows=(W2, Place("w9", W1.size, W1.at)))
                    run.page.on_key = on_key
                    run.go(['open "Files"'], ['type "ab"'], direct=False)
                    run.until(lambda: len(run.lines()) > 1, label="the text")
                    self.assertEqual(run.lines()[-1], "carried" if goes else "keyboard")
                finally:
                    run.doCleanups()


class LastKeys(DirectRun):
    """A5."""

    def test_A5_a_name_in_another_folder_than_the_run_has_led_to(self):
        """The hand has led the window to one folder, and he has gone to another one with the same name in the box."""
        front = Front(saves=True)
        self.op.after = lambda call: front.key(call)
        self.dialog = None
        self.eye.set(program="org.gnome.Nautilus")
        (self.home / "bir").mkdir()
        (self.home / "iki").mkdir()
        self.file_window = property(lambda run: front.file_window())
        self.front = lambda: front
        self.keyboard.told = Field("n", "text", "", "")
        self.keyboard.has_it = lambda id: True
        def goes_elsewhere():
            front.places = ("Ubuntu", *str(self.home / "iki").split("/")[1:])
        self.before_line("wait 300", goes_elsewhere)
        self.go([CLICK, f'type "{self.home}/bir/not.txt"'], ["wait 300"], ["press return"], then=[["press return"]])
        self.over("left", "save", timeout=20)
        self.assertEqual(front.name, "not.txt")
        self.assertEqual([call for call in self.calls if call == ("_ks", RETURN, True)][1:], [])

    def test_A5_the_address_box_holds_another_path_than_was_typed(self):
        import filewindow
        import asyncio
        pressed = []
        async def hand(step, field):
            pressed.append(step.raw)
        window = filewindow.FileWindow(saves=False, name=None, typing="place", places=(), ready=True, address="/tmp/baska")
        self.enterContext(__import__("unittest.mock").mock.patch.object(filewindow, "SHOWN_S", 0.2))
        with self.assertRaises(filewindow.Lost):
            asyncio.run(filewindow.fill_in(Path("/tmp"), None, look=lambda: window, edit_name=None, hand=hand))
        self.assertNotIn("press return", pressed)

    def test_A5_but_the_stroke_the_window_adds_to_a_folder_is_none(self):
        """Measured in GNOME's own: it writes `/tmp/` where `/tmp` was typed."""
        import asyncio
        import filewindow
        pressed = []
        async def hand(step, field):
            pressed.append(step.raw)
        def look():
            gone = "press return" in pressed
            return filewindow.FileWindow(saves=False, name=None, typing=None if gone else "place", places=("Ubuntu", "tmp"), ready=True,
                                         address=None if gone else "/tmp/")
        asyncio.run(filewindow.fill_in(Path("/tmp"), None, look=look, edit_name=None, hand=hand))
        self.assertIn("press return", pressed)

    def browser_asks_for_a_file(self):
        front = Front(saves=False, typing=None)
        self.op.after = lambda call: (front.key(call), setattr(self, "pointed", call) if call[0] == "move" else None)
        self.front = lambda: front
        self.eye.set(program="org.gnome.Nautilus", title="Open File")
        self.keyboard.lies = lambda x, y: "text" if y < 300 else None
        self.file = self.home / "teklif.txt"
        self.file.write_text("x")
        return front

    def test_A5_a_file_for_a_browser_is_not_chosen_by_the_hands_own_return(self):
        front = self.browser_asks_for_a_file()
        self.go([CLICK, f'type "{self.file}"'])
        self.over(timeout=20)
        self.assertEqual((self.lines()[-1], front.place), ("carried", str(self.home)))

    def test_A5_and_the_click_that_chooses_it_is_asked(self):
        for line in ("click 700 600", "double 700 600"):
            with self.subTest(line=line):
                run = LastKeys("browser_asks_for_a_file")
                try:
                    run.setUp()
                    run.browser_asks_for_a_file()
                    run.namer.default = Named(None, "Open")
                    run.go([line])
                    self.assertEqual(run.asked("risk_name")["name"], "Open")
                finally:
                    run.doCleanups()

    def test_A5_a_new_tab_that_was_there_before(self):
        """The title was that of an empty tab already, and the page swallows ctrl+t."""
        for opens in (False, True):
            with self.subTest(opens=opens):
                run = LastKeys("browser_asks_for_a_file")
                try:
                    run.setUp()
                    run.eye.set(title="New Tab - Google Chrome")
                    def on_key(key):
                        if key == "t" and opens:
                            run.page.blocks = [((1000, 50, 1080, 70), 90), ((1200, 50, 1280, 70), 90)]
                    run.page.on_key = on_key
                    run.go([CLICK, "press ctrl+t", 'type "example.com"', "press return"])
                    run.until(lambda: run.client.question or run.future.done(), label="a question or the end")
                    self.assertEqual(run.pressed(RETURN), int(opens), run.lines())
                finally:
                    run.doCleanups()

    def test_A5_the_search_loses_the_keyboard_before_the_return_of_open(self):
        self.with_client(search=lambda: self.found())
        def found():
            self.eye.set(searching=False)      # a menu of the shell has taken it behind the first look at the result
            return Found(("Files",), True)
        self.found = found
        self.page.on_key = lambda key: key == "super" and self.eye.set(overview=not self.eye.current.overview)
        self.go(['open "Files"'])
        self.over()
        self.assertEqual((self.pressed(RETURN), self.lines()), (0, ["result"]))


class AfterAYes(DirectRun):
    """A6."""

    def test_A6_another_window_over_the_point(self):
        self.namer.default = Named(None, "Sil")
        self.go(["click 700 600"])
        self.asked("risk_name")
        self.eye.set(windows=(W2, W1, Place("w3", (300, 300), (1300, 1100))))
        self.say(True)
        self.over()
        self.assertEqual((self.lines(), self.calls.count(("button", "left", True))), (["under"], 0))

    def test_A6_what_our_own_sign_covered_was_seen_before_he_is_asked(self):
        """The sign stands over a part of the window, not over the place of the click."""
        self.namer.default = Named(None, "Sil")
        sign = Place("s", (300, 80), (1700, 60), SIGN)
        self.eye.set(windows=(W2, W1, sign))
        self.go(["click 700 600"])
        [cleared] = self.until(lambda: self.events("clear"), label="clear")
        self.assertEqual((cleared["box"], self.events("question")), ([880, 40, 2560, 1440], []))
        self.eye.set(windows=(W2, W1))
        self.asked("risk_name")
        self.page.blocks = [((1720 + 40 * n, 70, 1727 + 40 * n, 85), 0) for n in range(6)] + [((1720 + 40 * n, 95, 1727 + 40 * n, 110), 0) for n in range(6)]
        self.page.draw()
        self.say(True)
        self.over()
        self.assertEqual((self.lines(), self.calls.count(("button", "left", True))), (["question"], 0))

    def test_A6_the_sign_comes_back_behind_the_step(self):
        self.namer.default = Named(None, "Sil")
        self.eye.set(windows=(W2, W1, Place("s", (300, 80), (1700, 60), SIGN)))
        self.go(["click 700 600"])
        self.until(lambda: self.events("clear"), label="clear")
        self.eye.set(windows=(W2, W1))
        self.asked("risk_name")
        self.say(True)
        self.over()
        self.assertEqual([event["box"] for event in self.events("clear")], [[880, 40, 2560, 1440], None])

    def second_press(self, change):
        self.page.on_click = lambda n: (change(), self.page.draw())
        self.go(["double 700 600"])
        self.over()
        return self.lines(), self.calls.count(("button", "left", True))

    def test_A6_the_first_press_brings_a_button_under_the_pointer(self):
        def button():
            self.page.blocks = [((1360, 1180, 1440, 1220), 230)] + [((1370 + 12 * n, 1192, 1377 + 12 * n, 1207), 0) for n in range(5)]
        self.assertEqual(self.second_press(button), (["place"], 1))

    def test_A6_a_row_that_is_only_shaded_gets_the_second_press(self):
        letters = [((1370 + 12 * n, 1192, 1377 + 12 * n, 1207), 0) for n in range(5)]
        self.page.blocks = letters
        self.page.draw()
        self.assertEqual(self.second_press(lambda: setattr(self.page, "blocks", [((1300, 1170, 1500, 1230), 225), *letters])), (["carried"], 2))


class Evidence(DirectRun):
    """B5."""

    def pictures(self, *blocks):
        shown = []
        for some in blocks:
            self.page.blocks = some
            self.page.blinks, self.page.focus = False, None
            self.page.draw()
            shown.append(self.eye.current.picture)
        return shown

    def test_B5_a_change_far_away_is_no_other_field(self):
        mark = (1100, 200, 1120, 240)
        before, now = self.pictures([((1110, 208, 1111, 231), 0)], [((2000, 900, 2012, 903), 90)])
        self.assertFalse(ink.left(before, now, mark))
        before, now = self.pictures([((1110, 208, 1111, 231), 0)], [((2000, 900, 2001, 923), 0)])
        self.assertTrue(ink.left(before, now, mark))

    def test_B5_the_outline_that_goes_is_not_the_place_the_keyboard_went_to(self):
        """Measured in Chrome: the old field loses its outline some hundredths before the new one shows a mark."""
        def ring(grey):
            return [((968, 200, 1447, 203), grey), ((968, 256, 1447, 259), grey), ((968, 200, 971, 259), grey), ((1444, 200, 1447, 259), grey)]
        old = [*ring(90), ((1110, 208, 1111, 231), 0)]
        mark = (1100, 200, 1120, 240)
        before, only_gone, there = self.pictures(old, ring(200), [*ring(200), ((1480, 210, 1482, 250), 90), ((1496, 216, 1497, 243), 0)])
        self.assertFalse(ink.left(before, only_gone, mark))
        self.assertTrue(ink.left(before, there, mark))
        self.assertTrue(all(box[0] >= 1476 for box in ink.fields(before, there, but=mark)))

    def test_B5_a_letter_far_away_is_not_the_first_letter(self):
        """The click has put the keyboard nowhere, and a line of the page goes on by itself."""
        self.page.on_click = lambda n: setattr(self.page, "focus", None)
        self.page.on_key = lambda key: setattr(self.page, "blocks", [((1000, 900, 1040, 915), 0)])
        self.go([CLICK, 'type "ab"'])
        self.over()
        self.assertEqual((self.lines()[-1], self.letters()), ("no_ink", "a"))

    def copied_twice(self, second):
        def on_key(key):
            if key == "c" and "ctrl" in self.page.down:
                self.clip.copies += 1
                threading.Timer(second, lambda: setattr(self.clip, "copies", self.clip.copies + 1)).start()
        self.page.on_key = on_key

    def test_B5_somebody_else_has_copied_behind_the_runs_ctrl_c(self):
        self.copied_twice(0.05)
        self.go([CLICK, "press ctrl+c", "wait 200", "press ctrl+v"])
        self.over()
        self.assertEqual((self.lines()[-1], self.pressed(V)), ("clipboard", 0))

    def test_B5_the_clipboard_changes_between_ctrl_and_v(self):
        self.page.on_key = lambda key: (
            key == "c" and "ctrl" in self.page.down and setattr(self.clip, "copies", 1)
            or key == "ctrl" and self.clip.copies == 1 and setattr(self.clip, "copies", 2))
        self.go([CLICK, "press ctrl+c", "press ctrl+v"])
        self.over()
        self.assertEqual((self.lines()[-1], self.pressed(V)), ("clipboard", 0))


class OneDeadline(DirectRun):
    def test_B6_a_reading_uses_up_the_time_of_the_line(self):
        self.namer.default = Named(None, "Devam")
        read = []
        def words(box):
            time.sleep(0 if not read else .6 if box[2] - box[0] < 1000 else 1.2)     # what stands around the click, or the page
            read.append(box)
            return "Uçuş"
        self.page.words = words
        self.before_line("wait 250", lambda: (setattr(self.page, "blocks", [((1000, 700, 1500, 1000), 90)]), self.page.draw()))
        self.go(["wait 300"], ["wait 300"], ["wait 250"], ["click 700 600"], answer_within_s=3.45, look_age_s=0.5)
        self.over(timeout=20)
        self.assertEqual((self.lines()[-1], self.calls), ("time", []))


class Pieces(Isolated):
    def test_A4_what_goes_by_letters(self):
        from hand import goes_by_letters
        self.assertEqual([goes_by_letters(text) for text in ("a b", "ş", "x" * 101)], [True, False, False])
