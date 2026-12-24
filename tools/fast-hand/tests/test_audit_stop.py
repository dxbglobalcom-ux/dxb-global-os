"""Finding A6 of the audit, and the stop during the greeting: after a stop nothing new goes out, and all is let go."""
from pathlib import Path
import socket
import sys
import threading
import time
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from harness import NoDesktop, CLICK, IMAGE, K, NACK
with NoDesktop():
    import work
from audit_bench import AuditRun, ESC, UP

BACK = [("move", 20, 20), ("button", "left", False)]


class Stop(AuditRun):
    def stop_after(self, call, script, nth=1, **options):
        self.after_call(call, lambda: self.client.stop(), nth)
        self.launch(script, **options)
        self.stopped()

    def test_A6_while_the_pointer_waits_before_a_click(self):
        self.stop_after(("move", 2, 2), [["click 1 1 x2"]])
        self.assertEqual(self.calls, [("move", 2, 2)])

    def test_A6_between_the_presses_of_a_multiple_click(self):
        self.stop_after(("button", "left", False), [["click 860 360 x3"]])
        self.assertEqual(self.calls, CLICK)

    def test_A6_between_the_keys_of_a_combination(self):
        self.stop_after(("_ks", 0xFFE3, True), [["press ctrl+w"]])
        self.assertEqual(self.calls, K(0xFFE3))

    def test_A6_between_the_keys_of_a_paste(self):
        self.stop_after(("_ks", 0xFFE3, True), [['type "ç"']])
        self.assertEqual([call for call in self.calls if call[0] == "_ks"], K(0xFFE3))
        self.assertEqual(self.calls[-1], ("restore", self.clip.saved))

    def test_A6_between_the_notches_of_a_scroll(self):
        self.stop_after(("scroll", "down", 1), [["scroll 860 360 120 600"]], nth=2)
        self.assertEqual(self.calls, [("move", 1720, 720)] + [("scroll", "down", 1)] * 2)

    def test_A6_before_the_clipboard_is_changed_for_a_paste(self):
        save = self.clip.save
        def stopping():
            self.client.stop()
            return save()
        self.clip.save = stopping
        self.launch([['type "ç"']])
        self.stopped()
        self.assertEqual(self.calls, [("save",)])

    def test_A6_before_a_copy(self):
        def reading(item):
            self.client.stop()
            return b"png"
        self.enterContext(patch.object(work, "_png", reading))
        self.launch([[dict(line="copy 0 0 50 50", image=IMAGE)]])
        self.stopped()
        self.assertEqual(self.calls, [])

    # --- letting go
    def broken_release(self, *broken):
        """Letting go of these fails; the session can be closed."""
        self.op.stop = lambda: self.calls.append(("stop",))
        def after(call):
            if call in broken:
                raise OSError("the compositor did not answer")
        self.op.after = after

    def test_A6_one_release_that_fails_does_not_stop_the_others(self):
        self.broken_release(("_ks", 0xFFE1, False))
        seen = []
        self.peer.on_receive = lambda msg: (isinstance(msg, dict) and msg["type"] == NACK
                                            and seen.append(self.calls.copy()))
        self.launch([["hold ctrl", "hold shift", "move 10 10", "hold mouse left", "wait 10000"]])
        self.until(lambda: self.path.exists() and len(self.events("line")) == 5, label="the wait")
        self.client.stop()
        result = self.future.result(5)
        self.assertEqual((result.outcome, result.exit_code), ("stopped", 2))
        tail = [("_ks", 0xFFE1, False), ("_ks", 0xFFE3, False), ("button", "left", False), ("stop",)]
        self.assertEqual(self.calls[-4:], tail)
        self.assertEqual([calls[-4:] for calls in seen], [tail])
        self.assertCountEqual(self.received(NACK)[0]["released"], ["ctrl", "mouse_left"])
        self.assertEqual([sorted(e["names"]) for e in self.events("released")], [["ctrl", "mouse_left"]])
        [error] = [e for e in self.events("error") if e["code"] == "hand"]
        self.assertIn("shift", error["message"])
        self.assertNotIn("ctrl", error["message"])
        self.assertEqual(self.hand.held, [])

    def test_A6_a_session_that_was_closed_ends_the_run(self):
        """Parking could not let go: the hand is gone, so no later yes can go on with it."""
        self.broken_release(("_ks", 0xFFE1, False))
        self.launch([["hold shift", "press del"]], [["press a"]], ask_timeout_s=5)
        self.question(2, "press del")
        result = self.future.result(5)
        self.assertEqual((result.outcome, result.exit_code), ("error", 3))
        self.assertEqual(self.calls, [*K(0xFFE1), ("stop",)])

    def test_A6_a_stopped_drag_is_cancelled_before_it_goes_back(self):
        """Measured in Files: a folder opened under the waiting pointer, and going back alone dropped the file into it."""
        self.stop_after(("move", 400, 400), [["move 10 10", "hold mouse", "move 200 200", "wait 10000"]])
        self.assertEqual(self.calls[-4:], ESC + BACK)

    def test_A6_a_button_that_has_not_moved_is_only_let_go(self):
        self.stop_after(("button", "left", True), [["move 10 10", "hold mouse", "wait 10000"]])
        self.assertEqual(self.calls[-2:], UP)

    # --- the greeting
    def test_stop_during_the_greeting_sends_nothing_more(self):
        def before(event):
            if event["type"] == "session.created":
                self.client.stop()
        self.peer.before_send = before
        self.launch([["press a"]])
        self.stopped()
        self.assertEqual([msg["type"] if isinstance(msg, dict) else "binary" for _, msg in self.peer.received],
                         ["session.create"])

    def test_stop_between_the_first_frame_and_the_request(self):
        self.peer.on_receive = lambda msg: isinstance(msg, bytes) and self.client.stop()
        self.launch([["press a"]])
        self.stopped()
        self.assertEqual(self.received("input.text.append"), [])

    def test_stop_while_nobody_answers_the_door(self):
        """The port takes the connection and says nothing: a stop does not wait for it."""
        from client import FastHand
        from hand import Hand
        from runlog import RunLog
        with socket.create_server(("127.0.0.1", 0)) as deaf:
            log = RunLog(self.path)
            self.addCleanup(log.close)
            client = FastHand(url=f"ws://127.0.0.1:{deaf.getsockname()[1]}/v1/session", token="x" * 32, eye=self.eye,
                              hand=Hand(self.op, self.clip, self.eye.screen), namer=self.namer, log=log)
            results = []
            run = threading.Thread(target=lambda: results.append(client.run("x")), daemon=True)
            run.start()
            self.until(lambda: client.status()["run"], label="the run")
            time.sleep(0.2)
            began = time.monotonic()
            self.assertIs(client.stop(), True)
            run.join(12)
            self.assertLess(time.monotonic() - began, 2)
            self.assertEqual((results[0].outcome, results[0].exit_code), ("stopped", 2))
