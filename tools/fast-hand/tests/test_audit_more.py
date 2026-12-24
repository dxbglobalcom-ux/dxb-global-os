"""Finding B1 of the audit: what the earlier tests of these cases left unchecked."""
import asyncio
import json
from pathlib import Path
import sys
import time

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from harness import (NoDesktop, Isolated, CLIBase, DELETE, FORM, K, NACK, RESULT, TOKEN, configure_peer, picture,
                     process_events)
with NoDesktop():
    from asking import Named, question_for
    from eye import Look
    from hand import Hand
    from lines import KEYSYMS, parse
    from scene import SceneGuard
from audit_bench import AuditRun, ESC, SECOND
from fakes import Clipboard, Operator
from test_hand import KEYS

DEL = K(0xFFFF)


class Guard(Isolated):
    def look(self, t, shown=None, front="files", overview=False):
        return Look(picture=shown or picture((1720, 720)), front=front, overview=overview, searching=overview, t=t)

    def judged(self, planned, now, keys=True):
        guard = SceneGuard()
        guard.observe(planned)
        guard.planned(1, planned)
        guard.observe(now)
        return guard.changed(1, now, keys)

    def test_S9_in_the_overview_neither_window_nor_size_counts_for_keys(self):
        before = self.look(1, overview=True)
        after = self.look(2, picture((3440, 1440), gray=60), front="other", overview=True)
        self.assertIsNone(self.judged(before, after))
        self.assertEqual(self.judged(before, after, keys=False), "front")

    def test_S11_the_last_two_hundred_frames_are_all_remembered(self):
        guard = SceneGuard()
        for seq in range(1, 251):
            look = self.look(seq / 10, picture((172, 72)), front=f"window {seq}")
            guard.observe(look)
            guard.planned(seq, look)
        for seq in range(51, 251):
            same = self.look(26, picture((172, 72)), front=f"window {seq}")
            self.assertIsNone(guard.changed(seq, same, True))
            self.assertEqual(guard.changed(seq, self.look(26, picture((172, 72)), front="x"), True), "front")

    def test_S13_the_restless_corner_counts_for_nothing(self):
        """The corner alone would be 9 % of the picture; beside it something just too small: still no change."""
        guard, corner = SceneGuard(), (0, 0, 399, 299)
        for n in range(20):
            guard.observe(self.look(8 + n / 10, picture((1720, 720), corner if n % 2 else None)))
        planned = self.look(10)
        guard.observe(planned)
        guard.planned(1, planned)
        for height, expected in ((69, None), (89, "picture")):      # 25 x 7 cells: 1.4 %; 25 x 9: 1.8 %
            shown = picture((1720, 720), corner)
            shown.paste((60, 60, 60), (800, 500, 1050, 501 + height))
            self.assertEqual(guard.changed(1, self.look(10.1, shown), True), expected)

    def popup(self, *boxes, gray=60):
        """Drawn at 3440 x 1440, one cell is 20 x 20 pixels; the boxes leave out their right and lower edge."""
        shown = picture((3440, 1440), gray=255)
        for box in boxes:
            shown.paste((gray,) * 3, box)
        return self.judged(self.look(1, picture((3440, 1440), gray=255)), self.look(2, shown), keys=False)

    def test_S26_the_menu_in_the_contracts_exact_size(self):
        rows = [(1743, 600 + 36 * n, 1863, 612 + 36 * n) for n in range(10)]    # 120 x 12, 36 apart
        self.assertEqual(self.popup(*rows, gray=90), "picture")
        self.assertIsNone(self.popup(*rows[:4], gray=90))

    def test_S26_where_a_menu_begins(self):
        self.assertEqual(self.popup((1000, 400, 1100, 600)), "picture")     # 5 x 10 cells
        self.assertIsNone(self.popup((1000, 400, 1080, 600)))               # 4 wide
        self.assertIsNone(self.popup((1000, 400, 1100, 580)))               # 9 high
        # Two halves with one unchanged cell between them are one patch; with two, two.
        self.assertEqual(self.popup((1000, 400, 1100, 480), (1000, 500, 1100, 600)), "picture")
        self.assertIsNone(self.popup((1000, 400, 1100, 480), (1000, 520, 1100, 600)))

    def test_S26_a_menu_that_closes(self):
        menu = picture((3440, 1440), gray=255)
        menu.paste((60, 60, 60), (1000, 400, 1100, 600))
        plain = picture((3440, 1440), gray=255)
        self.assertEqual(self.judged(self.look(1, menu), self.look(2, plain), keys=False), "picture")

    def test_S27_the_selected_icon_in_the_contracts_exact_size(self):
        self.assertIsNone(self.popup((1653, 525, 1797, 659), gray=222))     # 144 x 134


class Rules(Isolated):
    def rule(self, step, **options):
        options = {"request": "formu doldur", "overview": False, "named": None} | options
        question = question_for(parse(step) if isinstance(step, str) else step, **options)
        return question and question.rule

    def test_R1_every_accepted_spelling_from_the_rule_to_the_key(self):
        """The forward Delete is asked about in every spelling that presses it, and no other key is."""
        spellings = [(form, name) for name, _, forms in KEYS for form in forms.split()]
        spellings += [("⌃", "ctrl"), ("⇧", "shift"), ("⌥", "alt"), ("⌘", "super"), ("↩", "return")]
        for form, name in spellings:
            operator = Operator()
            hand = Hand(operator, Clipboard(operator), (3440, 1440), sleep=lambda _: None)
            step = parse(f"press {form}")
            hand.carry(step, (1720, 720))
            presses_delete = ("_ks", 0xFFFF, True) in operator.calls
            with self.subTest(form=form):
                self.assertEqual(presses_delete, name == "forwarddelete")
                self.assertEqual(self.rule(step, approve={"return", "unnamed"}, overview=True) == 2, presses_delete)
        for form in ("DEL", "Del", "forwarddelete", "ForwardDelete"):
            for line in (f"press {form}", f"press ctrl+{form}", f"press {form}+shift", f"key {form}", f"hotkey alt+{form}"):
                self.assertEqual(self.rule(line, approve={"return"}), 2, line)

    def test_H17_the_five_signs(self):
        for sign, name, sym in (("⌃", "ctrl", 0xFFE3), ("⇧", "shift", 0xFFE1), ("⌥", "alt", 0xFFE9), ("⌘", "super", 0xFFEB),
                                ("↩", "return", 0xFF0D)):
            self.assertEqual((parse(f"press {sign}").keys, KEYSYMS[name]), ((name,), sym))
        self.assertEqual(self.rule("press ↩"), 4)
        self.assertEqual(self.rule("press ⌘+↩", approve={"return"}), 4)

    def test_R6_letting_go_of_everything_is_a_drop_too(self):
        bin_ = Named("Çöp", None)
        self.assertEqual(self.rule("release all", named=bin_, moved=True), 3)
        self.assertEqual(self.rule("release all", named=Named(None, "Papierkorb"), moved=True), 3)
        self.assertIsNone(self.rule("release all", named=bin_, moved=False))
        self.assertIsNone(self.rule("release shift", named=bin_, moved=True))


class Runs(AuditRun):
    def test_R6_release_all_over_a_risk_is_asked_and_drops_nothing_on_a_no(self):
        self.namer.points[400, 400] = Named("Çöp", None)
        self.launch([["move 10 10", "hold mouse left", "move 200 200", "release all"]])
        self.question(3, "release all")
        self.client.answer(False)
        self.no()
        self.assertEqual(self.calls[-4:], [*ESC, ("move", 20, 20), ("button", "left", False)])

    def test_R10_a_held_control_key_makes_the_next_return_a_question(self):
        self.launch([["hold ctrl", "press return"]], approve={"return"})
        self.question(4, "press return")
        self.client.answer(False)
        self.no()
        self.assertEqual(self.calls, K(0xFFE3))

    def test_R40_an_unnamed_start_and_a_risky_end(self):
        """Rule 5 at the start, rule 3 at the end: rule 3 is asked, and its reason names the end."""
        self.namer.points = {(20, 20): Named(None, None), (400, 400): Named(None, "Papierkorb")}
        self.launch([["drag 10 10 200 200"]], request=DELETE)
        question = self.question(3, "drag 10 10 200 200")
        self.assertIn("Papierkorb", question.why)
        self.client.answer(False)
        self.no()
        self.assertEqual(self.calls, [])

    def test_S20_a_change_after_several_letters_stops_at_the_very_next(self):
        for letter, count in ((101, 5), (105, 9)):      # after the e, after the i
            with self.subTest(count=count):
                run = Runs()
                try:
                    run.setUp()
                    run.after_call(("_ks", letter, False), lambda: run.eye.set(front="editor"))
                    run.launch([['type "abcdefghij"', "press return"]], approve={"return"})
                    run.finish()
                    run.results("stale_target")
                    self.assertEqual(run.calls, [c for code in range(97, 97 + count) for c in K(code)])
                finally:
                    run.doCleanups()

    def after_a_step(self, delay, **change):
        """The change shows only so long after the click."""
        def clicked():
            due = time.monotonic() + delay
            self.eye.before = lambda: time.monotonic() >= due and self.eye.set(**change)
        self.on_click(clicked)
        self.launch([["click 860 360", "press a"]], settle_min_s=0.3)
        self.finish()

    def test_S21_a_late_change_of_the_picture_alone(self):
        self.after_a_step(0.25, picture=picture(gray=60))
        self.results(True, "stale_target")
        self.refusal("picture", SECOND)

    def test_S21_no_line_before_the_least_wait_is_over(self):
        self.after_a_step(9)
        self.results(True, True)
        carried, pressed = (e["at"] for e in self.events("input"))
        self.assertGreaterEqual(pressed - carried, 0.3)

    def test_S21_a_picture_that_never_stands_is_judged_after_the_longest_wait(self):
        """A small thing that blinks at every look: the line waits 0.6 s for it, not for ever."""
        shades = [self.with_box(100, 100, 139, 139, gray=shade) for shade in (60, 200)]
        self.eye.before = lambda: self.eye.set(picture=shades[self.eye.count % 2])
        self.launch([["press a"]], settle_max_s=0.6)
        self.finish()
        self.results(True)
        waited = self.events("input")[0]["at"] - (self.events("line")[0]["m"] - self.client._run.began)
        self.assertLess(waited, 1.2)

    def test_S23_a_picture_that_comes_late_but_in_time(self):
        self.before_line("press a", self.eye.silence)
        def restarted():
            due = time.monotonic() + 0.3
            self.eye.before = lambda: time.monotonic() >= due and self.eye.wake()
        self.eye.on_restart = restarted
        self.launch([["press a"]], settle_max_s=0.6)
        self.finish()
        self.results(True)
        self.assertGreater(self.events("input")[0]["at"], 0.3)

    def test_S24_the_key_is_up_before_the_line_is_answered(self):
        up = []
        self.peer.on_receive = lambda msg: (isinstance(msg, dict) and msg["type"] == RESULT
                                            and up.append(("_ks", 0xFFE1, False) in self.calls))
        self.after_call(("_ks", 0xFFE1, True), lambda: self.eye.set(front="code"))
        self.launch([["hold shift", "release shift"]])
        self.finish()
        self.assertEqual(up, [False, True])

    def test_C24_every_move_of_a_stopped_drag(self):
        moves = [("move", 20 + round(380 * n / 25), 20 + round(380 * n / 25)) for n in range(1, 26)]
        self.after_call(moves[3], lambda: self.client.stop())
        self.launch([["drag 10 10 200 200"]])
        self.stopped()
        self.assertEqual(self.calls, [("move", 20, 20), ("button", "left", True), *moves[:4], *ESC, ("move", 20, 20),
                                      ("button", "left", False)])

    # --- parking
    def park(self, line="press del", rule=2, script=("press del",), then=(['done "x"'],)):
        self.launch([list(script)], list(then), ask_timeout_s=5)
        self.question(rule, line)
        self.until(lambda: self.received(NACK), label="parking")

    def test_R32_the_new_task_is_judged_on_its_own_frames(self):
        """The window changes between the late yes and the new task's first line."""
        self.park(then=(["press b"], ['done "x"']))
        self.before_line("press b", lambda: self.eye.set(front="Other"))
        self.client.answer(True)
        self.finish(message="x")
        self.assertEqual(self.calls, DEL)
        self.assertEqual(self.steps(), [("press del", "carried"), ("press b", "refused"), ('done "x"', "acknowledged")])

    def test_R33_a_yes_after_the_silence_changes_nothing(self):
        self.launch([["press del"]], ask_timeout_s=0.6)
        self.question(2, "press del")
        self.no()
        self.assertIs(self.client.answer(True, 1), False)
        self.assertEqual(self.calls, [])

    def test_R35_two_modifiers_come_back_in_order_and_go(self):
        self.park(script=("hold ctrl", "hold shift", "press del"))
        before = self.calls.copy()
        self.client.answer(True)
        self.finish(message="x")
        self.assertEqual(self.calls[len(before):], [("_ks", 0xFFE3, True), ("_ks", 0xFFE1, True), *DEL,
                                                    ("_ks", 0xFFE1, False), ("_ks", 0xFFE3, False)])

    def test_R35_a_stop_during_the_late_line_lets_go_of_all(self):
        self.park(script=("hold shift", "press del"))
        self.after_call(("_ks", 0xFFE1, True), lambda: self.client.stop(), nth=2)
        self.client.answer(True)
        self.stopped()
        self.assertEqual(self.calls, K(0xFFE1) * 2)

    def test_R41_one_yes_is_for_one_line(self):
        self.namer.default = Named(None, None)
        self.launch([["click 860 360"], ["click 100 100"]], request=FORM)
        self.question(5, "click 860 360")
        self.client.answer(True, 1)
        self.question(5, "click 100 100", 2)
        self.assertIs(self.client.answer(True, 1), False)
        self.client.answer(False, 2)
        self.no()

    # --- what costs little
    def test_W9_two_frames_are_never_closer_than_the_least_gap(self):
        shades = [picture(gray=shade) for shade in (20, 70, 120, 170, 220)]
        self.eye.before = lambda: self.eye.set(picture=shades[self.eye.count % 5])
        async def play(session):
            await session.state("active")
            await asyncio.sleep(1)
            await session.state("done")
        self.launch(play, min_gap_s=0.1)
        self.finish()
        times = [row["m"] for row in self.events("frame")]
        self.assertGreater(len(times), 5)
        self.assertGreaterEqual(min(b - a for a, b in zip(times, times[1:])), 0.09)     # the log's own delay aside

    def test_W22_the_error_is_the_silence(self):
        async def quiet(session):
            await session.state("active")
        self.launch(quiet, silence_s=0.5)
        self.assertIn("no word from the brain", self.error().message)
        self.assertEqual([e["code"] for e in self.events("error")], ["silence"])

    def test_W23_the_state_names_the_pointer_too(self):
        self.launch([["hold shift", "move 100 50", "release shift", "wait 1"]])
        self.finish()
        self.assertEqual(self.received("client.state"),
                         [{"held": ["shift"], "pointer": {"x": 0, "y": 0}}, {"held": [], "pointer": {"x": 100, "y": 50}}])


class Token(AuditRun, CLIBase):
    def nowhere(self, *texts):
        for text in (self.path.read_text(), json.dumps(self.out), *texts):
            self.assertNotIn(TOKEN, text)

    def test_L7_not_when_the_brain_is_a_stranger(self):
        self.peer.auth = "wrong"
        self.launch([])
        self.nowhere(self.error().message)

    def test_L7_not_when_the_hand_or_the_eye_breaks(self):
        def broken(call):
            raise OSError("gone")
        self.op.after, self.op.stop = broken, lambda: None
        self.launch([["press a"]])
        self.nowhere(self.error().message)

    def test_L7_not_when_nobody_is_at_the_port(self):
        self.launch([])
        self.finish()
        import client
        from runlog import RunLog
        log = RunLog(self.home / "second.jsonl")
        self.addCleanup(log.close)
        other = client.FastHand(url="ws://127.0.0.1:9/v1/session", token=TOKEN, eye=self.eye, hand=None, namer=self.namer,
                                log=log, dry_run=True)
        self.nowhere(other.run("x").message, log.path.read_text())

    def test_L7_not_in_what_the_program_prints_when_the_brain_fails(self):
        configure_peer(self.home, delay=0)
        (self.home / "script.json").write_text(json.dumps({"script": [["fly 1 2"]], "delay": 0}))
        png = self.home / "p.png"
        picture().save(png)
        self.addCleanup(self.invoke, "down")
        failed = self.invoke("run", "x", "--dry-run", "--picture", str(png), expected=3)
        token = json.loads((self.home / "brain.json").read_text())["token"]
        logs = "".join(path.read_text() for path in (self.home / "logs").iterdir())
        self.assertNotIn(token, failed.stdout + failed.stderr + logs + self.invoke("status").stdout)
        self.assertEqual(len(process_events(self.home, "start")), 1)
