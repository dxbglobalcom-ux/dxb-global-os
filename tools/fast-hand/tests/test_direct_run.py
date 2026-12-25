"""ZA19 to ZA31 of DIRECT.md: `open`, paste and drop, who answers, the user's own hand, the end of a run and what is told."""
from pathlib import Path
import sys
import threading
import time

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from PIL import Image

from direct_bench import CLICK, KEY, W1, W2, DirectRun, Found, Named, Place
from harness import Isolated, NoDesktop

with NoDesktop():
    from asking import NOT_READ, Dialog, risk_word
    import ways

RETURN, CTRL, SUPER, V = 0xFF0D, 0xFFE3, 0xFFEB, 0x76


class Ways(DirectRun):
    def test_ZA19_open_starts_what_it_names_or_nothing(self):
        for found, searching, starts in ((Found(("Power Off",), False), True, False), (None, True, False),
                                         (Found(("Files",), True), False, False), (Found(("Files",), True), True, True)):
            with self.subTest(found=found, searching=searching):
                run = DirectRun("go")
                try:
                    run.setUp()
                    run.with_client(search=lambda: found)
                    def on_key(key):
                        if key == "super":
                            run.eye.set(overview=not run.eye.current.overview, searching=searching)
                        elif key == "return":
                            run.eye.set(overview=False, holder="w2", place="w2", front="files")
                    run.page.on_key = on_key
                    run.go(['open "Files"'])
                    run.over()
                    self.assertEqual(run.lines(), ["carried" if starts else "result"])
                    self.assertEqual((run.pressed(RETURN), run.events("question")), (int(starts), []))
                finally:
                    run.doCleanups()

    def test_ZA20_his_copy_is_not_pasted(self):
        self.after_put = self.clip.put_text
        self.clip.put_text = lambda text: (self.after_put(text), setattr(self.clip, "is_ours", False))
        self.go([CLICK, 'type "Türkiye"'])
        self.over()
        self.assertEqual((self.lines()[-1], self.pressed(V)), ("clipboard", 0))
        self.assertNotIn("restore", [call[0] for call in self.calls])

    def test_ZA20_the_brains_own_paste(self):
        self.page.on_key = lambda key: key == "c" and "ctrl" in self.page.down and setattr(self.clip, "copies", self.clip.copies + 1)
        self.go([CLICK, "press ctrl+v"], [CLICK, "press ctrl+c", "press ctrl+v"])
        self.over()
        self.assertEqual(self.lines(), ["carried", "clipboard", "carried", "carried", "carried"])

    def test_ZA21_a_drop_where_another_window_stands(self):
        for lines in (["drag 500 400 700 500"], ["move 500 400", "hold mouse left", "move 700 500", "release mouse left"]):
            with self.subTest(lines=lines):
                run = Ways("test_ZA20_his_copy_is_not_pasted")
                try:
                    run.setUp()
                    after = run.op.after
                    def moved(call):
                        after(call)
                        if call == ("move", 1400, 1000):
                            run.eye.set(windows=(W2, W1, Place("w3", (300, 300), (1300, 900))))
                    run.op.after = moved
                    run.go(lines)
                    run.over()
                    self.assertEqual(run.lines()[-1], "under")
                    self.assertEqual(run.calls[-4:], [("_ks", 0xFF1B, True), ("_ks", 0xFF1B, False), ("move", 1000, 800), ("button", "left", False)])
                finally:
                    run.doCleanups()

    def test_ZA21_a_drop_that_nothing_disturbs(self):
        self.go(["drag 500 400 700 500"])
        self.over()
        self.assertEqual((self.lines(), self.calls[-1]), (["carried"], ("button", "left", False)))

    def test_ZA21_a_release_that_must_be_asked_is_cancelled(self):
        self.namer.points[(1400, 1000)] = Named("Çöp", None)
        self.go(["move 500 400", "hold mouse left", "move 700 500", "release mouse left"])
        self.over()
        self.assertEqual((self.lines()[-1], self.events("question")), ("drag", []))

    def test_ZA21_nothing_is_held_while_he_is_asked(self):
        self.keyboard.files = ("a.txt",)
        held = []
        self.go([CLICK, "hold shift", "press delete", "release shift"])
        self.asked("delete")
        self.assertEqual(self.hand.held, [])
        self.op.after = lambda call: call[:2] == ("_ks", 0xFFFF) and held.append(self.hand.held)
        self.say(True)
        self.over()
        self.assertIn("shift", held[0])


class Answers(DirectRun):
    def test_ZA22_who_may_answer(self):
        from control import call_control, serve_control
        self.keyboard.files = ("a.txt",)
        self.go([CLICK, "press delete"], ["wait 5000"])
        self.asked("delete")
        path = self.home / "s"
        door = serve_control(self.client, path)
        self.addCleanup(door.close)
        for more in ({}, {"number": 1, "run": "run"}, {"number": 1, "run": "run", "key": "ff" * 32}):
            self.assertIs(call_control(path, "answer", approved=True, **more), False)
        self.assertIsNotNone(self.client.question)
        right = {"approved": True, "number": 1, "run": "run", "key": KEY}
        self.assertIs(call_control(path, "answer", **right), True)
        self.assertIs(call_control(path, "answer", **right), False)
        self.assertIs(call_control(path, "stop"), True)
        self.over("stopped")

    def test_ZA22_after_its_time(self):
        self.keyboard.files = ("a.txt",)
        self.go([CLICK, "press delete"], ask_timeout_s=0.3)
        event = self.until(lambda: self.events("question"), label="question")[0]
        self.assertAlmostEqual(event["until"] - event["m"], 0.3, delta=0.05)
        self.over("no", "silence")
        self.assertFalse(self.client.answer(True, 1, "run", KEY))

    def test_ZA22_after_its_time_while_it_still_stands(self):
        """The run has not yet closed it: the time alone refuses the answer."""
        self.keyboard.files = ("a.txt",)
        self.go([CLICK, "press delete"])
        self.asked("delete")
        waiting = self.client._run.open
        waiting.until = time.monotonic() - 0.01
        self.assertFalse(self.client.answer(True, 1, "run", KEY))
        self.assertIs(self.client._run.open, waiting)
        self.assertEqual((waiting.word, self.pressed(0xFFFF)), (None, 0))

    def yes_from_another_window(self, back):
        self.keyboard.files = ("a.txt",)
        self.go([CLICK, "press delete"])
        self.asked("delete")
        self.eye.set(holder="box", front="ours")
        if back:
            threading.Timer(back, lambda: self.eye.set(holder="w1", front="chrome")).start()
        self.say(True)

    def test_ZA23_the_window_does_not_come_back(self):
        self.yes_from_another_window(None)
        end = self.over("no", "front")
        self.assertEqual((end["exit_code"], self.pressed(0xFFFF)), (2, 0))

    def test_ZA23_the_window_comes_back(self):
        self.yes_from_another_window(0.5)
        self.over()
        self.assertEqual(self.pressed(0xFFFF), 1)

    def test_ZA23_the_place_is_asked_first(self):
        self.keyboard.files = ("a.txt",)
        self.go(["press delete"], then=[["press delete"]])
        self.asked("elsewhere")
        self.say(True)
        self.asked("delete", 2)
        self.say(True, 2)
        self.over()
        self.assertEqual(self.pressed(0xFFFF), 1)


class HisHand(DirectRun):
    def test_ZA24_he_rests_again(self):
        self.go([CLICK, "wait 300", 'type "ab"'])
        self.until(lambda: self.lines() == ["carried"], label="the click")
        self.keyboard.his = touched = time.monotonic() + 0.15
        self.until(lambda: "keyboard" in self.lines(), label="the refusal")
        self.assertGreaterEqual(time.monotonic() - touched, 1)
        self.assertEqual(self.letters(), "")

    def test_ZA24_he_goes_to_another_window(self):
        self.page.on_click = lambda n: (setattr(self.keyboard, "his", time.monotonic() + 0.3),
                                        threading.Timer(0.35, lambda: self.eye.set(front="code", holder="w2", place="w2")).start())
        self.go([CLICK, "wait 500", 'type "ab"'])
        self.assertEqual(self.over("yielded", "window")["exit_code"], 2)

    def test_ZA24_he_goes_on(self):
        import alongside
        from unittest.mock import patch
        self.enterContext(patch.object(alongside, "HANDS_AT_MOST_S", 0.5))
        self.keyboard.his = time.monotonic
        self.go([CLICK])
        self.over("yielded", "hands")

    def elsewhere_after(self, seconds):
        self.page.on_click = lambda n: threading.Timer(0.2, lambda: self.eye.set(front="code", holder="w2", place="w2")).start()
        self.go([CLICK, f"wait {seconds}", 'type "ab"'], [])

    def test_ZA24_another_window_long_after_the_last_step(self):
        self.elsewhere_after(3100)
        self.over("yielded", "window")

    def test_ZA24_the_runs_own_window_comes_through_an_instant_without_one(self):
        """Measured when a save window opens: for 0.06 s nobody is in front. That is not how the step leaves the screen."""
        def opens(key):
            if key == "f":
                self.eye.set(front="", holder="?w1", place="w1", program="", title="")
                threading.Timer(1.0, lambda: self.eye.set(front="chrome", holder="w5", place="w1", program="Google Chrome", title="Save",
                                                          windows=(W2, W1, Place("w5", (900, 500), (1200, 500))))).start()
        self.page.on_key = opens
        self.go([CLICK, "press ctrl+f", "wait 3200"], ["press ctrl+l"], settle_max_s=1.5)
        self.over()
        self.assertEqual(self.lines(), ["carried", "carried", "acknowledged", "carried"])

    def test_ZA24_another_window_right_after_it(self):
        self.elsewhere_after(400)
        self.over()
        self.assertEqual(self.lines()[-1], "front")

    def test_ZA24_the_clock_does_not_answer(self):
        self.keyboard.broken = True
        self.go([CLICK])
        self.assertEqual(self.over("error", "desktop")["exit_code"], 3)

    def test_ZA25_his_windows_are_his(self):
        self.go([CLICK, "press super+up"], ["press ctrl+w"], ["double 750 25"])
        self.over()
        self.assertEqual(self.lines(), ["carried", "window", "window", "window"])
        self.assertEqual(self.pressed(SUPER) + self.pressed(CTRL), 0)

    def test_ZA25_he_asks_to_close(self):
        self.go([CLICK, "press ctrl+w"], request="bu sekmeyi kapat")
        self.assertEqual(self.asked("closes")["program"], "Google Chrome")


class Ends(DirectRun):
    def test_ZA28_a_run_that_is_stopped_in_a_text(self):
        self.page.on_key = lambda key: key == "c" and self.client.stop()
        self.go([CLICK, 'type "abcdef"'])
        end = self.over("stopped")
        self.assertEqual((end["cut"], end["carried"], end["exit_code"]), (1, 1, 2))
        self.assertEqual([event["ev"] for event in self.out].count("end"), 1)
        self.assertEqual((self.out[0]["ev"], self.out[-1]["ev"]), ("begin", "end"))
        self.assertEqual({"t", "m", "ev", "run"} - set(self.out[0]), set())
        self.assertEqual((self.out[0]["model"], self.out[0]["effort"], self.out[0]["socket"]), ("gpt-6.1-terra", "low", "/nowhere/sock"))
        self.assertLessEqual({"outcome", "code", "exit_code", "message", "seconds", "carried", "cut", "typed", "seen", "unseen", "saved", "model",
                              "effort"}, set(end))

    def test_ZA29_two_pictures_in_other_bytes(self):
        self.before_line("press ctrl+f", lambda: self.eye.set(front="code"))
        self.go([CLICK, "press ctrl+f"], ["wait 600"])
        self.over()
        [refused] = [m for m, data in self.peer.received if isinstance(data, dict) and data["type"] == "computer.command.results"
                     and not data["data"]["results"][0]["ok"]]
        frames = [(m, data[13:]) for m, data in self.peer.received if isinstance(data, bytes)]
        before, after = [raw for m, raw in frames if m < refused][-1], [raw for m, raw in frames if m > refused][:2]
        self.assertEqual(len({before, *after}), 3)

    def test_ZA29_the_time_a_line_has(self):
        self.go([CLICK, "wait 300", f'type "{"a" * 90}"'], answer_within_s=9)
        self.until(lambda: "carried" in self.lines(), label="the click")
        self.keyboard.his = lambda: min(time.monotonic(), until)
        until = time.monotonic() + 2.8
        self.over()
        self.assertEqual(self.lines()[-1], "time")
        self.assertEqual(self.letters(), "")

    def test_ZA31_every_kind_has_the_fourteen_keys(self):
        """The kinds no other case reaches, each with what must not be `None`."""
        scene = lambda **more: more
        note = self.home / "not.txt"
        note.write_text("eski")
        from document import Document
        asks = Dialog("Replace?", ("Cancel", "Replace"), "Replace")
        rows = [
            ("opens", ["press return"], scene(overview=True, found=Found(("Power Off",), False)), {"name": "Power Off"}),
            ("save_over", [CLICK, "press ctrl+s"], scene(document=Document(note)), {"file": str(note), "program": "Google Chrome"}),
            ("window_asks", [CLICK, "press return"], scene(dialog=asks), {"asks": "Replace?", "button": "Replace"}),
            ("window_unread", [CLICK, "press return"], scene(dialog=NOT_READ, program="gnome-text-editor"), {"keys": ["return"]}),
            ("no_name", ["click 700 600"], scene(dialog=asks), {"act": "click", "picture": None}),
            ("place_unread", ["click 700 600"], scene(named=Named(None, None, read=False)), {"act": "click", "picture": None}),
            ("unnamed", ["click 700 600"], scene(request="bunu sil"), {"word": "sil", "picture": None}),
            ("key_unseen", [CLICK, "press f5"], scene(), {"keys": ["f5"], "program": "Google Chrome"}),
            ("brain", [{"line": "press ctrl+f", "ask": "risk 0.90 >= 0.6"}], scene(seat=True), {"act": "press", "keys": ["ctrl", "f"]})]
        for kind, lines, state, wanted in rows:
            with self.subTest(kind=kind):
                run = DirectRun("go")
                try:
                    run.setUp()
                    run.dialog, run.document = state.get("dialog"), state.get("document", Document(None))
                    if len(lines) > 1:      # it comes up behind the click
                        run.dialog = None
                        run.page.on_click = lambda n: setattr(run, "dialog", state.get("dialog"))
                    if "found" in state:
                        run.with_client(search=lambda: state["found"])
                    if "program" in state:
                        run.eye.set(program=state["program"])
                    if "named" in state:
                        run.namer.default = state["named"]
                    if state.get("seat"):
                        lines = [CLICK, *lines]
                    if state.get("overview"):
                        run.eye.set(overview=True)
                    run.go(lines, request=state.get("request", "formu doldur"))
                    about = run.asked(kind)
                    self.assertEqual(set(about), {"kind", "act", "program", "title", "name", "keys", "text", "picture", "selected", "forever",
                                                  "file", "asks", "button", "word"})
                    if "picture" in wanted:     # the window alone, with a red ring around the place of the click
                        with Image.open(about["picture"]) as picture:
                            self.assertEqual((picture.size, picture.getpixel((1400 - 880, 1200 - 40 - 33))), (W1.size, (230, 30, 30)))
                    for name, value in wanted.items():
                        self.assertTrue(about[name] == value if value is not None else about[name], (name, about))
                finally:
                    run.doCleanups()


class Told(Isolated):
    def test_ZA30_nothing_in_it_reads_as_a_message_or_a_risk(self):
        loop = Path.home() / ".local/share/dxb/fast-hand/freefall-src/src/freefall/brain/loop.py"
        if loop.exists():
            import re
            source = loop.read_text()
            begin = source.index("SEND_TASK = re.compile(")
            theirs = eval(source[begin + len("SEND_TASK = "):source.index("\n)\n", begin) + 2], {"re": re})
            self.assertEqual(theirs.pattern, ways.MESSAGE_WORDS.pattern)
        for program in ("Google Chrome", "Messages", ""):
            for new in (True, False):
                line = ways.in_front(program, new, sign=True)
                self.assertIn("Google Chrome." if program == "Google Chrome" else "another program.", line)
                self.assertEqual("this form" in line, new)
                for text in (line, ways.told()):
                    self.assertIsNone(ways.MESSAGE_WORDS.search(text), text)
                    self.assertIsNone(risk_word(text))
