from pathlib import Path
import sys
import time

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from harness import NoDesktop
with NoDesktop():
    from asking import Named
from harness import Run, CLICK, FORM, K, NACK, TEXT, REQUEST, UNKNOWN, RISK, PASTE

DEL = K(0xFFFF)
SHIFT = K(0xFFE1)
FIRST = "c_000000000001"
SECOND = "c_000000000002"
RESUME = ("formu doldur\n\nAlready done in this task, do not repeat: click 860 360; press del. "
          "Go on from the screen as it is now; if the request is already fulfilled, write done.")
CHANGED = ("formu doldur\n\nAlready done in this task, do not repeat: click 860 360. "
           "Go on from the screen as it is now; if the request is already fulfilled, write done.")
EMPTY = ("formu doldur\n\nGo on from the screen as it is now; if the request is already fulfilled, write done.")


class Questions(Run):
    def test_R28_silence(self):
        self.launch([["press del"]])
        self.question(2, "press del")
        self.no()
        self.assertEqual(self.calls, [])
        self.nack([FIRST])
        self.answers("silence")
        self.assertGreaterEqual(self.events("answer")[0]["seconds"], 1)
        self.assertGreaterEqual(time.monotonic()-self.started, 1)
        self.assertEqual(self.received(TEXT), [{"text": REQUEST}])

    def test_R29_yes_continues_batch(self):
        self.launch([["press del", "press a"]])
        self.question(2, "press del")
        self.assertEqual(self.calls, [])
        self.assertIs(self.client.answer(True), True)
        self.finish()
        self.assertEqual(self.calls, DEL+K(97))
        self.results(True, True)
        self.answers("yes")
        self.assertEqual(self.received(NACK), [])

    def test_R30_no_releases_before_nack(self):
        observed = []
        def receive(msg):
            if isinstance(msg, dict) and msg["type"] == NACK:
                observed.append(self.calls.copy())
        self.peer.on_receive = receive
        self.launch([["hold shift", "press del"]])
        self.question(2, "press del")
        self.assertEqual(self.calls, [("_ks", 0xFFE1, True)])
        self.assertIs(self.client.answer(False), True)
        self.no()
        self.nack([SECOND], ["shift"])
        self.assertEqual(observed, [SHIFT])
        self.assertEqual(self.calls, SHIFT)
        self.answers("no")

    def test_R31_yes_after_window_change(self):
        self.launch([["press del"]])
        self.question(2, "press del")
        self.eye.set(front="code")
        self.assertIs(self.client.answer(True), True)
        self.finish()
        self.assertEqual(self.calls, [])
        self.results("stale_target")
        self.refusal("front")
        self.answers("yes")
        self.assertEqual(self.received(NACK), [])

    def test_R31_stale_yes_is_spent(self):
        self.launch([["press del"], ["press del"]])
        self.question(2, "press del")
        self.eye.set(front="editor")
        self.assertIs(self.client.answer(True), True)
        self.question(2, "press del", 2)
        self.assertEqual(self.calls, [])
        self.assertIs(self.client.answer(False, 2), True)
        self.no()
        self.assertEqual(self.calls, [])
        self.answers("yes", "no")
        self.nack([SECOND])

    def park(self, first="click 860 360", before=CLICK, released=()):
        self.text_snapshots = []
        def receive(msg):
            if isinstance(msg, dict) and msg["type"] == TEXT:
                self.text_snapshots.append(self.calls.copy())
        self.peer.on_receive = receive
        self.launch([[first, "press del"]], [['done "x"']])
        q = self.question(2, "press del")
        self.until(lambda: self.received(NACK), label="parking nack")
        self.nack([SECOND], released)
        self.assertEqual(self.client.question, q)
        self.assertEqual(self.calls, before)
        self.assertEqual(self.received(TEXT), [{"text": REQUEST}])
        self.until(lambda: self.events("parked"), label="parked log entry")
        # Audit B3: the patience counts from the line's arrival, not from the question.
        self.assertGreaterEqual(self.events("parked")[0]["t"]-self.events("line")[1]["t"], 0.3)
        self.assertEqual(self.events("parked")[0]["cmd_id"], SECOND)

    def resumed(self, text, calls):
        self.assertIs(self.client.answer(True), True)
        self.finish(message="x")
        self.answers("yes")
        self.assertEqual(self.received(TEXT), [{"text": REQUEST}, {"text": text}])
        self.assertEqual(self.text_snapshots, [[], calls])
        self.assertEqual(self.calls, calls)
        self.assertEqual([e["text"] for e in self.events("resumed")], [text])
        self.results(True, True, ids=[FIRST, "c_000000000003"])

    def test_R32_park_then_yes(self):
        self.park()
        self.resumed(RESUME, CLICK+DEL)
        self.nack([SECOND])

    def test_R33_park_then_silence(self):
        self.park()
        self.no()
        self.answers("silence")
        self.nack([SECOND])
        self.assertEqual(self.calls, CLICK)
        self.assertEqual(self.received(TEXT), [{"text": REQUEST}])
        self.assertEqual(self.events("resumed"), [])

    def test_R33_park_then_explicit_no(self):
        self.park()
        self.assertIs(self.client.answer(False), True)
        self.no()
        self.answers("no")
        self.nack([SECOND])
        self.assertEqual(self.calls, CLICK)
        self.assertEqual(self.received(TEXT), [{"text": REQUEST}])

    def test_R34_park_then_changed(self):
        self.park()
        self.eye.set(front="code")
        self.resumed(CHANGED, CLICK)
        self.nack([SECOND])

    def test_R34_no_prior_action(self):
        self.launch([["press del"]], [['done "x"']])
        self.question(2, "press del")
        self.until(lambda: self.received(NACK))
        self.eye.set(front=None)
        self.assertIs(self.client.answer(True), True)
        self.finish(message="x")
        self.nack([FIRST])
        self.assertEqual(self.calls, [])
        self.assertEqual(self.received(TEXT), [{"text": REQUEST}, {"text": EMPTY}])

    def test_R35_reapply_modifier_only_around_action(self):
        self.park("hold shift", SHIFT, ["shift"])
        self.resumed("formu doldur\n\nAlready done in this task, do not repeat: hold shift; press del. "
                     "Go on from the screen as it is now; if the request is already fulfilled, write done.",
                     SHIFT+[("_ks", 0xFFE1, True)]+DEL+[("_ks", 0xFFE1, False)])
        self.nack([SECOND], ["shift"])
        self.assertEqual(self.hand.held, [])

    def test_R36_waived_typing_pastes(self):
        self.launch([[dict(line='type "Ayşe Yılmaz"', ask=UNKNOWN)]])
        self.finish()
        self.results(True)
        self.answers()
        self.assertEqual(self.calls, [("save",), ("put_text", "Ayşe Yılmaz")]+PASTE+
                         [("restore", self.clip.saved)])

    def test_R37_high_risk_no(self):
        self.launch([[dict(line="press ctrl+w", ask=RISK)]])
        self.question(1, "press ctrl+w")
        self.assertIs(self.client.answer(False), True)
        self.no()
        self.answers("no")
        self.nack([FIRST])
        self.assertEqual(self.calls, [])

    def test_R37_summary_when_safety_missing(self):
        self.launch([[dict(line='type "abc"', ask=None, summary=UNKNOWN)]])
        self.finish()
        self.results(True)
        self.answers()
        self.assertEqual(self.calls, K(97)+K(98)+K(99))

    def test_R37_debt_is_keyed_by_command(self):
        async def play(s):
            await s.state("active")
            plain = s.command('type "a"', s.latest)
            risky = s.command('type "b"', s.latest)
            for cmd, reason in [(risky, RISK), (plain, UNKNOWN)]:
                await s.send("computer.safety.finished", cmd_id=cmd["cmd_id"],
                             outcome="confirm", reason=reason, risk=0.9)
            for cmd in (plain, risky):
                await s.send("confirm.request", cmd_id=cmd["cmd_id"], confirm_id=cmd["cmd_id"],
                             summary="Confirm", countdown_s=60)
                await s.receive("confirm.reply")
                await s.send("computer.commands", cmds=[cmd])
                await s.result(cmd)
            await s.state("done")
        self.launch(play)
        self.question(1, 'type "b"')
        self.assertEqual(self.calls, K(97))
        self.assertIs(self.client.answer(False), True)
        self.no()
        self.answers("no")
        self.nack([SECOND])
        self.assertEqual(self.calls, K(97))
        self.assertEqual(self.received("confirm.reply"),
                         [{"confirm_id": FIRST, "approved": True}, {"confirm_id": SECOND, "approved": True}])

    def test_R38_no_advance_consent(self):
        async def play(s):
            await s.state("active")
            await s.newer(s.latest)
            await s.send("computer.commands", cmds=[s.command("press del", s.latest)])
        self.launch(play, heartbeat_s=0.2)
        self.until(lambda: self.received(TEXT))
        self.assertIs(self.client.answer(True), False)
        self.question(2, "press del")
        self.assertIs(self.client.answer(False), True)
        self.no()
        self.answers("no")
        self.assertEqual(self.calls, [])

    def test_R39_wrong_number(self):
        self.launch([["press del", "press del"]])
        self.question(2, "press del")
        self.assertIs(self.client.answer(True, 1), True)
        q = self.question(2, "press del", 2)
        self.assertIs(self.client.answer(True, 1), False)
        self.assertEqual(self.client.question, q)
        self.assertIs(self.client.answer(False, 2), True)
        self.no()
        self.answers("yes", "no")
        self.assertEqual(self.calls, DEL)

    def test_R40_drag_end_before_button_down(self):
        self.namer.points[400, 400] = Named("Çöp", None)
        self.launch([["drag 10 10 200 200"]])
        self.question(3, "drag 10 10 200 200")
        self.assertIs(self.client.answer(False), True)
        self.no()
        self.answers("no")
        self.assertEqual(self.namer.calls, [(20, 20), (400, 400)])
        self.assertEqual(self.calls, [])

    def test_R40_drag_start_also_matters(self):
        self.namer.points[20, 20] = Named("Sil", None)
        self.launch([["drag 10 10 200 200"]])
        self.question(3, "drag 10 10 200 200")
        self.assertIs(self.client.answer(False), True)
        self.no()
        self.answers("no")
        self.assertEqual(self.calls, [])

    def test_R41_each_unnamed_click(self):
        self.namer.default = Named(None, None)
        self.launch([["click 860 360", "click 860 360"]], request=FORM)
        self.question(5, "click 860 360")
        self.assertEqual(self.calls, [])
        self.assertIs(self.client.answer(True, 1), True)
        self.question(5, "click 860 360", 2)
        self.assertEqual(self.calls, CLICK)
        self.assertIs(self.client.answer(True, 2), True)
        self.finish()
        self.answers("yes", "yes")
        self.results(True, True)
        self.assertEqual(self.calls, CLICK+CLICK)

    def test_R47_readable_clicks_approved(self):
        self.namer.default = Named(None, "Ad Soyad")
        self.launch([["click 860 360", "click 860 360"]], request=FORM, approve={"unnamed"})
        self.finish()
        self.answers()
        self.results(True, True)
        self.assertEqual(self.namer.calls, [(1720, 720), (1720, 720)])
        self.assertEqual(self.calls, CLICK+CLICK)

    def test_drop_on_risk_refused_returns_to_origin(self):
        self.namer.points[400, 400] = Named(None, "Gönder")
        self.launch([["move 10 10", "hold mouse left", "move 200 200", "release mouse"]])
        self.question(3, "release mouse")
        self.assertIs(self.client.answer(False), True)
        self.no()
        self.answers("no")
        # Audit A4: the pointer is put on its place again before the press. A6: Escape cancels the drag.
        self.assertEqual(self.calls, [("move", 20, 20), ("move", 20, 20), ("button", "left", True), ("move", 400, 400),
                                      *K(0xFF1B), ("move", 20, 20), ("button", "left", False)])
        self.nack(["c_000000000004"], ["mouse_left"])
