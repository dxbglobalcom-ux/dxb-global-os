"""When a person must be asked before a line is carried out. Pure.

The rules, in the order they are tried: 2 a key that deletes or can press a button that destroys, or a save over a file
that was there, 3 a click on something whose name is a risk word, or a key that presses it, 1 what the brain itself asks, 4 Return, 5 a click on something
without a name in a run whose request holds a risk word.
"""
from dataclasses import dataclass, field, replace
import re
import unicodedata

from legible import is_a_name

# --- risk words -------------------------------------------------------------
# Turkish adds endings, so a Turkish word counts by its beginning; the others count whole.
_TURKISH_STEMS = ("sil", "kaldir", "gonder", "ode", "yayinla", "yayimla", "paylas", "satinal", "onayla",
                  "kaydetmeden", "degistir")
_HARMLESS_STARTS = (
    "silah", "silent", "silenc", "silver", "silber", "silic", "silik", "silk", "silo", "silly", "silhou",
    "siluet", "silves", "silgi", "silindir", "odev", "odessa", "odeon")
_HARMLESS_WORDS = frozenset({"oder"})
_WHOLE_WORDS = frozenset("""
    cop cope copu copun copte copten copler kaydetme
    delete deletes deleted deleting deletion remove removes removed removing removal send sends sending
    pay pays paying payment payments buy buys buying purchase purchases purchased purchasing
    publish publishes published publishing post posts posted posting
    submit submits submitted submitting submission trash trashed
    loschen losche loscht loesche loeschen geloscht loschung entfernen entferne entfernt
    senden sende sendet gesendet absenden versenden bezahlen bezahle bezahlt bezahlung
    kaufen kaufe kauft gekauft
    veroffentlichen veroffentliche veroffentlicht veroeffentlichen papierkorb
    confirm confirms confirmed bestatigen bestatige bestatigt
    replace replaces replaced replacing overwrite overwrites overwriting overwritten
    discard discards discarded discarding ersetzen ersetze ersetzt
    uberschreiben uberschreibe uberschreibt verwerfen verwerfe verworfen""".split())
# Words that count together.
_ROW = re.compile(r"\b(?:don t save|dont save|without saving|nicht speichern|ohne speichern|uzerine yaz\w*|gozden cikar\w*|"
                  r"degisiklik\w* at)\b")
# On a button of a window that asks (`Dialog`) these say it too; anywhere else they are ordinary words.
_SAVE_WORD = re.compile(r"(?<!farkli )\b(?:save|kaydet)\b(?! as\b)")      # but not `Save As…`, `Farklı Kaydet`
_ON_A_BUTTON = re.compile(r"(uzerine|gozden|kaydetme).*|at")
LONG_WORD = 5       # letters: from here on a word may be misread by one of them


def risk_word(text, misread=False):
    """The first risk word of the text, folded, or `None`. When in doubt it finds one.
    `misread`: the text was read from the picture, where one letter may be wrong."""
    words = words_in(text)
    if row := _ROW.search(" ".join(words)):
        return row[0]
    return next((word for word, after in zip(words, words[1:] + [""])
                 if _risky(word, after) or misread and _nearly_risky(word)), None)


def destroys(name, misread=False):
    """Pressing the button with this name replaces a file or throws work away."""
    return risk_word(name, misread) is not None or any(map(_ON_A_BUTTON.fullmatch, words_in(name)))


def words_in(text):
    """Its words, folded, without what stands between them."""
    folded = text.translate({ord("İ"): "i", ord("I"): "i", ord("ı"): "i"}).casefold()
    plain = "".join(ch for ch in unicodedata.normalize("NFKD", folded) if not unicodedata.combining(ch))
    return re.findall(r"[^\W_]+", plain)


def _risky(word, after):
    if word in _WHOLE_WORDS:
        return True
    if word == "satin":
        return after.startswith("al")
    return (word.startswith(_TURKISH_STEMS) and word not in _HARMLESS_WORDS
            and not word.startswith(_HARMLESS_STARTS))


def _nearly_risky(word):
    """One letter away from a long risk word (`leschen`), or from a long stem at its beginning."""
    if len(word) < LONG_WORD:
        return False
    alike = [risk for risk in _WHOLE_WORDS if len(risk) == len(word)]
    alike += [stem for stem in _TURKISH_STEMS if LONG_WORD <= len(stem) <= len(word)]
    return any(sum(a != b for a, b in zip(risk, word)) == 1 for risk in alike)


# --- the rules --------------------------------------------------------------
UNKNOWN_FOCUS = "the focused element is unknown"
MULTILINE = "multiline text presses Return"
RULES = (2, 3, 1, 4, 5)     # in the order they are tried
SHIFTS = frozenset({"shift", "rightshift"})
GOING_ABOUT = SHIFTS | {"tab", "escape", "left", "right", "up", "down"}     # these press no button
PRESSING = ({"return"}, {"space"})      # these press the button that has the focus


@dataclass(frozen=True)
class Named:
    """What is under a point: its accessible name, the words read from the picture there, those on the button under it alone;
    `read`: `False` when a reading failed, which is not the same as nothing to read."""
    name: str | None
    written: str | None
    alone: str | None = None
    read: bool = True


NOTHING_KNOWN = Named(None, None)


@dataclass(frozen=True)
class Found:
    """What a Return in the overview would start: its names, the shown one first (none: nothing is
    selected), and whether it is an application."""
    names: tuple[str, ...]
    program: bool


NOTHING_FOUND = Found((), False)


@dataclass(frozen=True)
class Dialog:
    """A window in front that asks something: its buttons, and which one has the focus (`None`: not known). `read`: `False`
    when nobody knows what the window in front shows."""
    title: str
    buttons: tuple[str, ...]
    focused: str | None
    read: bool = True

    @property
    def destroying(self):
        """The first button that replaces a file or throws work away, or `None`."""
        return next(filter(destroys, self.buttons), None)

    def harmless(self, words):
        """These are the words on one of its buttons that destroy nothing."""
        return bool(words) and words_in(words) in [words_in(name) for name in self.buttons if not destroys(name)]


NOT_READ = Dialog("", (), None, read=False)


@dataclass(frozen=True)
class Field:
    """What has the keyboard in the window in front, as its program tells it."""
    id: str
    role: str
    name: str
    text: str | None
    part: str = ""      # what its program calls this part of its window


@dataclass(frozen=True)
class Question:
    rule: int
    line: str
    why: str
    kind: str = field(default="", compare=False)    # what the user is told it is about


AS_TODAY = object()     # nobody looked at what a key does here: rule 4 goes by the key alone


def question_for(step, *, request, overview, named, approve=frozenset(), held=(), moved=False,
                 brain_reason=None, brain_asks=False, found=None, dialog=None, focused=None, overwrites=None, effect=AS_TODAY,
                 lands=None):
    """The question this line needs first, or `None`. `found`: what the overview's search has
    found, `None` when the desktop cannot tell. `dialog`: the window in front asks something, or
    `NOT_READ`. `focused`: the name of the button or menu entry that has the keyboard, `""` when it has none.
    `overwrites`: the line saves, over this file. `effect`: what the key does where it goes (`target.does`), `None` when nobody can
    show it. `lands`: the kind of question the page around a click calls for."""
    named = named or NOTHING_KNOWN
    drops = step.verb == "release" and moved and (step.button is not None or step.keys == ("all",))
    clicks = step.verb in ("click", "drag") or step.verb == "hold" and step.button is not None

    def ask(rule, why, kind):
        return Question(rule, step.raw, why, kind)

    if step.verb in ("press", "hold") and "forwarddelete" in step.keys:
        return ask(2, "The Delete key deletes what is selected.", "delete")
    if overwrites:
        return ask(2, f"It saves the document in front over {overwrites}, which this run did not write.", "save_over")
    if dialog and not dialog.read and _may_press_unseen(step, held):
        return ask(2, "What the window in front shows could not be read, and this key can press a button of it.", "window_unread")
    danger = dialog and dialog.destroying
    if danger and _may_press(step, dialog):
        return ask(2, f"The window in front asks {dialog.title!r}, and this key can press {danger!r}.", "window_asks")
    if danger and clicks:
        if not dialog.harmless(named.alone):
            return ask(3, f"The window in front asks {dialog.title!r}, and the click lands on {named.alone or named.written!r}.",
                       "window_asks" if named.alone or is_a_name(named.written) else "no_name")
        named = replace(named, written=named.alone)     # what its neighbours say does not count then
    if focused is not None and presses_a_button(step):
        if not focused:
            return ask(3, "This key presses a button or a menu entry that has no name.", "no_name")
        if risk := risk_word(focused):
            return ask(3, f"This key presses {focused!r} ({risk}).", "risk_name")
    if (clicks or drops) and not named.read:
        return ask(3, "What stands at the place it acts on could not be read.", "place_unread")
    if clicks or drops:
        for words, misread in ((named.name, False), (named.written, True)):
            if words and (risk := risk_word(words, misread)):
                return ask(3, f"The place it acts on says {words!r} ({risk}).", "risk_name")
    if lands:
        return ask(3, f"What stands around the place it acts on calls for a question ({lands}).", lands)
    if brain_asks and not _waived(step, held, brain_reason):
        return ask(1, f"The brain asks: {brain_reason or 'no reason given'}.", "brain")
    if effect is AS_TODAY or overview is True:
        if _sends_return(step, found) and not ("return" in approve and overview is not True and _plain(step, held)):
            if overview is not True:
                return ask(4, "Return can send or confirm what is on the screen.", "send")
            if found is not None and not starts(step, found):
                return ask(4, f"Return would open {found.names[0]!r}." if found.names else "Nobody knows what Return opens.", "opens")
    elif effect is None:
        return ask(4, "Nobody can show what this key does here.", "send" if "return" in step.keys else "key_unseen")
    elif "return" in step.keys and not ("return" in approve and _plain(step, held)):
        return ask(4, f"Return does this here: {effect}.", "key_unseen")
    if clicks and named.name is None and (risk := risk_word(request)):
        if not ("unnamed" in approve and is_a_name(named.written)):
            return ask(5, f"The request says {risk!r}, and what is under the click has no name.", "unnamed")
    return None


def saves(step, held, named, focused):
    """The step saves the document in front: by its key, by a click on its menu entry or button, or by a key that presses it."""
    if step.verb == "click":
        return step.button == "left" and _says_save(named.name, named.written)
    if presses_a_button(step) and _says_save(focused):
        return True
    if step.verb != "press" or "s" not in step.keys:
        return False
    # The keys go down one after the other: only a shift that is down before the `s` makes it `Save As`.
    before = {*held, *step.keys[:step.keys.index("s")]}
    return bool({"ctrl", "rightctrl"} & {*held, *step.keys}) and not SHIFTS & before


def _says_save(*names):
    return any(_SAVE_WORD.search(" ".join(words_in(name))) for name in names if name)


def _may_press(step, dialog):
    """A key of this step can press a button that destroys."""
    if step.verb == "type":
        return True
    if step.verb not in ("press", "hold") or step.button is not None or set(step.keys) <= GOING_ABOUT:
        return False
    return set(step.keys) not in PRESSING or dialog.focused is None or destroys(dialog.focused)


def presses_a_button(step):
    """Return, space, or a text that is one of them."""
    if step.verb == "type":
        return "\n" in step.text or step.text.isspace()
    return step.verb in ("press", "hold") and any(keys <= set(step.keys) for keys in PRESSING)


def _may_press_unseen(step, held):
    """As `_may_press`, when nobody knows whether a window asks at all: plain text and shortcuts go through."""
    keys = {*step.keys, *held} if step.verb == "press" else set()
    return presses_a_button(step) or bool({"alt", "rightalt"} & keys) and any(len(key) == 1 for key in keys)


def _sends_return(step, found):
    if step.verb == "open":
        return found is not None
    if step.verb == "type":
        return "\n" in step.text
    return step.verb in ("press", "hold") and "return" in step.keys


def starts(step, found):
    """The selected result is an application; for `open "Name"`, one with a name that fits."""
    if not found.program or step.verb != "open":
        return found.program
    wanted = words_in(step.text)
    return any(all(any(word.startswith(part) for word in words_in(name)) for part in wanted) for name in found.names)


def _plain(step, held):
    return set(step.keys) - {"return"} <= SHIFTS and set(held) <= SHIFTS


def _waived(step, held, reason):
    """What the brain asks only because it cannot see the focus is covered elsewhere:
    plain typing by the scene guard, Return by rule 4."""
    if step.verb == "type":
        return (reason in (UNKNOWN_FOCUS, MULTILINE) and not held
                and "\t" not in step.text and not step.text[0].isspace())
    return step.verb in ("press", "hold") and "return" in step.keys and reason in (UNKNOWN_FOCUS, MULTILINE)
