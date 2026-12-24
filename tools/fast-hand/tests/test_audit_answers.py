"""Findings A7, B2 and B3 of the audit: answers, parking, and the time the brain gives a line."""
from pathlib import Path
import socket
import sys
import time

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from harness import NoDesktop, CLIBase, K, NACK, RESULT, TEXT, picture
with NoDesktop():
    from control import call_control, serve_control
from audit_bench import AuditRun

DEL = K(0xFFFF)


class Answers(AuditRun):
    def test_A7_an_answer_after_the_deadline(self):
        """The loop is busy when the time runs out: the question still stands open, the yes comes too late."""
        self.launch([["press del"]], ask_timeout_s=0.4, patience_s=5)
        self.question(2, "press del")
        self.eye.before = lambda: time.sleep(1)
        time.sleep(0.6)
        self.assertIsNotNone(self.client.question)
        self.assertIs(self.client.answer(True, 1), False)
        self.eye.before = lambda: None
        self.no()
        self.answers("silence")
        self.assertEqual(self.calls, [])

    def test_A7_an_answer_for_another_run(self):
        self.launch([["press del"]], ask_timeout_s=5, patience_s=4)
        self.question(2, "press del")
        self.assertEqual(self.events("question")[0]["run"], "run")      # the log is run.jsonl
        for number, run in ((None, "other"), (1, "other"), (2, "run"), (1, "run.jsonl")):
            self.assertIs(self.client.answer(True, number, run=run), False)
        self.assertEqual(self.calls, [])
        self.assertIs(self.client.answer(True, 1, run="run"), True)
        self.finish()
        self.assertEqual(self.calls, DEL)

    def test_B2_a_frame_after_a_refusal_was_taken_after_it(self):
        self.on_click(lambda: self.eye.wake(front="Other") or self.eye.silence())
        woken = []
        def again():
            woken.append(time.monotonic())
            self.eye.wake(picture=picture(gray=100 + 20 * len(woken)))
            self.eye.silence()
        self.eye.on_restart = again
        self.launch([["click 860 360", "press a"]], heartbeat_s=0.05)
        self.finish()
        self.results(True, "stale_target")
        refused = self.events("scene")[0]["t"] - time.time() + time.monotonic() - self.client._run.began
        answered = next(t for t, m in self.peer.received if isinstance(m, dict) and m["type"] == RESULT
                        and not m["data"]["results"][0]["ok"])
        newest = [m["data"] for t, m in self.peer.received
                  if t <= answered and isinstance(m, dict) and m["type"] == "media.frame.meta"][-1]
        self.assertGreaterEqual(newest["captured"], refused - 0.005)

    def test_B2_no_picture_after_a_refusal_is_said_and_nothing_old_is_sent(self):
        self.before_line("press a", lambda: self.eye.set(front="Other") or self.eye.silence())
        async def play(s):
            await s.state("active")
            command = s.command("press a", s.latest)
            await s.send("computer.commands", cmds=[command])
            await s.result(command)
            self.seen = s.latest
            await s.ws.close()
        self.launch(play, look_age_s=0.3, heartbeat_s=0.05)
        result = self.error()
        self.results("stale_target")
        self.assertIn("no new picture", result.message)
        self.assertIn("no_picture", [e["code"] for e in self.events("error")])
        refused = self.events("scene")[0]["t"]
        self.assertEqual([e["seq"] for e in self.events("frame") if e["t"] > refused], [])

    def test_B2_a_parked_tasks_queued_line_is_not_carried_in_the_next(self):
        async def old(s):
            await s.state("active")
            await s.send("computer.commands", cmds=[s.command("press del", s.latest)])
            await s.send("computer.commands", cmds=[s.command("press a", s.latest)])
            await s.result({"cmd_id": "never"})
        self.launch(old, [['done "x"']], ask_timeout_s=5)
        self.question_open()
        self.until(lambda: self.received(NACK), label="parking")
        self.assertIs(self.client.answer(True), True)
        self.finish(message="x")
        self.assertEqual(self.calls, DEL)
        self.assertNotIn("press a", self.received(TEXT)[1]["text"])

    def test_B2_a_late_line_of_the_old_task_is_dropped(self):
        """It arrives after the new text went out and before the new task has begun."""
        async def new(s):
            await s.send("computer.commands", cmds=[s.command("press a", s.latest)])
            await s.state("active")
            command = s.command("press b", s.latest)
            await s.send("computer.commands", cmds=[command])
            await s.receive(RESULT)
            await s.state("done")
        self.launch([["press del"]], new, ask_timeout_s=5)
        self.question_open()
        self.until(lambda: self.received(NACK), label="parking")
        self.assertIs(self.client.answer(True), True)
        self.finish()
        self.assertEqual(self.calls, DEL + K(98))

    def question_open(self):
        self.until(lambda: self.client.question, label="the question")

    def late_yes_that_breaks(self, action):
        self.launch([["hold shift", "press del"]], [['done "x"']], ask_timeout_s=5)
        self.question(2, "press del")
        self.until(lambda: self.received(NACK), label="parking")
        self.after_call(("_ks", 0xFFE1, True), action, nth=2)
        self.assertIs(self.client.answer(True), True)

    def test_B2_modifiers_of_a_late_yes_go_up_when_the_scene_changes(self):
        snapshots = []
        self.peer.on_receive = lambda msg: (isinstance(msg, dict) and msg["type"] == TEXT
                                            and snapshots.append(self.calls.copy()))
        self.late_yes_that_breaks(lambda: self.eye.set(front="Other"))
        self.finish(message="x")
        self.assertEqual(self.calls, K(0xFFE1) * 2)
        self.assertEqual(snapshots[1], K(0xFFE1) * 2, "still down when the new task began")

    def test_B2_modifiers_of_a_late_yes_go_up_when_the_hand_breaks(self):
        def broken():
            raise OSError("gone")
        self.late_yes_that_breaks(broken)
        result = self.future.result(5)
        self.assertEqual((result.outcome, result.exit_code), ("error", 3))
        self.assertEqual(self.calls, K(0xFFE1) * 2)

    # --- B3
    def test_B3_patience_counts_from_the_lines_arrival(self):
        """The screen takes 0.5 s to settle after the click; the brain has been waiting all that time."""
        self.launch([["click 860 360", "press del"]], settle_min_s=0.5, patience_s=0.6, ask_timeout_s=3)
        self.until(lambda: self.events("parked"), label="parking")
        waited = self.events("parked")[0]["t"] - self.events("line")[1]["t"]
        self.assertGreaterEqual(waited, 0.6)
        self.assertLess(waited, 0.9)
        self.client.answer(False)
        self.no()

    def test_B3_what_is_left_must_cover_the_step(self):
        """60 letters take about 3 s: with 8 s in all the brain cannot also wait 6 s for the answer."""
        self.launch([['type "' + "a" * 60 + r'\n"']], patience_s=6, ask_timeout_s=8, answer_within_s=8)
        began = time.monotonic()
        self.until(lambda: self.events("parked"), label="parking", timeout=3)
        self.assertLess(time.monotonic() - began, 2)
        self.client.answer(False)
        self.no()

    def test_B3_a_text_that_cannot_be_done_in_time_is_refused_whole(self):
        for text in (r"ç\n" * 75, "a" * 99 + r"\n" + r"a\n" * 300):
            with self.subTest(text=text[:20]):
                run = Answers()
                try:
                    run.setUp()
                    run.launch([[f'type "{text}"']], approve={"return"})
                    run.error()
                    run.results("bad_command")
                    self.assertEqual(run.calls, [])
                finally:
                    run.doCleanups()

    def test_B3_one_paste_for_each_run_of_text(self):
        """Green before the fix."""
        self.launch([[r'type "' + "aç " * 200 + r'\t' + "b" * 5 + '"']])
        self.finish()
        self.results(True)
        self.assertEqual([call[1] for call in self.calls if call[0] == "put_text"], ["aç " * 200, "b" * 5])


class Door(AuditRun, CLIBase):
    def waiting(self):
        self.launch([["press del"]], patience_s=6, ask_timeout_s=8)
        self.question(2, "press del")
        self.sock = self.home / "control.sock"
        self.addCleanup(serve_control(self.client, self.sock).close)

    def test_A7_the_command_line_names_the_run(self):
        self.waiting()
        self.invoke("answer", "yes", "1", "--run", "20261224-000000-1", expected=1)
        self.invoke("answer", "yes", "--run", "other", expected=1)
        self.assertEqual(self.calls, [])
        self.invoke("answer", "yes", "1", "--run", "run")
        self.finish()
        self.assertEqual(self.calls, DEL)

    def test_A7_a_half_sent_word_does_not_hold_up_a_stop(self):
        self.waiting()
        with socket.socket(socket.AF_UNIX) as slow, socket.socket(socket.AF_UNIX) as silent:
            slow.connect(str(self.sock))
            slow.sendall(b'{"verb": "sta')
            silent.connect(str(self.sock))
            time.sleep(0.1)
            began = time.monotonic()
            self.assertIs(call_control(self.sock, "stop"), True)
            self.assertLess(time.monotonic() - began, 1)
        self.stopped()
