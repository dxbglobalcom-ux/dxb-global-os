"""Managed and ordinary Astra prompts against an isolated app server fixture."""
import json
import os
import time
from tempfile import TemporaryDirectory
from pathlib import Path
from unittest.mock import Mock, patch

import dxb_session as session


THREAD = "12345678-1234-1234-1234-123456789abc"
TURN = "abcdefab-1234-1234-1234-123456789abc"
OTHER = "99999999-1234-1234-1234-123456789abc"
NEXT = "88888888-1234-1234-1234-123456789abc"
CHOOSER = "dxb_task_effort.py"


class PersistentCases:
    def setUp(self):
        self.runtime = TemporaryDirectory()
        self.addCleanup(self.runtime.cleanup)
        runtime = patch.object(session, "RUNTIME", Path(self.runtime.name))
        runtime.start()
        self.addCleanup(runtime.stop)
        mocked = patch("websockets.sync.client.unix_connect")
        self.addCleanup(mocked.stop)
        self.connect = mocked.start()
        self.ws = self.connect.return_value.__enter__.return_value
        self.thread = dict(id=THREAD, cwd=str(Path.cwd()), model="gpt-6.3-astra",
                           reasoningEffort="medium", status={"type": "active"},
                           parentThreadId=None, agentRole=None)
        self.turn = dict(id=TURN, status="inProgress")

    def replies(self, *extra, update='{"id":4,"result":{"status":"applied"}}'):
        self.ws.reset_mock()
        self.ws.recv.side_effect = [
            '{"id":1,"result":{}}', *extra,
            json.dumps({"id": 2, "result": {"thread": self.thread}}),
            json.dumps({"id": 3, "result": {"data": [self.turn]}}),
            update,
        ]

    def prompt(self, text, jobs=None, **extra):
        registry = Mock(root=Path.cwd())
        registry.snapshot.return_value = jobs or {}
        registry.related.return_value = ""
        event = dict(session_id=extra.pop("session_id", THREAD), turn_id=extra.pop("turn_id", TURN),
                     cwd=str(Path.cwd()), model="gpt-6.3-astra",
                     hook_event_name="UserPromptSubmit", prompt=text, **extra)
        with patch("dxb_session.project_references", return_value=""), patch("dxb_session.suggestions", return_value=""):
            return session.handle("astra", event, registry)

    def updates(self):
        sent = [json.loads(c.args[0]) for c in self.ws.send.call_args_list]
        return [m["params"]["effort"] for m in sent if m["method"] == "turn/settings/update"]

    @property
    def topic(self):
        return session.RUNTIME / f"{THREAD}.effort-topic"

    def request_choice(self, text="Review the code.", *, sid=THREAD, turn=TURN, jobs=None):
        self.replies()
        hint, _ = self.prompt(text, jobs, session_id=sid, turn_id=turn)
        sent = [json.loads(c.args[0]) for c in self.ws.send.call_args_list]
        self.assertEqual(["initialize", "initialized", "thread/read", "thread/turns/list"],
                         [m["method"] for m in sent])
        self.assertEqual({"threadId": sid, "includeTurns": False}, sent[2]["params"])
        self.assertEqual({"threadId": sid, "limit": 1, "sortDirection": "desc", "itemsView": "notLoaded"},
                         sent[3]["params"])
        self.assertIn(CHOOSER, hint)
        self.assertIn(turn, hint)
        self.assertNotIn(text, hint)
        self.assertNotIn("Requested", hint)
        return hint

    def choose(self, level="high", *, sid=THREAD, turn=TURN, **response):
        import dxb_task_effort
        self.replies(**response)
        return dxb_task_effort.choose_for_turn(sid, turn, level, runtime=session.RUNTIME, cwd=Path.cwd())

    def test_decision_is_left_to_the_lead_even_with_keyword_matches(self):
        for text in ("Merhaba!", "You dropped to medium again.", "Sen yönet.", "Review the code.",
                     "Bu iş bize para kazandırır mı?", "Use high effort for the worker.",
                     "Olağanüstü zor ve kritik bir mimariyi tasarla.", "Thanks."):
            with self.subTest(text=text):
                self.request_choice(text)
        hint = self.request_choice("What next?", jobs={"job": dict(phase="active", lane="fable-limit")})
        self.assertRegex(hint.lower(), r"conversation|context|dialogue|exchange")
        self.assertRegex(hint.lower(), r"before|first")
        self.assertFalse(self.topic.exists())

    def test_lead_can_choose_each_level_for_identical_words(self):
        for level in ("low", "medium", "high", "xhigh"):
            with self.subTest(level=level):
                self.request_choice("Please proceed.")
                self.assertIs(self.choose(level), True)
                self.assertEqual([level], self.updates())
                self.assertEqual(level, self.topic.read_text().strip())

    def test_prior_choice_is_advisory_for_a_new_subject(self):
        self.request_choice("Private project A: please review the risks.")
        self.assertIs(self.choose("xhigh"), True)
        self.turn["id"] = NEXT
        hint = self.request_choice("How do you spell Friday?", turn=NEXT)
        self.assertNotIn("Private project A", hint)
        self.assertRegex(hint.lower(), r"(previous|prior|last|recent)[^\n]{0,80}xhigh")
        self.assertIs(self.choose("low", turn=NEXT), True)
        self.assertEqual(["low"], self.updates())
        self.assertEqual("low", self.topic.read_text().strip())
        for path in session.RUNTIME.iterdir():
            if path.is_file():
                self.assertNotIn(b"Private project A", path.read_bytes())
                self.assertNotIn(b"spell Friday", path.read_bytes())

    def test_topic_hint_is_local_and_expires_after_half_an_hour(self):
        self.request_choice()
        self.assertIs(self.choose("xhigh"), True)
        self.turn["id"] = NEXT
        previous = r"(previous|prior|last|recent)[^\n]{0,80}xhigh"
        with patch.dict(self.thread, id=OTHER):
            self.assertNotRegex(self.request_choice(sid=OTHER, turn=NEXT).lower(), previous)
        for seconds, fresh in ((1798, True), (1800, False), (-60, False)):
            with self.subTest(age=seconds):
                self.topic.write_text("xhigh")
                stamp = time.time() - seconds
                os.utime(self.topic, (stamp, stamp))
                hint = self.request_choice(turn=NEXT).lower()
                (self.assertRegex if fresh else self.assertNotRegex)(hint, previous)

    def test_runtime_directory_can_be_created_on_first_request(self):
        with patch.object(session, "RUNTIME", session.RUNTIME / "missing"):
            self.request_choice()
            self.assertIs(self.choose("medium"), True)
            self.assertEqual(["medium"], self.updates())

    def test_matching_live_turn_alone_cannot_authorize_a_choice(self):
        self.assertIs(self.choose(), False)
        self.assertEqual([], self.updates())
        self.request_choice()
        for target, key, value, args in ((self.thread, "id", OTHER, {"sid": OTHER}),
                                         (self.turn, "id", NEXT, {"turn": NEXT})):
            with self.subTest(key=key, value=value), patch.dict(target, {key: value}):
                self.assertIs(self.choose(**args), False)
                self.assertEqual([], self.updates())
        self.assertFalse(self.topic.exists())

    def test_rejected_hook_does_not_enable_a_later_choice(self):
        for changes in (dict(agentRole="worker"), dict(reasoningEffort="persistent")):
            with self.subTest(changes=changes):
                with patch.dict(self.thread, changes):
                    self.replies()
                    hint, _ = self.prompt("Please proceed.")
                    self.assertNotIn(CHOOSER, hint)
                    self.assertEqual([], self.updates())
                self.assertIs(self.choose(), False)
                self.assertEqual([], self.updates())

    def test_unavailable_runtime_cannot_grant_a_choice(self):
        unavailable = session.RUNTIME / "file"
        unavailable.touch()
        with patch.object(session, "RUNTIME", unavailable):
            self.replies()
            hint, _ = self.prompt("Please proceed.")
            self.assertNotIn(CHOOSER, hint)
            self.assertEqual([], self.updates())
            self.assertIs(self.choose(), False)
            self.assertEqual([], self.updates())

    def test_choice_rechecks_identity_and_active_turn(self):
        for target, changes in ((self.thread, dict(cwd="/tmp", model="other", status={"type": "idle"},
                                                  reasoningEffort=None, parentThreadId=TURN, agentRole="worker")),
                                (self.turn, dict(id=NEXT, status="completed"))):
            for key, value in changes.items():
                with self.subTest(key=key):
                    self.request_choice()
                    with patch.dict(target, {key: value}):
                        self.assertIs(self.choose(), False)
                        self.assertEqual([], self.updates())
                    self.assertFalse(self.topic.exists())

    def test_persistent_selected_between_hook_and_choice(self):
        self.request_choice()
        self.thread["reasoningEffort"] = "Persistent"
        self.assertIsNone(self.choose())
        self.assertEqual([], self.updates())
        self.assertFalse(self.topic.exists())

    def test_invalid_lead_choices_do_not_override_the_turn(self):
        for level in ("max", "persistent", "ultra", "auto", ""):
            with self.subTest(level=level):
                self.request_choice()
                self.assertIs(self.choose(level), False)
                self.assertEqual([], self.updates())
                self.assertFalse(self.topic.exists())

    def test_unconfirmed_choice_is_not_remembered(self):
        self.request_choice()
        self.assertIs(self.choose(update='{"id":4,"error":{}}'), False)
        self.assertEqual(["high"], self.updates())
        self.assertFalse(self.topic.exists())

    def test_fixed_paths_do_not_invite_a_lead_override(self):
        for text, levels in (("Use low effort.", ["low"]), ("Use max effort.", ["max"]),
                             ("WARM_PING (1/5)", ["low"])):
            with self.subTest(text=text):
                self.replies()
                hint, _ = self.prompt(text)
                self.assertNotIn(CHOOSER, hint)
                self.assertEqual(levels, self.updates())
                self.assertIs(self.choose(), False)
                self.assertEqual([], self.updates())

    def test_same_turn_steering_cancels_an_earlier_invitation(self):
        for text, turn in (("Use low effort.", TURN), ("WARM_PING (1/5)", NEXT)):
            with self.subTest(text=text):
                self.turn["id"] = turn
                self.request_choice(turn=turn)
                self.replies()
                hint, _ = self.prompt(text, turn_id=turn)
                self.assertNotIn(CHOOSER, hint)
                self.assertEqual(["low"], self.updates())
                self.assertIs(self.choose("high", turn=turn), False)
                self.assertEqual([], self.updates())
                self.replies()
                self.assertNotIn(CHOOSER, self.prompt("Continue.", turn_id=turn)[0])

    def test_direct_command_clears_previous_hint(self):
        self.request_choice()
        self.assertIs(self.choose("xhigh"), True)
        self.replies()
        self.prompt("Use medium effort.")
        self.assertFalse(self.topic.exists())

    def test_persistent_before_and_after_handover(self):
        self.thread["reasoningEffort"] = "persistent"
        for phase in ("", "ready", "offered", "active"):
            jobs = {"job": dict(phase=phase, lane="claude-limit")} if phase else {}
            for text in ("Sen yönet.", "Review the code.", "Merhaba!", "WARM_PING (1/5)", "Continue"):
                with self.subTest(phase=phase, text=text):
                    self.replies()
                    hint, _ = self.prompt(text, jobs)
                    self.assertEqual([], self.updates())
                    self.assertIn("persistent", hint)
                    self.assertNotIn(CHOOSER, hint)
                    self.assertNotIn("Requested", hint)
                    if phase == "offered" and not text.startswith("WARM"):
                        self.assertIn(session.FROZEN, hint)

    def test_explicit_level_only_for_the_interactive_seat(self):
        self.thread["reasoningEffort"] = "persistent"
        for text, levels in (("High kullan dedi.", []), ("Yardımcıya medium'da çalış dedim.", []),
                             ("Set effort to high for the worker.", []), ("Use high effort for the agents.", []),
                             ("Çalışanları high seviyesinde yap.", []), ("High kullan demedim.", []),
                             ("“High kullan” ne demek?", []), ("Örneğin high kullan dersem?", []),
                             ("Yönetici high seviyesinde yaz demiş.", []),
                             ("Çalışan, high kullan.", []), ("High kullan, dedi.", []),
                             ("Low kullan diye bir mesaj geldi.", []),
                             ("Mesela high kullan dedim.", []), ("Örneğin low kullan, dedim.", []),
                             ("Yardımcıya, high kullan dedim.", []), ("Yazara high kullan.", []),
                             ("Yardımcıya bunu high seviyesinde yap dedim.", []),
                             ("Yardımcının seviyesini low yap.", []), ("Çalışan, lütfen high kullan.", []),
                             ("Yardımcılar için high kullan.", []), ("Ekibin seviyesini low yap.", []),
                             ("Use high effort for the writers.", []), ("Low kullan diyorlar.", []),
                             ("Bunu low seviyesinde yap.", ["low"]), ("X-high'a geç!", ["xhigh"]),
                             ("Use medium effort.", ["medium"]), ("high", ["high"]),
                             ("Use medium effort and review the team's results.", ["medium"]),
                             ("Use low effort to review the workers' results.", ["low"]),
                             ("High kullan dedi, sen medium kullan.", ["medium"]),
                             ("Ekibe high kullan, sen low kullan.", ["low"]),
                             ("Sen low kullan, çalışanlara high kullan.", ["low"]),
                             ("Sen low kullan ve ekibi yönet.", ["low"]),
                             ("Yardımcı high çalışıyor. Sen low kullan.", ["low"])):
            with self.subTest(text=text):
                self.replies()
                self.prompt(text)
                self.assertEqual(levels, self.updates())

    def test_direct_orders_even_when_the_task_mentions_workers(self):
        for selected in ("medium", "persistent"):
            self.thread["reasoningEffort"] = selected
            for text, expected in (("High kullan dedim.", "high"),
                                   ("Emin olalım diye x-high'da düşün.", "xhigh"),
                                   ("Çalışan servisi bozmadan high seviyesinde ilerle.", "high"),
                                   ("Yardımcının raporunu oku, high'da düşün.", "high"),
                                   ("Raporu yazarken low kullan.", "low"),
                                   ("Use high effort as I said.", "high"),
                                   ("Yazarı değerlendirirken low kullan.", "low"),
                                   ("Çalışanları denetlerken high kullan.", "high"),
                                   ("Yardımcıya sor, low kullan.", "low"),
                                   ("Ekibin raporunu okurken high kullan diyorum.", "high"),
                                   ("Use low effort when checking the workers' reports.", "low")):
                with self.subTest(selected=selected, text=text):
                    self.replies()
                    self.prompt(text)
                    self.assertEqual([expected], self.updates())

    def test_automatic_persistent_needs_no_turn_lookup(self):
        self.turn["status"] = "completed"
        for selected in ("persistent", "Persistent"):
            with self.subTest(selected=selected):
                self.thread["reasoningEffort"] = selected
                self.replies()
                hint, _ = self.prompt("Sen yönet.")
                self.assertEqual([], self.updates())
                self.assertIn("persistent", hint)
                self.assertNotIn("xhigh", hint)
                self.assertEqual(2, self.ws.recv.call_count)
                self.replies()
                hint, _ = self.prompt("Low kullan.")
                self.assertEqual([], self.updates())
                self.assertIn("Actual effort unknown", hint)

    def test_failed_thread_read_cannot_imply_a_level(self):
        self.ws.recv.side_effect = ['{"id":1,"result":{}}', TimeoutError()]
        hint, _ = self.prompt("Sen yönet.")
        self.assertEqual([], self.updates())
        self.assertIn("Actual effort unknown", hint)
        self.assertNotIn("Task effort", hint)
        self.assertNotIn("matching", hint)

    def test_normal_prompt_and_worker_isolation(self):
        for selected in ("low", "medium", "high", "xhigh", "max", "ultra"):
            with self.subTest(selected=selected):
                self.thread["reasoningEffort"] = selected
                self.request_choice("Persistent ne demek? Kod yaz.")
        self.connect.reset_mock()
        for attr in ("agent_id", "agent_type"):
            self.assertIsNone(self.prompt("High kullan", **{attr: "worker"}))
        self.connect.assert_not_called()

    def test_worker_hook_cannot_enable_a_choice(self):
        self.assertIsNone(self.prompt("Please proceed.", agent_id="worker"))
        self.assertIs(self.choose(), False)
        self.assertEqual([], self.updates())

    def test_selection_is_read_again_after_explicit_change(self):
        self.thread["reasoningEffort"] = "persistent"
        self.replies()
        self.prompt("Use low effort.")
        self.assertEqual(["low"], self.updates())
        self.replies()
        hint, _ = self.prompt("Sen yönet.")
        self.assertEqual([], self.updates())
        self.assertIn("persistent", hint)
        self.thread["reasoningEffort"] = "medium"
        self.turn["id"] = NEXT
        self.request_choice("Write code.", turn=NEXT)

    def test_unconfirmed_identity_or_level_never_updates(self):
        for target, changes in ((self.thread, dict(id=TURN, cwd="/tmp", model="other", status={"type": "idle"},
                                                  reasoningEffort=None, parentThreadId=TURN, agentRole="worker")),
                                (self.turn, dict(id=THREAD, status="completed"))):
            for key, value in changes.items():
                with self.subTest(key=key), patch.dict(target, {key: value}):
                    self.replies()
                    hint, _ = self.prompt("Kod yaz.")
                    self.assertEqual([], self.updates())
                    self.assertIn("No runtime change", hint)
                    self.assertNotIn(CHOOSER, hint)
