"""The box's own words to him: what a run asks and how it ended, in plain sentences. Pure.

What cannot be told rightly is shown as the raw line, never as something harmless.
"""
from dataclasses import dataclass
from pathlib import PurePath

from keynames import keys
import whereabouts

ABOUT = ("kind", "act", "program", "title", "name", "keys", "text", "picture", "selected", "forever", "file", "asks", "button", "word")


@dataclass(frozen=True)
class Asked:
    """A question as he sees it: the sentence, the text it is about, whole, and the path of a picture; `None` where there is none."""
    sentence: str
    text: str | None = None
    picture: str | None = None


@dataclass(frozen=True)
class Line:
    """One line for him. `good`: nothing for him to do or to look after."""
    text: str
    good: bool

    @property
    def stands_s(self):
        """So long it stays on the screen when it closes a run."""
        return 6 if self.good else 12


class _Untold(Exception):
    """The event does not hold what its sentence needs."""


# --- a question ---------------------------------------------------------------------------------
def question(event, lang="tr"):
    about = event.get("about") or {}
    say = _QUESTIONS[lang]
    try:
        if any(field not in about for field in ABOUT) or about["kind"] not in _TOLD:
            raise _Untold
        sentence = _TOLD[about["kind"]](_Known(about, lang), say)
    except _Untold:
        return Asked(say["raw"], str(event.get("line") or event.get("why") or ""), about.get("picture"))
    return Asked(sentence, about["text"], about["picture"])


class _Known:
    """The fields of `about` as they are said to him; one that is not known and is needed ends the sentence."""

    def __init__(self, about, lang):
        self._about, self.lang = about, lang

    def __getitem__(self, field):
        value = self._about[field]
        if value is None or value == "" or value == []:
            raise _Untold
        if field == "keys":
            return keys(value, self.lang)
        return value

    def has(self, field):
        return self._about[field] not in (None, "", [])

    def needs(self, *fields):
        for field in fields:
            self[field]


def _elsewhere(known, say):
    known.needs("program")
    if known["act"] == "type":
        known.needs("text")
        return say["elsewhere"].format_map(known)
    return say["elsewhere_key"].format_map(known)


def _fixed(name, *needed):
    """A sentence that is always the same one, of things that are never unknown."""
    def told(known, say):
        known.needs(*needed)
        return say[name].format_map(known)
    return told


def _on_a_page(name):
    def told(known, say):
        known.needs("program", "picture")
        return say[name if known.has("name") else name + "_unwritten"].format_map(known)
    return told


def _risk_name(known, say):
    return say["drop" if known["act"] == "drag" else "click"].format_map(known)


def _delete(known, say):
    known.needs("forever")
    if known.has("selected"):
        names = known["selected"]
        files, n = whereabouts.told(known["file"] if known.has("file") else None, names, known.lang), len(names)
        sentence = say["delete" if n == 1 else "delete_many"].format(where=files.where, selected=files.names, n=n) + files.unknown
    else:
        sentence = say["delete_unknown"]
    return f"{sentence} {say['forever']}" if known["forever"] else sentence


def _save_over(known, say):
    known.needs("program")
    if not known.has("file"):
        return say["save_over_unknown"]
    path = PurePath(known["file"])
    file = whereabouts.told(path.parent if path.is_absolute() else None, [path.name], known.lang)
    return say["save_over"].format(where=file.where, file=file.names) + file.unknown


def _window_asks(known, say):
    return say["asks"].format_map(known) + " " + say["answer" if known.has("button") else "press"].format_map(known)


def _brain(known, say):
    act = known["act"]
    if act == "press":
        sentence = say["press"]
    elif act == "type":
        known.needs("text")
        sentence = say["type"]
    elif act == "open":
        sentence = say["opens"]
    elif known.has("name"):
        sentence = say["drop" if act == "drag" else "click"]
    else:
        known.needs("picture")
        sentence = say["drop_here" if act == "drag" else "click_here"]
    return sentence.format_map(known) + " " + say["not_sure"]


_TOLD = {
    "elsewhere": _elsewhere,
    "send": _fixed("send", "program", "title", "text", "picture"),
    "runs": _fixed("runs", "program", "text"),
    "key_unseen": _fixed("key_unseen", "program", "keys"),
    "pays": _on_a_page("pays"),
    "signs_in": _on_a_page("signs_in"),
    "risk_name": _risk_name,
    "no_name": _fixed("no_name", "act", "picture"),
    "place_unread": _fixed("place_unread", "act", "picture"),
    "page_unread": _fixed("page_unread", "name", "program", "picture"),
    "delete": _delete,
    "save_over": _save_over,
    "window_asks": _window_asks,
    "window_unread": _fixed("window_unread", "keys"),
    "closes": _fixed("closes", "program"),
    "opens": _fixed("opens", "name"),
    "unnamed": _fixed("unnamed", "word", "picture"),
    "brain": _brain,
}

_QUESTIONS = {
    "tr": {
        "raw": "Bunu yapayım mı?",
        "elsewhere": "Önde {program} duruyor. Bunu oraya yazayım mı?",
        "elsewhere_key": "Önde {program} duruyor. Orada {keys} tuşuna basayım mı?",
        "send": "{program} penceresinden bu yazı gidebilir. Göndereyim mi?",
        "runs": "{program} içinde bu komut çalışacak. Çalıştırayım mı?",
        "key_unseen": "{program} içinde {keys} tuşuna basayım mı? Ne yapacağını göremiyorum.",
        "pays": "Bu sayfada ödeme geçiyor. “{name}” yazan yere basayım mı?",
        "pays_unwritten": "Bu sayfada ödeme geçiyor, basacağım yerde yazı yok. Basayım mı?",
        "signs_in": "Bu sayfada giriş ya da üyelik geçiyor. “{name}” yazan yere basayım mı?",
        "signs_in_unwritten": "Bu sayfada giriş ya da üyelik geçiyor, basacağım yerde yazı yok. Basayım mı?",
        "click": "“{name}” yazan yere basayım mı?",
        "drop": "“{name}” yazan yere bırakayım mı?",
        "click_here": "Buraya basayım mı?",
        "drop_here": "Buraya bırakayım mı?",
        "no_name": "Adı olmayan bir düğmeye basmam gerekiyor. Basayım mı?",
        "place_unread": "Basacağım yerde ne yazdığını okuyamadım. Yine de basayım mı?",
        "page_unread": "Bu sayfayı okuyamadım. “{name}” yazan yere basayım mı?",
        "delete": "{where}{selected} silinsin mi?",
        "delete_many": "{where}{n} öğe silinsin mi: {selected}?",
        "delete_unknown": "Seçili olanı sileyim mi? Neyin seçili olduğunu okuyamadım.",
        "forever": "Geri gelmez.",
        "save_over": "{where}{file} dosyasının üzerine kaydedeyim mi?",
        "save_over_unknown": "Hangi dosyanın üzerine kaydedeceğimi göremiyorum. Yine de kaydedeyim mi?",
        "asks": "Ekranda “{asks}” diye soruluyor.",
        "answer": "“{button}” diyeyim mi?",
        "press": "{keys} tuşuna basayım mı?",
        "window_unread": "Öndeki pencereyi okuyamadım. Yine de {keys} tuşuna basayım mı?",
        "closes": "{program} penceresi kapansın mı? Kaydedilmemiş bir şey varsa gider.",
        "opens": "“{name}” açılsın mı?",
        "unnamed": "Basacağım yerde yazı yok, isteğinizde “{word}” geçiyor. Basayım mı?",
        "type": "Bunu yazayım mı?",
        "not_sure": "Emin olamadım.",
    },
    "en": {
        "raw": "Shall I do this?",
        "elsewhere": "{program} is in front. Shall I type this there?",
        "elsewhere_key": "{program} is in front. Shall I press {keys} there?",
        "send": "This text may be sent from {program}. Shall I send it?",
        "runs": "This command will run in {program}. Shall I run it?",
        "key_unseen": "Shall I press {keys} in {program}? I cannot see what it will do.",
        "pays": "This page speaks of a payment. Shall I click “{name}”?",
        "pays_unwritten": "This page speaks of a payment. There is nothing written where I would click. Shall I?",
        "signs_in": "This page speaks of signing in. Shall I click “{name}”?",
        "signs_in_unwritten": "This page speaks of signing in. There is nothing written where I would click. Shall I?",
        "click": "Shall I click “{name}”?",
        "drop": "Shall I drop it on “{name}”?",
        "click_here": "Shall I click here?",
        "drop_here": "Shall I drop it here?",
        "no_name": "I need to press a button that has no name. Shall I?",
        "place_unread": "I could not read what is written there. Shall I click anyway?",
        "page_unread": "I could not read this page. Shall I click “{name}”?",
        "delete": "Delete {selected}{where}?",
        "delete_many": "Delete {n} items{where}: {selected}?",
        "delete_unknown": "Delete what is selected? I could not read what that is.",
        "forever": "It will not come back.",
        "save_over": "Save over {file}{where}?",
        "save_over_unknown": "I cannot see which file this would save over. Save anyway?",
        "asks": "The screen asks “{asks}”.",
        "answer": "Shall I answer “{button}”?",
        "press": "Shall I press {keys}?",
        "window_unread": "I could not read the window in front. Shall I press {keys} anyway?",
        "closes": "Close the {program} window? Anything unsaved will be lost.",
        "opens": "Open “{name}”?",
        "unnamed": "There is nothing written there and your request says “{word}”. Shall I click?",
        "type": "Shall I type this?",
        "not_sure": "I was not sure.",
    },
}

# --- the closing line ------------------------------------------------------------------------------
def ending(event, lang="tr"):
    """What the `end` of a run says; `None`: the run is gone and has said nothing."""
    say = _ENDINGS[lang]
    if event is None or event["outcome"] == "frozen":
        return Line(say["broke"], False)
    name, good = _ended(event)
    text = say[name].format(message=event.get("message") or "", n=round(event.get("seconds") or 0), typed=event.get("typed"),
                            unseen=", ".join(event.get("unseen") or ()),
                            names=", ".join(PurePath(path).name for path in event.get("saved") or ()))
    return Line(text + ("" if name == "changed_in_part" else _behind(event, say)), good)     # that one says already where it stopped


def _ended(event):
    """`(name, good)` of its sentence."""
    outcome, code, typed = event["outcome"], event.get("code"), event.get("typed") or 0
    if outcome == "done":
        if not event.get("carried") and not event.get("cut"):
            return "nothing", False
        if event.get("unseen"):
            return "unseen", False
        if event.get("saved"):
            return "saved", True
        return ("typed" if typed and typed == event.get("seen") else "unchecked"), True
    if outcome in ("left", "no", "yielded", "error") and code in _BY_CODE[outcome]:
        name = _BY_CODE[outcome][code]
        return ("changed_in_part" if name == "changed" and event.get("part") else name), outcome == "yielded"
    if outcome == "left":
        if not typed:
            return "left_untyped", False
        return ("left" if event.get("cursor") != "elsewhere" else "left_astray"), False
    if outcome in ("asked", "stopped"):
        return outcome, outcome == "stopped"
    return "halfway", False


def _behind(event, say):
    """What every line adds when the run was broken into."""
    carried = event.get("carried")
    return ((say["carried"].format(n=carried) if carried and event["outcome"] in ("no", "stopped", "yielded") else "")
            + (say["cut"] if event.get("cut") else ""))


_BY_CODE = {
    "left": {"changed": "changed", "selection": "not_deleted", "command": "not_run", "save": "not_confirmed", "key": "not_pressed"},
    "no": {"no": "no", "silence": "silence", "front": "front"},
    "yielded": {"window": "window", "hands": "hands"},
    "error": {"busy": "busy", "model": "model", "signed_out": "signed_out", "brain": "brain", "restless": "restless",
              "no_picture": "no_picture", "desktop": "desktop", "not_saved": "not_saved"},
}

_ENDINGS = {
    "tr": {
        "nothing": "Yapılacak bir şey bulmadım: {message}",
        "unseen": "{typed} değer yazdım, şunları ekranda göremedim: {unseen}. Bir bakın.",
        "saved": "{names} kaydedildi · {n} sn",
        "typed": "Bitti. Yazdığım {typed} değer ekranda duruyor · {n} sn",
        "unchecked": "Yaptım, sonucunu ayrıca denetlemedim: {message} · {n} sn",
        "asked": "{message}",
        "changed": "Yapmadım: siz cevap verirken ekrandaki değişti. Gerisi size kaldı.",
        "changed_in_part": "Bir kısmını yaptım. Siz cevap verirken ekran değişti, orada durdum. Gerisi size kaldı.",
        "left": "Yazdım, göndermedim: metnin tamamını size gösteremiyorum. Göndermek size kaldı.",
        "left_astray": "Yazdım, göndermedim: imleç başka bir kutuda olabilir. Göndermeden önce hangi kutuda durduğuna bakın.",
        "left_untyped": "Göndermedim: metnin tamamını size gösteremiyorum. Göndermek size kaldı.",
        "not_deleted": "Silmedim: neyin seçili olduğunu okuyamadım. Silmek size kaldı.",
        "not_run": "Komutu çalıştırmadım: tamamını size gösteremiyorum. Çalıştırmak size kaldı.",
        "not_confirmed": "Kaydetmedim: nereye kaydedeceğimi doğrulayamadım. Kaydetmek size kaldı.",
        "not_pressed": "Son tuşa basmadım: ne yapacağını göremiyorum. Basmak size kaldı.",
        "no": "Yapmadım.",
        "silence": "Cevap gelmedi, yapmadım.",
        "front": "Öndeki pencere geri gelmedi; onayınızı kullanmadım.",
        "stopped": "Durdum.",
        "window": "Başka bir pencereye geçtiniz, bıraktım.",
        "hands": "Fareyi ve klavyeyi siz kullanıyordunuz, bıraktım.",
        "busy": "Şu an başka bir iş yapılıyor.",
        "model": "Bu beyin adını tanımıyorum: {message}",
        "signed_out": "ChatGPT oturumu kapanmış, yeniden giriş gerekiyor.",
        "brain": "Beyne ulaşamadım.",
        "restless": "Ekran durmadığı için bıraktım.",
        "no_picture": "Ekranı göremiyorum.",
        "desktop": "Masaüstü cevap vermiyor.",
        "not_saved": "Dosya kaydedilmedi: {message}",
        "halfway": "Yarıda kaldı, ekrana bir bakın.",
        "broke": "Yarıda koptu. Ekrana bakın, son adım yarım kalmış olabilir.",
        "carried": " Ondan önceki {n} adım yapıldı.",
        "cut": " Son adım yarım kalmış olabilir, ekrana bakın.",
    },
    "en": {
        "nothing": "I found nothing to do: {message}",
        "unseen": "I typed {typed} values and could not see these on the screen: {unseen}. Please have a look.",
        "saved": "{names} saved · {n} s",
        "typed": "Done. The {typed} values I typed stand on the screen · {n} s",
        "unchecked": "Done, but I did not check the result: {message} · {n} s",
        "asked": "{message}",
        "changed": "Not done: the screen changed while you answered.",
        "changed_in_part": "Part of it is done. The screen changed while you answered, so I stopped there. The rest is up to you.",
        "left": "I typed it and did not send it: I cannot show you the whole text. Sending it is up to you.",
        "left_astray": "I typed it and did not send it: the cursor may be in another box. Look which box it is in before you send.",
        "left_untyped": "I did not send it: I cannot show you the whole text. Sending it is up to you.",
        "not_deleted": "I did not delete it: I could not read what is selected. Deleting it is up to you.",
        "not_run": "I did not run the command: I cannot show you all of it. Running it is up to you.",
        "not_confirmed": "I did not save it: I could not make sure where it would go. Saving it is up to you.",
        "not_pressed": "I did not press the last key: I cannot see what it would do. Pressing it is up to you.",
        "no": "I did not do it.",
        "silence": "No answer came, so I did not do it.",
        "front": "The window in front did not come back; I did not use your yes.",
        "stopped": "I stopped.",
        "window": "You went to another window, so I let go.",
        "hands": "You were using the mouse and keyboard yourself, so I let go.",
        "busy": "Another job is being done right now.",
        "model": "I do not know this brain: {message}",
        "signed_out": "ChatGPT has signed out; it needs a new sign-in.",
        "brain": "I could not reach the brain.",
        "restless": "The screen would not stand still, so I let go.",
        "no_picture": "I cannot see the screen.",
        "desktop": "The desktop does not answer.",
        "not_saved": "The file was not saved: {message}",
        "halfway": "It was left half done, please look at the screen.",
        "broke": "It broke off. Look at the screen, the last step may be half done.",
        "carried": " The {n} steps before it were done.",
        "cut": " The last step may be half done, look at the screen.",
    },
}


# --- the box's own lines ---------------------------------------------------------------------------------
def line(name, lang="tr", end=None):
    """`end`: the `end` of the run it closes, for what every closing line adds."""
    text = _LINES[lang][name]
    return Line(text + (_behind(end, _ENDINGS[lang]) if end else ""), name in ("stopped", "session_stopped"))


_LINES = {
    "tr": {
        "stopped": _ENDINGS["tr"]["stopped"],
        "not_started": "Kutu kapanmadı, başlatmadım.",
        "not_known": "Cevabınızın ulaşıp ulaşmadığını bilmiyorum, durdurdum.",
        "yes_unused": "Soru penceresi kapanmadı; onayınızı kullanmadım, durdurdum.",
        "session_stopped": "Bir oturum fareyi ve klavyeyi kullanıyordu, durdurdum.",
        "nothing_heard": "Bir şey duymadım.",
        "writing": "Sözlerinizi yazıya döküyorum.",
        "cannot_hear": "Şu an dinleyemiyorum, yazabilirsiniz.",
    },
    "en": {
        "stopped": _ENDINGS["en"]["stopped"],
        "not_started": "The box did not close, so I did not start.",
        "not_known": "I do not know whether your answer arrived, so I stopped.",
        "yes_unused": "The question window did not close; I did not use your yes and stopped.",
        "session_stopped": "A session was using the mouse and keyboard; I stopped it.",
        "nothing_heard": "I heard nothing.",
        "writing": "I am writing down what you said.",
        "cannot_hear": "I cannot listen right now, you can type.",
    },
}
