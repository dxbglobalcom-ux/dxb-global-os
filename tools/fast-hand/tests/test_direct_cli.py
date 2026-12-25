"""The cases of DIRECT.md that need the command line: ZA26 to ZA28, as the user's own box calls it."""
import fcntl
import json
import os
from pathlib import Path
import signal
import subprocess
import sys
import time

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from direct_bench import KEY, MARK
from harness import HERE, CLIBase, NoDesktop, configure_peer, process_events, stop_child

END = {"t", "m", "ev", "run", "outcome", "code", "exit_code", "message", "seconds", "carried", "cut", "typed", "seen", "unseen", "saved", "model",
       "effort"}
MODELS = {"models": [{"slug": "gpt-6.1-terra", "visibility": "list", "supported_reasoning_levels": [{"effort": "low"}, {"effort": "high"}]},
                     {"slug": "gpt-6.3-astra", "visibility": "list", "supported_reasoning_levels": [{"effort": "low"}, {"effort": "medium"}]},
                     {"slug": "gpt-reserve", "visibility": "hide", "supported_reasoning_levels": [{"effort": "low"}]}]}


class DirectCli(CLIBase):
    def setUp(self):
        super().setUp()
        configure_peer(self.home)
        self.env |= {"XDG_RUNTIME_DIR": str(self.home), "FAKE_DESKTOP": "{}"}
        self.lock = os.open(self.home / "dxb-fast-hand.lock", os.O_RDWR | os.O_CREAT, 0o600)
        self.addCleanup(os.close, self.lock)
        self.addCleanup(lambda: self.invoke("down"))

    def box_has_the_desktop(self):
        fcntl.flock(self.lock, fcntl.LOCK_EX)
        os.pwrite(self.lock, json.dumps({"who": "box", "pid": 1, "home": "/x"}).encode() + b"\n", 0)

    def start(self, *more, line=None, lock=None, flags=("--direct",), home=None, ending="\n"):
        lock = self.lock if lock is None else lock
        line = {"key": KEY, "mark": MARK, "lock": lock} if line is None else line
        process = subprocess.Popen(
            ["python3", "-B", str(HERE / "direct_desktop.py"), "run", "formu doldur", *flags, *more], stdin=subprocess.PIPE,
            stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, env=self.env | ({"FASTHAND_HOME": str(home)} if home else {}),
            pass_fds=(lock,), start_new_session=True)
        self.addCleanup(stop_child, process)
        process.stdin.write(json.dumps(line) + ending)
        process.stdin.close()
        process.stdin = None
        return process

    def ends(self, process, code, outcome, exit_code):
        out, errors = process.communicate(timeout=30)
        events = [json.loads(row) for row in out.splitlines()]
        self.assertEqual([event["ev"] for event in events].count("end"), 1, (out, errors))
        end = events[-1]
        self.assertEqual((end["ev"], end["code"], end["outcome"], end["exit_code"], process.returncode),
                         ("end", code, outcome, exit_code, exit_code), (end, errors))
        self.assertLessEqual(END, set(end))
        return events

    # --- ZA26
    def plan_offers(self):
        (self.home / ".codex").mkdir(exist_ok=True)
        (self.home / ".codex/models_cache.json").write_text(json.dumps(MODELS))

    def chosen(self, text):
        (self.home / ".config/dxb/fast-hand").mkdir(parents=True, exist_ok=True)
        (self.home / ".config/dxb/fast-hand/brain").write_text(text)

    def running(self):
        state = json.loads((self.home / "brain.json").read_text())
        return state["model"], state["effort"]

    def test_ZA26_which_brain(self):
        self.invoke("up")
        self.assertEqual(self.running(), ("gpt-6.1-terra", "low"))
        self.plan_offers()
        self.chosen("gpt-6.3-astra medium\n")
        self.invoke("up")
        self.assertEqual(self.running(), ("gpt-6.3-astra", "medium"))
        self.assertIn("FREEFALL_CODEX_EFFORT", process_events(self.home, "start")[-1]["names"])
        self.invoke("up", "--model", "gpt-6.1-terra", "--effort", "high")
        self.assertEqual(self.running(), ("gpt-6.1-terra", "high"))
        self.assertEqual(len(process_events(self.home, "start")), 3)

    def test_ZA26_a_brain_the_plan_does_not_offer(self):
        self.plan_offers()
        self.box_has_the_desktop()
        for more in (("--model", "gpt-9"), ("--effort", "ultra"), ("--model", "gpt-reserve")):
            began = time.monotonic()
            self.ends(self.start(*more), "model", "error", 3)
            self.assertLess(time.monotonic() - began, 1.5)
        self.assertEqual(process_events(self.home, "start"), [])

    def test_ZA26_choosing(self):
        self.assertEqual(json.loads(self.invoke("brains").stdout),
                         {"known": False, "models": [], "chosen": {"model": "gpt-6.1-terra", "effort": "low"}})
        self.plan_offers()
        self.invoke("choose", "gpt-6.3-astra", "medium")
        self.assertIn("ultra", self.invoke("choose", "gpt-6.3-astra", "ultra", expected=3).stderr)
        self.assertEqual(json.loads(self.invoke("brains").stdout),
                         {"known": True, "chosen": {"model": "gpt-6.3-astra", "effort": "medium"},
                          "models": [{"name": "gpt-6.1-terra", "levels": ["low", "high"]}, {"name": "gpt-6.3-astra", "levels": ["low", "medium"]}]})

    # --- ZA27
    def test_ZA27_the_box_has_the_desktop(self):
        self.box_has_the_desktop()
        other = self.home / "other"
        out, errors = self.start(flags=(), home=other).communicate(timeout=20)
        self.assertIn("the user's own box has the desktop", errors)
        self.assertEqual((out, process_events(self.home, "start")), ("", []))

    def test_ZA27_with_the_inherited_descriptor_it_runs(self):
        self.box_has_the_desktop()
        events = self.ends(self.start(), None, "done", 0)
        self.assertEqual((events[0]["ev"], events[0]["model"], events[0]["effort"]), ("begin", "gpt-6.1-terra", "low"))
        self.assertEqual({event["run"] for event in events}, {Path(events[0]["log"]).stem})

    def test_ZA27_a_descriptor_of_another_file(self):
        with open(self.home / "other-file", "w") as other:
            self.ends(self.start(lock=other.fileno()), "arguments", "error", 3)

    def test_B4_another_descriptor_of_the_right_file(self):
        """It holds no lock, whether the box has the desktop or nobody has."""
        for taken in (False, True):
            with self.subTest(taken=taken):
                if taken:
                    self.box_has_the_desktop()
                another = os.open(self.home / "dxb-fast-hand.lock", os.O_RDWR)
                self.addCleanup(os.close, another)
                self.ends(self.start(lock=another), "arguments", "error", 3)
        self.assertEqual(process_events(self.home, "start"), [])

    def test_B4_the_child_does_not_take_the_lock_again(self):
        self.enterContext(NoDesktop())
        import locks
        from unittest.mock import patch
        path = self.home / "dxb-fast-hand.lock"
        self.box_has_the_desktop()
        given = os.dup(self.lock)
        with patch.object(locks.fcntl, "flock", side_effect=AssertionError("taken again")):
            with locks.handed_over(path, given):
                pass
        with self.assertRaises(locks.Taken), locks.alone(path):
            pass

    def test_B4_who_comes_next_does_not_find_the_one_before(self):
        self.enterContext(NoDesktop())
        import locks
        path = self.home / "other.lock"
        with locks.alone(path, {"who": "run", "pid": os.getpid(), "home": "/x"}):
            self.assertEqual(locks.holder(path)["who"], "run")
        self.assertEqual(locks.holder(path), {})

    # --- B3
    def test_B3_a_line_without_its_end(self):
        self.box_has_the_desktop()
        for ending in ("", "\n{}\n"):
            with self.subTest(ending=ending):
                self.ends(self.start(ending=ending), "arguments", "error", 3)
        self.assertEqual(process_events(self.home, "start"), [])

    def test_B3_the_closing_of_the_desktop_fails(self):
        """`ends` counts them: one `end`, the last line, and its exit code is the program's."""
        self.box_has_the_desktop()
        self.env["FAKE_DESKTOP"] = '{"closing_fails": true}'
        self.ends(self.start(), None, "done", 0)

    def test_B3_stopped_when_all_is_there_and_the_run_has_not_begun(self):
        self.box_has_the_desktop()
        self.env["FAKE_DESKTOP"] = '{"slow_door_s": 1.5}'
        process = self.start()
        for line in process.stderr:
            if "at the door" in line:
                break
        process.send_signal(signal.SIGTERM)
        self.ends(process, None, "stopped", 2)
        self.assertEqual((self.home / "calls.jsonl").read_text() if (self.home / "calls.jsonl").exists() else "", "")

    # --- ZA28 (its end in the middle of a text: test_direct.py)
    def test_ZA28_wrong_arguments(self):
        for more, line in ((("--scale", "9"), None), (("--dry-run",), None), ((), {"key": KEY}), ((), {"key": "x", "mark": MARK, "lock": 3})):
            with self.subTest(more=more, line=line):
                self.ends(self.start(*more, line=line), "arguments", "error", 3)

    def test_ZA28_no_brain(self):
        self.box_has_the_desktop()
        self.env["FASTHAND_BRAIN_COMMAND"] = '["/nowhere/brain"]'
        self.ends(self.start(), "brain", "error", 3)

    def test_ZA28_stopped_before_the_brain_answers(self):
        self.box_has_the_desktop()
        self.env["FAKE_DESKTOP"] = '{"open_s": 3}'
        process = self.start()
        time.sleep(1.2)
        process.send_signal(signal.SIGTERM)
        self.ends(process, None, "stopped", 2)
        self.assertEqual((self.home / "calls.jsonl").read_text() if (self.home / "calls.jsonl").exists() else "", "")
