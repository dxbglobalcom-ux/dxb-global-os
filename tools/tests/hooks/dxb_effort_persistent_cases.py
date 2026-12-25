"""Managed and ordinary Astra prompts against an isolated app server fixture."""
import json
from tempfile import TemporaryDirectory
from pathlib import Path
from unittest.mock import Mock, patch

import dxb_session as session


THREAD = "12345678-1234-1234-1234-123456789abc"
TURN = "abcdefab-1234-1234-1234-123456789abc"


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
        event = dict(session_id=extra.pop("session_id", THREAD), turn_id=TURN, cwd=str(Path.cwd()), model="gpt-6.3-astra",
                     hook_event_name="UserPromptSubmit", prompt=text, **extra)
        with patch("dxb_session.project_references", return_value=""), patch("dxb_session.suggestions", return_value=""):
            return session.handle("astra", event, registry)

    def updates(self):
        sent = [json.loads(c.args[0]) for c in self.ws.send.call_args_list]
        return [m["params"]["effort"] for m in sent if m["method"] == "turn/settings/update"]

    def assert_effort(self, text, expected, **kwargs):
        self.replies()
        self.prompt(text, **kwargs)
        self.assertEqual(self.updates(), [expected], text)

    def test_short_follow_ups_keep_the_active_task_level(self):
        for follow_up in ("What next?", "Go ahead with that, thanks.", "It still doesn't work.",
                          "You dropped to medium again."):
            with self.subTest(follow_up=follow_up):
                self.assert_effort("Review the code.", "high")
                self.assert_effort(follow_up, "high")

    def test_explicit_high_task_allows_follow_up_in_this_thread(self):
        self.assert_effort("Use high effort to review the code.", "high")
        other = "99999999-1234-1234-1234-123456789abc"
        with patch.dict(self.thread, id=other):
            self.assert_effort("What next?", "medium", session_id=other)
        self.assert_effort("What next?", "high")

    def test_short_follow_ups_do_not_reopen_a_closed_topic(self):
        for reset, level in (("Thanks.", "low"), ("What's the price of this product?", "medium"),
                             ("Use medium effort.", "medium")):
            with self.subTest(reset=reset):
                self.assert_effort("Review the code.", "high")
                self.assert_effort(reset, level)
                self.assert_effort("What next?", "medium")

    def test_go_ahead_after_a_decision_is_distinct_from_a_signoff(self):
        self.assert_effort("OK", "low")
        self.assert_effort("Evaluate the deployment options.", "high")
        for reply in ("OK", "Please proceed.", "Is that a problem?", "Still unresolved.",
                      "Yes, please.", "Sure.", "Why?", "It's still broken."):
            self.assert_effort(reply, "high")
        self.assert_effort("OK thanks", "low")
        self.assert_effort("What next?", "medium")
        self.assert_effort("High", "high")
        self.assert_effort("What next?", "medium")

    def test_effort_correction_recovers_even_after_topic_was_lost(self):
        self.assert_effort("Review the code.", "high")
        self.assert_effort("Read this.", "medium")
        self.assert_effort("You dropped to medium again.", "high")
        self.assert_effort("What next?", "high")
        self.assert_effort("The reply was medium. Would the work run at high?", "high")
        self.assert_effort("Why is this still on medium?", "high")
        self.assert_effort("What is high?", "medium")
        self.assert_effort("Use medium effort.", "medium")
        self.assert_effort("What next?", "medium")
        self.thread["reasoningEffort"] = "persistent"
        self.replies()
        self.prompt("You dropped to medium again.")
        self.assertEqual(self.updates(), [])

    def test_level_alone_does_not_seed_a_topic_in_cover_lane(self):
        self.assert_effort("High", "high", jobs={"job": dict(phase="active", lane="fable-limit")})
        self.assert_effort("What next?", "medium")

    def test_context_is_local_and_resets(self):
        ask = self.assert_effort
        ask("Bu iş bize para kazandırır mı?", "high")
        ask("WARM_PING (1/5)", "low")
        ask("Peki Amerika’da?", "high")
        ask("Almanya’da?", "high")
        ask("Peki ya Almanya?", "high")
        ask("Ya ikisini aynı anda yapsak?", "high")
        ask("Tamam, teşekkür ederim.", "low")
        ask("Peki Amerika’da?", "medium")
        ask("Bu sistemi geliştirelim mi?", "high")
        ask("Bu ürünün fiyatı nedir?", "medium")
        ask("Peki Amerika’da?", "medium")
        ask("Bu işe girmeye değer mi?", "high")
        ask("Medium'da çalış.", "medium")
        ask("Peki Amerika’da?", "medium")

    def test_context_retains_no_text_and_expires(self):
        self.replies()
        self.prompt("Bu işten zarar eder miyiz?")
        marker = session.RUNTIME / f"{THREAD}.effort-topic"
        self.assertEqual(marker.read_bytes(), b"")
        session.os.utime(marker, (1, 1))
        self.replies()
        self.prompt("Almanya’da?")
        self.assertEqual(self.updates(), ["medium"])

    def test_new_thread_and_missing_runtime(self):
        self.replies()
        self.prompt("Bu iş bize para kazandırır mı?")
        other = "99999999-1234-1234-1234-123456789abc"
        self.thread["id"] = other
        self.replies()
        self.prompt("Peki Amerika’da?", session_id=other)
        self.assertEqual(self.updates(), ["medium"])
        self.runtime.cleanup()
        with patch.object(session, "RUNTIME", Path(self.runtime.name) / "missing"):
            self.replies()
            self.prompt("Gelir modelini tasarlayalım.", session_id=other)
            self.assertEqual(self.updates(), ["high"])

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
                self.replies()
                self.prompt("Persistent ne demek? Kod yaz.")
                self.assertEqual(["high"], self.updates())
        self.connect.reset_mock()
        for attr in ("agent_id", "agent_type"):
            self.assertIsNone(self.prompt("High kullan", **{attr: "worker"}))
        self.connect.assert_not_called()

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
        self.replies()
        self.prompt("Kod yaz.")
        self.assertEqual(["high"], self.updates())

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
