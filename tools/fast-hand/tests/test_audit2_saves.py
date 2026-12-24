"""The second audit, A3, B1 and B5: a save over a file, what `saved` means, and how a deed is told (contract 4.2, 7.2, 7.2a)."""
import os
from pathlib import Path
import sys
import time
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from harness import DELETE, Isolated, NoDesktop
with NoDesktop():
    from asking import Dialog, Named, saves
    from document import Document
    from lines import parse
    import saved
from finishing_bench import BOTH, RETURN, FinishingRun, Front

SAVE = "press ctrl+s"
S_DOWN = ("_ks", ord("s"), True)
RETURN_DOWN = ("_ks", RETURN, True)
ENTER = "press return"


class Keys(Isolated):
    def check(self, cases, wanted):
        for line, held, focused in cases:
            with self.subTest(line=line, held=held, focused=focused):
                self.assertEqual(bool(saves(parse(line), held, Named(None, None), focused)), wanted)

    def test_W1_a_combination_is_a_set_of_keys(self):
        self.check((("press ctrl+s+shift", (), None), ("press rightctrl+s", (), None), ("press s+ctrl", (), None),
                    ("press s", ("rightctrl",), None), ("press ctrl+alt+s", (), None)), True)

    def test_W1_holds_save_as_is_none(self):
        self.check((("press ctrl+shift+s", (), None), ("press s", ("shift", "ctrl"), None), ("press s", (), None)), False)

    def test_W2_a_save_entry_or_button_that_has_the_keyboard(self):
        self.check(((ENTER, (), "Save Ctrl+S"), ("press space", (), "Kaydet"), ('type "\\n"', (), "Save")), True)
        self.check(((ENTER, (), "Save As…"), ("press down", (), "Save"), (ENTER, (), None)), False)


class HisFile(FinishingRun):
    def setUp(self):
        super().setUp()
        self.enterContext(patch.object(saved, "WAIT_S", 0.3))
        self.file = self.home / "not.txt"
        self.front = Front()
        self.front.document = lambda: Document(self.file)
        self.with_client(front=self.front)
        self.writes = []        # what the program in front writes at its next saves

    def program(self, call):
        """The file window, and behind it a program that writes when it is told to save."""
        saves = call == S_DOWN and self.front._ctrl or self.presses_save(call)
        self.front.key(call)
        if self.writes and saves:
            self.file.write_text(self.writes.pop(0))

    def presses_save(self, call):
        return call == RETURN_DOWN and self.front.typing != "place" and self.front.ready

    def go(self, *lines, **more):
        self.op.after = self.program
        self.launch([[line] for line in lines], approve=BOTH, **more)

    def test_W3_a_path_that_was_only_typed_gives_no_right(self):
        self.file.write_text("his")
        self.go(f'type "{self.file}"', SAVE)
        self.question(2, SAVE)
        self.client.answer(False)
        self.no()
        self.assertEqual(self.file.read_text(), "his")

    def through_the_window(self, *lines):
        self.writes = ["ours", "ours too"]
        self.go(f'type "{self.file}"', ENTER, *lines)

    def test_W4_the_file_it_wrote_as_long_as_it_is_that_one(self):
        self.through_the_window(SAVE, SAVE + " ")
        self.before_line(SAVE + " ", lambda: self.file.write_text("his now"))
        self.question(2, SAVE + " ")
        self.client.answer(False)
        self.no()
        self.assertEqual(self.file.read_text(), "his now")
        self.assertEqual(self.steps()[2], (SAVE, "carried"))

    def test_W4_a_link_that_leads_elsewhere_now(self):
        other = self.home / "his.txt"
        other.write_text("ours")

        def led_away():
            self.file.unlink()
            self.file.symlink_to(other)
        self.through_the_window(SAVE)
        self.before_line(SAVE, led_away)
        self.question(2, SAVE)
        self.client.answer(False)
        self.no()

    def test_W5_a_yes_whose_save_wrote_the_file(self):
        self.file.write_text("his")
        self.writes = ["ours", "ours too"]
        self.go(SAVE, SAVE)
        self.question(2, SAVE)
        self.client.answer(True)
        self.finish()
        self.answers("yes")
        self.assertEqual(self.file.read_text(), "ours too")

    def test_W5_a_yes_whose_save_wrote_nothing(self):
        self.file.write_text("his")
        self.go(SAVE, SAVE)
        self.question(2, SAVE)
        self.client.answer(True)
        self.question(2, SAVE, 2)
        self.client.answer(False)
        self.no()

    def test_W6_a_title_whose_file_is_not_there(self):
        self.go(SAVE)
        self.question(2, SAVE)
        self.client.answer(False)
        self.no()

    # --- what `saved` means -------------------------------------------------------
    def test_V8_saved_somewhere_else(self):
        wrong = self.home / "wrong" / "not.txt"
        wrong.parent.mkdir()
        self.writes = ["ours"]
        self.op.after = self.program
        away, here = f'done "saved {wrong}"', f'done "saved {self.file}"'
        self.before_line(away, lambda: wrong.write_text("ours"))
        self.launch([[f'type "{self.file}"', ENTER, away], [here]], approve=BOTH)
        self.finish(message=f"saved {self.file}")
        self.refusal("not_saved", "c_000000000003")
        self.assertEqual(self.events("end")[0]["saved"], [str(self.file)])

    # --- how a deed is told ---------------------------------------------------------
    def replaced(self, writes):
        """Return on the focused `Replace`, allowed; the window goes; the brain's next answer comes a second later."""
        self.file.write_text("his")
        self.front.document = lambda: Document(None)
        self.writes = ["ours"] if writes else []
        asks = Dialog("Replace When Saving?", ("Replace", "Cancel"), "Replace")

        def program(call):
            if self.presses_save(call):
                self.front.dialog = lambda: None
            self.program(call)
        self.op.after = program
        self.before_line(ENTER, lambda: setattr(self.front, "dialog", lambda: asks))
        self.before_line_too('done "x"', lambda: time.sleep(1))
        self.launch([[f'type "{self.file}"', ENTER], ['done "x"']], [['done "Bitti"']], approve=BOTH, silence_s=8)
        self.question(2, ENTER)
        self.client.answer(True)
        self.finish(message=None)
        return self.received("input.text.append")[1]["text"]

    def before_line_too(self, line, action):
        first = self.peer.before_send

        def before(event):
            first(event)
            if event["type"] == "computer.commands" and event["data"]["cmds"][0]["line"] == line:
                action()
        self.peer.before_send = before

    def test_V11_a_replace_by_key_is_a_deed_and_the_file_it_wrote_is_named(self):
        self.assertIn(f"The caller allowed {ENTER}, and {self.file} was written.", self.replaced(writes=True))

    def test_V11_what_nobody_saw_written_is_left_to_the_screen(self):
        text = self.replaced(writes=False)
        self.assertIn("whether it worked, see the screen", text)
        self.assertNotIn("was written", text)


class Claims(FinishingRun):
    def setUp(self):
        super().setUp()
        self.enterContext(patch.object(saved, "WAIT_S", 0.3))

    def test_V9_what_a_done_line_claims(self):
        for text in ("Not saved /a/b.txt", "not saved: /a/b.txt", "It was not saved /a"):
            with self.subTest(text=text):
                self.assertEqual(saved.paths_in(text), [])
        dotted = self.home / "sonu nokta."
        dotted.write_text("x")
        self.assertEqual(saved.paths_in(f"saved {dotted}"), [dotted])
        self.assertEqual(saved.paths_in('saved "/yok/sonu nokta."'), [Path("/yok/sonu nokta.")])
        self.assertEqual(saved.paths_in("Kaydedildi, saved /yok/not.txt."), [Path("/yok/not.txt")])

    def test_V10_no_line_before_all_of_it_is_there(self):
        first, second = self.home / "a.txt", self.home / "b.txt"
        line = f'done "saved {first}; {second}"'
        self.before_line(line, lambda: first.write_text("ours"))
        self.launch([[line]], [[line]])
        self.finish(message=None)
        self.assertEqual(self.events("saved"), [])

    def test_V11_a_click_is_told_as_a_click(self):
        place = (1652, 660)
        self.namer.points[place] = Named(None, "Move to Trash")
        self.op.after = lambda call: call == ("button", "left", False) and self.namer.points.update({place: Named(None, "not.txt")})
        self.before_line('done "x"', lambda: time.sleep(1))
        self.launch([["click 826 330"], ['done "x"']], [['done "Silindi"']], request=DELETE, approve=BOTH)
        self.question(3, "click 826 330")
        self.client.answer(True)
        self.finish(message="Silindi")
        text = self.received("input.text.append")[1]["text"]
        self.assertIn("The caller allowed click 826 330. It was done; whether it worked, see the screen", text)
        self.assertNotIn("has gone", text)
