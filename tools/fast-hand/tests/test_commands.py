from pathlib import Path
import sys
import threading
import time

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from harness import NoDesktop
with NoDesktop():
    from client import FastHand
from harness import Run, K, NACK, RESULT, FILES, IMAGE

PNG = (b'\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR\x00\x00\x002\x00\x00\x002\x08\x02\x00\x00\x00\x91]\x1f\xe6'
       b'\x00\x00\x00KIDATx\x9c\xed\xce\xb1\x01\x00\x10\x00\xc00\xfc\xff3\x0fX214\x17d\xee\xf1\xa3\xf5:p'
       b'WK\xd4\x12\xb5D-QK\xd4\x12\xb5D-QK\xd4\x12\xb5D-QK\xd4\x12\xb5D-QK\xd4\x12\xb5D-QK\xd4\x12\xb5D-q'
       b'\x00A\xaa\x01c\x85\xb82\xab\x00\x00\x00\x00IEND\xaeB`\x82')


class Commands(Run):
    def wait_for_line(self, line):
        self.until(lambda: self.path.exists() and any(e["line"] == line for e in self.events("line")),
                   label=line)

    def test_C1_stop_typing(self):
        started = threading.Event()
        wake = threading.Event()
        def slow(_):
            wake.wait(0.02)
        def after(call):
            if call == ("_ks", 97, False):
                started.set()
                slow(0)
        self.op.after = after
        self.launch([['type "'+'a'*90+'"']], sleep=slow)
        self.assertTrue(started.wait(3))
        self.assertIs(self.client.stop(), True)
        wake.set()
        self.stopped()
        self.nack(["c_000000000001"])
        self.assertGreaterEqual(len(self.calls), 2)
        self.assertLess(len(self.calls), 180)
        self.assertEqual(self.calls, K(97)*(len(self.calls)//2))

    def test_C2_stop_drag(self):
        snapshots = []
        def receive(msg):
            if isinstance(msg, dict) and msg["type"] == NACK:
                snapshots.append(self.calls.copy())
        self.peer.on_receive = receive
        self.launch([["hold ctrl", "move 10 10", "hold mouse left", "move 500 300", "wait 10000"]], sleep=time.sleep)
        self.wait_for_line("wait 10000")
        self.assertIs(self.client.stop(), True)
        self.stopped()
        # Audit A4: the pointer is put on its place again before the press. A6: Escape cancels the drag.
        expected = [("_ks", 0xFFE3, True), ("move", 20, 20), ("move", 20, 20), ("button", "left", True),
                    ("move", 1000, 600), ("_ks", 0xFFE3, False), *K(0xFF1B), ("move", 20, 20), ("button", "left", False)]
        self.nack(["c_000000000005"], ["ctrl", "mouse_left"])
        self.assertEqual(snapshots, [expected])
        self.assertEqual(self.calls, expected)
        self.assertIn({"held": [], "pointer": {"x": 10, "y": 10}}, self.received("client.state"))

    def test_C3_stop_long_wait(self):
        self.launch([["wait 10000"]], sleep=time.sleep, silence_s=15, heartbeat_s=0.15)
        self.wait_for_line("wait 10000")
        self.until(lambda: len(self.received("media.frame.meta")) >= 2, label="frame during wait")
        start = time.monotonic()
        self.assertIs(self.client.stop(), True)
        self.future.result(1)
        self.assertLessEqual(time.monotonic()-start, 1)
        self.stopped()
        self.nack(["c_000000000001"])
        self.assertEqual(self.calls, [])

    def test_C4_stop_question(self):
        self.launch([["press del"]])
        self.question(2, "press del")
        self.assertIs(self.client.stop(), True)
        self.stopped()
        self.assertIs(self.client.answer(True), False)
        self.nack(["c_000000000001"])
        self.assertEqual(self.calls, [])

    def test_C5_unknown_command(self):
        self.launch([["fly 1 2"]])
        self.assertTrue(self.error().message.strip())
        self.results("bad_command")
        self.assertEqual([e["state"] for e in self.sent("task.updated")], ["active", "stopped"])
        self.assertEqual([(e["line"], e["outcome"]) for e in self.events("step")], [("fly 1 2", "refused")])
        self.assertEqual(self.calls, [])

    def test_C6_move_failure(self):
        def broken(call):
            if call[0] == "move":
                raise OSError("move failed")
        self.op.after = broken
        self.launch([["move 10 10"]])
        self.error()
        self.results("hand_failed")
        self.assertEqual(self.calls, [("move", 20, 20)])

    def test_C7_dry_questions(self):
        self.launch([["click 860 360", "press del", "press return", 'done "x"']], dry=True)
        self.finish(message="x")
        self.results(True, True, True, True)
        self.answers()
        self.assertEqual(self.calls, [])
        self.assertEqual([(e["line"], e["outcome"], e.get("would_ask")) for e in self.events("step")],
                         [("click 860 360", "acknowledged", None), ("press del", "acknowledged", 2),
                          ("press return", "acknowledged", 4), ('done "x"', "acknowledged", None)])

    def test_C8_dry_wait(self):
        self.launch([["wait 5000"]], dry=True, silence_s=7)
        self.finish()
        self.results(True)
        issued = next(t for t, m in self.peer.sent if m["type"] == "computer.commands")
        reply = next(t for t, m in self.peer.received if isinstance(m, dict) and m["type"] == RESULT)
        self.assertLessEqual(reply-issued, 1)
        self.assertEqual(self.calls, [])

    def test_C9_done_releases(self):
        self.launch([["hold shift"]])
        self.finish()
        self.results(True)
        self.assertEqual(self.calls, K(0xFFE1))
        self.assertEqual([e["names"] for e in self.events("released")], [["shift"]])

    def test_C10_copy_image(self):
        self.launch([[dict(line="copy 0 0 50 50", image=IMAGE)]])
        self.finish()
        self.results(True)
        self.assertEqual(self.calls, [("put_png", PNG)])

    def test_C10_copy_missing(self):
        self.launch([["copy 0 0 50 50"]])
        self.error()
        self.results("bad_command")
        self.assertEqual(self.calls, [])

    def test_C11_open(self):
        def after(call):
            if call == ("_ks", 0xFFEB, False):
                self.eye.set(overview=True)
        self.op.after = after
        self.launch([['open "Dosyalar"']])
        self.finish()
        self.results(True)
        self.answers()
        self.assertEqual(self.calls, K(0xFFEB)+FILES+K(0xFF0D))

    def test_C12_overview_timeout(self):
        self.launch([['open "Dosyalar"']])
        self.error()
        self.results("hand_failed: the overview did not open")
        self.assertEqual(self.calls, K(0xFFEB))
        self.answers()

    def test_unsafe_open_and_control_characters(self):
        for line in ['open "/etc"', 'open "~"', 'open "https://example.test"', 'open "mailto:a"',
                     'type "ok\x01no"']:
            with self.subTest(line=line):
                other = Run()
                try:
                    other.setUp()
                    other.launch([[line]])
                    other.error()
                    other.results("bad_command")
                    self.assertEqual(other.calls, [])
                finally:
                    other.doCleanups()
