"""T1 to T3 and T5: in windows of normal size the hand goes on over what its own steps have changed, and he is asked once, for the act
itself."""
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from direct_bench import CLICK, W2, DirectRun, Field, Named, Place
from direct_windows import WINDOW, Editor, Files, SmallRun, frame
from finishing_bench import Front
from harness import NoDesktop, decode

with NoDesktop():
    from asking import Dialog
    import telling

RETURN, DELETE = 0xFF0D, 0xFFFF
NOTE = "Merhaba, bu bir denemedir."


class OwnDoing(SmallRun):
    """T1."""

    def test_T1_a_note_whose_title_follows_the_text(self):
        self.stand(Editor, "gnome-text-editor")
        self.go([f"click {frame(300, 300)}", f'type "{NOTE}"', "press ctrl+s"])
        self.over()
        self.assertEqual((self.lines(), self.page.text), (["carried"] * 3, NOTE))

    def test_T1_foreign_news_in_the_middle_of_it_stop_no_text(self):
        self.stand(Editor, "gnome-text-editor")
        self.news_beside("d")
        self.go([f"click {frame(300, 300)}", f'type "{NOTE}"'])
        self.over()
        self.assertEqual((self.lines()[-1], self.page.text), ("carried", NOTE))

    def test_T1_foreign_news_with_the_last_letter_stop_a_click_there_and_no_key(self):
        self.stand(Editor, "gnome-text-editor")
        self.news_beside(".")
        self.go([f"click {frame(300, 300)}", f'type "{NOTE}"', "press ctrl+s", f"click {frame(350, 330)}"])
        self.over()
        self.assertEqual(self.lines(), ["carried"] * 3 + ["picture"])

    def test_T1_a_path_whose_first_letter_opens_a_list(self):
        self.stand(Files, "org.gnome.Nautilus")
        self.go([f"click {frame(500, 400)}", "press ctrl+l", 'type "/home/dxb/dxb-bench"', "press return"])
        self.over()
        self.assertEqual((self.lines(), self.page.text), (["carried"] * 4, "/home/dxb/dxb-bench"))

    def test_T1_foreign_news_beside_the_list(self):
        self.stand(Files, "org.gnome.Nautilus")
        self.news_beside("m")
        self.go([f"click {frame(500, 400)}", "press ctrl+l", 'type "/home/dxb/dxb-bench"'])
        self.over()
        self.assertEqual((self.lines()[-1], self.page.text), ("carried", "/home/dxb/dxb-bench"))

    def test_T1_and_T2_a_deletion_is_one_click_one_key_one_question(self):
        self.stand(Files, "org.gnome.Nautilus")
        self.keyboard.files, self.keyboard.place = ("sil-beni.txt",), Path("/home/dxb/dxb-bench")
        self.go([f"click {frame(450, 130)}", "press delete"], request="dxb-bench içindeki sil-beni.txt dosyasını sil.")
        self.assertEqual(self.asked("delete")["selected"], ["sil-beni.txt"])
        self.say(True)
        self.over()
        self.assertEqual((self.lines(), len(self.events("question")), self.pressed(DELETE)), (["carried"] * 2, 1, 1))

    def test_T1_a_hint_that_goes_away_at_a_key(self):
        """It stood under the pointer when the brain looked."""
        self.stand(Files, "org.gnome.Nautilus")
        hint = (WINDOW.at[0] + 20, WINDOW.at[1] + 90, WINDOW.at[0] + 220, WINDOW.at[1] + 170)
        self.page.blocks = [(hint, 40)]
        self.page.draw()
        self.eye.set(windows=(W2, WINDOW, Place("hint", (200, 80), hint[:2])))
        self.page.on_key = lambda name: name == "l" and self.page.blocks.clear()
        self.go([f"click {frame(500, 400)}", "press ctrl+l", 'type "/home"'])
        self.over()
        self.assertEqual(self.lines(), ["carried"] * 3)

    def test_T1_a_row_that_is_shaded_late(self):
        """The program shows what is selected only after the step has been taken for done."""
        self.stand(Files, "org.gnome.Nautilus").late = 0.25
        self.keyboard.files = ("sil-beni.txt",)
        self.go([f"click {frame(450, 130)}", "wait 300", "press delete"])
        self.asked("delete")

    def test_T1_a_line_that_is_refused_again_and_again_ends_the_run(self):
        """Other lines go through between: only this one never does."""
        self.stand(Editor, "gnome-text-editor")
        self.page.on_key = lambda name: (self.page.blocks.append(((1800, 800, 1999, 979), 90 + 20 * len(self.page.blocks))),
                                         setattr(self.page, "text", ""))
        self.go(*[[f"click {frame(300, 300)}", 'type "abc"']] * 6, stale_limit=4)
        self.over("error", "restless")
        self.assertEqual(self.lines(), ["carried", "no_ink"] * 4)


class Questions(SmallRun):
    """T2."""

    def test_T2_the_brains_doubt_about_a_row_is_not_asked(self):
        self.stand(Files, "org.gnome.Nautilus")
        self.go([{"line": f"click {frame(450, 130)}", "ask": "risk 0.90 >= 0.6"}], request="sil-beni.txt dosyasını sil")
        self.over()
        self.assertEqual((self.lines(), self.events("question")), (["carried"], []))

    def test_T2_a_second_press_on_a_row_is_no_selection(self):
        self.stand(Files, "org.gnome.Nautilus")
        self.go([f"double {frame(450, 130)}"], request="sil-beni.txt dosyasını sil")
        self.asked("unnamed")

    def test_T2_nor_is_a_menu_that_lies_over_the_row(self):
        self.stand(Files, "org.gnome.Nautilus")
        menu = Place("menu", (290, 410), (WINDOW.at[0] + 400, WINDOW.at[1] + 90))
        self.eye.set(windows=(W2, WINDOW, menu))
        self.go([f"click {frame(450, 130)}"], request="sil-beni.txt dosyasını sil")
        self.asked("unnamed")

    def test_T2_in_a_page_an_empty_place_is_asked_as_ever(self):
        self.go(["click 700 600"], request="merhaba yaz ve gonder")
        self.asked("unnamed")

    def test_T2_a_new_folder_in_the_files_window_he_looks_at(self):
        self.stand(Files, "org.gnome.Nautilus")
        self.go(["press ctrl+shift+n"], request="burada Deneme adinda bir klasor olustur")
        self.over()
        self.assertEqual((self.lines(), self.events("question")), (["carried"], []))

    def test_T2_and_no_letter_goes_there(self):
        self.stand(Files, "org.gnome.Nautilus")
        self.page.address, self.page.text = True, "onun yolu"
        self.go(['type "ab"'], then=[['type "ab"']])
        self.asked("elsewhere")
        self.assertEqual(self.letters(), "")


class SaveOver(DirectRun):
    """T3."""

    def setUp(self):
        super().setUp()
        self.file = self.home / "not.txt"
        self.file.write_text("eski")
        self.window = Front(saves=True)
        self.window.dialog = lambda: self.dialog
        self.window.focused = lambda: None
        self.op.after = self.key
        self.eye.set(program="org.gnome.Nautilus", title="Save a File")
        self.keyboard.told, self.keyboard.has_it = Field("n", "text", "", ""), lambda id: True
        self.keyboard.lies = lambda x, y: "text" if y < 300 else None
        self.namer.points[(1400, 1200)] = Named(None, "Replace", "Replace")
        self.replaced = 0

    def front(self):
        return self.window

    def key(self, call):
        saving = self.window.typing == "name" and self.window.name == "not.txt"
        self.window.key(call)
        if call == ("_ks", RETURN, True) and saving:
            self.dialog = Dialog("Replace When Saving?", ("Replace", "Cancel"), "Cancel")
            self.window.asks = True
        elif call == ("button", "left", True) and self.dialog and self.hand.pointer == (1400, 1200):
            self.dialog, self.window.asks = None, False
            self.file.write_text("yeni")

    def ask_once(self, more=()):
        self.go([CLICK, f'type "{self.file}"', "press return"], ["click 700 600"], *more)
        self.assertEqual(self.asked("save_over")["file"], str(self.file))
        self.say(True)

    def test_T3_one_yes_covers_the_programs_own_question(self):
        self.ask_once()
        self.over(timeout=20)
        self.assertEqual((self.file.read_text(), len(self.events("question")), self.lines()), ("yeni", 1, ["carried"] * 4))

    def test_T3_but_not_for_another_file(self):
        self.ask_once()
        self.until(lambda: self.dialog, label="the program's question")
        self.window.name = "baska.txt"
        self.assertEqual(self.asked("window_asks", 2)["button"], "Replace")

    def test_T3_nor_when_the_file_has_changed_since(self):
        self.ask_once()
        self.until(lambda: self.dialog, label="the program's question")
        self.file.write_text("onun yeni notu")
        self.asked("window_asks", 2)

    def test_T3_nor_a_second_time(self):
        """The program asks again behind the save: that is another save."""
        asks_again = Dialog("Replace When Saving?", ("Replace", "Cancel"), "Cancel")
        self.before_line("click 700 601", lambda: (setattr(self, "dialog", asks_again), setattr(self.window, "asks", True)))
        self.namer.points[(1400, 1202)] = Named(None, "Replace", "Replace")
        self.ask_once(more=[["click 700 601"]])
        self.asked("window_asks", 2)
        self.assertEqual(self.file.read_text(), "yeni")


class Arrival(DirectRun):
    def ring(self, grey):
        return [((1500, 1300, 1699, 1303), grey), ((1500, 1346, 1699, 1349), grey), ((1500, 1300, 1503, 1349), grey), ((1696, 1300, 1699, 1349), grey)]

    def arrives(self, change):
        """`change` happens to the button beside when the pointer comes."""
        self.page.blocks = self.ring(90)
        self.page.draw()
        after = self.op.after
        def moved(call):
            after(call)
            if call[0] == "move":
                change()
                self.page.draw()
        self.op.after = moved
        self.go(["click 700 660"])
        self.over()
        return self.lines()

    def test_T3_the_button_beside_loses_its_outline_when_the_pointer_comes(self):
        """Measured in GNOME's `Replace?`: `Cancel` had the keyboard."""
        self.assertEqual(self.arrives(lambda: setattr(self.page, "blocks", [])), ["carried"])

    def test_T3_but_other_words_around_it_are_news(self):
        """Not in its row and right at the pointer: there a row is selected and a button shaded."""
        for left, top, refused in ((1280, 1120, True), (1520, 1310, False)):
            with self.subTest(top=top):
                run = Arrival("ring")
                try:
                    run.setUp()
                    words = [((left + 24 * n, top, left + 7 + 24 * n, top + 30), 0) for n in range(12)]
                    self.assertEqual(run.arrives(lambda: setattr(run.page, "blocks", words)), ["picture" if refused else "carried"])
                finally:
                    run.doCleanups()


class ThePicture(DirectRun):
    def test_T5_the_brain_plans_on_a_picture_that_shows_the_last_letter(self):
        """The newest picture it has when the result of a text comes shows that text."""
        self.go([CLICK, 'type "ab"'], heartbeat_s=30, min_gap_s=0.5)
        self.over()
        results = [m for m, data in self.peer.received if isinstance(data, dict) and data["type"] == "computer.command.results"]
        frames = [data for m, data in self.peer.received if isinstance(data, bytes) and m < results[-1]]
        shown = decode(frames[-1])
        self.assertLess(shown.getpixel(((968 + 16 + 12 + 4) // 2, 230 // 2))[0], 90)


class LeftToHim(DirectRun):
    """After the audit: the end says what was not done, and whether he finds a text of the run there."""

    def left(self, code=None):
        """`(typed, how his line begins)`."""
        end = self.over("left", code, timeout=20)
        self.assertEqual((self.pressed(RETURN), self.events("question")), (0, []), self.lines())
        return end["typed"], telling.ending(end).text.split(":")[0]

    def test_a_message_that_was_typed_behind_a_draft(self):
        self.page.texts[0] = "eski "
        self.go([CLICK, 'type "yarin"', "press return"])
        self.assertEqual(self.left(), (1, "Yazdım, göndermedim"))

    def test_a_typed_text_that_is_read_as_quite_another_one(self):
        self.page.misread = lambda words: "bambaska bir sey" if len(words) > 1 else words
        self.go([CLICK, 'type "yarin"', "press return"])
        self.assertEqual(self.left(), (1, "Yazdım, göndermedim"))

    def test_a_button_that_sends_where_the_run_has_typed_nothing(self):
        self.namer.default = Named("Gönder", None)
        self.go(["click 700 600"])
        self.assertEqual(self.left(), (0, "Göndermedim"))

    def test_a_text_the_page_has_thrown_away(self):
        def empties():
            self.page.texts[0] = ""
            self.page.draw()
        self.before_line("wait 400", empties)
        self.go([CLICK, 'type "yarin"'], ["wait 400"], ["press return"])
        self.assertEqual(self.left("key"), (0, "Son tuşa basmadım"))

    def test_a_key_on_a_button_that_says_nothing_of_sending(self):
        self.focused = "Daha fazla"
        self.go([CLICK, "press return"], then=[[CLICK, "press return"]])
        self.assertEqual(self.left("key"), (0, "Son tuşa basmadım"))

    def test_a_command_that_cannot_be_read_whole(self):
        self.keyboard.told = lambda: Field("f", "terminal", "", None)
        self.eye.set(program="ptyxis")
        self.page.misread = lambda words: "dxb:~$ " + words.replace("ls", "1s -")
        self.go([CLICK, 'type "ls"', "press return"])
        self.assertEqual(self.left("command"), (1, "Komutu çalıştırmadım"))
