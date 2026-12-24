import ctypes
import json
import os
from pathlib import Path
import signal
import stat
import subprocess
import sys
import threading

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from harness import NoDesktop
with NoDesktop():
    from client import serve_control
from harness import (CLI, HERE, CLIBase, Run, K, TEXT, process_events, records, picture,
                     configure_peer, stop_child)


class Commands(CLIBase):
    def setUp(self):
        super().setUp()
        configure_peer(self.home)
        self.png = self.home / "p.png"
        picture().save(self.png)
        self.args = ["run", "x", "--dry-run", "--picture", str(self.png)]
        # Linux: adopt only orphaned descendants, then reap the fake by recorded pid.
        prctl = ctypes.CDLL(None).prctl
        previous = ctypes.c_int()
        self.assertEqual(prctl(37, ctypes.byref(previous), 0, 0, 0), 0)
        self.assertEqual(prctl(36, 1, 0, 0, 0), 0)
        self.addCleanup(prctl, 36, previous.value, 0, 0, 0)
        # A daemon adopted here must be reaped even while "down" waits for it.
        done = threading.Event()
        def reap():
            while not done.wait(0.02):
                for start in self.starts():
                    try:
                        os.waitpid(start["pid"], os.WNOHANG)
                    except ChildProcessError:
                        pass
        reaper = threading.Thread(target=reap, name="fake-brain-reaper", daemon=True)
        reaper.start()
        self.addCleanup(reaper.join)
        self.addCleanup(done.set)
        self.addCleanup(self.cleanup_processes)

    def starts(self):
        return process_events(self.home, "start")

    def alive(self, pid):
        try:
            if os.waitpid(pid, os.WNOHANG)[0]:
                return False
        except ChildProcessError:
            pass
        try:
            argv = Path(f"/proc/{pid}/cmdline").read_bytes().split(b"\0")
        except (FileNotFoundError, ProcessLookupError):
            return False
        return os.fsencode(HERE / "fake_brain.py") in argv

    def cleanup_processes(self):
        try:
            if self.starts() or (self.home / "brain.json").exists():
                subprocess.run(["python3", str(CLI), "down"], env=self.env, timeout=9,
                               stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        finally:
            for start in self.starts():
                pid = start["pid"]
                if self.alive(pid):
                    try:
                        os.kill(pid, signal.SIGKILL)
                    except ProcessLookupError:
                        pass
                self.until(lambda: not self.alive(pid), label="fake brain exit")

    def brain(self):
        path = self.home / "brain.json"
        self.assertEqual(stat.S_IMODE(path.stat().st_mode), 0o600)
        return json.loads(path.read_text())

    def logs(self):
        return list((self.home / "logs").glob("*.jsonl"))

    def dry(self, *more):
        proc = self.invoke(*self.args, *more)
        rows = [json.loads(row) for row in proc.stdout.splitlines()]
        self.assertEqual([row["ev"] for row in rows], ["end"])
        self.assertEqual((rows[-1]["outcome"], rows[-1]["message"], rows[-1]["exit_code"]),
                         ("done", "Bitti", 0))
        token = self.brain()["token"]
        self.assertNotIn(token, proc.stdout+proc.stderr)
        return rows[-1]

    def test_C13_dry_picture_log(self):
        end = self.dry()
        [path] = self.logs()
        self.assertRegex(path.name, r"^\d{8}-\d{6}-\d+\.jsonl$")
        self.assertEqual(stat.S_IMODE(path.stat().st_mode), 0o600)
        rows = records(path)
        self.assertEqual(rows[-1], end)
        self.assertEqual([e["line"] for e in rows if e["ev"] == "line"], ["click 860 360", 'done "Bitti"'])
        self.assertNotIn(self.brain()["token"], path.read_text())
        self.assertEqual(self.status()["last"], end)

    def test_C14_warm_reuse(self):
        self.dry()
        [start] = self.starts()
        first = self.status()["brain"]
        self.assertEqual(first["pid"], start["pid"])
        self.assertEqual(first["model"], "gpt-6.1-terra")
        self.dry()
        self.assertEqual(self.status()["brain"], first)
        self.assertEqual(self.starts(), [start])
        self.assertTrue(self.alive(start["pid"]))

    def test_C15_new_model(self):
        self.dry()
        first = self.brain()
        self.dry("--model", "gpt-6-luna")
        old, new = self.starts()
        self.assertEqual(old["pid"], first["pid"])
        self.assertFalse(self.alive(old["pid"]))
        self.assertTrue(self.alive(new["pid"]))
        self.assertEqual(new["argv"][new["argv"].index("--provider")+1], "chatgpt:gpt-6-luna")
        self.assertEqual(self.status()["brain"]["pid"], new["pid"])
        self.assertNotEqual(first["token"], self.brain()["token"])

    def test_C16_down_twice(self):
        self.invoke("up")
        [start] = self.starts()
        self.invoke("down")
        self.assertFalse(self.alive(start["pid"]))
        self.assertEqual([e["pid"] for e in process_events(self.home, "interrupt")], [start["pid"]])
        self.assertIsNone(self.status()["brain"])
        self.invoke("down")
        self.assertEqual(len(self.starts()), 1)

    def test_C17_launch_environment(self):
        self.dry()
        [start] = self.starts()
        state = self.brain()
        self.assertEqual(start["cwd"], str(self.home / "work"))
        self.assertEqual(start["codex"], str(self.home / "codex-home"))
        self.assertTrue(start["hex_token"])
        self.assertFalse(start["token_in_args"])
        self.assertRegex(state["token"], r"\A[0-9a-fA-F]{64}\Z")
        self.assertEqual(start["argv"], [str(HERE / "fake_brain.py"), "serve", "--config",
                                         str(self.home / "brain.toml"), "--provider",
                                         "chatgpt:gpt-6.1-terra", "--port", str(state["port"])])
        self.assertNotIn("KEEP_ME", start["names"])  # audit B5: only what the brain needs
        self.assertIn("FREEFALL_OWNER_TOKEN", start["names"])
        self.assertEqual([n for n in start["names"] if n.endswith("_API_KEY") or
                          n.startswith(("CLAUDE", "ANTHROPIC", "OPENAI", "FASTHAND_"))], [])
        self.assertIn("fake brain ready", (self.home / "logs/brain.log").read_text())
        status = self.invoke("status")
        self.assertNotIn(state["token"], status.stdout+status.stderr)
        self.assertEqual(json.loads(status.stdout)["brain"],
                         {"pid": start["pid"], "model": "gpt-6.1-terra", "port": state["port"]})

    def test_C18_exclusive_and_stop(self):
        configure_peer(self.home, delay=20)
        proc = subprocess.Popen(["python3", str(CLI), *self.args], env=self.env, text=True,
                                stdout=subprocess.PIPE, stderr=subprocess.PIPE)
        self.addCleanup(stop_child, proc)
        self.until(lambda: process_events(self.home, TEXT) or proc.poll() is not None,
                   timeout=23, label="first CLI request")
        self.assertIsNone(proc.poll())
        status = self.status()
        self.assertEqual(status["run"]["request"], "x")
        self.assertGreaterEqual(status["run"]["seconds"], 0)
        self.assertIsNone(status["question"])
        self.assertEqual(stat.S_IMODE((self.home / "control.sock").stat().st_mode), 0o600)
        self.invoke(*self.args, expected=3, timeout=20)
        self.assertIsNone(proc.poll())
        self.assertEqual(self.status()["run"]["request"], "x")
        self.invoke("stop")
        out, err = proc.communicate(timeout=6)
        self.assertEqual(proc.returncode, 2, err)
        self.assertEqual(json.loads(out.splitlines()[-1])["outcome"], "stopped")
        self.assertEqual(len(process_events(self.home, TEXT)), 1)

    def test_C19_no_run(self):
        self.invoke("answer", "yes", expected=1)
        self.invoke("stop", expected=1)
        self.assertEqual(self.starts(), [])

    def test_C20_invalid_arguments(self):
        for args in [["run", ""], ["run", "x", "--picture", str(self.png)],
                     [*self.args, "--scale", "0"], [*self.args, "--scale", "1.1"],
                     [*self.args, "--approve", "all"]]:
            with self.subTest(args=args):
                self.invoke(*args, expected=3)
                self.assertEqual(self.starts(), [])
                self.assertFalse((self.home / "brain.json").exists())

    def test_C23_repeat_flags(self):
        self.dry("--approve", "return", "--approve", "unnamed")
        [path] = self.logs()
        first = records(path)[0]
        self.assertEqual((first["ev"], first["approve"]), ("request", ["return", "unnamed"]))

    def test_C23_comma_list(self):
        self.invoke(*self.args, "--approve", "return,unnamed", expected=3)
        self.assertEqual(self.starts(), [])


class Control(Run, CLIBase):
    def waiting(self, lines):
        self.launch([lines], patience_s=5, ask_timeout_s=8)
        self.question(2, "press del")
        path = self.home / "control.sock"
        server = serve_control(self.client, path)
        self.addCleanup(server.close)
        self.until(path.exists, label="control socket")
        self.assertEqual(stat.S_IMODE(path.stat().st_mode), 0o600)

    def test_C21_external_yes(self):
        self.waiting(["press del"])
        self.assertEqual(self.calls, [])
        self.invoke("answer", "yes", "1")
        self.finish()
        self.answers("yes")
        self.results(True)
        self.assertEqual(self.calls, K(0xFFFF))

    def test_C22_external_no(self):
        self.waiting(["hold shift", "press del"])
        self.assertEqual(self.calls, [("_ks", 0xFFE1, True)])
        self.invoke("answer", "no")
        self.no()
        self.answers("no")
        self.assertEqual(self.calls, K(0xFFE1))
        self.nack(["c_000000000002"], ["shift"])
