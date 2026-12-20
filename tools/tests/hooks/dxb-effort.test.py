"""Synthetic turn selection and RPC tests. No connection to a running app server."""

import json
import os
from pathlib import Path
import sys
import threading
import time
import unittest
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "scripts/ops"))
import dxb_effort as effort
from dxb_effort_persistent_cases import PersistentCases, THREAD, TURN
from dxb_effort_review_cases import ReviewCases


class Routing(ReviewCases, unittest.TestCase):
    def test_planning_in_conversation_and_limits_on_max(self):
        examples = {
            "high": ("Bir plan yapalım.", "Plan yapabilir misin?", "Plan hazırlayalım.",
                     "Bir plan çıkaralım.", "Bir yol haritası oluşturalım.", "Let's plan this."),
            "xhigh": ("Gerçekten önemli, zor bir karar. Ne önerirsin?",
                      "Bu kritik iş için ne öneriyorsun?", "Çok zor ve kritik bir mimariyi tasarla. Max kullanma.",
                      "Kritik mimariyi tasarla. Dün çok zor bir gündü.",
                      "Örneğin çok zor ve kritik bir karar ver.", "Bu kritik tasarım hiç de çok zor değil.",
                      "Bu çok zor ve kritik kararı değerlendir."),
            "max": ("We need to design a critical and extremely difficult migration.",),
        }
        for expected, cases in examples.items():
            for prompt in cases:
                with self.subTest(prompt=prompt):
                    self.assertEqual((expected, False), effort.selection(prompt))

    def test_examples(self):
        examples = {
            "low": ["Selam, Astra!", "HELLO.", "GÜNAYDIN", "Low seviyesinde düşün, kod yaz."],
            "medium": ["", "Raporu özetle", "devralma", "Devralırsan ne olur?",
                       "If I say take over, what happens?", "Astra 'devral' dersem?",
                       "“X-High seviyesinde düşün” ne demek?", "X-High yönetir, Medium'da yazarsın istersen.",
                       "The medium/high distinction", "Do not take over.", "Do not use high effort.",
                       " " * 20000 + "“devral”", "Medium'da yaz bu kodu."],
            "high": ["MİMARİYİ incele.", "System design", "Kodu düzelt", "write code", "Implement this",
                     "Use high effort", "High'a geç!", "HIGH seviyesinde çalış."],
            "xhigh": ["X-High seviyesinde düşün", "XHIGH düşün!", "Switch to extra-high",
                      "Karmaşık karar ver", "Kritik mimariyi değerlendir", "critical strategic decision",
                      "Astra, şimdi devral!", "Take over.", "Sen yönet."],
        }
        for expected, cases in examples.items():
            for prompt in cases:
                with self.subTest(prompt=prompt):
                    self.assertEqual(expected, effort.choose(prompt))

    def test_active_lead(self):
        self.assertEqual("high", effort.choose("Kodu düzenle", leading=True))
        self.assertEqual("xhigh", effort.choose("Devam et", leading=True))
        self.assertEqual("low", effort.choose("tamam", leading=True))
        self.assertEqual("low", effort.choose("Merhaba!", leading=True))
        self.assertEqual("medium", effort.choose("Medium'da çalış", leading=True))
        self.assertEqual("low", effort.choose("WARM_PING (1/5). Only acknowledge with a dot.", leading=True))

    def test_talk_and_ordinary_work(self):
        examples = {
            "low": ("Tek satırda cevap ver.", "Reply in one line.", "Çok basit bir fonksiyon yaz.",
                    "Write a trivial function.", "Fix a typo in the code."),
            "medium": ("Neredeyiz, neler yaptık?", "How are you?", "What is the current status?",
                       "Bu kodu oku.", "Read this code.", "Basit bir fonksiyon yaz.",
                       "Write a simple function.", "Kodda değişkenin adını değiştir.",
                       "Rename this function.", "Explain this code.", "Fikrimi anlatayım."),
            "high": ("Önerin ne?", "Sen ne önerirsin?", "Bana ne tavsiye edersin?", "Bu konuda ne düşünüyorsun?",
                     "What would you recommend?", "Which one should we choose?",
                     "Nasıl yapacağız?", "Bu iş nasıl yapılır?", "Devir nasıl çalışıyor?",
                     "How would you do this?", "How does the handoff work?",
                     "Bunu değerlendirmeni istiyorum.", "İki seçeneği değerlendir.",
                     "Evaluate these options.", "Assess the risks.", "Karar ver.",
                     "İki yaklaşımı karşılaştır.", "Review the team's results.",
                     "Yardımcıya görev tanımını yaz.", "Mimariyi tasarla.", "Plan konuşalım.",
                     "Tek satırda yanıtla. Bu riskleri nasıl yönetelim?",
                     "Write a simple function for a database migration."),
            "xhigh": ("Karmaşık geçişi planla.", "Design a critical service.",
                      "Prepare a plan for a complex migration.", "Kritik tasarımı değerlendir.",
                      "Bu çok önemli mimariyi değerlendir.", "Zor bir tasarımı değerlendir.",
                      "Bu kritik seçenekleri karşılaştır.", "Plan a difficult migration.",
                      "Evaluate these very important options.", "Design an exceptionally difficult architecture."),
            "max": ("Olağanüstü zor ve kritik bir mimariyi tasarla.",
                    "Design an exceptionally difficult critical architecture."),
        }
        for expected, cases in examples.items():
            for prompt in cases:
                with self.subTest(prompt=prompt):
                    self.assertEqual(expected, effort.choose(prompt))

        self.assertNotEqual("max", effort.choose("It was an exceptionally difficult and critical day."))

    def test_takeover_management_and_explicit_priority(self):
        for prompt in ("Ekibin kodunu denetle.", "Review the team's code.",
                       "Yardımcıların sonuçlarını değerlendir.", "Planı kontrol et ve ilerle.",
                       "Verify the workers' results and continue."):
            self.assertEqual("xhigh", effort.choose(prompt, leading=True), prompt)
        for prompt in ("Medium seviyesinde yanıtla, sen ne önerirsin?",
                       "Use medium effort. Review the team's code.",
                       "Medium'da düşün. Kritik mimariyi değerlendir."):
            self.assertEqual("medium", effort.choose(prompt, leading=True), prompt)

    def test_lead_writes_then_verifies_at_writer_effort(self):
        examples = {
            "high": ("Kodu düzelt. Sonra sonucu doğrula.", "Kodu yaz ve doğrula.",
                     "Kodu düzenle, ardından denetle.", "Hatayı düzelt ve sonucu değerlendir.",
                     "Fix the bug and verify the result.", "Write tests, then review the results.",
                     "Implement it. Then verify it.", "Review the code and fix the bug."),
            "xhigh": ("Review the fix.", "Review the fix for the bug.", "Review the code. Do not fix the bug.",
                      "Kodu düzeltme, yalnızca sonucu doğrula.", "Kodu yaz demedim, denetle.",
                      "Verify the team's implementation.", "Review the code and continue.",
                      "Güvenlik işine devam et.", "Continue the security work.",
                      "İşe devam et, bitince tek satırda yaz."),
            "medium": ("Use medium effort. Fix the bug and verify the result.", "Basit bir fonksiyon yaz."),
            "low": ("Fix a typo.", "Çok basit bir fonksiyon yaz."),
        }
        for expected, cases in examples.items():
            for prompt in cases:
                with self.subTest(prompt=prompt):
                    self.assertEqual(expected, effort.choose(prompt, leading=True))

    def test_spoken_commas_and_fillers(self):
        examples = {
            "high": ("Kodu düzelt, tek satırda yanıtla", "Kodu oku, hatayı düzelt",
                     "Read this code, fix the error.", "Mesela bunu high'da düşün.",
                     "Mesela, high kullan.", "Örneğin bu sefer high'da çalış."),
            "medium": ("Mesela bunu high'da düşün dersem?", "Mesela high kullan dedim.",
                       "Mesela high kullan demiyorum.", "Mesela 'high kullan' cümlesini oku.",
                       "Mesela işi devral.", "Mesela sakın high kullan."),
            "low": ("Mesela low kullan, kodu yaz.", "Low, please."),
        }
        for expected, cases in examples.items():
            for prompt in cases:
                with self.subTest(prompt=prompt):
                    self.assertEqual(expected, effort.choose(prompt))

    def test_examples_small_talk_and_mixed_work(self):
        examples = {
            "medium": ("Nasıl gidiyor?", "Bugün nasıl hissediyorsun?", "How do you feel?",
                       "What would happen if I said take over?", "Mesela sen yönet desem?",
                       "Örnek olarak high kullan dedim.", "Tek satırda yanıtla. Raporu oku."),
            "high": ("Mesela bu mimariyi değerlendir.", "Örneğin böyle bir işi nasıl yaparız?",
                     "What would you do?", "What would you suggest?",
                     "Bu kodu oku. Sonra hatayı düzelt.", "Kodu düzelt. Tek satırda yanıtla.",
                     "Fix a typo. Then implement the feature.", "Read the code and fix the bug."),
        }
        for expected, cases in examples.items():
            for prompt in cases:
                with self.subTest(prompt=prompt):
                    self.assertEqual(expected, effort.choose(prompt))

    def test_explicit_requests_are_sentence_local(self):
        examples = {
            "Bunu low seviyesinde yap. Hata olursa örnek ver.": "low",
            "Use low latency storage": "medium",
            "use high quality images": "medium",
            "We use medium instances. Critical architecture decision needed": "xhigh",
            "Örneğin 'devral' dersem? Şimdi low seviyesinde yap.": "low",
            "Do not use high effort. Use medium effort for this code.": "medium",
            "“İşi ekibe dağıt ve sonuçları denetle” ne demek?": "medium",
        }
        for task, expected in examples.items():
            with self.subTest(task=task):
                self.assertEqual(expected, effort.choose(task))

    def test_management_and_planning(self):
        for task in ("İşi ekibe dağıt ve sonuçları denetle", "Ekibi yönet", "Görevleri paylaştır",
                     "Coordinate the team", "Delegate the work and review the results",
                     "Sakın devralma ama ekibi yönet.", "Projeyi koordine et"):
            self.assertEqual("high", effort.choose(task), task)
            self.assertEqual("xhigh", effort.choose(task, leading=True), task)
        for task in ("Devri al ve ekibi yönet", "Take over and delegate the work",
                     "Görevleri paylaştır ve kritik mimari kararı ver"):
            self.assertEqual("xhigh", effort.choose(task), task)
        for task in ("Servisi tasarla", "Uygulamayı planla", "Plan hazırla", "Design the API",
                     "Create a plan", "Önemli bir karar", "Important task"):
            self.assertEqual("high", effort.choose(task), task)

    def test_denials_are_not_requests(self):
        for task in ("Devri sen al diye söylemedim.", "Sen yönet diye bir şey demedim.",
                     "İşi üstlen diye istemedim.", "Devralmanı istemiyorum.",
                     "I never asked you to take the reins.", "I didn't tell you to take over.",
                     "I did not ask you to lead the team.", "I never said take the lead.",
                     "I never asked you to set effort to high.", "X high kullan diye söylemedim.",
                     "“Devri sen al” diyen kim?", "He said 'take the reins'."):
            with self.subTest(task=task):
                self.assertEqual("medium", effort.choose(task))

    def test_last_explicit_affirmative_effort_wins(self):
        for task in ("Use high effort. Actually, use low effort.",
                     "Use high effort, actually switch to low effort.",
                     "High ile devam et. Vazgeçtim, low seviyesinde düşün.",
                     "X-high kullan, hayır low kullan.", "Use low effort. Do not set effort to high.",
                     "Use low effort. «Use high effort» ne demek?", "Use low effort. Take over.",
                     "Low ile devam et. X-high kullan diye söylemedim."):
            with self.subTest(task=task):
                self.assertEqual("low", effort.choose(task))

    def test_negation_stays_with_its_command(self):
        for task in ("Sakın dosyayı silme, işi sen üstlen", "Sakın silme sen yönet.",
                     "High kullan demiyorum, x high kullan",
                     "Devral demedim, projeyi sen üstlen demedim, işi sen üstlen."):
            with self.subTest(task=task):
                self.assertEqual("xhigh", effort.choose(task))
        for task in ("Sakın işi devral.", "Sakın bu işi sen üstlen.", "Sakın hemen devral.",
                     "Sakın sen bu görevi devral.", "Sakın x high kullan."):
            with self.subTest(task=task):
                self.assertEqual("medium", effort.choose(task))

    def test_spoken_effort_and_handoff_requests(self):
        examples = {
            "max": ("Bunu planlarken istersen Hide. Max seviyesinde düşün.", "Max’te düşün", "Use max effort",
                    "Max’e geçelim.", "Maks seviyesinde düşün."),
            "xhigh": ("Extra high", "Bunu x hayli düşün.", "X high seviyesinde düşünür müsün?", "X-Hider düşün.",
                      "X-Hide kullan.", "X-Hider seviyesinde düşün.",
                      "Could you use extra high effort?", "Fable'ın kotası bitti, devri sen al.",
                      "İşi üstlen.", "İşi devralır mısın?", "Take the reins.",
                      "Bunu bir X-Hide'e düşünür müsün? X-High seviyesinde."),
            "high": ("High ile devam et.", "Lütfen high'a geç.", "Can you switch to high?"),
            "low": ("Low, please.", "Bunu low seviyesinde yanıtlar mısın?"),
            "medium": ("Neden eforu seçemiyorum?", "High ne demek?", "Extra high?",
                       "Sakın devral!", "Sakın işi devral!", "Devri al demedim.", "X high kullan demiyorum.",
                       "I don't want you to take over.", "Never ever take the lead.",
                       "Please don't take over.", "Don’t switch to high.", "Do not use extra high effort.",
                       "‘Bunu x hayli düşün’ sözünü tekrarla.", "`extra high`", "Could you use high quality paper?",
                       "Ultra", "Persistent", "Max", "List the options. Low. Medium. High.",
                       "Max ne demek?", "Use max connections.", "Do not use max.", "Max’e geçmeyelim.",
                       "“Max’te düşün” ne demek?", "Örneğin Max kullan dersem?", "Use max effort for the worker."),
        }
        for expected, cases in examples.items():
            for prompt in cases:
                with self.subTest(prompt=prompt):
                    self.assertEqual(expected, effort.choose(prompt))


class Protocol(PersistentCases, unittest.TestCase):
    @patch.dict(os.environ, {"DXB_ASTRA_INTERACTIVE": "1"})
    def test_private_socket_only(self):
        self.replies()
        self.assertTrue(effort.apply_turn(THREAD, TURN, "max"))
        self.assertEqual(["max"], self.updates())
        self.assertEqual((f"/run/user/{os.getuid()}/dxb-astra/interactive.sock",),
                         self.connect.call_args.args)

    @patch.dict(os.environ, {"DXB_ASTRA_INTERACTIVE": ""})
    def test_applied(self):
        self.replies('{"method":"notice"}', '{"id":8,"result":{}}')
        self.assertTrue(effort.apply_turn(THREAD, TURN, "high"))
        self.assertEqual((str(Path.home() / ".codex/app-server-control/app-server-control.sock"),),
                         self.connect.call_args.args)
        self.assertIsNone(self.connect.call_args.kwargs["proxy"])
        self.assertLessEqual(self.connect.call_args.kwargs["open_timeout"], 1)
        for call in self.ws.recv.call_args_list:
            self.assertLessEqual(call.kwargs["timeout"], 1)
        sent = [json.loads(c.args[0]) for c in self.ws.send.call_args_list]
        self.assertEqual(["initialize", "initialized", "thread/read", "thread/turns/list", "turn/settings/update"],
                         [m["method"] for m in sent])
        self.assertIs(sent[0]["params"]["capabilities"]["experimentalApi"], True)
        self.assertNotIn("id", sent[1])
        self.assertEqual({"threadId": THREAD, "includeTurns": False}, sent[2]["params"])
        self.assertEqual({"threadId": THREAD, "limit": 1, "sortDirection": "desc", "itemsView": "notLoaded"},
                         sent[3]["params"])
        self.assertEqual({"threadId": THREAD, "turnId": TURN, "effort": "high"}, sent[4]["params"])

    def test_invalid_args_never_connect(self):
        for bad in (None, 42, "not-a-uuid", THREAD + "\n", TURN.replace("-", ""), "{" + TURN + "}"):
            self.assertFalse(effort.apply_turn(bad, TURN, "high"))
            self.assertFalse(effort.apply_turn(THREAD, bad, "high"))
        for level in ("auto", "maximum", "ultra", "persistent"):
            self.assertFalse(effort.apply_turn(THREAD, TURN, level))
        self.connect.assert_not_called()

    def test_only_direct_max_requests_override_persistent(self):
        self.thread["reasoningEffort"] = "persistent"
        for prompt, updates in (("Max’te düşün", ["max"]), ("Use max effort", ["max"]),
                                ("Olağanüstü zor ve kritik bir mimariyi tasarla.", []),
                                ("Yardımcıya Max kullan dedim.", []), ("Do not use max effort.", [])):
            with self.subTest(prompt=prompt):
                self.replies()
                self.prompt(prompt)
                self.assertEqual(updates, self.updates())

    def test_failure_is_silent(self):
        for reply in ('{"id":2,"result":{"status":"targetUnavailable"}}', '{"id":2,"error":{}}',
                      '{"id":2,"result":{"applied":true}}', 'invalid', TimeoutError()):
            self.ws.recv.side_effect = ['{"id":1,"result":{}}', reply]
            self.assertFalse(effort.apply_turn(THREAD, TURN, "low"))
            self.assertEqual([], self.updates())
        self.connect.side_effect = FileNotFoundError()
        self.assertFalse(effort.apply_turn(THREAD, TURN, "low"))

    def test_update_failure_after_verified_read(self):
        for reply in ('{"id":4,"result":{"status":"targetUnavailable"}}', '{"id":4,"error":{}}',
                      '{"id":4,"result":{"applied":true}}', 'invalid', TimeoutError()):
            self.replies(update=reply)
            self.assertFalse(effort.apply_turn(THREAD, TURN, "low"))
            self.assertEqual(["low"], self.updates())

    def test_initialize_failure_stops_before_update(self):
        self.ws.recv.return_value = '{"id":1,"error":{}}'
        self.assertFalse(effort.apply_turn(THREAD, TURN, "xhigh"))
        self.ws.send.assert_called_once()

    def test_deadline_even_if_io_stalls(self):
        release = threading.Event()
        try:
            self.ws.recv.side_effect = lambda **_: release.wait(5)
            start = time.monotonic()
            self.assertFalse(effort.apply_turn(THREAD, TURN, "medium"))
            self.assertLess(time.monotonic() - start, 1.25)
            self.ws.send.assert_called_once()
        finally:
            release.set()


if __name__ == "__main__":
    unittest.main()
