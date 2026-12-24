import sys
import time
from unittest.mock import patch
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from harness import NoDesktop, Isolated
with NoDesktop():
    from eye import Look
    from scene import SceneGuard
from harness import Run, BATCH, CLICK, FILES, K, picture, decode, RESULT


def look(box=None, *, t=10, front="files", overview=False, searching=None, size=(1720, 720), gray=250):
    return Look(picture=picture(size, box, gray), front=front, overview=overview, searching=searching, t=t)


WINDOW = (300, 200, 999, 649)
CORNER = (0, 0, 399, 299)
ABC = K(97)+K(98)+K(99)


class SceneTests(Isolated):
    def setUp(self):
        super().setUp()
        self.guard = SceneGuard()

    def plan(self, initial):
        self.guard.observe(initial)
        self.guard.planned(1, initial)

    def check(self, current, expected, *, initial=None, keys=True):
        self.plan(initial or look(t=9))
        self.guard.observe(current)
        self.assertEqual(self.guard.changed(1, current, keys=keys), expected)

    def test_S1_identical(self):
        self.check(look(), None)

    def test_S2_focus_ring(self):
        self.check(look((300, 200, 549, 215)), None)

    def test_S3_letters(self):
        self.check(look((300, 200, 459, 207)), None)

    def test_S4_window(self):
        self.check(look(WINDOW), "picture")

    def test_S5_small_dialog(self):
        self.check(look((300, 200, 549, 299)), "picture")

    def test_S6_front_only(self):
        self.check(look(front="code"), "front")

    def test_S7_front_lost(self):
        self.check(look(front=None), "front")

    def test_S7_unknown_to_known(self):
        self.check(look(), "front", initial=look(front=None, t=9))

    def test_S8_overview_before_picture(self):
        self.check(look(WINDOW, overview=True), "overview")

    def test_S9_overview_keys(self):
        self.check(look(WINDOW, overview=True, searching=True), None, initial=look(overview=True, t=9))

    def test_S54_overview_nobody_knows_where_the_keys_go(self):
        self.check(look(WINDOW, overview=True), "overview", initial=look(overview=True, t=9))

    def test_S9_overview_pointer(self):
        self.check(look(WINDOW, overview=True), "picture", initial=look(overview=True, t=9), keys=False)

    def test_S10_overview_closed(self):
        self.check(look(), "overview", initial=look(overview=True, t=9))

    def test_S11_missing(self):
        self.plan(look(t=9))
        self.assertEqual(self.guard.changed(99, look(), keys=True), "unknown_frame")

    def test_S11_keep_two_hundred(self):
        for seq in range(1, 202):
            item = look(t=seq/10, front="two" if seq == 2 else "files", size=(172, 72))
            self.guard.observe(item)
            self.guard.planned(seq, item)
        self.assertIsNone(self.guard.changed(2, look(t=21, front="two", size=(172, 72)), True))
        self.assertEqual(self.guard.changed(2, look(t=21, size=(172, 72)), True), "front")

    def alternating(self, region):
        for i in range(19):
            self.guard.observe(look(region if i % 2 == 0 else None, t=8.1+i/10))
        self.plan(look(t=10))

    def test_S12_restless_corner(self):
        self.alternating(CORNER)
        self.assertIsNone(self.guard.changed(1, look(CORNER, t=10.1), True))

    def test_S13_restless_corner_and_window(self):
        self.alternating(CORNER)
        current = look(CORNER, t=10.1)
        current.picture.paste((60, 60, 60), (600, 200, 1300, 650))
        self.assertEqual(self.guard.changed(1, current, True), "picture")

    def test_S14_one_change(self):
        self.guard.observe(look(t=9.4))
        self.guard.observe(look(WINDOW, t=9.5))
        self.check(look(t=10.1), "picture", initial=look(WINDOW))

    def test_S15_restless_screen(self):
        self.alternating((0, 0, 1719, 719))
        self.assertEqual(self.guard.changed(1, look(gray=60, t=10.1), True), "restless")

    def test_size_before_picture(self):
        self.check(look(size=(3440, 1440), gray=60), "size")

    def test_exact_cell_and_share_boundaries(self):
        for width, gray, expected in [(31, 238, "picture"), (31, 239, None), (30, 238, None)]:
            with self.subTest(width=width, gray=gray):
                self.guard = SceneGuard()
                current = look()
                current.picture.paste((gray, gray, gray), (0, 0, width*10, 60))
                self.check(current, expected)

    def test_five_pairs_window_inclusive_and_frozen_at_plan(self):
        for start, expected in [(8.0, None), (7.99, "picture")]:
            with self.subTest(start=start):
                self.guard = SceneGuard()
                for stamp, region in [(7.5, CORNER), (start, None), (8.5, CORNER),
                                      (9, None), (9.5, CORNER)]:
                    self.guard.observe(look(region, t=stamp))
                self.plan(look())
                for i in range(10):
                    self.guard.observe(look(CORNER if i % 2 == 0 else None, t=10.1+i/10))
                self.assertEqual(self.guard.changed(1, look(CORNER, t=12), True), expected)


class LiveSceneTests(Run):
    def switched(self, *next_batches):
        self.on_click(self.change_window)
        self.launch([BATCH, *next_batches])
        self.finish()
        self.assertEqual([cmd["line"] for cmd in self.commands()[:2]], BATCH[:2])
        seq = self.commands()[0]["frame_seq"]
        self.assertEqual(self.commands()[1]["frame_seq"], seq)
        self.refusal("front", "c_000000000002", seq)
        self.answers()
        return seq

    def test_S16_focus_change_fresh_before_refusal(self):
        seq = self.switched()
        self.results(True, "stale_target")
        self.assertEqual(self.calls, CLICK)
        frames = self.peer.sessions[0].frames
        for channel in decode(frames[seq][0]).getpixel((0, 0)):
            self.assertAlmostEqual(channel, 250, delta=5)
        seen = []
        for _, msg in self.peer.received:
            if isinstance(msg, bytes):
                continue
            if msg["type"] == RESULT and msg["data"]["results"][0]["ok"] is False:
                break
            if msg["type"] == "media.frame.meta" and msg["data"]["seq"] > seq:
                seen.append(msg["data"]["seq"])
        self.assertTrue(seen, "no higher complete frame before stale_target")
        for low, high in decode(frames[seen[-1]][0]).getextrema():
            self.assertTrue(55 <= low <= high <= 65, (low, high))

    def test_S16_requires_a_look_after_the_decision(self):
        # A heartbeat of the first new window must not count as the fresh look.
        changed = SceneGuard.changed
        later = picture(gray=140)
        decisions = []
        def observe_decision(guard, seq, look, keys):
            reason = changed(guard, seq, look, keys)
            if reason == "front" and not decisions:
                decisions.append(time.monotonic())
                self.eye.set(picture=later)
            return reason
        self.enterContext(patch.object(SceneGuard, "changed", observe_decision))
        self.on_click(self.change_window)
        self.launch([BATCH], heartbeat_s=0.1, settle_min_s=0.3)
        self.finish()
        self.results(True, "stale_target")
        self.assertEqual(self.calls, CLICK)
        [decision] = decisions
        refusal = next(t for t, m in self.peer.received if isinstance(m, dict)
                       and m["type"] == RESULT and not m["data"]["results"][0]["ok"])
        values = [decode(m).getpixel((0, 0)) for t, m in self.peer.received
                  if decision <= t <= refusal and isinstance(m, bytes)]
        self.assertTrue(any(all(135 <= c <= 145 for c in value) for value in values), values)

    def test_S17_replanned_on_new_window(self):
        seq = self.switched(['type "abc"'])
        self.results(True, "stale_target", True)
        self.assertGreater(self.commands()[2]["frame_seq"], seq)
        self.assertEqual(self.calls, CLICK+ABC)

    def test_S18_small_change_and_approved_return(self):
        changed = picture(box=(600, 400, 1099, 431))
        self.on_click(lambda: self.eye.set(picture=changed))
        self.launch([BATCH], approve={"return"})
        self.finish()
        self.results(True, True, True)
        self.answers()
        self.assertEqual(self.calls, CLICK+K(100)+K(120)+K(98)+K(45)+K(98)+K(101)+K(110)+K(99)+K(104)+K(0xFF0D))

    def before_line(self, action):
        def before(event):
            if event["type"] == "computer.commands":
                action()
        self.peer.before_send = before

    def test_S19_first_line_already_stale(self):
        self.before_line(lambda: self.eye.set(front="code"))
        self.launch([['type "abc"']])
        self.finish()
        self.results("stale_target")
        self.refusal("front")
        self.assertEqual(self.calls, [])

    def test_S20_focus_changes_mid_type(self):
        def after(call):
            if call == ("_ks", 99, False):
                self.eye.set(front="editor")
        self.op.after = after
        self.launch([['type "abcdefghij"', "press return"]], approve={"return"})
        self.finish()
        self.results("stale_target")
        self.assertEqual(self.calls, ABC)
        self.answers()

    def test_S20_overview_changes_mid_type(self):
        def after(call):
            if call == ("_ks", 99, False):
                self.eye.set(overview=True)
        self.op.after = after
        self.launch([['type "abcdefghij"']])
        self.finish()
        self.results("stale_target")
        self.assertEqual(self.calls, ABC)

    def test_S21_delayed_window(self):
        new = picture(gray=60)
        def clicked():
            deadline = time.monotonic()+0.2
            def update():
                if time.monotonic() >= deadline:
                    self.eye.set(front="code", picture=new)
            self.eye.before = update
        self.on_click(clicked)
        self.launch([BATCH], settle_min_s=0.3)
        self.finish()
        self.results(True, "stale_target")
        self.refusal("front", "c_000000000002")
        self.assertEqual(self.calls, CLICK)

    def test_S22_three_refusals(self):
        fronts = iter(["code", "browser", "mail"])
        self.before_line(lambda: self.eye.set(front=next(fronts)))
        self.launch([["press a"], ["press b"], ["press c"]], stale_limit=3)
        self.error("the screen does not hold still")
        self.results("stale_target", "stale_target", "stale_target")
        self.assertEqual(self.calls, [])

    def test_S22_only_acting_success_resets_streak(self):
        def before(event):
            if event["type"] == "computer.commands":
                line = event["data"]["cmds"][0]["line"]
                if line in ("press a", "press b", "press c"):
                    self.eye.set(front=line)
        self.peer.before_send = before
        self.launch([["press a"], ["press x"], ["press b"], ['note "ok"', "press c"]], stale_limit=2)
        self.error("the screen does not hold still")
        self.results("stale_target", True, "stale_target", True, "stale_target")
        self.assertEqual(self.calls, K(120))

    def test_stale_delete_is_refused_before_question(self):
        self.before_line(lambda: self.eye.set(front="editor"))
        self.launch([["press del"]])
        self.finish()
        self.results("stale_target")
        self.refusal("front")
        self.answers()
        self.assertEqual(self.calls, [])

    def test_S23_old_picture_does_not_recover(self):
        self.eye.age = 10
        self.launch([["press a"]], look_age_s=0.2)
        self.error("the screen gives no new picture")  # audit B2: the old picture is not sent as a new frame
        self.results("stale_target")
        self.assertEqual(self.eye.restarts, 1)
        self.refusal("no_picture")
        self.assertEqual(self.calls, [])

    def test_S23_restart_recovers(self):
        self.before_line(lambda: setattr(self.eye, "age", 10))
        self.eye.on_restart = lambda: setattr(self.eye, "age", 0)
        self.launch([["press a"]], look_age_s=0.2)
        self.finish()
        self.results(True)
        self.assertEqual(self.eye.restarts, 1)
        self.assertEqual(self.calls, K(97))

    def test_S24_release_in_new_window(self):
        self.op.after = lambda call: self.eye.set(front="code") if call == ("_ks", 0xFFE1, True) else None
        self.launch([["hold shift", "release shift"]])
        self.finish()
        self.results(True, True)
        self.assertEqual(self.calls, K(0xFFE1))
        self.assertEqual(self.events("scene"), [])

    def test_S25_overview_new_batch_keys_only(self):
        dark = picture(gray=60)
        def after(call):
            if call == ("_ks", 0xFFEB, False):
                self.eye.set(overview=True)
            if call == ("_ks", 0x44, False):
                self.eye.set(picture=dark)
        self.op.after = after
        self.launch([["press win", 'type "Dosyalar"'], ['type "Dosyalar"', "press return"]])
        self.finish()
        self.results(True, "stale_target", True, True)
        self.refusal("overview", "c_000000000002")
        self.assertEqual(self.calls, K(0xFFEB)+FILES+K(0xFF0D))
        self.answers()
