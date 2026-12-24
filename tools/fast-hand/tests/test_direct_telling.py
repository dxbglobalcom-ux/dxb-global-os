"""ZB7: the sentences of DIRECT.md 4, in both languages."""
from pathlib import Path
import re
import sys
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import telling

NOTHING = dict.fromkeys(telling.ABOUT)
P = "/x/logs/20261225-101500-4711-q1.png"
C = "Google Chrome"

# what is known · Turkish · English
QUESTIONS = [
    (dict(kind="elsewhere", program=C, act="type", text="Berlin"), "Önde Google Chrome duruyor. Bunu oraya yazayım mı?",
     "Google Chrome is in front. Shall I type this there?"),
    (dict(kind="elsewhere", program=C, act="press", keys=["return"]), "Önde Google Chrome duruyor. Orada Enter tuşuna basayım mı?",
     "Google Chrome is in front. Shall I press Enter there?"),
    (dict(kind="send", act="press", program=C, title="WhatsApp - Google Chrome", keys=["return"], text="Yarın 10'da geliyorum.", picture=P),
     "Google Chrome penceresinden bu yazı gidebilir. Göndereyim mi?", "This text may be sent from Google Chrome. Shall I send it?"),
    (dict(kind="runs", act="press", program="Terminal", text="ls"), "Terminal içinde bu komut çalışacak. Çalıştırayım mı?",
     "This command will run in Terminal. Shall I run it?"),
    (dict(kind="key_unseen", act="press", program=C, keys=["ctrl", "space"]),
     "Google Chrome içinde Ctrl+Boşluk tuşuna basayım mı? Ne yapacağını göremiyorum.",
     "Shall I press Ctrl+Space in Google Chrome? I cannot see what it will do."),
    (dict(kind="pays", act="click", program=C, picture=P, name="Devam"), "Bu sayfada ödeme geçiyor. “Devam” yazan yere basayım mı?",
     "This page speaks of a payment. Shall I click “Devam”?"),
    (dict(kind="pays", act="click", program=C, picture=P), "Bu sayfada ödeme geçiyor, basacağım yerde yazı yok. Basayım mı?",
     "This page speaks of a payment. There is nothing written where I would click. Shall I?"),
    (dict(kind="signs_in", act="click", program=C, picture=P, name="Devam"),
     "Bu sayfada giriş ya da üyelik geçiyor. “Devam” yazan yere basayım mı?", "This page speaks of signing in. Shall I click “Devam”?"),
    (dict(kind="signs_in", act="click", program=C, picture=P), "Bu sayfada giriş ya da üyelik geçiyor, basacağım yerde yazı yok. Basayım mı?",
     "This page speaks of signing in. There is nothing written where I would click. Shall I?"),
    (dict(kind="risk_name", act="click", name="Sil"), "“Sil” yazan yere basayım mı?", "Shall I click “Sil”?"),
    (dict(kind="risk_name", act="drag", name="Çöp"), "“Çöp” yazan yere bırakayım mı?", "Shall I drop it on “Çöp”?"),
    (dict(kind="no_name", act="click", picture=P), "Adı olmayan bir düğmeye basmam gerekiyor. Basayım mı?",
     "I need to press a button that has no name. Shall I?"),
    (dict(kind="place_unread", act="click", picture=P), "Basacağım yerde ne yazdığını okuyamadım. Yine de basayım mı?",
     "I could not read what is written there. Shall I click anyway?"),
    (dict(kind="page_unread", act="click", name="Devam", program=C, picture=P), "Bu sayfayı okuyamadım. “Devam” yazan yere basayım mı?",
     "I could not read this page. Shall I click “Devam”?"),
    (dict(kind="delete", act="press", forever=False, selected=["a.txt"]), "a.txt silinsin mi?", "Delete a.txt?"),
    (dict(kind="delete", act="press", forever=True, selected=["a.txt", "b.txt"]), "2 öğe silinsin mi: a.txt, b.txt? Geri gelmez.",
     "Delete 2 items: a.txt, b.txt? It will not come back."),
    (dict(kind="delete", act="press", forever=False), "Seçili olanı sileyim mi? Neyin seçili olduğunu okuyamadım.",
     "Delete what is selected? I could not read what that is."),
    (dict(kind="save_over", act="press", program="Metin Düzenleyici", file="/home/x/not.txt"), "not.txt dosyasının üzerine kaydedeyim mi?",
     "Save over not.txt?"),
    (dict(kind="save_over", act="press", program="Metin Düzenleyici"),
     "Hangi dosyanın üzerine kaydedeceğimi göremiyorum. Yine de kaydedeyim mi?", "I cannot see which file this would save over. Save anyway?"),
    (dict(kind="window_asks", act="press", asks="Değiştirilsin mi?", button="Değiştir", keys=["return"]),
     "Ekranda “Değiştirilsin mi?” diye soruluyor. “Değiştir” diyeyim mi?", "The screen asks “Değiştirilsin mi?”. Shall I answer “Değiştir”?"),
    (dict(kind="window_asks", act="press", asks="Değiştirilsin mi?", keys=["return"]),
     "Ekranda “Değiştirilsin mi?” diye soruluyor. Enter tuşuna basayım mı?", "The screen asks “Değiştirilsin mi?”. Shall I press Enter?"),
    (dict(kind="window_unread", act="press", keys=["return"]), "Öndeki pencereyi okuyamadım. Yine de Enter tuşuna basayım mı?",
     "I could not read the window in front. Shall I press Enter anyway?"),
    (dict(kind="closes", act="press", program=C), "Google Chrome penceresi kapansın mı? Kaydedilmemiş bir şey varsa gider.",
     "Close the Google Chrome window? Anything unsaved will be lost."),
    (dict(kind="opens", act="open", name="Hesap Makinesi"), "“Hesap Makinesi” açılsın mı?", "Open “Hesap Makinesi”?"),
    (dict(kind="unnamed", act="click", word="sil", picture=P), "Basacağım yerde yazı yok, isteğinizde “sil” geçiyor. Basayım mı?",
     "There is nothing written there and your request says “sil”. Shall I click?"),
    (dict(kind="brain", act="click", name="Kaydet"), "“Kaydet” yazan yere basayım mı? Emin olamadım.", "Shall I click “Kaydet”? I was not sure."),
    (dict(kind="brain", act="click", picture=P), "Buraya basayım mı? Emin olamadım.", "Shall I click here? I was not sure."),
    (dict(kind="brain", act="press", keys=["f5"]), "F5 tuşuna basayım mı? Emin olamadım.", "Shall I press F5? I was not sure."),
    (dict(kind="brain", act="type", text="Merhaba"), "Bunu yazayım mı? Emin olamadım.", "Shall I type this? I was not sure."),
]

END = dict(ev="end", outcome="done", code=None, message="Sayfa açıldı", seconds=14.2, carried=3, cut=0, typed=0, seen=0, unseen=[], saved=[])
# what is other than in END · Turkish · good · what the English must hold
ENDINGS = [
    (dict(carried=0, message="Kutu boş"), "Yapılacak bir şey bulmadım: Kutu boş", False, ["Kutu boş"]),
    (dict(typed=12, seen=11, unseen=["Berlin", "2"]), "12 değer yazdım, şunları ekranda göremedim: Berlin, 2. Bir bakın.", False, ["12", "Berlin, 2"]),
    (dict(saved=["/home/x/not.txt"]), "not.txt kaydedildi · 14 sn", True, ["not.txt", "14"]),
    (dict(typed=12, seen=12), "Bitti. Yazdığım 12 değer ekranda duruyor · 14 sn", True, ["12", "14"]),
    (dict(), "Yaptım, sonucunu ayrıca denetlemedim: Sayfa açıldı · 14 sn", True, ["Sayfa açıldı", "14"]),
    (dict(outcome="asked", message="Hangi Ahmet?"), "Hangi Ahmet?", False, ["Hangi Ahmet?"]),
    (dict(outcome="left", typed=1), "Yazdım, göndermedim: metnin tamamını size gösteremiyorum. Göndermek size kaldı.", False, []),
    (dict(outcome="left"), "Göndermedim: metnin tamamını size gösteremiyorum. Göndermek size kaldı.", False, []),
    (dict(outcome="no", code="no", carried=0), "Yapmadım.", False, []),
    (dict(outcome="no", code="silence", carried=4), "Cevap gelmedi, yapmadım. Ondan önceki 4 adım yapıldı.", False, ["4"]),
    (dict(outcome="no", code="front", carried=0), "Öndeki pencere geri gelmedi; onayınızı kullanmadım.", False, []),
    (dict(outcome="stopped", carried=0, cut=1), "Durdum. Son adım yarım kalmış olabilir, ekrana bakın.", True, []),
    (dict(outcome="yielded", code="window", carried=2), "Başka bir pencereye geçtiniz, bıraktım. Ondan önceki 2 adım yapıldı.", True, ["2"]),
    (dict(outcome="yielded", code="hands", carried=0), "Fareyi ve klavyeyi siz kullanıyordunuz, bıraktım.", True, []),
    (dict(outcome="error", code="busy"), "Şu an başka bir iş yapılıyor.", False, []),
    (dict(outcome="error", code="model", message="gpt-9"), "Bu beyin adını tanımıyorum: gpt-9", False, ["gpt-9"]),
    (dict(outcome="error", code="signed_out"), "ChatGPT oturumu kapanmış, yeniden giriş gerekiyor.", False, []),
    (dict(outcome="error", code="brain"), "Beyne ulaşamadım.", False, []),
    (dict(outcome="error", code="restless"), "Ekran durmadığı için bıraktım.", False, []),
    (dict(outcome="error", code="no_picture"), "Ekranı göremiyorum.", False, []),
    (dict(outcome="error", code="desktop"), "Masaüstü cevap vermiyor.", False, []),
    (dict(outcome="error", code="not_saved", message="disk dolu"), "Dosya kaydedilmedi: disk dolu", False, ["disk dolu"]),
    (dict(outcome="error", code="hand"), "Yarıda kaldı, ekrana bir bakın.", False, []),
    (dict(outcome="frozen", code="frozen", cut=1), "Yarıda koptu. Ekrana bakın, son adım yarım kalmış olabilir.", False, []),
]
TURKISH = re.compile(r"[çğıöşüÇĞİÖŞÜ]|\b(adım|ekran|bir|sn|mi)\b")
ENGLISH = re.compile(r"\b(the|shall|done|stopped|press|click|it|null|None)\b", re.IGNORECASE)


class Sentences(unittest.TestCase):
    def test_ZB7_every_question(self):
        for known, turkish, english in QUESTIONS:
            with self.subTest(known):
                event = {"ev": "question", "n": 1, "line": "press return", "about": NOTHING | known}
                self.assertEqual(telling.question(event, "tr"), telling.Asked(turkish, known.get("text"), known.get("picture")))
                self.assertEqual(telling.question(event, "en").sentence, english)
                self.assertNotIn("/", turkish)
                self.assertIsNone(ENGLISH.search(turkish), turkish)
        self.assertEqual({known["kind"] for known, _, _ in QUESTIONS}, set(telling._TOLD))

    def test_ZB7_what_it_cannot_tell_it_shows_raw(self):
        def told(about):
            return telling.question({"ev": "question", "n": 1, "line": 'press "return"', "about": about})
        raw = telling.Asked("Bunu yapayım mı?", 'press "return"')
        self.assertEqual(told(NOTHING | {"kind": "teleport"}), raw)
        self.assertEqual(told(NOTHING | {"kind": "send", "program": C, "title": "x"}), raw)
        self.assertEqual(told({"kind": "opens", "name": "x"}), raw)       # the other fields are missing

    def test_ZB7_every_ending(self):
        for changed, turkish, good, english in ENDINGS:
            with self.subTest(changed):
                event = END | changed
                self.assertEqual(telling.ending(event, "tr"), telling.Line(turkish, good))
                said = telling.ending(event, "en")
                self.assertEqual(said.good, good)
                left = said.text
                for piece in english:
                    self.assertIn(piece, left)
                    left = left.replace(piece, "")
                self.assertIsNone(TURKISH.search(left), left)
                self.assertIsNone(ENGLISH.search(turkish), turkish)
        self.assertEqual(telling.ending(None).text, ENDINGS[-1][1])


if __name__ == "__main__":
    unittest.main()
