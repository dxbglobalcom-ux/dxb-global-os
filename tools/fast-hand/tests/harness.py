"""Common assertions and bounded lifetimes for a single FastHand.run."""
from concurrent.futures import Future
import io
import json
import os
from pathlib import Path
import sys
import tempfile
import subprocess
import threading
import time
import unittest
from unittest.mock import patch

from PIL import Image, ImageDraw

from fake_brain import Brain, TOKEN, TEXT, NACK, RESULT
from fakes import Clipboard, Eye, Namer, Operator

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
CLI = ROOT / "fasthand.py"
REQUEST = "formu doldur"
DELETE = "dxb-bench içindeki sil-beni.txt dosyasını sil."
FORM = "Açık olan test sayfasındaki formu Ayşe Yılmaz ve İstanbul diye doldur, gönderme."
UNKNOWN = "the focused element is unknown"
RISK = "risk 0.90 >= 0.6"
CLICK = [("move", 1720, 720), ("button", "left", True), ("button", "left", False)]
PASTE = [("_ks", 0xFFE3, True), ("_ks", 0x76, True), ("_ks", 0x76, False), ("_ks", 0xFFE3, False)]
BATCH = ["click 860 360", 'type "dxb-bench"', "press return"]


def K(sym):
    """The contract's K(x) notation."""
    return [("_ks", sym, True), ("_ks", sym, False)]


FILES = K(0x44)+K(0x6f)+K(0x73)+K(0x79)+K(0x61)+K(0x6c)+K(0x61)+K(0x72)


def picture(size=(3440, 1440), box=None, gray=250):
    im = Image.new("RGB", size, (gray, gray, gray))
    if box:
        ImageDraw.Draw(im).rectangle(box, fill=(60, 60, 60))
    return im


def decode(raw):
    with Image.open(io.BytesIO(raw[13:])) as im:
        if im.format != "JPEG":
            raise AssertionError(im.format)
        im.load()
        return im.copy()


def records(path):
    """Whole lines only. While a line is written over the end of a page (4096 bytes) of the file, its first half can already be read."""
    deadline = time.monotonic() + 5
    while (raw := path.read_bytes()) and not raw.endswith(b"\n"):
        if time.monotonic() >= deadline:
            raise AssertionError(f"half a line, and the rest never came: {raw[raw.rfind(b'\n') + 1:]!r}")
        time.sleep(0.005)
    return [json.loads(row) for row in raw.splitlines()]


class NoDesktop:
    """Reject accidental imports in the discovery process and during each test."""
    def find_spec(self, fullname, path=None, target=None):
        if fullname.split(".")[0] in {"gi", "dbus", "core", "freefall"}:
            raise RuntimeError(f"Forbidden live dependency in test: {fullname}")

    def __enter__(self):
        sys.meta_path.insert(0, self)

    def __exit__(self, *exc):
        sys.meta_path.remove(self)


class Isolated(unittest.TestCase):
    def setUp(self):
        super().setUp()
        self.enterContext(NoDesktop())


class Sandbox(Isolated):
    def setUp(self):
        super().setUp()
        self.home = Path(self.enterContext(tempfile.TemporaryDirectory(dir=HERE, prefix="")))
        self.enterContext(patch.dict(os.environ, FASTHAND_HOME=str(self.home),
                                     NO_PROXY="127.0.0.1", no_proxy="127.0.0.1",
                                     FASTHAND_BRAIN_COMMAND=json.dumps(
                                         ["python3", str(HERE / "fake_brain.py")])))

    def until(self, condition, timeout=5, label="condition"):
        deadline = time.monotonic() + timeout
        tick = threading.Event()
        while True:
            value = condition()
            if value:
                return value
            if getattr(self, "future", None) and self.future.done():
                self.fail(f"Run ended before {label}: {self.future.result()}")
            remaining = deadline - time.monotonic()
            if remaining <= 0:
                self.fail(f"Timed out waiting for {label}")
            tick.wait(min(remaining, 0.003))


class Run(Sandbox):
    def setUp(self):
        super().setUp()
        from asking import Named
        from eye import Look
        self.eye = Eye(Look(picture=picture(), front="files", overview=False, t=time.monotonic()))
        self.op = Operator()
        self.clip = Clipboard(self.op)
        self.calls = self.op.calls
        self.namer = Namer(Named)
        self.out = []
        self.path = self.home / "run.jsonl"
        self.peer = Brain()
        self.addCleanup(self.cleanup_run)

    def launch(self, script, *more, request=REQUEST, dry=False, approve=(), scale=0.5,
               sleep=lambda _: None, **settings):
        from client import FastHand, Settings
        from hand import Hand
        from runlog import RunLog
        opts = dict(ask_timeout_s=1, patience_s=0.3, min_gap_s=0.02, heartbeat_s=0.4,
                    settle_min_s=0.04, settle_max_s=0.6, silence_s=4)
        opts.update(settings)
        self.peer.scripts = (script, *more)
        self.peer.start()
        self.hand = None if dry else Hand(self.op, self.clip, self.eye.screen, sleep=sleep)
        self.log = RunLog(self.path)
        self.client = FastHand(url=self.peer.url, token=TOKEN, eye=self.eye, hand=self.hand,
                               namer=self.namer, log=self.log, settings=Settings(**opts),
                               dry_run=dry, approve=frozenset(approve), scale=scale,
                               out=self.out.append)
        self.future = Future()
        def execute():
            try:
                self.future.set_result(self.client.run(request))
            except BaseException as exc:
                self.future.set_exception(exc)
        self.worker = threading.Thread(target=execute, daemon=True, name="client-under-test")
        self.started = time.monotonic()
        self.worker.start()

    def cleanup_run(self):
        try:
            if hasattr(self, "future") and not self.future.done():
                self.client.stop()
        finally:
            try:
                self.peer.close()
            finally:
                if hasattr(self, "worker"):
                    self.worker.join(5)
                    self.assertFalse(self.worker.is_alive(), "client thread leaked")
                if hasattr(self, "log") and callable(getattr(self.log, "close", None)):
                    self.log.close()

    def received(self, kind):
        return self.peer.messages(kind)

    def sent(self, kind):
        return self.peer.messages(kind, sent=True)

    def events(self, ev):
        return [r for r in records(self.path) if r["ev"] == ev]

    def finish(self, outcome="done", code=0, message="", timeout=8):
        result = self.future.result(timeout)
        self.assertEqual((result.outcome, result.exit_code), (outcome, code), result)
        if message is not None:
            self.assertEqual(result.message, message)
        self.assertEqual(len(self.peer.sessions), 1)
        self.assertTrue(self.peer.sessions[0].closed.wait(2), "client did not close socket")
        self.assertFalse(self.peer.errors)
        self.assertEqual(self.hand.held if self.hand else [], [])
        end = records(self.path)[-1]
        self.assertEqual((end["ev"], end["outcome"], end["exit_code"], end["message"]),
                         ("end", outcome, code, result.message))
        self.assertEqual(self.out, [e for e in records(self.path)
                                    if e["ev"] in ("question", "say", "end")])
        return result

    def error(self, message=None):
        return self.finish("error", 3, message)

    def no(self):
        self.finish("no", 2, None)
        self.assertIsNone(self.client.question)

    def stopped(self, timeout=8):
        self.finish("stopped", 2, None, timeout)
        self.assertIsNone(self.client.question)

    def commands(self):
        return [cmd for data in self.sent("computer.commands") for cmd in data["cmds"]]

    def results(self, *expected, ids=None):
        messages = self.received(RESULT)
        if ids is None:
            ids = [cmd["cmd_id"] for cmd in self.commands()]
        self.assertEqual(len(ids), len(expected))
        self.assertEqual(len(messages), len(expected), messages)
        for msg, cid, want in zip(messages, ids, expected, strict=True):
            self.assertEqual(set(msg), {"results"})
            self.assertEqual(len(msg["results"]), 1)
            item = msg["results"][0]
            self.assertEqual(item["cmd_id"], cid)
            self.assertIn(type(item["at"]), (int, float))
            self.assertGreaterEqual(item["at"], 0)
            self.assertLessEqual(item["at"], time.monotonic()-self.started)
            self.assertIs(item["ok"], want is True)
            if want is True:
                self.assertEqual(set(item), {"cmd_id", "at", "ok"})
            else:
                self.assertEqual(set(item), {"cmd_id", "at", "ok", "error"})
                if want in ("bad_command", "hand_failed"):
                    self.assertRegex(item["error"], "^" + want + ": .+")
                else:
                    self.assertEqual(item["error"], want)

    def question(self, rule, line, n=1):
        self.until(lambda: self.client.question is not None and
                   len([e for e in self.out if e["ev"] == "question"]) >= n,
                   label=f"question {n}")
        q = self.client.question
        self.assertEqual((q.rule, q.line), (rule, line))
        self.assertIsInstance(q.why, str)
        self.assertTrue(q.why.strip())
        entry = self.events("question")[n-1]
        self.assertEqual([entry[k] for k in ("n", "rule", "line", "why", "cmd_id")],
                         [n, rule, line, q.why, self.commands()[-1]["cmd_id"]])
        self.assertEqual([e for e in self.out if e["ev"] == "question"][n-1], entry)
        return q

    def answers(self, *names):
        self.assertEqual(len(self.events("question")), len(names))
        self.assertEqual([e["answer"] for e in self.events("answer")], list(names))
        self.assertEqual([e["n"] for e in self.events("answer")], list(range(1, len(names)+1)))
        self.assertEqual([e for e in self.out if e["ev"] == "question"], self.events("question"))

    def nack(self, ids, released=()):
        [data] = self.received(NACK)
        self.assertEqual(set(data), {"scope", "cmd_ids", "released"})
        self.assertEqual((data["scope"], data["cmd_ids"]), ("escape", ids))
        self.assertCountEqual(data["released"], released)

    def on_click(self, action):
        def after(call):
            if call == ("button", "left", False):
                action()
        self.op.after = after

    def change_window(self):
        self.eye.set(front="code", picture=picture(gray=60))

    def refusal(self, why, cid="c_000000000001", seq=None):
        matches = [e for e in self.events("scene") if e["cmd_id"] == cid]
        self.assertEqual([e["why"] for e in matches], [why])
        if seq is not None:
            self.assertEqual(matches[0]["frame_seq"], seq)

IMAGE = {"width": 50, "height": 50, "png":
         "iVBORw0KGgoAAAANSUhEUgAAADIAAAAyCAIAAACRXR/mAAAAS0lEQVR4nO3OsQEAEADAMPz/Mw9YMjE0"
         "F2Tu8aP1OnBXS9QStUQtUUvUErVELVFL1BK1RC1RS9QStUQtUUvUErVELVFL1BK1RC1xAEGqAWOFuDKrAAAAAElFTkSuQmCC"}


def cli_env(home):
    # Do not expose a display, a bus, a personal home or credentials to a CLI test.
    return dict(PATH=os.environ["PATH"], HOME=str(home), TMPDIR=str(home),
                PYTHONDONTWRITEBYTECODE="1", PYTHONPATH=str(HERE / "isolated"),
                FASTHAND_HOME=str(home), TEST_PEER_HOME=str(home),
                FASTHAND_BRAIN_COMMAND=json.dumps(["python3", str(HERE / "fake_brain.py")]),
                OPENAI_API_KEY="dummy", CLAUDE_X="dummy", ANTHROPIC_X="dummy",
                OTHER_API_KEY="dummy", OPENAI_X="dummy", FASTHAND_X="dummy", KEEP_ME="yes")


def configure_peer(home, delay=0):
    (home / "script.json").write_text(json.dumps({
        "script": [["click 860 360", 'done "Bitti"']], "delay": delay}))


def process_events(home, event):
    path = home / "processes.jsonl"
    if not path.exists():
        return []
    return [e for e in records(path) if e["event"] == event]


def stop_child(proc):
    if proc.poll() is None:
        proc.terminate()
        try:
            proc.wait(2)
        except subprocess.TimeoutExpired:
            proc.kill()
            proc.wait(3)
    for stream in (proc.stdout, proc.stderr, proc.stdin):
        if stream is not None:
            stream.close()


class CLIBase(Sandbox):
    def setUp(self):
        super().setUp()
        self.env = cli_env(self.home)

    def invoke(self, *args, expected=0, timeout=25):

        result = subprocess.run(["python3", str(CLI), *args], env=self.env, text=True,
                                capture_output=True, timeout=timeout)
        self.assertEqual(result.returncode, expected, (args, result.stdout, result.stderr))
        return result

    def status(self):
        reply = self.invoke("status")
        data = json.loads(reply.stdout)
        self.assertEqual(set(data), {"run", "brain", "question", "last"})
        return data
