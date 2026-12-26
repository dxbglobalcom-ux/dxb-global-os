"""ZC14, ZC15, ZC22 of DIRECT-AMENDMENT-REAL-SCREEN.md: where the first letter is looked for, and a text of many lines."""
import json
from pathlib import Path
import sys
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from harness import Isolated, NoDesktop
from real_bench import LEFT, RETURN, TOP, V, Document, Field, RealRun

with NoDesktop():
    import ink
    from lines import parse
    from steps import parts

WRITER = {"program": "libreoffice-writer", "title": "Untitled 1 — LibreOffice Writer"}
IN_THE_BOX = f"click {(LEFT + 500) // 2} {(TOP + 230) // 2}"
FAR_BELOW = f"click {(LEFT + 500) // 2} {(TOP + 1230) // 2}"
LINE = "Iğdır'da İsmail Usta her sabah ocağı yakardı, çayın buğusu pencereye vururdu, karşıdan bir ses gelirdi. "
STORY = "\n".join(LINE.strip() for _ in range(9))       # 900 letters and more, eight line breaks


class TheFirstLetter(RealRun):
    def writer(self, *before, marks=True):
        page = self.opens(Document(self), **WRITER)
        page.with_a_bar, page.marks = True, marks
        self.go(['open "Program"'], [*before, 'type "Bir Fincan"'])
        self.wait(lambda: len(self.lines()) == 2 + len(before))
        return page.text, self.lines()[-1]

    def test_ZC14_in_a_new_document(self):
        self.assertEqual(self.writer(), ("Bir Fincan", "carried"))

    def test_ZC14_behind_a_click_far_below(self):
        self.assertEqual(self.writer(FAR_BELOW), ("Bir Fincan", "carried"))

    def test_a_letter_no_wider_than_the_mark(self):
        """Measured in Writer: `İ`, `l`, `1`. The blank behind it waits for it, and the mark stands in the same square."""
        for text in ("l", "l b", "ab l c"):
            with self.subTest(text=text):
                run = TheFirstLetter("writer")
                try:
                    run.setUp()
                    page = run.opens(Document(run), **WRITER)
                    page.with_a_bar, page.thin = True, "l"
                    run.go(['open "Program"'], [f'type "{text}"'], silence_s=15)
                    run.over(timeout=20)
                    self.assertEqual((page.text, run.lines()), (text, ["carried"] * 2))
                finally:
                    run.doCleanups()

    def test_what_else_the_window_draws_late_is_no_letter(self):
        """Measured in Writer: the bar at its foot was still being drawn, and was taken for the letter."""
        page = self.opens(Document(self), **WRITER)
        page.on_key = (lambda opens: lambda name: (opens(name), name == "B" and page.blocks.append(
            ((LEFT + 900, TOP + 1370, LEFT + 1000, TOP + 1380), 90))))(page.on_key)
        self.go(['open "Program"'], ['type "Bir Fincan"'])
        self.over()
        self.assertEqual((page.text, self.lines()), ("Bir Fincan", ["carried"] * 2))

    def test_ZC14_where_no_mark_blinks(self):
        self.assertEqual(self.writer(marks=False), ("B", "no_ink"))

    def test_in_a_document_of_his_the_place_of_the_click_counts(self):
        page = self.show(Document(self))
        page.with_a_bar = True
        self.eye.set(program="libreoffice-writer", title="Rapor.odt — LibreOffice Writer")
        self.go([FAR_BELOW, 'type "Bir Fincan"'])
        self.over()
        self.assertEqual((page.text, self.lines()[-1]), ("B", "no_ink"))


class ManyLines(RealRun):
    def pasted(self):
        return [call[1] for call in self.calls if call[0] == "put_text"]

    def write(self, text, *before):
        return [[*before, f"type {json.dumps(text, ensure_ascii=False)}"], ['done "x"']]

    def test_ZC15_in_a_new_document(self):
        page = self.opens(Document(self), **WRITER)
        self.go(['open "Program"'], *self.write(STORY))
        end = self.over(timeout=30)
        self.assertEqual((page.text, self.pasted(), self.pressed(RETURN), self.kinds()), (STORY, [STORY[1:]], 1, []))     # `open`'s Return
        self.assertEqual((end["typed"], end["seen"]), (1, 1))

    def test_a_headline_made_larger_behind_it(self):
        """Measured in Writer: ctrl+home, ctrl+1, and every line stood lower; the end said that nothing of it was seen."""
        page = self.opens(Document(self), **WRITER)
        def larger(name):
            if name == "1":
                page.AT = page.AT[0], page.AT[1] + 90
        page.on_key = (lambda opens: lambda name: (opens(name), larger(name)))(page.on_key)
        self.go(['open "Program"'], self.write(STORY)[0], ["press ctrl+home", "press ctrl+1"], ['done "x"'])
        end = self.over(timeout=30)
        self.assertEqual((end["typed"], end["seen"], self.kinds()), (1, 1, []))

    def test_ZC15_in_the_text_editor(self):
        page = self.show(Document(self))
        self.eye.set(program="gnome-text-editor")
        self.keyboard.told = lambda: Field("f", "text", "", page.text)
        self.go(*self.write(STORY, IN_THE_BOX))
        end = self.over(timeout=30)
        self.assertEqual((page.text, len(self.pasted()), self.pressed(RETURN), self.kinds(), end["seen"]), (STORY, 1, 0, [], 1))

    def test_ZC15_in_a_page(self):
        page = self.show(Document(self))
        self.go(*self.write(STORY, IN_THE_BOX))
        self.over(timeout=30)
        self.assertEqual((page.text, self.pasted(), self.pressed(RETURN), self.kinds()), (STORY, [STORY[1:]], 0, []))

    def test_ZC15_with_a_return_behind_it(self):
        page = self.show(Document(self))
        self.go(*self.write(STORY + "\n", IN_THE_BOX))
        self.assertEqual(self.asked("send")["text"], STORY)
        self.assertEqual((page.text, self.pressed(RETURN)), (STORY, 0))

    def test_ZC15_in_a_terminal_every_line_is_a_command(self):
        page = self.show(Document(self, prompt="dxb:~$ "))
        self.eye.set(program="ptyxis")
        self.keyboard.told = Field("f", "terminal", "", None)
        self.go(*self.write("ls\npwd", IN_THE_BOX))
        self.assertEqual(self.asked("runs")["text"], "ls")
        self.assertEqual((page.text, self.pressed(V)), ("ls", 0))

    def test_ZC22_a_yes_that_is_spent_behind_a_text(self):
        """It broke the run off: a line that had typed a part of itself and was then refused."""
        page = self.show(Document(self))
        page.still = [((LEFT + 100, TOP + 100, LEFT + 180, TOP + 116), 0)]
        page.draw()
        self.go(*self.write("a\nb\n", IN_THE_BOX))
        self.asked("send")
        page.still = [((LEFT + 110 + 30 * n, TOP + 100, LEFT + 118 + 30 * n, TOP + 116), 120) for n in range(6)]
        page.draw()
        self.say(True)
        self.over("left", "changed", timeout=20)
        self.assertEqual(self.pressed(RETURN), 0)

    def test_the_plain_defect_a_text_that_is_refused_in_its_middle(self):
        """`watch.answered_by` behind a line whose first part has gone out and whose second one is refused at once."""
        page = self.show(Document(self))
        page.on_key = lambda name: name == "b" and self.eye.set(overview=True)
        self.go([IN_THE_BOX, 'type "ab\\tcd"'], ["wait 100"])
        self.over()
        self.assertEqual(self.lines(), ["carried", "overview", "acknowledged"])


class Cutting(Isolated):
    def test_A7_which_breaks_are_keys(self):
        def cut(text):
            return [part.keys[0] if part.verb == "press" else part.text for part in parts(parse(f"type {json.dumps(text)}"), lines=True)]
        self.assertEqual(cut("\na\n\nb\n\n"), ["return", "a\n\nb", "return", "return"])
        self.assertEqual(cut("a\tb\nc"), ["a", "tab", "b\nc"])
        self.assertEqual(cut("abc"), ["abc"])

    def test_the_brains_own_doubt_about_a_return_behind_a_text(self):
        """Its reason is that a text of many lines presses Return. What Return does here the tool knows better."""
        from asking import MULTILINE, question_for
        def asked(effect):
            question = question_for(parse("press return"), request="hikaye yaz", overview=False, named=None, approve={"return"},
                                    brain_asks=True, brain_reason=MULTILINE, effect=effect)
            return question and question.kind
        self.assertEqual((asked("newline"), asked(None)), (None, "send"))

    def test_A16_most_of_a_long_text(self):
        words = [f"kelime{n}" for n in range(60)]
        text = " ".join(words)
        self.assertTrue(ink.most_of(text, " ".join(words[:20] + ["olmaz"] + words[21:])))
        self.assertFalse(ink.most_of(text, " ".join(words[:50])))
        self.assertFalse(ink.most_of(text, " ".join(reversed(words))))


if __name__ == "__main__":
    unittest.main()
