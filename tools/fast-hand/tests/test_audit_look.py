"""Findings A2, A3 and B7 of the audit: a look is fresh when it is used, and a text goes where it was meant."""
from pathlib import Path
import sys
import time

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from harness import NoDesktop, Isolated, FILES, K, RESULT, picture
with NoDesktop():
    import asking
    from lines import parse
from audit_bench import AuditRun, SECOND

A = K(97)
DIALOG = (1500, 500, 1999, 699)     # 500 x 200 screen pixels


def Found(names, program):
    return asking.Found(names, program)


class Looks(AuditRun):
    def test_A2_the_age_counts_when_the_look_is_used(self):
        """The stream dies at the click. The next line waits 0.3 s for the screen to settle; by then the look is old."""
        self.on_click(self.eye.silence)
        self.launch([["click 860 360", "press a"]], settle_min_s=0.3, look_age_s=0.2)
        self.error("the screen gives no new picture")
        self.results(True, "stale_target")
        self.refusal("no_picture", SECOND)
        self.assertNotIn(A[0], self.calls)

    def test_A2_the_windows_age_counts_too(self):
        self.before_line("press a", lambda: self.eye.set(front_t=time.monotonic() - 10))
        self.launch([["press a"]], look_age_s=0.2)
        self.finish()
        self.results("stale_target")
        self.refusal("no_picture")
        self.assertEqual(self.calls, [])

    def test_A2_a_silent_stream_is_asked_again_before_a_line_is_judged(self):
        """The stream shows an old picture as if nothing had happened; asked again it shows the dialog."""
        dialog = picture(box=DIALOG)
        self.before_line("press a", self.eye.silence)
        self.eye.on_restart = lambda: self.eye.wake(picture=dialog)
        self.launch([["press a"]])
        self.finish()
        self.results("stale_target")
        self.refusal("picture")
        self.assertEqual(self.calls, [])

    def test_A2_a_still_screen_costs_one_fresh_picture(self):
        def woken():
            self.eye.wake()
            self.eye.silence()
        self.before_line("press a", self.eye.silence)
        self.eye.on_restart = woken
        self.launch([["press a"]])
        self.finish()
        self.results(True)
        self.assertEqual((self.calls, self.eye.restarts), (A, 1))

    def test_A2_a_dead_stream_is_no_picture(self):
        self.before_line("press a", self.eye.silence)
        self.launch([["press a"]], look_age_s=0.3)
        self.error("the screen gives no new picture")
        self.results("stale_target")
        self.refusal("no_picture")
        self.assertEqual(self.calls, [])

    def typed_until_a_dialog(self, text, key, **options):
        self.after_call(("_ks", key, False), lambda: self.eye.set(picture=self.with_box(*DIALOG)))
        self.launch([[f'type "{text}"']], **options)
        self.finish()
        self.results("stale_target")
        self.refusal("picture")

    def test_A2_a_dialog_in_the_middle_of_a_text(self):
        self.typed_until_a_dialog("abc" + "d" * 40, 99)
        letters = [call for call in self.calls if call[2]]
        self.assertGreaterEqual(len(letters), 3)
        self.assertLessEqual(len(letters), 13)

    def test_A2_a_dialog_before_a_return_or_a_tab(self):
        self.typed_until_a_dialog(r"b\n", 98, approve={"return"})
        self.assertEqual(self.calls, K(98))

    def test_A2_a_dialog_before_a_tab(self):
        self.typed_until_a_dialog(r"b\tc", 98)
        self.assertEqual(self.calls, K(98))

    def test_A2_a_dialog_before_a_paste(self):
        self.typed_until_a_dialog(r"b\tç", 0xFF09)
        self.assertEqual(self.calls, K(98) + K(0xFF09) + [("save",)])     # read, and left as it was

    def test_A2_the_typed_text_itself_is_no_change(self):
        """Green before the fix: 60 letters on two lines, 12 pixels each."""
        def after(call):
            if call == ("_ks", 97, False):
                n = self.calls.count(call)
                line = 600 + 24 * (n > 40)
                self.eye.set(picture=self.with_box(1000, line, 1000 + 12 * (n - 40 * (n > 40)), line + 12))
        self.op.after = after
        self.launch([['type "' + "a" * 60 + '"']])
        self.finish()
        self.results(True)
        self.assertEqual(self.calls, A * 60)

    def suggestions(self, *batches):
        """A list opens under an address bar at the b, and changes with every c, in its place."""
        def after(call):
            if call == ("_ks", 98, False) or call == ("_ks", 99, False):
                self.eye.set(picture=self.with_box(1000, 100, 2399, 480, gray=60 + 25 * (len(self.calls) % 7)))
        self.op.after = after
        self.launch([['type "abc"'], *batches])
        self.finish()

    def test_A2_a_list_the_brain_has_seen_does_not_stop_the_text_again(self):
        """One refusal. The brain sees the list and types on, or selects all and types anew."""
        self.suggestions(['type "cc"', "wait 100"], ["press x"], ['type "cc"'])
        self.results("stale_target", True, True, True, True)
        self.assertEqual(self.calls, A + K(98) + K(99) * 2 + K(120) + K(99) * 2)

    def test_A2_after_a_move_elsewhere_the_list_is_news_again(self):
        self.suggestions(["move 860 600"], ['type "cc"'])
        self.results("stale_target", True, "stale_target")
        self.assertEqual(self.calls, A + K(98) + [("move", 1720, 1200)] + K(99))

    def test_A2_a_list_that_grows_is_learnt_piece_by_piece(self):
        """At the b it opens, at the second c it grows, at the third it is back to its first size: no news."""
        def after(call):
            if call == ("_ks", 98, False):
                self.eye.set(picture=self.with_box(1000, 100, 2399, 480))
            if call == ("_ks", 99, False):
                n = self.calls.count(call)
                if n == 2:
                    self.eye.set(picture=self.with_box(1000, 100, 2399, 880, gray=90))
                if n > 2:
                    self.eye.set(picture=picture(box=(1000, 100, 2399, 480), gray=250))
        self.op.after = after
        self.launch([['type "abcc"'], ['type "cccc"'], ['type "cccc"']])
        self.finish()
        self.results("stale_target", "stale_target", True)
        self.assertEqual(self.calls, A + K(98) + K(99) * 6)

    def test_A2_a_dialog_beside_the_list_still_stops_it(self):
        def after(call):
            if call == ("_ks", 98, False):
                self.eye.set(picture=self.with_box(1000, 100, 2399, 480))
            if call == ("_ks", 99, False) and self.calls.count(call) == 2:
                self.eye.set(picture=self.with_box(1500, 800, 1999, 1099))
        self.op.after = after
        self.launch([['type "abcc"'], ['type "cccc"']])
        self.finish()
        self.results("stale_target", "stale_target")
        self.assertEqual(self.calls, A + K(98) + K(99) * 2)

    def test_A2_keys_in_the_overview_only_while_its_search_holds_them(self):
        """A menu of the top bar opens over the overview and takes the keys."""
        self.eye.set(overview=True, searching=True)
        self.before_line('type "a"', lambda: self.eye.set(searching=False, picture=self.with_box(*DIALOG)))
        self.launch([['type "a"']])
        self.finish()
        self.results("stale_target")
        self.refusal("picture")
        self.assertEqual(self.calls, [])

    def test_A2_the_search_with_its_changing_results_goes_on(self):
        self.eye.set(overview=True, searching=True)
        self.after_call(("_ks", 97, False), lambda: self.eye.set(picture=picture(gray=60)))
        self.launch([['type "aa"']])
        self.finish()
        self.results(True)
        self.assertEqual(self.calls, A * 2)

    # --- A3
    def paste_while(self, method):
        """The front window changes while the clipboard is `method`d."""
        done = getattr(self.clip, method)
        def changing(*args):
            answer = done(*args)
            self.eye.set(front="Other")
            return answer
        setattr(self.clip, method, changing)
        self.launch([['type "çay"']])
        self.finish()
        self.results("stale_target")
        self.refusal("front")
        self.assertEqual([call for call in self.calls if call[0] == "_ks"], [])

    def test_A3_the_window_changes_while_the_clipboard_is_saved(self):
        self.paste_while("save")

    def test_A3_the_window_changes_while_the_text_is_put_there(self):
        self.paste_while("put_text")
        self.assertEqual(self.calls[-1], ("restore", self.clip.saved))

    def test_A3_no_text_while_a_shortcut_key_is_down(self):
        for key, sym in (("ctrl", 0xFFE3), ("alt", 0xFFE9), ("super", 0xFFEB), ("rightctrl", 0xFFE4)):
            for line in ('type "abc"', 'open "abc"'):
                with self.subTest(key=key, line=line):
                    run = Looks()
                    try:
                        run.setUp()
                        run.launch([[f"hold {key}", line]])
                        run.error()
                        run.results(True, "bad_command")
                        self.assertEqual(run.calls, K(sym))
                    finally:
                        run.doCleanups()

    def test_A3_shift_may_be_down(self):
        self.launch([["hold shift", 'type "a"', "release shift"]])
        self.finish()
        self.results(True, True, True)

    # --- the Return that starts a program
    def in_the_overview(self, found, line="press return", **options):
        self.eye.set(overview=True)
        self.search(found if callable(found) else lambda: found)
        self.launch([[line]], **options)

    def test_A3_return_starts_an_application_unasked(self):
        self.in_the_overview(Found(("Calculator",), True))
        self.finish()
        self.results(True)
        self.answers()
        self.assertEqual(self.calls, K(0xFF0D))

    def test_A3_return_on_anything_else_is_asked(self):
        for found in (Found(("sil-beni.txt", "~/dxb-bench"), False), Found(("Power Off",), False), Found((), False)):
            with self.subTest(found=found):
                run = Looks()
                try:
                    run.setUp()
                    run.in_the_overview(found)
                    run.question(4, "press return")
                    run.client.answer(False)
                    run.no()
                    self.assertEqual(run.calls, [])
                finally:
                    run.doCleanups()

    def test_A3_the_flag_for_return_does_not_cover_it(self):
        """DIRECT.md 3.3: the flag spares a question only for what the tool can show, here an application."""
        self.in_the_overview(Found(("Wi-Fi", "Control"), False), approve={"return"})
        self.question(4, "press return")
        self.client.answer(False)
        self.no()
        self.assertEqual(self.calls, [])

    def test_A3_a_result_that_changes_at_the_last_moment_is_not_started(self):
        results = iter([Found(("Calculator",), True), Found(("Power Off",), False)])
        last = Found(("Power Off",), False)
        self.in_the_overview(lambda: next(results, last))
        self.finish()
        self.results("stale_target")
        self.refusal("result")
        self.assertEqual(self.calls, [])

    def open_program(self, name, found, **options):
        self.search(lambda: found)
        self.after_call(("_ks", 0xFFEB, False), lambda: self.eye.set(overview=True))
        self.launch([[f'open "{name}"']], **options)

    def test_A3_open_starts_the_program_it_named(self):
        self.open_program("Dosyalar", Found(("Dosyalar",), True))
        self.finish()
        self.results(True)
        self.answers()
        self.assertEqual(self.calls, K(0xFFEB) + FILES + K(0xFF0D))

    def test_A3_open_does_not_start_something_else(self):
        """DIRECT.md 3.5: nothing is started and nobody asked, and the overview is closed again."""
        for found in (Found(("Calculator",), True), Found(("Dosyalar.txt", "~/x"), False)):
            with self.subTest(found=found):
                run = Looks()
                try:
                    run.setUp()
                    run.open_program("Dosyalar", found, patience_s=3, ask_timeout_s=5)
                    run.finish()
                    run.results("stale_target")
                    run.refusal("result")
                    run.answers()
                    self.assertEqual(run.calls, K(0xFFEB) + FILES + K(0xFFEB))
                finally:
                    run.doCleanups()

    def test_A3_a_wrong_result_of_open_is_refused_whatever_the_flags(self):
        """DIRECT.md 3.5: the flag has no say in it, and there is no yes to give."""
        self.open_program("Dosyalar", Found(("Calculator",), True), approve={"return", "unnamed"})
        self.finish()
        self.results("stale_target")
        self.refusal("result")
        self.answers()
        self.assertNotIn(("_ks", 0xFF0D, True), self.calls)

    # --- B7
    def test_B7_at_is_the_moment_of_the_first_press(self):
        """The pointer waits 0.2 s at its place here; `at` comes after that, not before."""
        pressed = []
        def after(call):
            if call == ("button", "left", True):
                pressed.append(time.monotonic() - self.client._run.began)
        self.op.after = after
        self.launch([["click 860 360"]], sleep=lambda s: time.sleep(0.2) if s == 0.03 else None)
        self.finish()
        [result] = self.received(RESULT)
        self.assertAlmostEqual(result["results"][0]["at"], pressed[0], delta=0.05)

    def test_B7_a_refused_line_has_the_time_of_its_answer(self):
        self.before_line("press a", lambda: self.eye.set(front="Other"))
        self.launch([["press a"]])
        self.finish()
        self.results("stale_target")


class Returns(Isolated):
    def ask(self, line, found, **options):
        question = asking.question_for(parse(line), request="x", overview=True, named=None, found=found, **options)
        return question and question.rule

    def test_A3_what_open_may_start(self):
        for name, found, rule in (("Files", ("Files",), None), ("calc", ("Calculator",), None),
                                  ("text editor", ("Text Editor",), None), ("chrome", ("Google Chrome",), None),
                                  ("DOSYALAR", ("Dosyalar", "Files"), None), ("Files", ("Dosyalar", "Files"), None),
                                  ("Files", ("LibreOffice Calc",), 4), ("text files", ("Files",), 4)):
            with self.subTest(name=name, found=found):
                self.assertEqual(self.ask(f'open "{name}"', Found(found, True)), rule)
        self.assertEqual(self.ask('open "Files"', Found(("Files",), False)), 4)

    def test_A3_a_tree_that_cannot_tell_changes_nothing(self):
        for line in ("press return", r'type "a\n"', 'open "Files"'):
            self.assertIsNone(self.ask(line, None))

    def test_A3_a_text_with_its_own_return_cannot_know_the_result(self):
        self.assertEqual(self.ask(r'type "calc\n"', Found((), False)), 4)
        self.assertIsNone(self.ask('type "calc"', Found((), False)))


class Threads(Isolated):
    def test_A2_the_looks_go_on_while_the_hands_thread_asks(self):
        """The event loop feeds the guard while a text is typed and judged in another thread."""
        import threading
        from eye import Look
        from scene import SceneGuard
        guard, stop, broken = SceneGuard(), threading.Event(), []
        shades = [picture((172, 72), gray=shade) for shade in (20, 220)]

        def look(n):
            return Look(picture=shades[n % 2], front="files", overview=False, t=n / 1000)

        def ask():
            n = 0
            while not stop.is_set():
                try:
                    guard.differs(guard.scene(look(n)), look(n + 1), keys=True)
                except Exception as exc:
                    broken.append(exc)
                n += 1
        asking = [threading.Thread(target=ask) for _ in range(3)]
        interval = sys.getswitchinterval()
        sys.setswitchinterval(1e-6)
        try:
            for thread in asking:
                thread.start()
            for n in range(4000):
                guard.observe(look(n))
        finally:
            sys.setswitchinterval(interval)
            stop.set()
            for thread in asking:
                thread.join()
        self.assertEqual(broken, [])
