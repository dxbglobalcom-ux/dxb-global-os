"""The real box and the real tool together (B3 of the audit): `direct.py`'s lock, door and run, `Talk` and `fasthand.py` as a process; made up
are the windows, his hands, the desktop under the mouse and the brain."""
import json
import os
from pathlib import Path
import sys
import time
from unittest import mock

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))
from harness import CLIBase
import peers
from talk_bench import Face
from test_direct_cli import MODELS
import direct
from talk import Talk
import telling

ASKED = {"line": "click 860 360", "ask": "it could send"}


class Windows(Face):
    """They leave the screen as soon as they are told to."""

    def __init__(self, loop):
        super().__init__()
        self._loop, self.lines, self.questions = loop, [], []

    def gone(self, then):
        self.front = None
        self._loop.deliver(lambda: then(True))

    def closing(self, line):
        super().closing(line)
        self.lines.append(line)

    def question(self, asked, until, on_input):
        self.questions.append(asked)
        return super().question(asked, until, on_input)


class Joined(CLIBase):
    def setUp(self):
        super().setUp()
        self.env |= {"XDG_RUNTIME_DIR": str(self.home), "FAKE_DESKTOP": "{}"}
        self.enterContext(mock.patch.dict(os.environ, self.env, clear=True))
        self.enterContext(mock.patch.object(direct, "TOOL", [sys.executable, "-B", str(HERE / "joined_tool.py")]))
        self.loop = direct.Loop()
        self.tool = direct.Tool(self.home, self.home, self.loop)
        self.desktop = direct.Desktop(self.home, self.home, self.loop, self.tool.stop)
        self.face, self.events = Windows(self.loop), []
        ear = mock.Mock()
        self.talk = Talk(self.face, self.start, ear, self.loop, self.desktop, "tr", self.tool)
        self.addCleanup(lambda: self.invoke("down"))
        self.addCleanup(self.end_the_run)

    def end_the_run(self):
        if self.tool.running:
            self.tool.running.stop()
            self.tool.running._process.wait(20)

    def start(self, sentence, brain, on_event, on_exit):
        def heard(event):
            self.events.append(event)
            on_event(event)
        return self.tool.start(sentence, brain, "0a1b2c3d", self.desktop.lock, heard, on_exit)

    def plays(self, *script):
        (self.home / "script.json").write_text(json.dumps({"script": [list(script)], "delay": 0}))

    def until(self, there, seconds=30):
        end = time.monotonic() + seconds
        self.loop.later(seconds, lambda: None)
        self.loop.run(lambda: there() or time.monotonic() >= end)
        self.assertTrue(there(), (self.events, self.complaints()))

    def complaints(self):
        log = self.home / direct.LOG
        return log.read_text() if log.exists() else ""

    def send(self, sentence="Formu doldur"):
        self.talk.pressed()
        self.face.text(sentence)

    def pressed_by_the_hand(self):
        calls = self.home / "calls.jsonl"
        return [call[1:] for call in map(json.loads, calls.read_text().splitlines()) if call[1] == "button"] if calls.exists() else []

    def ends(self, text, outcome):
        """One line, one `end`; then the process goes, and the desktop is free."""
        self.until(lambda: self.face.lines)
        self.until(lambda: self.tool.running._process.poll() is not None)
        self.assertEqual([event["outcome"] for event in self.events if event["ev"] == "end"], [outcome])
        self.assertTrue(self.face.lines[0].text.startswith(text), self.face.lines)
        self.until(lambda: self.talk.at_rest)
        self.assertEqual((len(self.face.lines), peers.holder_of(self.home / peers.LOCK), self.face.sign), (1, None, False))

    def test_from_the_key_to_the_line_with_his_yes(self):
        self.plays("click 860 360", ASKED, 'done "Bitti"')
        self.send()
        self.until(lambda: self.face.questions)
        self.assertEqual(self.events[0]["ev"], "begin")
        self.assertEqual(self.face.sign, False)
        self.assertIsNotNone(telling._TOLD.get(self.events[-1]["about"]["kind"]))
        self.assertNotEqual(self.face.questions[0].sentence, "Bunu yapayım mı?")      # it is told, not shown raw
        before = len(self.pressed_by_the_hand())
        self.face.shown()
        self.face.yes()
        self.ends("Yaptım", "done")
        self.assertEqual([event["answer"] for event in self.events if event["ev"] == "answer"], ["yes"])
        self.assertEqual((before, len(self.pressed_by_the_hand())), (2, 4))
        self.assertEqual(self.tool.running._process.returncode, 0)

    def test_a_no(self):
        self.plays(ASKED, 'done "Bitti"')
        self.send()
        self.until(lambda: self.face.questions)
        self.face.shown()
        self.face.no()
        self.ends("Yapmadım.", "no")
        self.assertEqual(self.pressed_by_the_hand(), [])

    def test_a_stop_before_it_has_begun(self):
        self.plays("click 860 360", 'done "Bitti"')
        os.environ["FAKE_DESKTOP"] = '{"open_s": 4}'
        self.send()
        self.until(lambda: self.tool.running)
        since = time.monotonic()
        self.loop.later(1.5, self.talk.pressed)
        self.ends("Durdum.", "stopped")
        self.assertEqual((self.pressed_by_the_hand(), [event["ev"] for event in self.events]), ([], ["end"]))
        self.assertLess(time.monotonic() - since, 12)       # 6 s of them the line

    def test_a_closing_that_breaks(self):
        self.plays("click 860 360", 'done "Bitti"')
        os.environ["JOINED"] = '{"closing_raises": true}'
        self.send()
        self.ends("Yaptım", "done")
        self.assertIn("the desktop broke", self.complaints())

    def test_the_time_for_an_answer_is_over(self):
        self.plays(ASKED, 'done "Bitti"')
        os.environ["JOINED"] = '{"ask_s": 2}'
        self.send()
        self.until(lambda: self.face.questions)
        until, late = self.events[-1]["until"], []
        self.loop.later(until - time.monotonic() + 0.001, lambda: self.tool.running.answer(True, 1, late.append))
        self.ends("Cevap gelmedi, yapmadım.", "no")
        self.assertNotIn(True, late)
        self.assertEqual((len(late), self.pressed_by_the_hand()), (1, []))

    def test_the_brain_he_chooses(self):
        self.plays("click 860 360", 'done "Bitti"')
        (self.home / ".codex").mkdir(exist_ok=True)
        (self.home / ".codex/models_cache.json").write_text(json.dumps(MODELS))
        self.talk.pressed()
        self.until(lambda: self.face.lists)
        models, chosen, choose = self.face.lists[-1]
        self.assertEqual(chosen, ("gpt-6.1-terra", "low"))
        choose("gpt-6.3-astra", "ultra")
        self.until(lambda: self.face.said)
        self.assertIn("ultra", self.face.said[-1][1])
        choose("gpt-6.3-astra", "medium")
        self.face.text("Formu doldur")      # at once: the tool has not said yes yet
        self.ends("Yaptım", "done")
        self.assertEqual([(event["model"], event["effort"]) for event in self.events if event["ev"] in ("begin", "end")],
                         [("gpt-6.3-astra", "medium")] * 2)


if __name__ == "__main__":
    import unittest
    unittest.main()
