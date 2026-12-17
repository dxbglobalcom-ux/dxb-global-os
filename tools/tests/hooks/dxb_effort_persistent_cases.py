"""Managed and ordinary Astra prompts against an isolated app server fixture."""
import json
from pathlib import Path
from unittest.mock import Mock, patch

import dxb_session as session


THREAD = "12345678-1234-1234-1234-123456789abc"
TURN = "abcdefab-1234-1234-1234-123456789abc"


class PersistentCases:
    def setUp(self):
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
        event = dict(session_id=THREAD, turn_id=TURN, cwd=str(Path.cwd()), model="gpt-6.3-astra",
                     hook_event_name="UserPromptSubmit", prompt=text, **extra)
        with patch("dxb_session.project_references", return_value=""), patch("dxb_session.suggestions", return_value=""):
            return session.handle("astra", event, registry)

    def updates(self):
        sent = [json.loads(c.args[0]) for c in self.ws.send.call_args_list]
        return [m["params"]["effort"] for m in sent if m["method"] == "turn/settings/update"]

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

    def test_explicit_change_is_not_sticky_on_reconnect(self):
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
