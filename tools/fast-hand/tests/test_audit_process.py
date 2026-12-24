"""Findings A10, B4, B5 and B6 of the audit: who owns the desktop and the brain, what is kept, and what the log yields."""
import fcntl
import json
import os
from pathlib import Path
import stat
import subprocess
import sys
import threading
import time
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from harness import (NoDesktop, CLI, CLIBase, HERE, Sandbox, TEXT, configure_peer, picture, process_events, records,
                     stop_child)
with NoDesktop():
    import brain
    from runlog import summary
from audit_bench import AuditRun

# A brain that starts a helper, in a session of its own when all goes well, then becomes the fake or fails.
MOTHER = """
import os, subprocess, sys, time
child = subprocess.Popen(["sleep", "60"], start_new_session=%r)
open(os.path.join(os.getcwd(), "child"), "w").write(str(child.pid))
if %r:
    sys.exit(7)
os.execvp("python3", ["python3", %r, *sys.argv[1:]])
"""


def mode(path):
    return stat.S_IMODE(path.stat().st_mode)


def alive(pid):
    try:
        return Path(f"/proc/{pid}/stat").read_text().rpartition(")")[2].split()[0] != "Z"
    except (FileNotFoundError, ProcessLookupError):
        return False


class Cli(CLIBase):
    def setUp(self):
        super().setUp()
        configure_peer(self.home)
        self.png = self.home / "p.png"
        picture().save(self.png)
        self.args = ["run", "x", "--dry-run", "--picture", str(self.png)]
        self.addCleanup(subprocess.run, ["python3", str(CLI), "down"], env=self.env, timeout=20, capture_output=True)

    def running(self):
        """A run that waits for its brain's first line."""
        configure_peer(self.home, delay=20)
        run = subprocess.Popen(["python3", str(CLI), *self.args], env=self.env, text=True, stdout=subprocess.PIPE,
                               stderr=subprocess.PIPE)
        self.addCleanup(stop_child, run)
        self.until(lambda: process_events(self.home, TEXT) or run.poll() is not None, timeout=20, label="the run")
        return run

    def mother(self, fails):
        script = self.home / "mother.py"
        script.write_text(MOTHER % (not fails, fails, str(HERE / "fake_brain.py")))
        self.env["FASTHAND_BRAIN_COMMAND"] = json.dumps(["python3", str(script)])

    def child(self):
        return int((self.home / "work/child").read_text())

    # --- B4
    def test_B4_down_leaves_a_running_run_alone(self):
        run = self.running()
        self.invoke("down", expected=3)
        self.assertIsNone(run.poll())
        self.assertEqual(self.status()["run"]["request"], "x")
        self.assertEqual(process_events(self.home, "interrupt"), [])
        self.invoke("stop")
        run.communicate(timeout=6)
        self.assertEqual(run.returncode, 2)
        self.invoke("down")

    def test_B4_what_the_brain_started_goes_down_with_it(self):
        self.mother(fails=False)
        self.invoke("up")
        child = self.child()
        self.assertTrue(alive(child))
        self.invoke("down")
        self.until(lambda: not alive(child), label="the end of what the brain started")

    def test_B4_a_failed_start_leaves_nothing(self):
        self.mother(fails=True)
        self.invoke("up", expected=3)
        self.until(lambda: not alive(self.child()), label="the end of what the brain started")

    def test_B4_one_desktop_one_hand(self):
        """Another home, the same desktop: refused before anything of the desktop or the brain is touched."""
        desktop = self.home / "runtime"
        desktop.mkdir()
        self.env["XDG_RUNTIME_DIR"] = str(desktop)
        with open(desktop / "dxb-fast-hand.lock", "w") as held:
            fcntl.flock(held, fcntl.LOCK_EX)
            refused = self.invoke("run", "x", expected=3)
            self.assertIn("desktop", refused.stderr)
            self.assertEqual(process_events(self.home, "start"), [])
            self.invoke(*self.args)     # a dry run touches no mouse and needs no lock

    # --- B5
    def test_B5_only_the_owner_may_read(self):
        logs = self.home / "logs"
        logs.mkdir()
        (self.home / "tessdata").mkdir()
        own = self.home / "codex-home"
        own.mkdir()
        (own / "x").write_text("")
        for path in (logs / "brain.log", logs / "old.jsonl"):
            path.write_text("")
            path.chmod(0o664)
        for folder in (self.home, logs, self.home / "tessdata", own):
            folder.chmod(0o775)
        (own / "x").chmod(0o664)
        self.invoke(*self.args)
        for folder in (self.home, logs, self.home / "tessdata", self.home / "work"):
            self.assertEqual(oct(mode(folder)), oct(0o700), folder)
        self.assertGreaterEqual(len(list(logs.iterdir())), 3)
        for path in logs.iterdir():
            self.assertEqual(oct(mode(path)), oct(0o600), path)
        self.assertEqual(oct(mode(self.home / "brain.json")), oct(0o600))
        self.assertEqual((mode(own), mode(own / "x")), (0o775, 0o664), "codex-home is not ours to change")

    def test_B5_the_brain_gets_only_what_it_needs(self):
        self.env.update(DBUS_SESSION_BUS_ADDRESS="unix:path=/nowhere", WAYLAND_DISPLAY="w-9", DISPLAY=":9",
                        PGPASSWORD="x", SSH_AUTH_SOCK="/nowhere", GITHUB_TOKEN="x", LANG="tr_TR.UTF-8", LC_ALL="C.UTF-8", USER="u",
                        HTTPS_PROXY="", SSL_CERT_FILE="")
        self.invoke("up")
        [start] = process_events(self.home, "start")
        self.assertEqual(set(start["names"]) - {"LC_CTYPE"},
                         {"PATH", "HOME", "USER", "TMPDIR", "LANG", "LC_ALL", "HTTPS_PROXY", "SSL_CERT_FILE",
                          "CODEX_HOME", "FREEFALL_OWNER_TOKEN"})

    # --- B3, B6
    def test_B3_a_question_does_not_wait_for_ever(self):
        for seconds in ("inf", "nan", "-1", "0"):
            with self.subTest(seconds=seconds):
                self.invoke(*self.args, "--ask-timeout", seconds, expected=3)
                self.assertEqual(process_events(self.home, "start"), [])

    def test_B6_the_log_also_yields_the_start(self):
        self.invoke(*self.args)
        [path] = (self.home / "logs").glob("*.jsonl")
        request, end = records(path)[0], records(path)[-1]
        self.assertGreater(request["m"], request["called"])
        self.assertAlmostEqual(end["start_s"], request["m"] - request["called"], delta=0.002)
        self.assertGreater(end["start_s"], 0.05)

    def test_A10_status_says_how_much_was_carried(self):
        self.invoke(*self.args)
        self.assertEqual(self.status()["last"]["carried"], 0)


class IdleWatch(Sandbox):
    def test_B4_the_idle_watch_waits_for_a_run(self):
        configure_peer(self.home)
        self.enterContext(patch.object(brain, "IDLE_S", 0.2))
        started = brain.ensure(self.home, "m")
        self.addCleanup(brain.down, self.home)
        # Reaped here: this process is the parent.
        reaper = threading.Thread(target=os.waitpid, args=(started.pid, 0), daemon=True)
        reaper.start()
        folder = os.open(self.home, os.O_RDONLY)
        fcntl.flock(folder, fcntl.LOCK_EX)
        watch = threading.Thread(target=brain._stop_when_idle, args=(self.home,), daemon=True)
        watch.start()
        time.sleep(1)
        self.assertTrue(alive(started.pid), "stopped in the middle of a run")
        os.close(folder)
        self.until(lambda: not alive(started.pid), label="the idle brain's end")
        watch.join(3)
        self.assertFalse(watch.is_alive())


class Log(AuditRun):
    def sample(self, *rows):
        path = self.home / "sample.jsonl"
        path.write_text("".join(json.dumps(row) + "\n" for row in rows))
        return summary(path)

    def test_B6_durations_come_from_the_steady_clock(self):
        """The wall clock was set back by an hour during the run."""
        times = self.sample(
            {"ev": "request", "t": 5000, "m": 10, "called": 8.5, "dry_run": False},
            {"ev": "line", "t": 1401, "m": 11, "batch": 1},
            {"ev": "input", "t": 1401.2, "m": 11.4, "at": 1.25},
            {"ev": "step", "t": 1402, "m": 12, "verb": "click", "outcome": "carried"},
            {"ev": "line", "t": 1403, "m": 13, "batch": 2},
            {"ev": "step", "t": 1403.5, "m": 13.5, "verb": "press", "outcome": "carried"},
            {"ev": "step", "t": 1403.6, "m": 13.6, "verb": "release", "outcome": "carried"},
            {"ev": "end", "t": 1404, "m": 14, "outcome": "done"})
        self.assertEqual(times, {"start_s": 1.5, "first_decision_s": 1, "first_input_s": 1.25, "first_step_s": 2, "done_s": 4,
                                 "batches": 2, "carried": 2, "questions": 0, "asked_s": 0})

    def test_B6_first_input_of_a_line_that_was_then_refused(self):
        """Two letters went out before the window changed: no step was carried, but there was input."""
        self.after_call(("_ks", 98, False), lambda: self.eye.set(front="Other"))
        self.launch([['type "abc"']])
        self.finish()
        self.results("stale_target")
        end = self.events("end")[0]
        self.assertIsNone(end["first_step_s"])
        self.assertGreater(end["first_input_s"], 0)
        self.assertEqual(end["carried"], 0)

    def test_B6_first_input_of_a_line_a_stop_cut_off(self):
        self.after_call(("_ks", 98, False), lambda: self.client.stop())
        self.launch([['type "abc"']])
        self.stopped()
        self.assertGreater(self.events("end")[0]["first_input_s"], 0)

    def test_A10_a_done_in_which_nothing_was_done(self):
        self.launch([['done "Bitti"']])
        self.finish(message="Bitti")
        self.assertEqual(self.events("end")[0]["carried"], 0)

    def test_A10_acting_lines_are_counted(self):
        self.launch([["press a", "hold shift", "release shift", "wait 1", "click 860 360", 'done "x"']])
        self.finish(message="x")
        self.assertEqual(self.events("end")[0]["carried"], 3)

    def test_B6_a_frame_and_its_metadata_stay_together(self):
        """While a frame's bytes are on their way another message wants to go out."""
        import asyncio
        import wire
        post = wire.Wire.post_frame
        async def slowly(this, *frame):
            send, first = this._link.send, True
            async def sending(message):
                await send(message)
                if isinstance(message, bytes):
                    await asyncio.sleep(0.05)
            this._link.send = sending
            try:
                await post(this, *frame)
            finally:
                del this._link.send
        self.enterContext(patch.object(wire.Wire, "post_frame", slowly))
        self.launch([["press a"] * 1 + [f"wait {n}" for n in range(10, 30)]], heartbeat_s=0.05)
        self.finish()
