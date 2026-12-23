"""Regression cases for spoken effort requests and task-local difficulty."""

import dxb_effort as effort


class ReviewCases:
    def test_business_judgment_and_simple_facts(self):
        for expected, cases in {
            "high": ("Bu iş bize para kazandırır mı?", "Bu işe girmeye değer mi?",
                     "Gelir ve para hakkında konuşalım.", "Sistem geliştirme hakkında konuşalım.",
                     "Bu sistemi geliştirelim mi?", "Bu önemli bir soru.", "Bu iş kârlı mı?",
                     "Ürün başına ne kadar kâr kalır?", "Bu işten zarar eder miyiz?",
                     "Bu işi yaparsak ne kazanırız?", "Bu işin maliyeti ne olur?",
                     "Aylık gelirimiz ne olur?", "Bu fırsat için sermaye ayıralım mı?",
                     "Bu işe girsek tutar mı?", "Yatırımın geri dönüşü ne olur?",
                     "Ne kadar sürede kendini amorti eder?", "Bu bizi zarara sokar mı?",
                     "Bu işe girersek kârımız ne olur?", "Bu yatırım kendini kaç ayda çıkarır?",
                     "Would this make us money?", "Will this be profitable?"),
            "xhigh": ("Yeni bir şirket kuralım mı?", "Bu büyük yatırımı yapalım mı?",
                      "Eğer bu sistemi geliştirirsek kritik kararımız ne olur?",
                      "Bu şirketi satın alalım mı?", "Kritik gelir modelini değerlendir."),
            "medium": ("Bu ürünün fiyatı nedir?", "Gelir tablosunu oku.",
                       "Şirketin kurucusu kim?", "Şirket kuruldu mu?",
                       "100 lira gelir, 60 lira gider, kaç lira kalır?",
                       "Bu şirketin kuruluş tarihi nedir?", "Peki Amerika’da?", "How much does this cost?",
                       "“Bu iş para kazandırır mı?” cümlesini çevir."),
            "low": ("Tamam, teşekkür ederim.", "Teşekkür ediyorum."),
        }.items():
            for prompt in cases:
                with self.subTest(prompt=prompt):
                    self.assertEqual(expected, effort.choose(prompt))
        self.assertIn(effort.choose("100 € eksi 60 € kaç eder?"), ("low", "medium"))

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
