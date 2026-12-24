"""Finding A5 of the audit: the risk words, as they are written on buttons and as they are misread from a picture."""
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from harness import NoDesktop, Isolated
with NoDesktop():
    from asking import Named, question_for, risk_word
    from lines import parse


class Words(Isolated):
    def found(self, cases, **how):
        for text, word in cases:
            with self.subTest(text=text):
                self.assertEqual(risk_word(text, **how), word)

    def test_A5_words_that_confirm(self):
        self.found((("Onayla", "onayla"), ("ONAYLAYIN", "onaylayin"), ("Siparişi onaylama", "onaylama"),
                    ("Confirm", "confirm"), ("confirms", "confirms"), ("Order confirmed", "confirmed"),
                    ("Bestätigen", "bestatigen"), ("bestätige", "bestatige"), ("Bestätigt", "bestatigt"),
                    ("Onay", None), ("Confirmation", None), ("Bestand", None)))

    def test_A5_every_word_in_a_file_name(self):
        self.found((("Send→demo.txt", "send"), ("satın al.txt", "satin"), ("bul.sil", "sil"),
                    ("demo-delete-me.txt", "delete"),
                    ("sil-beni.txt", "sil"), ("rapor-2026.pdf", None), ("silindir.txt", None), ("post-it.txt", "post")))

    def test_A5_one_letter_misread_in_the_picture(self):
        self.found((("Léschen", "leschen"), ("Génder", "gender"), ("De1ete", "de1ete"), ("Kaldlr", "kaldlr"),
                    ("Kaldlrma", "kaldlrma"), ("Subrnit", None), ("Senden", "senden"), ("Sendan", "sendan"),
                    ("Paylag", "paylag"), ("Gönder", "gonder")), misread=True)

    def test_A5_short_words_are_read_as_they_are(self):
        self.found((("code", None), ("Cdpe Tas!", None), ("Cope Tas!", "cope"), ("Pay", "pay"), ("Pat", None),
                    ("Sit", None), ("Bul", None), ("Sent", None), ("Past", None)), misread=True)

    def test_A5_harmless_words_stay_harmless_in_the_picture(self):
        self.found((("Kopyala", None), ("Kaydet", None), ("Silindir", None), ("Ad Soyad", None), ("Vazgeç", None),
                    ("Yeni Klasör", None), ("Einstellungen", None), ("Settings", None), ("İptal", None)), misread=True)

    def test_A5_only_the_picture_is_forgiven(self):
        self.found((("Léschen", None), ("Génder", None), ("De1ete", None)))
        def rule(name, written, request="Formu doldur"):
            question = question_for(parse("click 10 10"), request=request, overview=False, named=Named(name, written))
            return question and question.rule
        self.assertEqual(rule("Ad", "Léschen"), 3)
        self.assertIsNone(rule("Léschen", None))
        self.assertIsNone(rule("Ad", None, request="Léschen"))
        self.assertIsNone(rule(None, None, request="Léschen"))
