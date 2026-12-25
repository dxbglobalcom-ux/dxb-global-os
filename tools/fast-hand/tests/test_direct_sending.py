"""After the audit, A1 and A2: what is sent is the text of the field that has the keyboard, shown whole, whatever else there is to ask."""
import json
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from direct_bench import CLICK, DirectRun, Field, at
from harness import NoDesktop

with NoDesktop():
    from asking import NOT_READ, Dialog

RETURN, V, CTRL = 0xFF0D, 0x76, 0xFFE3
SAY = "Alice'e yarin yazip gonder"


class Sending(DirectRun):
    def nothing_goes(self, code=None):
        """The run ends without a Return, and nobody was asked for one."""
        end = self.over("left", code, timeout=20)
        self.assertEqual((self.pressed(RETURN), self.events("question")), (0, []), self.lines())
        return end


class TheField(Sending):
    """A1: two fields in one window, an older draft in the second."""

    def moves_away(self):
        self.page.focus = 1
        self.page.draw()

    def test_A1_the_page_moves_the_keyboard_to_an_older_draft(self):
        self.page.texts[1] = "eski taslak"
        self.before_line("wait 400", self.moves_away)
        self.go([CLICK, 'type "yarin"'], ["wait 400"], ["press return"])
        self.nothing_goes()

    def test_A1_the_run_itself_goes_to_the_older_draft(self):
        self.page.texts[1] = "eski taslak"
        for way in (f"click {at(1)}", "press tab"):
            with self.subTest(way=way):
                run = TheField("nothing_goes")
                try:
                    run.setUp()
                    run.page.texts[1] = "eski taslak"
                    run.go([CLICK, 'type "yarin"', way, "press return"])
                    run.nothing_goes()
                finally:
                    run.doCleanups()

    def test_A1_the_keyboard_moves_while_he_is_asked(self):
        """The two fields look alike with and without the keyboard, so that the picture alone would not tell."""
        self.page.texts[1] = "eski taslak"
        self.go([CLICK, 'type "yarin"', "press return"])
        self.asked("send")
        self.page.focus = 1
        with_rings, self.page.draw = self.page.draw, lambda: None
        self.say(True)
        self.until(lambda: self.lines()[-1:] == ["question"], label="the yes is spent")
        self.assertEqual(self.pressed(RETURN), 0)
        self.page.draw = with_rings

    def test_A1_a_program_that_names_its_fields(self):
        self.page.texts[1] = "eski taslak"
        self.keyboard.told = lambda: Field(f"f{self.page.focus}", "text", "", self.page.texts[self.page.focus or 0])
        self.before_line("wait 400", self.moves_away)
        self.go([CLICK, 'type "yarin"'], ["wait 400"], ["press return"], then=[["wait 1"]], direct=False)
        self.until(lambda: self.events("question") or self.future.done() or len(self.lines()) > 3, label="a question or a refusal")
        self.assertEqual([event["about"]["kind"] for event in self.events("question")], [])
        self.assertEqual(self.pressed(RETURN), 0)

    def test_A1_what_the_run_wrote_elsewhere_is_no_part_of_it(self):
        """The name in a search field, then the message in another one: the message alone is shown."""
        self.go([CLICK, 'type "Ali"', f"click {at(4)}", 'type "yarin"', "press return"])
        self.assertEqual(self.asked("send")["text"], "yarin")


class TheText(Sending):
    """A1: the text that stands there is compared strictly."""

    def sent(self, text, shown):
        self.page.row = 36
        self.page.misread = lambda words: shown if len(words) > 1 else words
        self.go([CLICK, f"type {json.dumps(text)}", "press return"])

    def test_A1_a_text_that_is_nearly_the_same(self):
        words = [f"kelime{n}" for n in range(24)]
        for text, shown in (("Pay 1.250", "pay 1250"), ("Send to Alice", "Send to Alixe"), ("Send to Alice", "Send to Alice now"),
                            (" ".join(words), " ".join([*words[:9], "olmasin", *words[9:]]))):
            with self.subTest(text=text[:20], shown=shown[:20]):
                run = TheText("nothing_goes")
                try:
                    run.setUp()
                    run.sent(text, shown)
                    run.nothing_goes()
                finally:
                    run.doCleanups()

    def test_A1_a_misreading_that_a_second_look_puts_right(self):
        """The reader takes a small sign for another one at its own size; larger it reads it."""
        self.page.read = lambda picture, box, page=False: "Pay 1.250" if picture.width < 3000 else "Pay 1,250"
        self.go([CLICK, 'type "Pay 1.250"', "press return"])
        self.assertEqual(self.asked("send")["text"], "Pay 1.250")

    def test_A1_the_edge_of_a_field_is_no_text(self):
        """Measured in Chrome: the reader takes the left edge of a message box for an upright line."""
        self.page.misread = lambda words: "| " + words
        self.go([CLICK, 'type "yarin geliyorum"', "press return"])
        self.assertEqual(self.asked("send")["text"], "yarin geliyorum")

    def test_A1_a_long_text_in_many_rows(self):
        text = " ".join(f"kelime{n}" for n in range(90))
        self.page.row = 100
        self.go([CLICK, f'type "{text}"', "press return"])
        self.assertEqual(self.asked("send")["text"], text)
        self.say(True)
        self.over()
        self.assertEqual(self.pressed(RETURN), 1)


class AnotherQuestion(Sending):
    """A2: whatever the question's kind, what sends or runs is shown whole or not done."""

    def older_draft(self, line="press return", code=None, **state):
        self.page.texts[0] = "eski taslak"
        for name, value in state.items():
            setattr(self, name, value)
        self.go([CLICK, line], then=[[line]])
        self.nothing_goes(code)

    def test_A2_a_button_that_sends_has_the_keyboard(self):
        self.older_draft(focused="Send")

    def test_A2_a_window_asks_whether_to_send(self):
        self.page.on_click = lambda n: setattr(self, "dialog", Dialog("Send without a subject?", ("Cancel", "OK"), None))
        self.older_draft()

    def test_A2_the_send_button_of_a_window_that_asks(self):
        asks = Dialog("Unsaved draft", ("Discard", "Send"), "Send")
        self.page.on_click = lambda n: setattr(self, "dialog", asks)
        self.older_draft()

    def test_A2_the_brain_asks(self):
        self.older_draft({"line": "press return", "ask": "risk 0.90 >= 0.6"}, "key")

    def test_A2_a_window_that_cannot_be_read(self):
        self.page.on_click = lambda n: setattr(self, "dialog", NOT_READ)
        self.older_draft(code="key")

    def test_A2_an_icon_that_may_send(self):
        """The paper plane behind the run's own text: it is asked as what it may be, with the text."""
        self.page.blocks = [((1390, 1190, 1409, 1209), 60)]
        self.page.draw()
        self.go([CLICK, 'type "yarin"', "click 700 600"], request=SAY)
        self.asked("unnamed")
        self.say(True)
        self.assertEqual(self.asked("send", 2)["text"], "yarin")

    def test_A2_and_an_empty_place_is_none(self):
        self.go([CLICK, 'type "yarin"', "click 700 600"], request=SAY)
        self.asked("unnamed")
        self.say(True)
        self.assertEqual(self.asked("unnamed", 2)["word"], "gonder")

    def test_A2_a_command_the_brain_asks_about(self):
        self.keyboard.told = lambda: Field("f", "terminal", "", None)
        self.page.read = lambda picture, box, page=False: "dxb:~$ eski " + self.page.texts[0]
        self.eye.set(program="ptyxis")
        self.go([CLICK, 'type "ls"', {"line": "press return", "ask": "risk 0.90 >= 0.6"}])
        self.nothing_goes("command")


class Paste(Sending):
    def test_T4_a_paste_that_the_page_swallows(self):
        self.page.swallows_ctrl = True
        for text, first in (("Yarın geliyorum.", "Y"), ("İstanbul", "")):
            with self.subTest(text=text):
                run = Paste("nothing_goes")
                try:
                    run.setUp()
                    run.page.swallows_ctrl = True
                    run.go([CLICK, "wait 600", f'type "{text}"', "press return"])
                    run.over(timeout=20)
                    self.assertEqual((run.lines(), run.page.texts[0]), (["carried", "acknowledged", "no_ink"], first))
                finally:
                    run.doCleanups()

    def test_A4_a_turkish_value_goes_in_behind_its_first_letter(self):
        self.go([CLICK, 'type "Türkiye"', "press tab", 'type "İstanbul"'], ['done "x"'])
        end = self.over()
        self.assertEqual((self.page.texts[:2], end["seen"]), (["Türkiye", "İstanbul"], 2))
        self.assertEqual([call[1] for call in self.calls if call[0] == "put_text"], ["ürkiye", "İ", "stanbul"])


