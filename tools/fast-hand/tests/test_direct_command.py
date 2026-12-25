"""`direct.py` against a program that behaves as DIRECT.md 6 says (`made_up_tool.py`): the seam, and what ZB1, ZB4, ZB6 and ZB11 need of it."""
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import threading
import time
import unittest
from unittest import mock

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))
import direct
import locks

BEGIN, ABOUT = {"begin": True}, {"kind": "opens", "name": "x"}
# The command itself, with a face and an ear that show and hear nothing.
PRESS = """
import json, sys, time
sys.path.insert(0, sys.argv[1])
import direct
from types import SimpleNamespace
def note(what): print(json.dumps([time.monotonic(), what]), flush=True)
class Face:
    def __init__(self, lang, deliver): self.deliver = deliver
    def ask(self, *calls): note("box"); return SimpleNamespace(brains=lambda *a: None, say=None, add=None, level=None)
    def gone(self, then): note("gone"); self.deliver(lambda: then(True))
    def closing(self, line): note(line.text)
    def __getattr__(self, name): return lambda *a: None
direct.TOOL, direct.Face = [sys.executable, "-B", sys.argv[2]], Face
direct.Machine, direct.Hearing = object, lambda *a: SimpleNamespace(cancel=lambda: note("the microphone is shut"))
direct.main([])
"""
# A run that a session has started, as `fasthand.py run` holds the desktop; argv: the tool's folder, the lock, its home.
SESSION = """
import os, sys, time
from pathlib import Path
sys.path.insert(0, sys.argv[1])
import guard, locks
home = Path(sys.argv[3]); home.mkdir()
(home / "log").touch()
with locks.alone(sys.argv[2], {"who": "run", "pid": os.getpid(), "home": str(home)}), guard.at_work(home, home / "log"):
    print("holds it", flush=True)
    time.sleep(30)
"""


class Seam(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory(prefix="fhbox", dir="/tmp")
        self.addCleanup(folder.cleanup)
        self.folder = Path(folder.name)
        self.play()
        for patch in (mock.patch.dict(os.environ, MADE_UP=str(self.folder), XDG_RUNTIME_DIR=str(self.folder), FASTHAND_HOME=str(self.folder / "home")),
                      mock.patch.object(direct, "TOOL", [sys.executable, "-B", str(HERE / "made_up_tool.py")])):
            patch.start()
            self.addCleanup(patch.stop)
        self.loop = direct.Loop()
        self.tool = direct.Tool(self.folder, self.folder / "home", self.loop)
        self.desktop = direct.Desktop(self.folder, self.folder / "home", self.loop, self.tool.stop)

    def play(self, *steps):
        (self.folder / "play.json").write_text(json.dumps(steps))

    def calls(self, verb):
        noted = self.folder / "calls.jsonl"
        return [call for call in map(json.loads, noted.read_text().splitlines()) if call["verb"] == verb] if noted.exists() else []

    def until(self, there, seconds=10):
        """Run the loop until this holds."""
        end = time.monotonic() + seconds
        self.loop.later(seconds, lambda: None)
        self.loop.run(lambda: there() or time.monotonic() >= end)
        self.assertTrue(there())

    def run_it(self, sentence="Formu doldur", brain=None):
        self.assertTrue(self.desktop.take())
        self.addCleanup(lambda: self.desktop.lock is None or self.desktop.free())
        self.events, self.gone = [], []
        return self.tool.start(sentence, brain, "0123abcd", self.desktop.lock, self.events.append, lambda: self.gone.append(time.monotonic()))

    def press(self):
        process = subprocess.Popen([sys.executable, "-B", "-c", PRESS, str(HERE.parent), str(HERE / "made_up_tool.py")], stdout=subprocess.PIPE, text=True)
        self.addCleanup(process.stdout.close)
        self.addCleanup(process.wait)
        self.addCleanup(process.kill)
        return process

    def test_the_command_and_its_line(self):
        self.play(BEGIN, {"end": {"outcome": "done", "exit_code": 0}})
        self.run_it("- sil", ("gpt-6.3-astra", "medium"))
        self.until(lambda: self.gone)
        call, = self.calls("run")
        self.assertEqual(call["argv"], ["run", " - sil", "--approve", "return", "--approve", "unnamed", "--direct", "--model", "gpt-6.3-astra", "--effort", "medium"])
        self.assertEqual((call["mark"], call["key_length"], call["stdin_closed"], call["lock_is_right"], call["own_session"]), ("0123abcd", 64, True, True, True))
        self.assertEqual([event["ev"] for event in self.events], ["begin", "end"])

    def test_an_answer(self):
        self.play(BEGIN, {"ask": ABOUT, "for": 5}, {"sleep": 0.2}, {"end": {"outcome": "done"}})
        run, replies = self.run_it(), []
        self.until(lambda: len(self.events) == 2)
        run.answer(True, 2, replies.append)
        self.until(lambda: replies)
        run.answer(True, 1, replies.append)
        self.until(lambda: self.gone)
        self.assertEqual((replies, self.events[2]["answer"]), ([False, True], "yes"))
        self.assertTrue(all(call["key_is_right"] for call in self.calls("socket")))

    def test_ZB4_a_reply_that_does_not_come(self):
        self.play(BEGIN, {"mute": True}, {"ask": ABOUT, "for": 5}, {"end": {"outcome": "done"}})
        run, replies = self.run_it(), []
        self.until(lambda: len(self.events) == 2)
        run.answer(True, 1, replies.append)
        self.until(lambda: replies)
        self.assertEqual(replies, [None])

    def test_ZB6_the_guard_speaks_after_the_exit(self):
        self.play(BEGIN, {"after_exit": {"outcome": "frozen", "code": "frozen"}, "in": 0.5}, {"exit": 137})
        self.run_it()
        self.until(lambda: self.gone)
        self.assertEqual(self.events[-1]["outcome"], "frozen")

    def test_ZB6_output_that_somebody_holds_open(self):
        self.play(BEGIN, {"after_exit": {"outcome": "frozen"}, "in": 6}, {"exit": 1})
        self.run_it()
        self.until(lambda: self.gone, 4)
        self.assertEqual([event["ev"] for event in self.events], ["begin"])

    def test_a_stop_that_is_heard_and_one_that_is_not(self):
        self.play(BEGIN, {"sleep": 30})
        run = self.run_it()
        self.until(lambda: self.events)
        run.stop()
        self.until(lambda: self.gone, 2)
        self.assertEqual((self.events[-1]["outcome"], self.calls("stop")), ("stopped", []))
        self.play({"deaf": True}, BEGIN, {"sleep": 30})
        run = self.run_it()
        self.until(lambda: self.events)
        run.stop()
        self.until(lambda: self.gone, 9)
        self.assertEqual([call["home"] for call in self.calls("stop")], [str(self.folder / "home")])

    def test_ZB1_two_presses_at_once(self):
        first = self.press()
        time.sleep(0.05)
        second = self.press()
        said = [json.loads(line)[1] for press in (first, second) for line in press.communicate(timeout=10)[0].splitlines()]
        self.assertEqual((said[:3], said.count("box"), self.calls("run"), self.calls("stop")),
                         (["box", "the microphone is shut", "gone"], 1, [], []))

    def test_ZB1_the_box_that_has_it_does_not_answer(self):
        self.assertTrue(self.desktop.take())        # its loop does not run
        carried_out = []
        self.desktop.on_press = lambda: carried_out.append("a press that was given up")
        began = time.monotonic()
        said = [json.loads(line)[1] for line in self.press().communicate(timeout=10)[0].splitlines()]
        self.assertNotIn("box", said)
        self.assertEqual([call["home"] for call in self.calls("stop")], [str(self.folder / "home")])
        self.assertLess(time.monotonic() - began, 3)
        self.until(lambda: True)
        for _ in range(3):      # B4 of the audit: it wakes up, and that press is over
            self.loop.later(0.02, lambda: carried_out.append("awake"))
        self.until(lambda: carried_out.count("awake") == 3)
        self.assertEqual(set(carried_out), {"awake"})
        self.desktop.free()

    def test_ZB1_a_sessions_run_has_it(self):
        session = subprocess.Popen([sys.executable, "-B", "-c", SESSION, str(HERE.parent), str(self.folder / direct.LOCK), str(self.folder / "its")],
                                   stdout=subprocess.PIPE, text=True)
        self.addCleanup(session.stdout.close)
        self.addCleanup(session.wait)
        self.addCleanup(session.kill)
        self.assertEqual(session.stdout.readline(), "holds it\n")
        box = self.press()
        said = json.loads(box.stdout.readline())[1]
        self.assertEqual((said, [call["home"] for call in self.calls("stop")]),
                         ("Bir oturum fareyi ve klavyeyi kullanıyordu, durdurdum.", [str(self.folder / "its")]))
        self.assertIsNotNone(session.poll())

    # --- the audit
    def test_B4_the_line_of_somebody_who_has_gone_is_not_believed(self):
        gone = subprocess.Popen(["true"])
        gone.wait()
        (self.folder / direct.LOCK).write_text(json.dumps({"who": "run", "pid": gone.pid, "home": "/its/home"}) + "\n")
        with locks.alone(self.folder / direct.LOCK):        # it is held, and the new line is not written yet
            self.assertIsNone(self.desktop.who())
        with locks.alone(self.folder / direct.LOCK, {"who": "run", "pid": os.getppid(), "home": "/its/home"}):
            self.assertIsNone(self.desktop.who())           # that one lives, and does not hold it
        with locks.alone(self.folder / direct.LOCK, {"who": "run", "pid": os.getpid(), "home": "/its/home"}):
            self.assertEqual(self.desktop.who()["home"], "/its/home")

    def test_B4_a_press_that_waits_for_the_loop_is_carried_out_once(self):
        self.assertTrue(self.desktop.take())
        self.addCleanup(self.desktop.free)
        pressed, passed = [], []
        self.desktop.on_press = lambda: pressed.append(1)
        threading.Thread(target=lambda: passed.append(self.desktop.pass_on())).start()
        time.sleep(0.5)
        self.until(lambda: passed, 3)
        self.assertEqual((passed, pressed), ([True], [1]))

    def test_A8_the_box_is_ended_while_he_speaks(self):
        box = self.press()
        self.assertIn("box", box.stdout.readline())
        box.terminate()
        self.assertIn("the microphone is shut", box.communicate(timeout=5)[0])

    def test_B3_a_run_that_nobody_can_find_yet_is_ended_all_the_same(self):
        self.play({"stuck": 30})
        run = self.run_it()
        self.until(lambda: self.calls("run"))
        run.stop()
        self.until(lambda: self.gone, 6)
        self.assertEqual(len(self.calls("stop")), 1)

    def test_B3_two_ends_and_all_of_the_output_is_read(self):
        last = {"ev": "end", "outcome": "error", "code": "desktop"}
        self.play(BEGIN, {"say": {"ev": "end", "outcome": "done", "code": None}}, {"say": last}, {"exit": 3})
        self.run_it()
        self.until(lambda: self.gone)
        self.assertEqual([(event["ev"], event.get("outcome")) for event in self.events], [("begin", None), ("end", "done"), ("end", "error")])

    def test_B3_the_choices_come_in_their_order(self):
        told = []
        for level in ("medium", "low", "medium", "low"):
            self.tool.choose("gpt-6.3-astra", level, lambda why, level=level: told.append(level))
        self.tool.known(told.append)
        self.until(lambda: len(told) == 5)
        self.assertEqual((told[:4], told[4]["chosen"]), (["medium", "low", "medium", "low"], {"model": "gpt-6.3-astra", "effort": "low"}))

    def test_ZB11_the_brains(self):
        told = []
        self.tool.known(told.append)
        self.until(lambda: told)
        self.tool.choose("gpt-6.3-astra", "medium", told.append)
        self.until(lambda: len(told) == 2)
        self.tool.choose("gpt-6.3-astra", "high", told.append)
        self.until(lambda: len(told) == 3)
        self.assertEqual((len(told[0]["models"]), told[1:]), (3, [None, "the plan does not offer it"]))


if __name__ == "__main__":
    unittest.main()
