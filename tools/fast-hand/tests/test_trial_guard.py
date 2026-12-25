"""A run that freezes is ended from outside, and a healthy one never: real processes, a made-up desktop."""
import io
import json
import os
from contextlib import redirect_stderr, redirect_stdout, suppress
from pathlib import Path
import signal
import stat
import subprocess
import sys
import time
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from harness import CLI, CLIBase, HERE, NoDesktop, process_events, records, stop_child
with NoDesktop():
    import fasthand

LONG = 'type "' + "a" * 90 + '"'            # 3.6 seconds
A_DOWN, A_UP = ["_ks", 0x61, True], ["_ks", 0x61, False]
QUICK = {"ALIVE_S": 1}      # instead of 3 s, where the test is not about the time itself
KILLED = (-signal.SIGUSR1, -signal.SIGKILL)


class RealRun(CLIBase):
    def setUp(self):
        super().setUp()
        (self.home / "runtime").mkdir()
        self.env["XDG_RUNTIME_DIR"] = str(self.home / "runtime")
        self.addCleanup(subprocess.run, ["python3", str(CLI), "down"], env=self.env, timeout=20, capture_output=True)

    def real(self, *script, delay=0, flags=(), command=("run", "x"), **desktop):
        """A real run that plays these batches, on a desktop that behaves as `made_up_desktop.py` says."""
        (self.home / "script.json").write_text(json.dumps({"script": script, "delay": delay}))
        program = [str(HERE / "made_up_desktop.py"), *command] if "--dry-run" not in flags else [str(CLI), *command]
        run = subprocess.Popen(["python3", *program, *flags], env=self.env | {"FAKE_DESKTOP": json.dumps(desktop)},
                               text=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
        self.addCleanup(self.clear_away, run)
        return run

    def clear_away(self, run):
        with suppress(ProcessLookupError):
            run.kill()
        run.wait(5)
        stop_child(run)
        left = self.guards()
        for pid in left:
            os.kill(pid, signal.SIGKILL)

    def guards(self):
        """The guards over runs of this home that are alive."""
        found = []
        for entry in Path("/proc").iterdir():
            with suppress(OSError):
                words = (entry / "cmdline").read_bytes() if entry.name.isdigit() else b""
                if b"/guard.py\0" in words and os.fsencode(self.home) in words:
                    found.append(int(entry.name))
        return found

    def calls(self, *call):
        path = self.home / "calls.jsonl"
        made = records(path) if path.exists() else []
        return [row for row in made if not call or row[1:] == list(call)]

    def until_typed(self, run, letters):
        self.until(lambda: len(self.calls(*A_DOWN)) >= letters or run.poll() is not None, timeout=15, label="letters")
        self.assertIsNone(run.poll(), "the run ended by itself")

    def frozen(self, run, letters=5):
        """The run is stopped in the middle of a text; gives the moment."""
        self.until_typed(run, letters)
        run.send_signal(signal.SIGSTOP)
        return time.monotonic()

    def log(self):
        [path] = (self.home / "logs").glob("*.jsonl")
        return path

    def ended(self, run, since, within):
        """The run was ended from outside, and says so."""
        try:
            code = run.wait(within + 1)
        except subprocess.TimeoutExpired:
            self.fail(f"the frozen run is still there after {within + 1} s")
        self.assertLess(time.monotonic() - since, within)
        self.assertIn(code, KILLED)
        out = run.stdout.read()
        error, end = records(self.log())[-2:]
        self.assertEqual((error["ev"], error["code"]), ("error", "frozen"))
        self.assertEqual((end["ev"], end["outcome"], end["exit_code"]), ("end", "frozen", 128 - code))
        self.assertEqual(sum(row["ev"] == "end" for row in records(self.log())), 1)
        self.until(lambda: not self.guards(), timeout=2, label="the guard's end")
        return error, end, out

    def stacks(self, error):
        path = Path(error["stacks"])
        self.assertEqual(path, self.log().with_suffix(".stacks"))
        self.assertEqual(stat.S_IMODE(path.stat().st_mode), 0o600)
        text = path.read_text()
        self.assertGreater(text.count("hread 0x"), 1, text)
        self.assertIn("(most recent call first)", text)
        return text

    def nothing_left_of_the_guard(self):
        self.until(lambda: not self.guards(), timeout=1, label="the guard's end")
        self.assertEqual(list((self.home / "logs").glob("*.stacks")), [])


class Frozen(RealRun):
    def test_F2_F7_a_stopped_run_is_ended_and_the_next_one_goes_on(self):
        run = self.real([LONG])
        since = self.frozen(run)
        typed = len(self.calls(*A_DOWN))
        error, end, out = self.ended(run, since, 4)
        self.assertEqual(run.returncode, -signal.SIGUSR1)
        self.assertLessEqual(len(self.calls(*A_DOWN)) - typed, 1)
        self.stacks(error)
        self.assertEqual(json.loads(out.splitlines()[-1]), end)
        self.assertEqual(end["batches"], 1)
        now = self.status()
        self.assertEqual((now["run"], now["question"], now["last"]), (None, None, end))
        again = self.real(['type "a"', 'done "x"'])
        out, err = again.communicate(timeout=20)
        self.assertEqual(again.returncode, 0, err)
        self.invoke("down")

    def test_F3_every_thread_stands_still_with_a_key_down(self):
        """Like the freeze of the trial: the interpreter is held and never given back."""
        run = self.real([LONG], sticks_at={"call": A_DOWN, "how": "whole", "nth": 5})
        self.until_typed(run, 5)
        error, end, _ = self.ended(run, self.calls(*A_DOWN)[4][0], 4)
        self.assertIn("in stuck", self.stacks(error))
        self.assertIn("in _letter", self.stacks(error))
        self.assertRegex(error["message"], r"\ba\b")
        self.assertEqual(len(self.calls(*A_DOWN)), 5)

    def test_F3_every_thread_stands_still_with_nothing_down(self):
        run = self.real(["move 10 10"], sticks_at={"call": ["move", 20, 20], "how": "whole"}, times=QUICK)
        self.until(lambda: self.calls("move", 20, 20), timeout=15, label="the move")
        error, _, _ = self.ended(run, self.calls("move", 20, 20)[0][0], 3)
        self.assertRegex(error["message"], "sign of life")

    def test_F4_a_key_that_never_comes_up_while_all_else_lives(self):
        run = self.real([LONG], sticks_at={"call": A_UP, "how": "alone", "nth": 3})
        self.until_typed(run, 3)
        error, _, _ = self.ended(run, self.calls(*A_DOWN)[2][0], 4)
        self.assertRegex(error["message"], r"\ba\b")
        self.assertIn("in _letter", self.stacks(error))

    def test_F4_a_button_that_never_comes_up(self):
        run = self.real(["click 10 10"], sticks_at={"call": ["button", "left", False], "how": "alone"},
                        times={"RESTING_S": 2})
        self.until(lambda: self.calls("button", "left", True), timeout=15, label="the press")
        error, _, _ = self.ended(run, self.calls("button", "left", True)[0][0], 5)
        self.assertRegex(error["message"], "mouse_left")

    def test_F11_down_and_sigterm_against_a_frozen_run(self):
        run = self.real([LONG])
        since = self.frozen(run)
        run.send_signal(signal.SIGTERM)
        began = time.monotonic()
        self.invoke("down", expected=3)
        self.assertLess(time.monotonic() - began, 1.5)
        self.ended(run, since, 4)
        self.invoke("down")

    def test_F13_a_freeze_after_the_end(self):
        run = self.real(['type "a"', 'done "x"'], sticks_closing="whole", times=QUICK)
        try:
            code = run.wait(20)
        except subprocess.TimeoutExpired:
            self.fail("the run froze on its way out and is still there")
        self.assertIn(code, KILLED)
        rows = records(self.log())
        self.until(lambda: not self.guards(), timeout=2, label="the guard's end")
        self.assertEqual([row["outcome"] for row in rows if row["ev"] == "end"], ["done"])
        self.assertEqual(rows, records(self.log()))
        self.assertEqual(rows[-1]["ev"], "end")


class Healthy(RealRun):
    def test_F5_holds_nothing_healthy_is_ended(self):
        """Every one of these lasts longer than the time the sign of life is good for here."""
        lines = [["wait 1000", 'type "' + "a" * 40 + '"', "hold shift", "wait 1000", "click 10 10", "drag 10 10 200 200", "release shift",
                  "press ctrl+shift+a"], ["press del", 'type "ğ"', 'done "x"']]
        run = self.real(*lines, open_s=1, delay=1, times={"ALIVE_S": 0.7})
        self.until(lambda: self.status()["question"] or run.poll() is not None, timeout=30, label="the question")
        self.assertEqual(len(self.guards()), 1)
        time.sleep(1)
        self.invoke("answer", "yes")
        out, err = run.communicate(timeout=20)
        self.assertEqual(run.returncode, 0, (out, err))
        self.assertEqual([row["outcome"] for row in records(self.log()) if row["ev"] == "step"],
                         ["acknowledged", "carried", "carried", "acknowledged", *["carried"] * 6, "acknowledged"])
        self.nothing_left_of_the_guard()

    def test_F14_holds_a_machine_that_stood_still_as_a_whole(self):
        """Run and guard were both held up for longer than the sign is good for; then both go on."""
        run = self.real(["wait 3000", 'done "x"'], times=QUICK)
        self.until(lambda: any(row["ev"] == "line" for path in (self.home / "logs").glob("*.jsonl")
                               for row in records(path)), timeout=15, label="the wait")
        [guard] = self.guards()
        run.send_signal(signal.SIGSTOP)
        os.kill(guard, signal.SIGSTOP)
        time.sleep(2)
        os.kill(guard, signal.SIGCONT)
        time.sleep(0.15)
        run.send_signal(signal.SIGCONT)
        out, err = run.communicate(timeout=20)
        self.assertEqual(run.returncode, 0, (out, err))

    def test_F15_the_guard_is_killed(self):
        run = self.real([LONG])
        self.until_typed(run, 3)
        [guard] = self.guards()
        os.kill(guard, signal.SIGKILL)
        self.assertEqual(run.wait(5), 2)
        self.assertLess(len(self.calls(*A_DOWN)), 40)
        self.assertIn("guard", run.stderr.read())


class GuardsEnd(RealRun):
    def guarded(self, *script, **more):
        run = self.real(*script, **more)
        self.until(lambda: self.guards() or run.poll() is not None, timeout=5, label="the guard")
        self.assertEqual(len(self.guards()), 1)
        return run

    def leaves(self, run, code):
        self.assertEqual(run.wait(20), code, run.stderr.read())
        self.nothing_left_of_the_guard()
        return records(self.log())

    def test_F6_after_every_way_out(self):
        self.assertEqual(self.leaves(self.guarded(['done "x"']), 0)[-1]["outcome"], "done")

    def test_F6_after_a_no(self):
        run = self.guarded(["press del"])
        self.until(lambda: self.status()["question"], timeout=15, label="the question")
        self.invoke("answer", "no")
        self.assertEqual(self.leaves(run, 2)[-1]["outcome"], "no")

    def test_F6_F9_after_a_stop_which_waits_for_the_end(self):
        run = self.guarded(["wait 9000"])
        self.until(lambda: process_events(self.home, "input.text.append"), timeout=15, label="the request")
        self.invoke("stop")
        state = Path(f"/proc/{run.pid}/stat").read_text().rpartition(")")[2].split()[0]
        self.assertEqual(state, "Z", "stop came back before the run was gone")
        self.assertEqual(self.leaves(run, 2)[-1]["outcome"], "stopped")

    def test_F6_after_an_error(self):
        self.assertEqual(self.leaves(self.guarded(["fly 1 2"]), 3)[-1]["outcome"], "error")

    def test_F6_after_a_refusal_at_the_start(self):
        run = self.guarded(['done "x"'], open_s=0.5, flags=("--scale", "0.1"))
        self.assertEqual(run.wait(20), 3)
        self.nothing_left_of_the_guard()
        self.assertEqual(list((self.home / "logs").glob("*.jsonl")), [])

    def test_F6_after_a_kill_from_elsewhere(self):
        run = self.guarded([LONG])
        self.until_typed(run, 3)
        run.kill()
        rows = self.leaves(run, -signal.SIGKILL)
        self.assertNotIn("end", [row["ev"] for row in rows])


class Stop(RealRun):
    def stop_with(self, **times):
        """The `stop` command in this process, with other times for its waits."""
        import guard
        with patch.multiple(guard, **times), redirect_stdout(io.StringIO()), redirect_stderr(io.StringIO()):
            return fasthand.main(["stop"])

    def test_F8_a_frozen_run_without_a_guard(self):
        run = self.real([LONG], no_guard="off")
        since = self.frozen(run)
        self.assertEqual(self.guards(), [])
        self.invoke("stop")
        self.ended(run, since, 8)
        self.invoke("stop", expected=1)
        self.invoke("down")

    def test_F8_a_run_that_froze_in_the_middle_of_a_line_of_its_log(self):
        run = self.real([LONG], no_guard="off")
        since = self.frozen(run)
        with self.log().open("ab") as log:
            log.write(b'{"t": 1798167391.7610335, "m":')
        self.invoke("stop")
        self.ended(run, since, 8)

    def test_F8_a_frozen_dry_run(self):
        from harness import picture
        picture().save(self.home / "p.png")
        run = self.real(['done "x"'], delay=20, flags=("--dry-run", "--picture", str(self.home / "p.png")))
        self.until(lambda: process_events(self.home, "input.text.append"), timeout=15, label="the request")
        self.assertEqual(self.guards(), [])
        run.send_signal(signal.SIGSTOP)
        since = time.monotonic()
        self.assertEqual(self.stop_with(NO_ANSWER_S=0.3), 0)
        error, _, _ = self.ended(run, since, 4)
        self.assertIsNone(error["stacks"])

    def test_F8_a_run_that_says_yes_and_does_not_end(self):
        """Its closing never comes back, but the process lives. The ten seconds are made two here."""
        run = self.real(["wait 9000"], sticks_closing="alone")
        self.until(lambda: process_events(self.home, "input.text.append"), timeout=15, label="the request")
        began = time.monotonic()
        self.assertEqual(self.stop_with(WIND_DOWN_S=2), 0)
        self.assertGreater(time.monotonic() - began, 1.9)
        self.assertLess(time.monotonic() - began, 5)
        self.assertIn(run.wait(1), KILLED)
        self.assertEqual(records(self.log())[-1]["outcome"], "stopped")

    def test_F9_while_the_desktop_is_being_opened(self):
        run = self.real([LONG], open_s=8)
        self.until(lambda: (self.home / "run.json").exists() or run.poll() is not None, timeout=10, label="run.json")
        self.assertEqual(stat.S_IMODE((self.home / "run.json").stat().st_mode), 0o600)
        time.sleep(0.5)
        self.invoke("stop")
        self.assertEqual(run.wait(1), 2)
        self.assertEqual(self.calls(), [])
        self.assertFalse((self.home / "run.json").exists())

    def test_F10_holds_never_another_process(self):
        self.invoke("status")
        (self.home / "logs").mkdir(exist_ok=True)
        stranger = subprocess.Popen(["sleep", "30"])
        self.addCleanup(stop_child, stranger)
        born = int(Path(f"/proc/{stranger.pid}/stat").read_text().rpartition(")")[2].split()[19])
        gone = subprocess.Popen(["true"])
        gone.wait()
        log = str(self.home / "logs/x.jsonl")
        for text in (json.dumps({"pid": stranger.pid, "born": born + 1, "log": log}),
                     json.dumps({"pid": gone.pid, "born": born, "log": log}), '{"pid": 1'):
            with self.subTest(text=text):
                (self.home / "run.json").write_text(text)
                self.invoke("stop", expected=1)
                self.assertIsNone(stranger.poll())
                self.assertEqual(list((self.home / "logs").glob("x*")), [])

    def test_F12_no_guard_no_run(self):
        run = self.real([LONG], no_guard="broken")
        try:
            self.assertEqual(run.wait(15), 3)
        except subprocess.TimeoutExpired:
            self.fail("the run went on without a guard")
        self.assertIn("guard", run.stderr.read())
        self.assertEqual(self.calls(), [])
