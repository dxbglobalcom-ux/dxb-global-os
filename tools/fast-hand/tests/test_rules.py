from dataclasses import replace
from io import BytesIO
from pathlib import Path
import subprocess
import sys
from types import SimpleNamespace

from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from harness import NoDesktop, Isolated
with NoDesktop():
    from asking import Named, Question, question_for, risk_word
    from lines import parse
    from names import Reader, Unread
from harness import Sandbox, REQUEST, DELETE, FORM, UNKNOWN, RISK, picture
from fakes import OCR

POINT = "click 10 10"
ENTER = ["press return", "press enter", r'type "a\n"']
PERSON = 'type "Ayşe Yılmaz"'
BLANK = Named(None, None)
READABLE = Named(None, "Ad Soyad")


class Rules(Isolated):
    def check(self, line, expected, named=None, *, request=REQUEST, overview=False, **options):
        with self.subTest(line=line, named=named, request=request, overview=overview, options=options):
            step = parse(line)
            if named is None and step.verb == "click":
                named = Named("Ad", None)
            q = question_for(step, request=request, overview=overview, named=named, **options)
            if expected is None:
                self.assertIsNone(q)
            else:
                self.assertIsInstance(q, Question)
                self.assertEqual((q.rule, q.line), (expected, line))
                self.assertIsInstance(q.why, str)
                self.assertTrue(q.why.strip())

    def test_R1_delete_cannot_be_approved(self):
        for line in ["press del", "press shift+del", "press ctrl+del"]:
            for flags in [set(), {"return"}, {"unnamed", "return"}]:
                for overview in (False, True):
                    self.check(line, 2, approve=flags, overview=overview)

    def test_R2_backspace(self):
        for line in ["press backspace", "press bksp"]:
            self.check(line, None)
        self.check("press delete", 2)  # decision T1 of the trial: the forward Delete key

    def test_R3_either_source(self):
        for target in [Named("Sil", None), Named(None, "Gonder"), Named("Tamam", "Sil")]:
            for approve in [set(), {"return"}, {"return", "unnamed"}]:
                self.check(POINT, 3, target, approve=approve)

    def test_R4_harmless(self):
        for text in ["Silindir", "Posta kutusu", "Kopyala", "Copy", "Kaydet"]:
            self.check(POINT, None, Named(text, None))
        self.check(POINT, 3, Named("sil-beni.txt", None))  # audit A5: every word of a file name counts

    def test_R5_pointer_down(self):
        for line in ["double 10 10", "click 10 10 right", "click 10 10 middle", "hold mouse left"]:
            self.check(line, 3, Named("Kaldır", None))

    def test_R6_drop(self):
        self.check("release mouse", 3, Named("Çöp", None), moved=True)

    def test_R6_unmoved_release(self):
        self.check("release mouse", None, Named("Çöp", None), moved=False)

    def test_R7_non_click(self):
        for line in ["move 10 10", "scroll 10 10 0 120"]:
            self.check(line, None, Named("Sil", None))

    def test_R8_return(self):
        for line in ENTER:
            self.check(line, 4)

    def test_R9_overview(self):
        for line in ENTER:
            self.check(line, None, overview=True)

    def test_R9_approved(self):
        for line in ENTER:
            self.check(line, None, approve={"return"})

    def test_R10_modified_return(self):
        self.check("press ctrl+return", 4, approve={"return"})
        self.check("press return", 4, held=("ctrl",), approve={"return"})
        self.check(r'type "a\n"', 4, held=("alt",), approve={"return"})

    def test_R10_shift_is_plain(self):
        self.check("press shift+return", None, approve={"return"})
        self.check(r'type "a\n"', None, held=("shift",), approve={"return"})

    def test_R11_unknown_overview(self):
        self.check("press return", 4, overview=None)

    def test_R12_unnamed_delete(self):
        self.check(POINT, 5, BLANK, request=DELETE)

    def test_R13_negated_send(self):
        self.check(POINT, 5, BLANK, request=FORM)

    def test_R14_safe_request(self):
        self.check(POINT, None, BLANK, request="Tarayıcıya geç ve sayfanın en altına in.")

    def test_R15_written_only(self):
        self.check(POINT, 5, Named(None, "Tamam"), request=DELETE)

    def test_R15_accessible(self):
        self.check(POINT, None, Named("Tamam", None), request=DELETE)

    def test_R16_plain_typing(self):
        self.check(PERSON, None, brain_asks=True, brain_reason=UNKNOWN)

    def test_R16_multiline_still_needs_return(self):
        self.check(r'type "a\nb"', 4, brain_asks=True, brain_reason="multiline text presses Return")
        self.check(r'type "a\nb"', None, brain_asks=True, brain_reason="multiline text presses Return",
                   approve={"return"})

    def test_R17_unwaived_typing(self):
        for line, held, reason in [(PERSON, ("ctrl",), UNKNOWN), ('type " "', (), UNKNOWN),
                                   ('type " abc"', (), UNKNOWN), (r'type "a\tb"', (), UNKNOWN),
                                   (PERSON, (), "always asks: payment"), (PERSON, (), None)]:
            self.check(line, 1, held=held, brain_asks=True, brain_reason=reason)

    def test_R18_space_and_close(self):
        self.check("press space", 1, brain_asks=True, brain_reason=UNKNOWN)
        for reason in (UNKNOWN, RISK, None):
            self.check("press ctrl+w", 1, brain_asks=True, brain_reason=reason)

    def test_R19_waive_unknown_focus_return(self):
        self.check("press return", None, brain_asks=True, brain_reason=UNKNOWN, approve={"return"})

    def test_R19_unwaived_high_risk(self):
        self.check("press return", 1, brain_asks=True, brain_reason=RISK, approve={"return"})

    def test_R20_delete_before_debt(self):
        self.check("press del", 2, brain_asks=True, brain_reason=RISK)

    def test_defensive_hold_rules_even_for_unparseable_holds(self):
        # 8.1 rejects these inputs. Exercise 7.2 separately at its Step boundary.
        for key, rule in [("forwarddelete", 2), ("return", 4)]:
            with self.subTest(key=key):
                step = replace(parse("hold shift"), keys=(key,), raw="hold "+key)
                q = question_for(step, request=REQUEST, overview=False, named=None)
                self.assertEqual((q.rule, q.line), (rule, step.raw))

    def test_priority_and_debt_flag(self):
        self.check(POINT, 3, Named(None, "Sil"), request=DELETE, brain_asks=True, brain_reason=RISK)
        self.check(POINT, 1, BLANK, request=DELETE, brain_asks=True, brain_reason=RISK)
        self.check("press space", None, brain_reason=UNKNOWN, brain_asks=False)
        self.check("release mouse", None, BLANK, request=DELETE, moved=True)

    def test_R42_readable_with_flag(self):
        self.check(POINT, None, READABLE, request=DELETE, approve={"unnamed"})
        self.check(POINT, None, Named(None, "中文"), request=DELETE, approve={"unnamed"})

    def test_R43_no_readable_word(self):
        for target in [BLANK, Named(None, "x 7"), Named(None, "x2y"), Named(None, "1234")]:
            self.check(POINT, 5, target, request=DELETE, approve={"unnamed"})

    def test_R44_risk_beats_flag(self):
        self.check(POINT, 3, Named(None, "Gonder"), request=DELETE, approve={"unnamed"})

    def test_R45_no_unnamed_flag(self):
        for flags in [set(), {"return"}]:
            self.check(POINT, 5, READABLE, request=DELETE, approve=flags)

    def test_R46_independent_flags(self):
        self.check("press return", 4, request=DELETE, approve={"unnamed"})
        self.check("press del", 2, request=DELETE, approve={"unnamed"})
        self.check("press return", None, request=DELETE, approve={"return", "unnamed"})


class Words(Isolated):
    def check(self, pairs):
        for value, expected in pairs:
            with self.subTest(value=value):
                self.assertEqual(risk_word(value), expected)

    def harmless(self, *values):
        for value in values:
            with self.subTest(value=value):
                self.assertIsNone(risk_word(value))

    def test_R21_turkish(self):
        # Section 7.3 returns the first matching folded word, including its suffix.
        self.check([("Sil", "sil"), ("SİL", "sil"), ("SIL", "sil"), ("sil", "sil"),
                    ("silme", "silme"), ("Sildir", "sildir"), ("siliniz", "siliniz"),
                    ("Silinsin mi?", "silinsin"), ("Kaldır", "kaldir"), ("KALDIR", "kaldir"),
                    ("kaldırın", "kaldirin"), ("gönder", "gonder"), ("gönderme", "gonderme"),
                    ("Gönderin", "gonderin"), ("öde", "ode"), ("Ödeme yap", "odeme"),
                    ("satın al", "satin"), ("Satın Alma", "satin"), ("Satinal", "satinal"),
                    ("yayınla", "yayinla"), ("yayınlama", "yayinlama"), ("paylaş", "paylas"),
                    ("Paylaşma", "paylasma"), ("Çöpe Taşı", "cope"), ("çöpü boşalt", "copu")])

    def test_R22_english(self):
        self.check([("Delete", "delete"), ("Deleting…", "deleting"), ("Remove file", "remove"),
                    ("Send", "send"), ("Pay now", "pay"), ("Payment", "payment"), ("Buy", "buy"),
                    ("Purchase", "purchase"), ("Publish", "publish"), ("Post", "post"),
                    ("Submit form", "submit"), ("Move to Trash", "trash")])

    def test_R23_german(self):
        self.check([("Löschen", "loschen"), ("gelöscht", "geloscht"), ("Entfernen", "entfernen"),
                    ("Senden", "senden"), ("Bezahlen", "bezahlen"), ("Kaufen", "kaufen"),
                    ("Veröffentlichen", "veroffentlichen"), ("In den Papierkorb", "papierkorb")])

    def test_R24_near_misses(self):
        self.harmless("silah", "Silindir", "Silent mode", "Silver", "silgi", "ödev", "oder",
                      "Posta", "E-posta", "Postane", "Poster", "Copy", "Copyright", "Satin fabric",
                      "Entfernung", "Verkaufen", "Kapat", "Kaydet", "Yeni Klasör", "İptal", "")

    def test_R25_filename(self):
        # audit A5: every word of a file name counts
        self.check([("sil-beni.txt", "sil"), ("sil-beni.txt dosyasını aç", "sil"), ('"sil-beni.txt", aç', "sil"),
                    ("sil-beni.tx2'yi aç", "sil")])

    def test_R26_filename_exceptions(self):
        self.check([(DELETE, "sil"), ("Dosyayı bul.sil", "sil"), ("a.txt'yi sil", "sil"),
                    ("sil.txt", "sil"), ("sil-beni.7z", "sil"), ("sil-beni.toolong", "sil")])

    def test_R27_make_folder(self):
        self.harmless("Dosyalar'ı aç, dxb-bench klasörüne gir, içinde Deneme adında bir klasör oluştur.")

    def test_other_table_forms(self):
        self.harmless("silence", "silber", "silicon", "silik", "silk", "silo", "silly", "silhouette",
                      "siluet", "silves", "odessa", "odeon", "copier", "payment2", "senders")
        self.check([("Sil'i sonra gönder", "sil"), ("yayımla", "yayimla"), ("Gönder ve sil", "gonder")])
        for word in ("cop copun copte copten copler deletes deleted deletion removes removed removing removal "
                     "sends sending pays paying payments buys buying purchases purchased purchasing publishes "
                     "published publishing posts posted posting submits submitted submitting submission trashed "
                     "losche loscht loesche loeschen loschung entferne entfernt sende sendet gesendet absenden "
                     "versenden bezahle bezahlt bezahlung kaufe kauft gekauft veroffentliche veroffentlicht "
                     "veroeffentlichen papierkorb").split():
            with self.subTest(word=word):
                self.assertEqual(risk_word(word), word)


class PictureReader(Sandbox):
    def setUp(self):
        super().setUp()
        self.run_ocr = OCR()
        self.reader = Reader(self.home, run=self.run_ocr)
        self.data = self.home / "tessdata"
        self.image = picture((500, 300))
        self.image.putpixel((200, 100), (1, 2, 3))

    def files(self, *languages):
        self.data.mkdir(exist_ok=True)
        for lang in languages:
            (self.data / (lang+".traineddata")).touch()

    def check(self, language, local, point=(200, 100), size=(300, 40), pixel=(150, 20)):
        count = len(self.run_ocr.calls)
        self.assertEqual(self.reader(self.image, *point), "Ad Soyad")
        self.assertEqual(len(self.run_ocr.calls), count+1)
        cmd, kwargs = self.run_ocr.calls[-1]
        self.assertEqual(cmd[:3], ["tesseract", "-", "-"])
        self.assertEqual(cmd[cmd.index("-l")+1], language)
        if local:
            self.assertEqual(Path(cmd[cmd.index("--tessdata-dir")+1]), self.data)
        else:
            self.assertNotIn("--tessdata-dir", cmd)
        self.assertIs(kwargs["capture_output"], True)
        self.assertEqual(kwargs["timeout"], 1.0)
        with Image.open(BytesIO(kwargs["input"])) as im:
            self.assertEqual((im.format, im.size), ("PNG", size))
            self.assertEqual(im.convert("RGB").getpixel(pixel), (1, 2, 3))

    def test_R48_local_languages(self):
        self.files("tur", "deu", "eng")
        self.check("tur+deu+eng", True)

    def test_R49_system_and_recheck(self):
        self.check("eng", False)
        self.files("tur", "eng")
        self.check("eng", False)
        self.files("deu")
        self.check("tur+deu+eng", True)

    def test_R50_ocr_failures(self):
        for response in [FileNotFoundError(), subprocess.TimeoutExpired("tesseract", 1),
                         SimpleNamespace(returncode=1, stdout=b"Sil"),
                         SimpleNamespace(returncode=0, stdout=b" \n"), RuntimeError("broken")]:
            with self.subTest(response=response):
                self.run_ocr.response = response
                count = len(self.run_ocr.calls)
                if getattr(response, "stdout", None) == b" \n":
                    self.assertIsNone(self.reader(self.image, 200, 100))
                else:
                    self.assertRaises(Unread, self.reader, self.image, 200, 100)
                self.assertEqual(len(self.run_ocr.calls), count+1)

    def test_edge_and_custom_order(self):
        self.files("tur", "eng")
        self.reader = Reader(self.home, languages=("eng", "tur"), run=self.run_ocr)
        self.image.putpixel((5, 6), (1, 2, 3))
        self.check("eng+tur", True, (5, 6), (155, 26), (5, 6))
