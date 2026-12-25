from dataclasses import make_dataclass
import hashlib
import hmac
from io import BytesIO
import json
from pathlib import Path
import struct
import sys
import tempfile
import threading
import time
import unittest

from PIL import Image
from websockets.sync.client import connect
from websockets.exceptions import ConnectionClosed

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from fake_brain import Brain, TOKEN
from fakes import Operator, Clipboard, Eye, Namer

NONCE = "abcdefghijklmnopqrstuvwxyz012345"


class PeerTests(unittest.TestCase):
    def peer(self, *scripts):
        self.server = Brain(*scripts).start()
        self.addCleanup(self.server.close)
        self.ws = connect(self.server.url, proxy=None, close_timeout=1, open_timeout=3)
        self.addCleanup(self.ws.close)

    def send(self, kind, **data):
        self.ws.send(json.dumps(dict(type=kind, data=data)))

    def read(self, kind):
        event = json.loads(self.ws.recv(timeout=3))
        self.assertEqual(set(event), {"type", "id", "session", "ts", "data"})
        self.assertEqual(event["type"], kind)
        return event["data"]

    def state(self, expected, task="task-1"):
        self.assertEqual(self.read("task.updated"), {"task_id": task, "state": expected})

    def frame(self, seq):
        buf = BytesIO()
        Image.new("RGB", (20, 10), "red").save(buf, "JPEG")
        raw = struct.pack(">BdI", 1, 0.25, seq) + buf.getvalue()
        self.ws.send(raw)
        meta = dict(seq=seq, captured=0.1, width=20, height=10, display=1,
                    scale=0.5, changed_rect=[0, 0, 20, 10] if seq == 1 else [])
        self.send("media.frame.meta", **meta)
        return raw, meta

    def begin(self, *scripts):
        self.peer(*scripts)
        app = hmac.new(TOKEN.encode(), b"freefall owner app\nabcdefghijklmnopqrstuvwxyz012345",
                       hashlib.sha256).hexdigest()
        self.send("session.create", owner_nonce=NONCE, owner_proof=app, mode="drive")
        expected = hmac.new(TOKEN.encode(), b"freefall owner brain\nabcdefghijklmnopqrstuvwxyz012345",
                            hashlib.sha256).hexdigest()
        self.assertEqual(self.read("session.created")["owner_proof"], expected)
        self.assertEqual(self.read("computer.label.updated"), {"label": "Listening"})
        pair = self.frame(1)
        self.send("input.text.append", text="test")
        self.state("active")
        self.assertEqual(self.server.sessions[0].frames, {1: pair})

    def line(self, text, seq, cid):
        [cmd] = self.read("computer.commands")["cmds"]
        self.assertEqual((cmd["line"], cmd["seq"], cmd["frame_seq"], cmd["cmd_id"]),
                         (text, seq, seq, cid))
        self.cid = cid

    def result(self, error=None):
        data = dict(cmd_id=self.cid, ok=error is None, at=0.4)
        if error:
            data["error"] = error
        self.send("computer.command.results", results=[data])

    def test_bad_and_absent_proofs_close(self):
        for fields in ({"owner_proof": "0"*64}, {}):
            with self.subTest(fields=fields):
                self.peer()
                self.send("session.create", owner_nonce=NONCE, **fields)
                with self.assertRaises(ConnectionClosed) as caught:
                    self.ws.recv(timeout=2)
                self.assertEqual(caught.exception.rcvd.code, 1008)

    def test_two_batches_freeze_then_refresh(self):
        self.begin([["click 1 1", "press a"], ['done "yes"']])
        self.line("click 1 1", 1, "c_000000000001")
        pair = self.frame(2)
        with self.assertRaises(TimeoutError):
            self.ws.recv(timeout=0.05)
        self.result()
        self.line("press a", 1, "c_000000000002")
        self.result()
        self.line('done "yes"', 2, "c_000000000003")
        self.result()
        self.state("done")
        self.assertEqual(self.server.sessions[0].frames[2], pair)
        self.assertEqual([m["type"] if isinstance(m, dict) else "binary"
                          for _, m in self.server.received],
                         ["session.create", "binary", "media.frame.meta", "input.text.append",
                          "binary", "media.frame.meta", "computer.command.results",
                          "computer.command.results", "computer.command.results"])

    def test_stale_waits_and_discards_tail(self):
        self.begin([["press a", "press b"], ["press c"]])
        self.line("press a", 1, "c_000000000001")
        self.result("stale_target")
        with self.assertRaises(TimeoutError):
            self.ws.recv(timeout=0.05)
        self.frame(2)
        self.line("press c", 2, "c_000000000002")
        self.result()
        self.state("done")

    def test_nonstale_error_stops(self):
        self.begin([["fly"], ["press c"]])
        self.line("fly", 1, "c_000000000001")
        self.result("bad_command: unknown")
        self.assertEqual(self.read("error"), {"code": "stopped", "message": "bad_command: unknown"})
        self.state("stopped")

    def test_nack_stops_new_text_restarts(self):
        self.begin([["press a", "press b"]], [["press d"]])
        self.line("press a", 1, "c_000000000001")
        self.send("computer.input.nack", scope="escape", cmd_ids=[self.cid], released=[])
        self.assertEqual(self.read("computer.label.updated"), {"label": "Paused"})
        self.state("stopped")
        self.send("input.text.append", text="resume")
        self.state("active", "task-2")
        self.line("press d", 1, "c_000000000002")
        self.result()
        self.state("done", "task-2")

    def test_confirmation_waits_for_reply(self):
        for yes in (True, False):
            with self.subTest(yes=yes):
                self.begin([[dict(line="press del", ask="risk")]])
                safe = self.read("computer.safety.finished")
                self.assertEqual((safe["cmd_id"], safe["outcome"], safe["reason"]),
                                 ("c_000000000001", "confirm", "risk"))
                req = self.read("confirm.request")
                self.assertEqual(req["cmd_id"], "c_000000000001")
                with self.assertRaises(TimeoutError):
                    self.ws.recv(timeout=0.05)
                self.send("confirm.reply", confirm_id=req["confirm_id"], approved=yes)
                if yes:
                    self.line("press del", 1, "c_000000000001")
                    self.result()
                    self.state("done")
                else:
                    self.state("stopped")


class DeviceTests(unittest.TestCase):
    def test_shared_order(self):
        op = Operator()
        clipboard = Clipboard(op)
        op.move(20, 10)
        saved = clipboard.save()
        self.assertIs(saved, clipboard.saved)
        clipboard.put_text("ç")
        op._ks(97, True)
        op._ks(97, False)
        clipboard.restore(saved)
        op.button("left", True)
        op.scroll("up", 2)
        op.button("left", False)
        clipboard.put_png(b"png")
        self.assertEqual(op.calls, [("move", 20, 10), ("save",), ("put_text", "ç"),
                                    ("_ks", 97, True), ("_ks", 97, False), ("restore", saved),
                                    ("button", "left", True), ("scroll", "up", 2),
                                    ("button", "left", False), ("put_png", b"png")])

    def test_eye_and_namer(self):
        Look = make_dataclass("Look", ["picture", "front", "overview", "t"])
        Named = make_dataclass("Named", ["name", "written"])
        eye = Eye(Look(None, "files", False, 0))
        start = time.monotonic()
        first = eye.look()
        self.assertTrue(start <= first.t <= time.monotonic())
        self.assertEqual(eye.screen, (3440, 1440))
        eye.set(front="code")
        eye.age = 10
        second = eye.look()
        self.assertEqual((first.front, second.front), ("files", "code"))
        self.assertLessEqual(second.t, time.monotonic()-10)
        namer = Namer(Named)
        namer.points[10, 20] = Named(None, "Sil")
        self.assertEqual(namer(20, 10), Named("Dosyalar", None))
        self.assertEqual(namer(10, 20), Named(None, "Sil"))
        self.assertEqual(namer.calls, [(20, 10), (10, 20)])


from harness import Sandbox, HERE, configure_peer, cli_env, process_events, stop_child, records


class ProcessTest(Sandbox):
    def test_command_peer_lifecycle(self):
        import subprocess
        import signal
        configure_peer(self.home)
        env = cli_env(self.home)
        env["FREEFALL_OWNER_TOKEN"] = "a"*64
        work = self.home / "work"
        work.mkdir()
        args = ["python3", str(HERE / "fake_brain.py"), "serve", "--config",
                str(self.home / "brain.toml"), "--provider", "chatgpt:gpt-6.1-terra", "--port", "0"]
        proc = subprocess.Popen(args, env=env, cwd=work, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
        self.addCleanup(stop_child, proc)
        self.until(lambda: process_events(self.home, "ready") or proc.poll() is not None)
        self.assertIsNone(proc.poll())
        [start] = process_events(self.home, "start")
        self.assertEqual((start["pid"], start["cwd"], start["hex_token"]), (proc.pid, str(work), True))
        [ready] = process_events(self.home, "ready")
        with connect(ready["url"], proxy=None, open_timeout=3, close_timeout=1) as ws:
            app = hmac.new(b"a"*64, b"freefall owner app\nabcdefghijklmnopqrstuvwxyz012345",
                           hashlib.sha256).hexdigest()
            ws.send(json.dumps(dict(type="session.create", data=dict(owner_nonce=NONCE, owner_proof=app))))
            self.assertEqual(json.loads(ws.recv(timeout=3))["type"], "session.created")
            self.assertEqual(json.loads(ws.recv(timeout=3))["data"], {"label": "Listening"})
        proc.send_signal(signal.SIGINT)
        out, err = proc.communicate(timeout=3)
        self.assertEqual(proc.returncode, 0, err)
        self.assertIn(b"fake brain ready", out)
        self.assertEqual(process_events(self.home, "interrupt"), [{"event": "interrupt", "pid": proc.pid}])


class ReadingALog(unittest.TestCase):
    def test_half_a_line_is_waited_for(self):
        """The end of a page (4096 bytes) of the file is seen before the rest of a line that goes over it, also in the middle of a letter."""
        rows = [{"ev": "say", "text": "bir"}, {"ev": "say", "text": "yarın"}]
        whole = "".join(json.dumps(row, ensure_ascii=False) + "\n" for row in rows).encode()
        for cut in (whole.index(b"yar"), whole.index("ı".encode()) + 1, len(whole) - 1):
            with self.subTest(cut=cut), tempfile.TemporaryDirectory() as home:
                path = Path(home, "run.jsonl")
                path.write_bytes(whole[:cut])
                with path.open("ab", buffering=0) as log:
                    rest = threading.Timer(0.1, log.write, [whole[cut:]])
                    rest.start()
                    try:
                        self.assertEqual(records(path), rows)
                    finally:
                        rest.join()
