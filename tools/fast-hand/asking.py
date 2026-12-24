"""When a person must be asked before a line is carried out. Pure.

The rules, in the order they are tried: 2 the forward Delete key, 3 a click on something
whose name is a risk word, 1 what the brain itself asks, 4 Return, 5 a click on something
without a name in a run whose request holds a risk word.
"""
from dataclasses import dataclass
import re
import unicodedata

# --- risk words -------------------------------------------------------------
# Turkish adds endings, so a Turkish word counts by its beginning; the others count whole.
_TURKISH_STEMS = ("sil", "kaldir", "gonder", "ode", "yayinla", "yayimla", "paylas", "satinal", "onayla")
_HARMLESS_STARTS = (
    "silah", "silent", "silenc", "silver", "silber", "silic", "silik", "silk", "silo", "silly", "silhou",
    "siluet", "silves", "silgi", "silindir", "odev", "odessa", "odeon")
_HARMLESS_WORDS = frozenset({"oder"})
_WHOLE_WORDS = frozenset("""
    cop cope copu copun copte copten copler
    delete deletes deleted deleting deletion remove removes removed removing removal send sends sending
    pay pays paying payment payments buy buys buying purchase purchases purchased purchasing
    publish publishes published publishing post posts posted posting
    submit submits submitted submitting submission trash trashed
    loschen losche loscht loesche loeschen geloscht loschung entfernen entferne entfernt
    senden sende sendet gesendet absenden versenden bezahlen bezahle bezahlt bezahlung
    kaufen kaufe kauft gekauft
    veroffentlichen veroffentliche veroffentlicht veroeffentlichen papierkorb
    confirm confirms confirmed bestatigen bestatige bestatigt""".split())
LONG_WORD = 5       # letters: from here on a word may be misread by one of them


def risk_word(text, misread=False):
    """The first risk word of the text, folded, or `None`. When in doubt it finds one.
    `misread`: the text was read from the picture, where one letter may be wrong."""
    words = _words(text)
    return next((word for word, after in zip(words, words[1:] + [""])
                 if _risky(word, after) or misread and _nearly_risky(word)), None)


def _words(text):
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


@dataclass(frozen=True)
class Named:
    """What is under a point: its accessible name, and the words read from the picture there."""
    name: str | None
    written: str | None


NOTHING_KNOWN = Named(None, None)


@dataclass(frozen=True)
class Found:
    """What a Return in the overview would start: its names, the shown one first (none: nothing is
    selected), and whether it is an application."""
    names: tuple[str, ...]
    program: bool


NOTHING_FOUND = Found((), False)


@dataclass(frozen=True)
class Question:
    rule: int
    line: str
    why: str


def question_for(step, *, request, overview, named, approve=frozenset(), held=(), moved=False,
                 brain_reason=None, brain_asks=False, found=None):
    """The question this line needs first, or `None`. `found`: what the overview's search has
    found, `None` when the desktop cannot tell."""
    named = named or NOTHING_KNOWN
    drops = step.verb == "release" and moved and (step.button is not None or step.keys == ("all",))
    clicks = step.verb in ("click", "drag") or step.verb == "hold" and step.button is not None

    def ask(rule, why):
        return Question(rule, step.raw, why)

    if step.verb in ("press", "hold") and "forwarddelete" in step.keys:
        return ask(2, "The Delete key deletes what is selected.")
    if clicks or drops:
        for words, misread in ((named.name, False), (named.written, True)):
            if words and (risk := risk_word(words, misread)):
                return ask(3, f"The place it acts on says {words!r} ({risk}).")
    if brain_asks and not _waived(step, held, brain_reason):
        return ask(1, f"The brain asks: {brain_reason or 'no reason given'}.")
    if _sends_return(step, found) and not ("return" in approve and _plain(step, held)):
        if overview is not True:
            return ask(4, "Return can send or confirm what is on the screen.")
        if found is not None and not _starts_program(step, found):
            return ask(4, f"Return would open {found.names[0]!r}." if found.names else "Nobody knows what Return opens.")
    if clicks and named.name is None and (risk := risk_word(request)):
        if not ("unnamed" in approve and re.search(r"[^\W\d_]{2,}", named.written or "")):
            return ask(5, f"The request says {risk!r}, and what is under the click has no name.")
    return None


def _sends_return(step, found):
    if step.verb == "open":
        return found is not None
    if step.verb == "type":
        return "\n" in step.text
    return step.verb in ("press", "hold") and "return" in step.keys


def _starts_program(step, found):
    """The selected result is an application; for `open "Name"`, one with a name that fits."""
    if not found.program or step.verb != "open":
        return found.program
    wanted = _words(step.text)
    return any(all(any(word.startswith(part) for word in _words(name)) for part in wanted) for name in found.names)


def _plain(step, held):
    return set(step.keys) - {"return"} <= SHIFTS and set(held) <= SHIFTS


def _waived(step, held, reason):
    """What the brain asks only because it cannot see the focus is covered elsewhere:
    plain typing by the scene guard, Return by rule 4."""
    if step.verb == "type":
        return (reason in (UNKNOWN_FOCUS, MULTILINE) and not held
                and "\t" not in step.text and not step.text[0].isspace())
    return step.verb in ("press", "hold") and "return" in step.keys and reason == UNKNOWN_FOCUS
