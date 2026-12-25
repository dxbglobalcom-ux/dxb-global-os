"""ZA13 to ZA18 of DIRECT.md: what a key or a click does at its place, and what is asked before it."""
from pathlib import Path
import sys
import time

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from direct_bench import CLICK, DirectRun, Field, Named
from harness import Isolated, NoDesktop

with NoDesktop():
    from asking import Dialog
    from lines import parse
    from seat import Seat
    import target

RETURN = 0xFF0D


class Keys(DirectRun):
    def returns(self, *before, **state):
        """What a Return is asked as, behind a click and a text; `None`: it is not."""
        self.eye.set(**state)
        self.go([CLICK, *before, "press return"], [])
        self.until(lambda: self.client.question or self.future.done(), label="a question or the end")
        kind = self.events("question")[0]["about"]["kind"] if self.events("question") else None
        if kind:
            self.say(False)
        self.assertEqual(self.pressed(RETURN), 0 if kind else 1, self.lines())
        return kind

    def test_ZA13_the_editor(self):
        self.keyboard.told = Field("f", "text", "", "")
        self.assertIsNone(self.returns(program="gnome-text-editor"))

    def test_ZA13_files_on_a_file(self):
        self.keyboard.told = Field("f", "table cell", "a.txt", None)
        self.assertIsNone(self.returns(program="org.gnome.Nautilus"))

    def test_ZA13_a_new_folders_name(self):
        self.keyboard.told = Field("f", "text", "Folder Name", "")
        self.dialog = Dialog("New Folder", ("Cancel", "Create"), None)
        self.assertIsNone(self.returns(program="org.gnome.Nautilus"))

    def test_ZA13_the_calculator(self):
        self.assertIsNone(self.returns(program="gnome-calculator"))

    def test_ZA13_a_page_the_code_editor_the_settings(self):
        for program in ("Google Chrome", "code", "gnome-control-center"):
            with self.subTest(program=program):
                run = Keys("test_ZA13_the_editor")
                try:
                    run.setUp()
                    self.assertEqual(run.returns('type "ab"', program=program), "send")
                finally:
                    run.doCleanups()

    def test_ZA13_a_terminal(self):
        self.keyboard.told = lambda: Field("f", "terminal", "", None)
        self.page.read = lambda picture, box, page=False: "dxb:~$ " + self.page.texts[0]
        self.assertEqual(self.returns('type "ls"', program="ptyxis"), "runs")

    def address(self, *between, opens=True):
        self.page.on_key = lambda key: key == "t" and "ctrl" in self.page.down and opens and self.eye.set(title="New Tab")
        return self.returns("press ctrl+t", *between)

    def test_ZA13_an_address_in_a_new_tab(self):
        self.assertIsNone(self.address('type "example.com"'))

    def test_ZA13_an_address_after_a_click_between(self):
        self.assertEqual(self.address('type "ab"', CLICK), "send")

    def test_ZA13_an_address_where_no_tab_opened(self):
        self.assertEqual(self.address('type "example.com"', opens=False), "send")

    def test_ZA13_an_address_behind_ctrl_l(self):
        self.assertEqual(self.returns("press ctrl+l", 'type "example.com"'), "send")

    def test_ZA14_other_keys_in_a_page(self):
        for keys, kind in (("space", "key_unseen"), ("alt+s", "key_unseen"), ("f5", "key_unseen"), ("ctrl+c", None),
                           ("ctrl+shift+end", None), ("ctrl+return", "send")):
            with self.subTest(keys=keys):
                run = Keys("test_ZA13_the_editor")
                try:
                    run.setUp()
                    run.go([CLICK, 'type "ab"', f"press {keys}"])
                    run.until(lambda: run.client.question or run.future.done(), label="a question or the end")
                    asked = [event["about"]["kind"] for event in run.events("question")]
                    self.assertEqual(asked, [kind] if kind else [], run.lines())
                finally:
                    run.doCleanups()

    def test_ZA15_every_return_in_a_text_is_asked_by_itself(self):
        self.page.on_key = lambda key: key == "return" and self.page.texts.__setitem__(0, "")
        self.go([CLICK, r'type "ilk\nikinci\n"'])
        self.assertEqual(self.asked("send")["text"], "ilk")
        self.assertEqual((self.letters(), self.pressed(RETURN)), ("ilk", 0))
        self.say(True)
        self.assertEqual(self.asked("send", 2)["text"], "ikinci")
        self.assertEqual((self.letters(), self.pressed(RETURN)), ("ilkikinci", 1))
        self.say(False, 2)
        self.over("no", "no")
        self.assertEqual(self.pressed(RETURN), 1)

    def test_ZA15_in_the_editor_nothing_is_asked(self):
        self.eye.set(program="gnome-text-editor")
        self.keyboard.told = lambda: Field("f", "text", "", self.page.texts[0])
        self.go([CLICK, r'type "ilk\nikinci\n"'])
        self.over()
        self.assertEqual((self.letters(), self.pressed(RETURN)), ("ilkikinci", 2))

    def test_ZA15_a_tab_that_lands_on_a_button(self):
        self.page.tab = "button"
        self.go([CLICK, r'type "a\tbcd"'])
        self.over()
        self.assertEqual((self.letters(), self.lines()[-1]), ("ab", "no_ink"))


class Does(Isolated):
    def test_ZA13_a_return_in_the_file_window(self):
        """Saving under a free name, and opening for the text editor alone: a browser may send a file at once."""
        seat, step = Seat(), parse("press return")
        def does(saving, dialog=None):
            return target.does(step, target.FILES, Field("f", "text", "", ""), dialog, "Save", seat, saving=saving)
        self.assertEqual((does(True), does(False)), ("saves", None))
        seat.programs.add(target.EDITOR)
        self.assertEqual(does(False), "chooses")
        self.assertIsNone(does(True, Dialog("Replace?", ("Cancel", "Replace"), None)))


class Sending(DirectRun):
    def test_ZA16_a_draft_stood_there(self):
        self.page.texts[0] = "eski "
        self.go([CLICK, 'type "yarin"', "press return"])
        end = self.over("left")
        self.assertEqual((end["exit_code"], self.pressed(RETURN), end["questions"]), (2, 0, 0))

    def test_ZA16_the_run_has_typed_nothing(self):
        self.go([CLICK, "press return"], then=[[CLICK, "press return"]])
        self.over("left", "key")
        self.assertIn("Return was not pressed, it could have sent something: click instead.", self.texts_told()[1])
        self.assertEqual((self.lines(), self.pressed(RETURN)), (["carried", "send", "carried"], 0))

    def test_ZA16_the_whole_text_is_shown_and_sent(self):
        self.go([CLICK, 'type "yarin geliyorum"', "press return"])
        about = self.asked("send")
        self.assertEqual((about["text"], about["title"], about["keys"]), ("yarin geliyorum", "Uçuş - Google Chrome", ["return"]))
        picture = Path(about["picture"])
        self.assertEqual(picture.stat().st_mode & 0o777, 0o600)
        self.say(True)
        self.over()
        self.assertEqual((self.pressed(RETURN), picture.exists()), (1, False))

    def test_ZA16_another_name_above_it_spends_the_yes(self):
        self.go([CLICK, 'type "yarin"', "press return"])
        self.asked("send")
        self.page.blocks = [((1000 + 40 * n, 100, 1007 + 40 * n, 115), 0) for n in range(12)]
        self.page.draw()
        self.say(True)
        self.over()
        self.assertEqual((self.lines()[-1], self.pressed(RETURN)), ("question", 0))

    def test_ZA16_a_long_text(self):
        text = " ".join(f"kelime{n}" for n in range(90))
        self.page.row = 100     # nine rows, read from the picture's box alone
        self.go([CLICK, f'type "{text}"', "press return"])
        self.assertEqual(self.asked("send")["text"], text)
        self.say(False)
        self.over("no", "no")


class Clicks(DirectRun):
    def clicked(self, written, page="Uçuş formu", approve=("return", "unnamed")):
        """What a click on these words is asked as."""
        self.namer.default = Named(None, written)
        self.page.words = page
        self.go(["click 700 600"], approve=approve)
        self.until(lambda: self.client.question or self.future.done(), label="a question or the end")
        return self.events("question")[0]["about"]["kind"] if self.events("question") else self.lines()[0]

    def every(self, *rows):
        for written, page, kind in rows:
            with self.subTest(written=written, page=page):
                run = Clicks("every")
                try:
                    run.setUp()
                    self.assertEqual(run.clicked(written, page), kind)
                finally:
                    run.doCleanups()

    def test_ZA17_devam(self):
        far = lambda box: "Giriş yap" if box[2] - box[0] > 700 else "Uçuş"
        self.every(("Devam", "Kart numarası", "pays"), ("Devam", "Şifre", "signs_in"), ("Devam", far, "carried"),
                   ("Devam", "Giriş yap", "signs_in"), (None, "Pasaport Gönder", "carried"), (None, "Kart numarası", "pays"),
                   ("Hava durumu", "Kart numarası", "carried"))

    def test_ZA17_a_page_that_is_not_read_in_time(self):
        self.every(("Devam", lambda box: time.sleep(4) or "x", "page_unread"))

    def test_ZA17_words_that_say_it_themselves(self):
        self.every(("Sign in", "", "signs_in"), ("Çöpü Boşalt", "", "risk_name"))

    def test_ZA17_an_order_pays(self):
        self.every(("Sipariş ver", "", "pays"))

    def test_ZA18_what_would_be_deleted(self):
        for files, keys, forever in ((("a.txt",), "delete", False), (tuple("abcd"), "delete", False), (None, "delete", False),
                                     (("a.txt",), "shift+delete", True)):
            with self.subTest(files=files):
                run = Clicks("every")
                try:
                    run.setUp()
                    run.keyboard.files = files
                    run.go([CLICK, f"press {keys}"])
                    about = run.asked("delete")
                    self.assertEqual((about["selected"], about["forever"]), (files and list(files), forever))
                finally:
                    run.doCleanups()

    def test_ZA18_another_selection_spends_the_yes(self):
        self.keyboard.files = ("a.txt",)
        self.go([CLICK, "press delete"])
        self.asked("delete")
        self.keyboard.files = ("b.txt",)
        self.say(True)
        self.over()
        self.assertEqual((self.lines()[-1], self.pressed(0xFFFF)), ("question", 0))
