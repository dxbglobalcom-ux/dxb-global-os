"""Finishing pass: what the brain is told about this desktop (contract 4.1)."""
import json
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from harness import CLIBase, NoDesktop, REQUEST, TEXT, Sandbox, picture, process_events
with NoDesktop():
    from asking import Named, risk_word
    import ways
from finishing_bench import FinishingRun


# Common words among those the brain's own safety check asks about (Freefall `decide/local.py`): `reply` was in the
# first text, and every line was asked.
BRAINS_OWN = r"\b(repl(y|ies)|forward|send|sent|post|publish|erase|empty|format|permanently|transfer|password|log ?in|sign ?in)\b"


class Ways(Sandbox):
    def test_Y1_the_habits_are_filled_in(self):
        (self.home / ".config").mkdir()
        (self.home / "Belgeler").mkdir()
        (self.home / ".config/user-dirs.dirs").write_text(
            '# written by xdg\nXDG_DOCUMENTS_DIR="$HOME/Belgeler"\nXDG_MUSIC_DIR="$HOME/Yok"\n')
        text = self.home / "ways.txt"
        text.write_text("# for us\nThe home folder is {home}.\n{folders}\n\n# more\nNo waits.\n")
        told = ways.told(text, self.home)
        self.assertNotIn("for us", told)
        self.assertIn(f"The home folder is {self.home}.\n", told)
        self.assertIn(f'Documents is "{self.home}/Belgeler"', told)
        self.assertNotIn("Yok", told)
        self.assertTrue(told.endswith("No waits."))

    def test_Y2_our_own_text(self):
        told = ways.told()
        self.assertIsNone(risk_word(told))
        self.assertNotRegex(told.lower(), BRAINS_OWN)
        self.assertNotRegex(told, "[{}#]")
        self.assertLess(len(told), 1500)
        self.assertIn(str(Path.home()), told)


class Told(FinishingRun):
    def texts(self):
        return [data["text"] for data in self.received(TEXT)]

    def test_Y3_the_ways_follow_the_request(self):
        self.with_client(ways="Habit one.\nHabit two.")
        self.launch([["press a"]])
        self.finish()
        self.assertEqual(self.texts(), [f"{REQUEST}\n\nHabit one.\nHabit two."])
        self.assertEqual(self.events("request")[0]["text"], REQUEST)

    def test_Y3_holds_without_ways_the_request_goes_out_alone(self):
        self.launch([["press a"]])
        self.finish()
        self.assertEqual(self.texts(), [REQUEST])

    def test_Y3_also_after_parking(self):
        self.with_client(ways="Habit one.")
        self.launch([["press delete"]], [], patience_s=0.05, ask_timeout_s=3)
        self.question(2, "press delete")
        self.until(lambda: self.events("parked"), label="parked")
        self.assertTrue(self.client.answer(True))
        self.finish()
        self.assertRegex(self.texts()[1], r"(?s)^formu doldur\n\nAlready done.*\n\nHabit one\.$")

    def test_Y3_a_risk_word_in_the_ways_is_not_the_callers(self):
        self.with_client(ways="Never delete.")
        self.namer.default = Named(None, None)
        self.launch([["click 860 360"]])
        self.finish()
        self.assertEqual(self.events("question"), [])


class CommandLine(CLIBase):
    def test_Y4_the_command_line_tells_them(self):
        (self.home / "script.json").write_text(json.dumps({"script": [['done "Bitti"']], "delay": 0}))
        picture().save(self.home / "p.png")
        self.addCleanup(self.invoke, "down")
        self.invoke("run", "x", "--dry-run", "--picture", str(self.home / "p.png"))
        [sent] = process_events(self.home, TEXT)
        self.assertEqual(sent["data"]["text"], "x\n\n" + ways.told(home=self.home))
