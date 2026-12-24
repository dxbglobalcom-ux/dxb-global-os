import asyncio
import hashlib
import hmac
import json
from pathlib import Path
import struct
import sys
import time

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from harness import NoDesktop
with NoDesktop():
    from brain import owner_proof
from harness import Run, IMAGE, TOKEN, CLICK, K, TEXT, RESULT, decode, picture

NONCE = "abcdefghijklmnopqrstuvwxyz012345"


async def one_second(session):
    await session.state("active")
    await asyncio.sleep(1)
    await session.state("done")


class Wire(Run):
    def create(self, mode):
        self.launch([], dry=mode == "dry-run")
        self.finish()
        stamp, msg = self.peer.received[0]
        self.assertLessEqual(stamp-self.peer.sessions[0].opened, 10)
        nonce = msg["data"]["owner_nonce"]
        self.assertRegex(nonce, r"\A[A-Za-z0-9]{32,128}\Z")
        proof = hmac.new(TOKEN.encode(), b"freefall owner app\n"+nonce.encode("ascii"),
                         hashlib.sha256).hexdigest()
        expected = {"type": "session.create", "data": {
            "client": "dxb-fast-hand/1", "mode": mode, "modes": ["dry-run", "drive"],
            "displays": [{"id": 1, "width_pt": 3440, "height_pt": 1440, "scale": 1, "origin": [0, 0]}],
            "input_backend": "operator", "capabilities": [], "drive_consent": True,
            "capture": "screen", "platform": "linux", "app_notes": False,
            "owner_nonce": nonce, "owner_proof": proof}}
        self.assertEqual(msg, expected)
        self.assertIs(msg["data"]["drive_consent"], True)
        self.assertIs(msg["data"]["app_notes"], False)
        self.assertEqual(self.received("session.create"), [expected["data"]])
        self.assertGreaterEqual(self.peer.received[1][0], self.peer.sent[0][0])
        return nonce

    def test_W1_drive(self):
        self.create("drive")

    def test_W2_dry_run(self):
        self.create("dry-run")

    def test_W3_fixed_proofs(self):
        app = owner_proof(TOKEN, "app", NONCE)
        brain = owner_proof(TOKEN, "brain", NONCE)
        self.assertEqual(app, hmac.new(TOKEN.encode(), b"freefall owner app\nabcdefghijklmnopqrstuvwxyz012345",
                                       hashlib.sha256).hexdigest())
        self.assertEqual(brain, hmac.new(TOKEN.encode(), b"freefall owner brain\nabcdefghijklmnopqrstuvwxyz012345",
                                         hashlib.sha256).hexdigest())
        self.assertNotEqual(app, brain)

    def test_W4_new_nonce_token_not_sent(self):
        first = self.create("drive")
        other = Wire()
        self.addCleanup(other.doCleanups)
        other.setUp()
        second = other.create("drive")
        self.assertNotEqual(first, second)
        for peer in (self.peer, other.peer):
            for _, msg in peer.received + peer.sent:
                self.assertNotIn(TOKEN.encode(), msg if isinstance(msg, bytes) else json.dumps(msg).encode())

    def rejected(self, auth):
        self.peer.auth = auth
        self.launch([])
        self.error()
        self.assertEqual([msg["type"] if isinstance(msg, dict) else "binary"
                          for _, msg in self.peer.received], ["session.create"])
        self.assertEqual(self.calls, [])

    def test_W5_no_brain_proof(self):
        self.rejected("missing")

    def test_W6_wrong_brain_proof(self):
        self.rejected("wrong")

    def test_W7_header_and_order(self):
        self.launch([])
        self.finish()
        stream = self.peer.received
        raw = stream[1][1]
        self.assertIsInstance(raw, bytes)
        kind, ts, seq = struct.unpack(">BdI", raw[:13])
        self.assertEqual((kind, seq), (1, 1))
        self.assertGreaterEqual(ts, 0)
        self.assertLessEqual(ts, stream[1][0]-self.started)
        self.assertEqual(decode(raw).size, (1720, 720))
        self.assertEqual(stream[2][1]["type"], "media.frame.meta")
        self.assertEqual(stream[3][1]["type"], TEXT)

    def test_W8_metadata_every_frame(self):
        async def play(s):
            await s.state("active")
            await s.newer(1)
            await s.state("done")
        self.launch(play, heartbeat_s=0.15)
        self.finish()
        stream = self.peer.received
        frames = [(i, m) for i, (_, m) in enumerate(stream) if isinstance(m, bytes)]
        self.assertGreaterEqual(len(frames), 2)
        for number, (i, raw) in enumerate(frames, 1):
            kind, ts, seq = struct.unpack(">BdI", raw[:13])
            self.assertEqual((kind, seq), (1, number))
            self.assertLessEqual(len(raw), 8*1024*1024)
            self.assertEqual(decode(raw).size, (1720, 720))
            meta = stream[i+1][1]
            captured = meta["data"]["captured"]
            self.assertIn(type(captured), (int, float))
            self.assertLessEqual(captured, ts)
            self.assertEqual(meta, {"type": "media.frame.meta", "data": {
                "seq": number, "width": 1720, "height": 720, "scale": 0.5,
                "display": 1, "captured": captured, "changed_rect": [0,0,1720,720] if number == 1 else []}})

    def test_W9_max_rate(self):
        images = [picture(gray=value) for value in (20, 70, 120, 170, 220)]
        self.eye.before = lambda: self.eye.set(picture=images[self.eye.count % 5])
        self.launch(one_second, min_gap_s=0.1, heartbeat_s=1)
        self.finish()
        stamps = [stamp for stamp, raw in self.peer.received if isinstance(raw, bytes)]
        self.assertGreaterEqual(len(stamps), 2)
        self.assertEqual(list(self.peer.sessions[0].frames), list(range(1, len(stamps)+1)))
        for start in stamps:
            self.assertLessEqual(sum(start <= t <= start+1 for t in stamps), 11)

    def test_W10_unchanged_heartbeat(self):
        self.launch(one_second, heartbeat_s=0.3)
        self.finish()
        frames = self.peer.sessions[0].frames
        start = self.peer.received[1][0]
        self.assertGreaterEqual(sum(isinstance(m, bytes) and t <= start+1
                                    for t, m in self.peer.received), 3)
        for raw, meta in list(frames.values())[1:]:
            self.assertEqual(meta["changed_rect"], [])
            self.assertEqual(raw[13:], frames[1][0][13:])

    def test_W11_changed_rect_tight(self):
        new = picture(box=(200, 100, 400, 300))
        async def play(s):
            self.eye.set(picture=new)
            await s.state("active")
            await s.newer(1)
            await s.state("done")
        self.launch(play, min_gap_s=0.1)
        self.finish()
        raw, meta = self.peer.sessions[0].frames[2]
        x, y, w, h = meta["changed_rect"]
        self.assertTrue(96 <= x <= 100 and 46 <= y <= 50, meta)
        self.assertTrue(200 <= x+w <= 204 and 150 <= y+h <= 154, meta)
        for channel in decode(raw).getpixel((150, 100)):
            self.assertAlmostEqual(channel, 60, delta=5)

    def test_W12_verbatim_once(self):
        self.launch([], request="Dosyalar'ı aç")
        self.finish()
        self.assertEqual(self.received(TEXT), [{"text": "Dosyalar'ı aç"}])

    def test_W13_one_result_per_line(self):
        self.launch([["click 860 360", 'type "abc"']])
        self.finish()
        self.results(True, True)
        first, second = self.received(RESULT)
        self.assertLess(first["results"][0]["at"], second["results"][0]["at"])
        self.assertEqual(self.calls, CLICK+K(97)+K(98)+K(99))

    def test_W14_done_text(self):
        self.launch([['done "Bitti"']])
        self.finish(message="Bitti")
        self.results(True)
        self.assertEqual(self.calls, [])

    def test_W15_say_once(self):
        async def play(s):
            await s.state("active")
            await s.send("say", text="Dosya yok")
            cmd = s.command('say "Dosya yok"', s.latest)
            await s.send("computer.commands", cmds=[cmd])
            await s.result(cmd)
            await s.state("done")
        self.launch(play)
        self.finish("asked", 3, "Dosya yok")
        self.results(True)
        self.assertEqual([e["text"] for e in self.events("say")], ["Dosya yok"])
        self.assertEqual([e for e in self.out if e["ev"] == "say"], self.events("say"))
        self.assertEqual(self.calls, [])

    def test_W16_error_then_stopped(self):
        async def play(s):
            await s.state("active")
            await s.send("error", code="error", message="the Codex CLI is not signed in")
            await s.newer(s.latest)
            await s.state("stopped")
        self.launch(play, heartbeat_s=0.15)
        self.assertIn("not signed in", self.error().message)
        self.assertEqual([t["state"] for t in self.sent("task.updated")], ["active", "stopped"])
        self.assertIn(("error", "the Codex CLI is not signed in"),
                      [(e["code"], e["message"]) for e in self.events("error")])

    def test_W17_foreign_done_ignored(self):
        async def play(s):
            await s.state("active")
            await s.send("task.updated", task_id="other", state="done")
            cmd = s.command("press a", s.latest)
            await s.send("computer.commands", cmds=[cmd])
            await s.result(cmd)
            await s.state("done")
        self.launch(play)
        self.finish()
        self.results(True)
        self.assertEqual(self.calls, K(97))

    def test_W18_lost_connection_releases(self):
        async def play(s):
            await s.state("active")
            cmd = s.command("hold shift", s.latest)
            await s.send("computer.commands", cmds=[cmd])
            await s.result(cmd)
            await s.ws.close()
        self.launch(play)
        self.error()
        self.results(True)
        self.assertEqual(self.calls, K(0xFFE1))

    def test_W19_confirmation_before_command(self):
        snapshots = []
        def before(event):
            if event["type"] == "computer.commands":
                snapshots.append((self.received("confirm.reply"), self.calls.copy()))
        self.peer.before_send = before
        self.launch([[dict(line="press space", ask="permission required")]])
        self.question(1, "press space")
        self.assertEqual(snapshots, [([{"confirm_id": "confirm-c_000000000001", "approved": True}], [])])
        self.assertEqual(self.calls, [])
        self.assertIs(self.client.answer(True), True)
        self.finish()
        self.results(True)
        self.assertEqual(self.calls, K(0x20))

    def test_W20_noise_between_lines(self):
        async def play(s):
            await s.state("active")
            seq = s.latest
            cmd = s.command("press a", seq)
            await s.send("computer.commands", cmds=[cmd])
            await s.result(cmd)
            for name in ("computer.safety.started", "clock.report", "ink.draw", "computer.label.updated",
                         "live.state", "unknown.message"):
                await s.send(name, label="Noise")
            cmd = s.command("press b", seq, ax_only=False, element=3, confirmed=True)
            await s.send("computer.commands", cmds=[cmd])
            await s.result(cmd)
            await s.state("done")
        self.launch(play)
        self.finish()
        self.results(True, True)
        self.assertEqual(self.calls, K(97)+K(98))

    def test_W21_refusal_propagates_to_remaining_line(self):
        async def play(s):
            await s.state("active")
            first = s.command("press a", s.latest)
            second = s.command("copy 0 0 50 50", s.latest, image=IMAGE)
            self.eye.set(front="code")
            await s.send("computer.commands", cmds=[first, second])
            await s.result(first)
            await s.result(second)
            await s.state("done")
        self.launch(play)
        self.finish()
        self.results("stale_target", "stale_target")
        self.assertEqual(self.calls, [])

    def test_W22_silence_after_request(self):
        async def quiet(s):
            return
        self.launch(quiet, silence_s=0.5)
        self.error()
        t = next(t for t, m in self.peer.received if isinstance(m, dict) and m["type"] == TEXT)
        self.assertGreaterEqual(time.monotonic()-t, 0.5)
        self.assertEqual(self.calls, [])

    def test_W23_held_and_released_state(self):
        self.launch([["hold shift", "release shift"]])
        self.finish()
        self.results(True, True)
        self.assertEqual(self.calls, K(0xFFE1))
        self.assertEqual(self.received("client.state")[:2],
                         [{"held": ["shift"], "pointer": {"x": 0, "y": 0}},
                          {"held": [], "pointer": {"x": 0, "y": 0}}])

    def test_W24_before_active(self):
        async def play(s):
            await s.send("error", code="bad_event", message="unexpected field")
        self.launch(play, silence_s=100)
        self.error()
        self.assertEqual(self.sent("task.updated"), [])
        self.assertIn("bad_event", [e["code"] for e in self.events("error")])

    def test_W25_native_scale(self):
        self.launch([["click 860 360"]], scale=1.0)
        self.finish()
        raw, meta = self.peer.sessions[0].frames[1]
        self.assertEqual(decode(raw).size, (3440, 1440))
        self.assertEqual((meta["width"], meta["height"], meta["scale"]), (3440, 1440, 1.0))
        self.results(True)
        self.assertEqual(self.calls, [("move", 860, 360), ("button", "left", True), ("button", "left", False)])
