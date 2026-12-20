"""Regression cases for spoken effort requests and task-local difficulty."""

import dxb_effort as effort


class ReviewCases:
    def test_difficulty_belongs_to_the_requested_work(self):
        examples = {
            "high": ("Bu hafta zor geçti. Raporu nasıl hazırlayalım?",
                     "It was a difficult day. Evaluate the options.",
                     "Eğer uygunsa bu planı değerlendir."),
            "xhigh": ("Bu zor ve önemli bir iş, veritabanı geçişini yap.",
                      "This is difficult and important work: migrate the billing database.",
                      "Design a very difficult critical service.",
                      "Bu kritik mimari hiç de olağanüstü zor değil.",
                      "Do not design an exceptionally difficult critical service.",
                      "Worker, design an extremely difficult critical service.",
                      "Olağanüstü zor ve kritik bir mimariyi tasarla. Maksimum seviyede düşünme."),
            "max": ("Bu mimari çok kritik ve son derece zor, nasıl tasarlayalım?",
                    "Aşırı zor ve kritik bir kararı değerlendir."),
        }
        for expected, cases in examples.items():
            for prompt in cases:
                with self.subTest(prompt=prompt):
                    self.assertEqual((expected, False), effort.selection(prompt))

    def test_explicit_turkish_levels_and_task_objects(self):
        examples = {
            "low": ("Düşük seviyede düşün.", "Bu işi Max ile yap. Düşük seviyede düşün."),
            "medium": ("Orta seviyede düşün.",),
            "high": ("Yüksek seviyede düşün.",),
            "max": ("Bu işi max ile yap.", "Bu soruyu max ile yanıtla.",
                    "Max seviyede düşün.", "Maksimum seviyesinde düşün."),
        }
        for expected, cases in examples.items():
            for prompt in cases:
                with self.subTest(prompt=prompt):
                    self.assertEqual((expected, True), effort.selection(prompt))

    def test_incidental_turkish_levels_stay_implicit(self):
        for prompt in ("iPhone Pro Max ile yap.", "Hızı max yap.", "Sesi maksimum seviyede ayarla.",
                       "Yüksek sesle konuş.", "Orta", "Düşük seviyede ışık kullan.",
                       "Yardımcıya yüksek seviyede düşün dedim.", "Yardımcı için bu işi max ile yap.",
                       "Max seviyede düşünme.", "Eğer Max kullan dersem ne olur?"):
            with self.subTest(prompt=prompt):
                self.assertEqual(("medium", False), effort.selection(prompt))
