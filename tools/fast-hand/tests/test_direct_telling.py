"""ZB7: the sentences of DIRECT.md 4, in both languages."""
from pathlib import Path
import re
import sys
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import telling

NOTHING = dict.fromkeys(telling.ABOUT)
HOME = Path.home()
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
    (dict(kind="delete", act="press", forever=False, selected=["Teklif.pdf"], file=f"{HOME}/Belgeler"), "Belgeler klasöründeki Teklif.pdf silinsin mi?",
     "Delete Teklif.pdf in the folder Belgeler?"),
    (dict(kind="delete", act="press", forever=True, selected=["a.txt", "b.txt"], file=f"{HOME}/Belgeler"),
     "Belgeler klasöründeki 2 öğe silinsin mi: a.txt, b.txt? Geri gelmez.",
     "Delete 2 items in the folder Belgeler: a.txt, b.txt? It will not come back."),
    (dict(kind="delete", act="press", forever=False, selected=["a.txt", "b.txt"]), "2 öğe silinsin mi: a.txt, b.txt? Hangi klasörde olduklarını göremiyorum.",
     "Delete 2 items: a.txt, b.txt? I cannot see which folder they are in."),
    (dict(kind="delete", act="press", forever=False, selected=["a.txt"]), "a.txt silinsin mi? Hangi klasörde olduğunu göremiyorum.",
     "Delete a.txt? I cannot see which folder it is in."),
    (dict(kind="delete", act="press", forever=False), "Seçili olanı sileyim mi? Neyin seçili olduğunu okuyamadım.",
     "Delete what is selected? I could not read what that is."),
    (dict(kind="save_over", act="press", program="Metin Düzenleyici", file=f"{HOME}/Belgeler/not.txt"),
     "Belgeler klasöründeki not.txt dosyasının üzerine kaydedeyim mi?", "Save over not.txt in the folder Belgeler?"),
    (dict(kind="save_over", act="press", program="Metin Düzenleyici", file="not.txt"),
     "not.txt dosyasının üzerine kaydedeyim mi? Hangi klasörde olduğunu göremiyorum.", "Save over not.txt? I cannot see which folder it is in."),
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
# what is other than in END · Turkish · good · English
ENDINGS = [
    (dict(carried=0, message="Kutu boş"), "Yapılacak bir şey bulmadım: Kutu boş", False,
     "I found nothing to do: Kutu boş"),
    (dict(typed=12, seen=11, unseen=["Berlin", "2"]), "12 değer yazdım, şunları ekranda göremedim: Berlin, 2. Bir bakın.", False,
     "I typed 12 values and could not see these on the screen: Berlin, 2. Please have a look."),
    (dict(saved=["/home/x/not.txt"]), "not.txt kaydedildi · 14 sn", True,
     "not.txt saved · 14 s"),
    (dict(typed=12, seen=12), "Bitti. Yazdığım 12 değer ekranda duruyor · 14 sn", True,
     "Done. The 12 values I typed stand on the screen · 14 s"),
    (dict(), "Yaptım, sonucunu ayrıca denetlemedim: Sayfa açıldı · 14 sn", True,
     "Done, but I did not check the result: Sayfa açıldı · 14 s"),
    (dict(outcome="asked", message="Hangi Ahmet?"), "Hangi Ahmet?", False,
     "Hangi Ahmet?"),
    (dict(outcome="left", typed=1), "Yazdım, göndermedim: metnin tamamını size gösteremiyorum. Göndermek size kaldı.", False,
     "I typed it and did not send it: I cannot show you the whole text. Sending it is up to you."),
    (dict(outcome="left"), "Göndermedim: metnin tamamını size gösteremiyorum. Göndermek size kaldı.", False,
     "I did not send it: I cannot show you the whole text. Sending it is up to you."),
    (dict(outcome="left", code="selection"), "Silmedim: neyin seçili olduğunu okuyamadım. Silmek size kaldı.", False,
     "I did not delete it: I could not read what is selected. Deleting it is up to you."),
    (dict(outcome="left", code="selection", typed=1, cut=1),
     "Silmedim: neyin seçili olduğunu okuyamadım. Silmek size kaldı. Son adım yarım kalmış olabilir, ekrana bakın.", False,
     "I did not delete it: I could not read what is selected. Deleting it is up to you. The last step may be half done, look at the screen."),
    (dict(outcome="left", code="command", typed=1), "Komutu çalıştırmadım: tamamını size gösteremiyorum. Çalıştırmak size kaldı.", False,
     "I did not run the command: I cannot show you all of it. Running it is up to you."),
    (dict(outcome="left", code="save", typed=1), "Kaydetmedim: nereye kaydedeceğimi doğrulayamadım. Kaydetmek size kaldı.", False,
     "I did not save it: I could not make sure where it would go. Saving it is up to you."),
    (dict(outcome="left", code="key"), "Son tuşa basmadım: ne yapacağını göremiyorum. Basmak size kaldı.", False,
     "I did not press the last key: I cannot see what it would do. Pressing it is up to you."),
    (dict(outcome="no", code="no", carried=0), "Yapmadım.", False,
     "I did not do it."),
    (dict(outcome="no", code="silence", carried=4), "Cevap gelmedi, yapmadım. Ondan önceki 4 adım yapıldı.", False,
     "No answer came, so I did not do it. The 4 steps before it were done."),
    (dict(outcome="no", code="front", carried=0), "Öndeki pencere geri gelmedi; onayınızı kullanmadım.", False,
     "The window in front did not come back; I did not use your yes."),
    (dict(outcome="stopped", carried=0, cut=1), "Durdum. Son adım yarım kalmış olabilir, ekrana bakın.", True,
     "I stopped. The last step may be half done, look at the screen."),
    (dict(outcome="yielded", code="window", carried=2), "Başka bir pencereye geçtiniz, bıraktım. Ondan önceki 2 adım yapıldı.", True,
     "You went to another window, so I let go. The 2 steps before it were done."),
    (dict(outcome="yielded", code="hands", carried=0), "Fareyi ve klavyeyi siz kullanıyordunuz, bıraktım.", True,
     "You were using the mouse and keyboard yourself, so I let go."),
    (dict(outcome="error", code="busy"), "Şu an başka bir iş yapılıyor.", False,
     "Another job is being done right now."),
    (dict(outcome="error", code="model", message="gpt-9"), "Bu beyin adını tanımıyorum: gpt-9", False,
     "I do not know this brain: gpt-9"),
    (dict(outcome="error", code="signed_out"), "ChatGPT oturumu kapanmış, yeniden giriş gerekiyor.", False,
     "ChatGPT has signed out; it needs a new sign-in."),
    (dict(outcome="error", code="brain"), "Beyne ulaşamadım.", False,
     "I could not reach the brain."),
    (dict(outcome="error", code="restless"), "Ekran durmadığı için bıraktım.", False,
     "The screen would not stand still, so I let go."),
    (dict(outcome="error", code="no_picture"), "Ekranı göremiyorum.", False,
     "I cannot see the screen."),
    (dict(outcome="error", code="desktop"), "Masaüstü cevap vermiyor.", False,
     "The desktop does not answer."),
    (dict(outcome="error", code="not_saved", message="disk dolu"), "Dosya kaydedilmedi: disk dolu", False,
     "The file was not saved: disk dolu"),
    (dict(outcome="error", code="hand"), "Yarıda kaldı, ekrana bir bakın.", False,
     "It was left half done, please look at the screen."),
    (dict(outcome="frozen", code="frozen", cut=1), "Yarıda koptu. Ekrana bakın, son adım yarım kalmış olabilir.", False,
     "It broke off. Look at the screen, the last step may be half done."),
]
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

    def test_A3_two_files_of_one_name_never_read_alike(self):
        folders = [HOME, HOME / "Belgeler", HOME / "Belgeler/2026", HOME / "İndirilenler/2026", HOME / "Belgeler/2026/2026", HOME / "Kişisel klasör", "/mnt/Belgeler",
                   "/", "/2026"]
        for lang in ("tr", "en"):
            for kind, where in (("delete", lambda folder: {"selected": ["Teklif.pdf"], "file": folder}),
                                ("save_over", lambda folder: {"file": str(Path(folder, "Teklif.pdf"))})):
                said = []
                for folder in map(str, folders):
                    about = NOTHING | {"kind": kind, "act": "press", "program": "x", "forever": False, **where(folder)}
                    said.append(telling.question({"about": about}, lang).sentence)
                self.assertEqual(len(set(said)), len(folders), said)
                self.assertFalse([one for one in said if "/" in one])
        self.assertEqual(said[2], "Save over Teklif.pdf in the folder Belgeler › 2026?")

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
                self.assertEqual(telling.ending(event, "en"), telling.Line(english, good))
                self.assertIsNone(ENGLISH.search(turkish), turkish)
        self.assertEqual(telling.ending(None).text, ENDINGS[-1][1])

    def test_B8_the_boxs_own_lines(self):
        """All of them, whole, in both languages, and each with its like."""
        lines = {
            "stopped": ("Durdum.", "I stopped."),
            "not_started": ("Kutu kapanmadı, başlatmadım.", "The box did not close, so I did not start."),
            "not_known": ("Cevabınızın ulaşıp ulaşmadığını bilmiyorum, durdurdum.", "I do not know whether your answer arrived, so I stopped."),
            "yes_unused": ("Soru penceresi kapanmadı; onayınızı kullanmadım, durdurdum.",
                           "The question window did not close; I did not use your yes and stopped."),
            "session_stopped": ("Bir oturum fareyi ve klavyeyi kullanıyordu, durdurdum.", "A session was using the mouse and keyboard; I stopped it."),
            "nothing_heard": ("Bir şey duymadım.", "I heard nothing."),
            "writing": ("Sözlerinizi yazıya döküyorum.", "I am writing down what you said."),
            "cannot_hear": ("Şu an dinleyemiyorum, yazabilirsiniz.", "I cannot listen right now, you can type."),
        }
        for number, lang in enumerate(("tr", "en")):
            self.assertEqual({name: telling.line(name, lang).text for name in telling._LINES[lang]}, {name: both[number] for name, both in lines.items()})


if __name__ == "__main__":
    unittest.main()
