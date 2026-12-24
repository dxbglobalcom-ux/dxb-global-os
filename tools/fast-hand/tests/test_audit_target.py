"""Findings A1, A4 and A8 of the audit: the hand acts where the line was planned, and nowhere else."""
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from harness import NoDesktop, Isolated, CLIBase, CLICK, TEXT, NACK, configure_peer, picture, process_events
with NoDesktop():
    from asking import Named
    from eye import Look
    from lines import BadLine, parse
    from scene import SceneGuard
from audit_bench import AuditRun, ESC, FOURTH, SECOND, THIRD, UP

DRAG = ["move 10 10", "hold mouse left", "move 200 200", "release mouse"]


class Target(AuditRun):
    def test_A1_window_changes_while_the_name_is_read(self):
        class Slow(type(self.namer)):
            def __call__(namer, x, y):
                self.eye.set(front="Other")
                return super().__call__(x, y)
        self.namer = Slow(Named)
        self.launch([["click 860 360"]])
        self.finish()
        self.results("stale_target")
        self.refusal("front")
        self.assertEqual(self.calls, [])

    def test_A1_patch_at_the_target_in_the_same_window(self):
        for line in ("click 860 360", "double 860 360", "drag 860 360 100 100", "drag 100 100 860 360"):
            with self.subTest(line=line):
                run = Target()
                try:
                    run.setUp()
                    run.before_line(line, lambda: run.eye.set(picture=run.with_box(1690, 690, 1749, 749)))
                    run.launch([[line]])
                    run.finish()
                    run.results("stale_target")
                    run.refusal("place")
                    self.assertEqual(run.calls, [])
                finally:
                    run.doCleanups()

    def test_A1_patch_at_the_target_of_a_held_button(self):
        self.before_line("hold mouse", lambda: self.eye.set(picture=self.with_box(1690, 690, 1749, 749)))
        self.launch([["move 860 360", "press a", "hold mouse"]])
        self.finish()
        self.results(True, True, "stale_target")
        self.refusal("place", THIRD)
        self.assertNotIn(("button", "left", True), self.calls)

    def test_A1_window_changes_while_the_pointer_waits(self):
        self.after_call(("move", 1720, 720), lambda: self.eye.set(front="Other"))
        self.launch([["click 860 360"]])
        self.finish()
        self.results("stale_target")
        self.refusal("front")
        self.assertEqual(self.calls, CLICK[:1])

    def test_A1_window_changes_while_a_drag_waits_at_its_start(self):
        self.after_call(("move", 20, 20), lambda: self.eye.set(front="Other"))
        self.launch([["drag 10 10 200 200"]])
        self.finish()
        self.results("stale_target")
        self.assertEqual(self.calls, [("move", 20, 20)])

    # The next four were green before the fix: they hold the place check back from refusing too much.
    def test_A1_a_form_filled_in_one_batch_passes(self):
        """Rows 34 pixels apart, as in a dense form: a focus ring and typed letters in one row leave the next alone."""
        def after(call):
            if call == ("button", "left", False):
                y = self.hand.pointer[1]
                self.eye.set(picture=self.with_box(1610, y - 14, 1830, y - 13, gray=0))
                self.eye.set(picture=self.with_box(1610, y + 13, 1830, y + 14, gray=0))
            if call == ("_ks", 97, False):
                x, y = self.hand.pointer
                self.eye.set(picture=self.with_box(x - 100, y - 6, x + 100, y + 6))
        self.op.after = after
        self.launch([["click 860 200", 'type "a"', "click 860 217", 'type "a"', "click 860 234"]])
        self.finish()
        self.results(True, True, True, True, True)

    def test_A1_the_pointers_own_arrival_is_no_change(self):
        def after(call):  # the button turns dark under the pointer
            if call == ("move", 1720, 720):
                self.eye.set(picture=self.with_box(1680, 704, 1759, 735))
        self.op.after = after
        self.launch([["click 860 360"], ["move 100 100"]])
        self.finish()
        self.results(True, True)

    def test_A1_a_move_there_first_is_no_change_either(self):
        def after(call):
            if call == ("move", 1720, 720):
                self.eye.set(picture=self.with_box(1680, 704, 1759, 735))
        self.op.after = after
        self.launch([["move 860 360", "click 860 360"]])
        self.finish()
        self.results(True, True)

    def test_A1_another_window_ends_the_rest_of_a_gesture(self):
        """DIRECT.md 2.2: one look before each later press."""
        self.on_click(lambda: self.eye.set(front="Other"))
        self.launch([["click 860 360 x3"]])
        self.finish()
        self.results("stale_target")
        self.refusal("front")
        self.assertEqual(self.calls, CLICK[:1] + UP)

    def test_A1_a_place_changed_before_the_pointer_came_stays_changed(self):
        self.before_line("move 860 360", lambda: self.eye.set(picture=self.with_box(1690, 690, 1749, 749)))
        self.launch([["move 860 360", "click 860 360"]])
        self.finish()
        self.results(True, "stale_target")
        self.refusal("place", SECOND)

    # --- A4
    def test_A4_the_risk_at_a_drags_end_comes_before_the_unnamed_start(self):
        self.namer.points = {(20, 20): Named(None, None), (400, 400): Named("Çöp", None)}
        self.launch([["drag 10 10 200 200"]], request="Dosyayı sil", approve={"unnamed"})
        self.question(3, "drag 10 10 200 200")
        self.client.answer(False)
        self.no()
        self.assertEqual(self.calls, [])

    def test_A4_a_button_held_nowhere_is_refused(self):
        self.launch([["hold mouse left"]])
        self.error()
        self.results("bad_command")
        self.assertEqual(self.calls, [])

    def test_A4_a_button_is_held_where_the_brain_put_the_pointer(self):
        self.launch([["move 10 10", "hold mouse left", "release mouse"]])
        self.finish()
        self.results(True, True, True)
        self.assertEqual(self.calls, [("move", 20, 20), ("move", 20, 20), *UP])
        self.assertEqual(self.namer.calls, [(20, 20)])

    def test_A4_a_yes_for_a_drop_on_another_scene_drops_nothing(self):
        self.namer.points[400, 400] = Named("Çöp", None)
        self.launch([DRAG], patience_s=3, ask_timeout_s=5)
        self.question(3, "release mouse")
        self.eye.set(front="Other")
        self.assertIs(self.client.answer(True), True)
        self.finish()
        self.results(True, True, True, "stale_target")
        self.refusal("front", FOURTH)
        self.assertEqual(self.calls[-4:], [*ESC, ("move", 20, 20), ("button", "left", False)])

    def test_A4_a_yes_for_a_drop_on_the_same_scene_drops_it(self):
        self.namer.points[400, 400] = Named("Çöp", None)
        self.launch([DRAG], patience_s=3, ask_timeout_s=5)
        self.question(3, "release mouse")
        self.assertIs(self.client.answer(True), True)
        self.finish()
        self.results(True, True, True, True)
        self.assertEqual(self.calls[-2:], [("move", 400, 400), ("button", "left", False)])

    def test_A4_a_parked_drag_is_cancelled_and_not_claimed(self):
        self.namer.points[400, 400] = Named("Çöp", None)
        self.launch([["press a", *DRAG]], [['done "x"']], ask_timeout_s=5)
        self.question(3, "release mouse")
        self.until(lambda: self.received(NACK), label="parking")
        cancelled = self.calls.copy()
        self.assertEqual(cancelled[-4:], [*ESC, ("move", 20, 20), ("button", "left", False)])
        self.assertIs(self.client.answer(True), True)
        self.finish(message="x")
        self.assertEqual(self.calls, cancelled)
        self.assertEqual(self.steps()[-2:], [("release mouse", "refused"), ('done "x"', "acknowledged")])
        self.assertEqual(self.received(TEXT)[1]["text"],
                         "formu doldur\n\nAlready done in this task, do not repeat: press a; move 10 10. Go on from the "
                         "screen as it is now; if the request is already fulfilled, write done.")

    # --- A8
    def test_A8_the_brains_own_point_decides(self):
        self.launch([[dict(line="click 11 21", target=dict(x=10, y=20, display=1))]])
        self.error()
        self.results("bad_command")
        self.assertEqual(self.calls, [])

    def test_A8_a_point_outside_the_frame(self):
        for line in ("click 1720 10", "click 10 720", "click -1 10", "move 5000 10", "scroll 10 -3 0 120",
                     "drag 10 10 1720 5", "double 10 9999"):
            with self.subTest(line=line):
                run = Target()
                try:
                    run.setUp()
                    run.launch([[line]])
                    run.error()
                    run.results("bad_command")
                    self.assertEqual(run.calls, [])
                finally:
                    run.doCleanups()

    def test_A8_a_point_is_read_on_its_own_frame(self):
        """The screen grows during the run: the new frame is 2500 wide, its point 2400 is the pixel 4800."""
        def grown(event):
            if event["type"] == "task.updated" and event["data"]["state"] == "active":
                self.eye.set(picture=picture((5000, 1440)))
        self.peer.before_send = grown
        async def play(s):
            await s.state("active")
            while s.frames[s.latest][1]["width"] != 2500:
                await s.newer(s.latest)
            command = s.command("click 2400 360", s.latest)
            await s.send("computer.commands", cmds=[command])
            await s.result(command)
            await s.state("done")
        self.launch(play)
        self.finish()
        self.results(True)
        self.assertEqual(self.calls, [("move", 4800, 720), *UP])


class Points(Isolated):
    def test_A8_read_as_the_brain_reads(self):
        """Values from Freefall's own parser (commands.py:270-282): Python's `round`, plain decimals only."""
        for line, point in (("click 10.5 20.5", (10, 20)), ("click 11.5 0.5", (12, 0)), ("click 10.6 20.4", (11, 20)),
                            ("click 7 8", (7, 8))):
            with self.subTest(line=line):
                step = parse(line)
                self.assertEqual((step.x, step.y), point)
        for line in ("click 1e2 5", "click inf 5", "click 5. 5", "click +5 5", "click 5 nan"):
            with self.subTest(line=line), self.assertRaises(BadLine):
                parse(line)


class PlaceSize(Isolated):
    """The place around a point: 80 x 32 screen pixels, compared in squares of 4 pixels."""
    def changed_by(self, *box, gray=60, at=(1720, 720), restless=False):
        def look(t, shown):
            return Look(picture=shown, front="files", overview=False, t=t)
        guard, plain, new = SceneGuard(), picture(), picture(box=box, gray=250)
        new.paste((gray,) * 3, (box[0], box[1], box[2] + 1, box[3] + 1))
        for n in range(12 if restless else 0):
            guard.observe(look(8 + n / 10, (plain, new)[n % 2]))
        guard.observe(look(10, plain))
        guard.planned(1, look(10, plain))
        guard.observe(look(10.1, new))
        return guard.place_changed(1, look(10.1, new), at)

    def test_A1_size_and_measure_of_the_place(self):
        for box, gray, expected in (
                ((1690, 690, 1749, 749), 60, True),        # the auditor's 60 x 60
                ((1600, 736, 1840, 760), 60, False),       # below the place
                ((1600, 690, 1840, 703), 60, False),       # above it
                ((1760, 700, 1800, 740), 60, False),       # beside it
                ((1680, 704, 1759, 735), 218, True),       # the whole place 32 grey levels darker
                ((1680, 704, 1759, 735), 226, False),      # 24: as a button under the pointer (measured)
                ((1680, 704, 1711, 707), 60, True),        # 8 of its 160 squares
                ((1680, 704, 1707, 707), 60, False)):      # 7 of them
            with self.subTest(box=box, gray=gray):
                self.assertIs(self.changed_by(*box, gray=gray), expected)

    def test_A1_a_place_that_moves_by_itself_is_left_out(self):
        self.assertFalse(self.changed_by(1600, 600, 1840, 840, restless=True))

    def test_A1_at_the_edge_of_the_screen(self):
        self.assertTrue(self.changed_by(0, 0, 30, 30, at=(0, 0)))
        self.assertTrue(self.changed_by(3410, 1410, 3439, 1439, at=(3439, 1439)))


class Scale(CLIBase):
    def test_A8_a_frame_too_small_to_read_is_a_wrong_argument(self):
        configure_peer(self.home)
        png = self.home / "p.png"
        picture().save(png)
        for scale in ("0.0001", "0.1", "0.23", "nan"):
            with self.subTest(scale=scale):
                self.invoke("run", "x", "--dry-run", "--picture", str(png), "--scale", scale, expected=3)
                self.assertEqual(process_events(self.home, "start"), [])
