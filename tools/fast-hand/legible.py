"""Is what was read from the picture a name, or did the reader make letters of a drawing's lines? Pure."""
import re
import unicodedata

_EDGES = "[](){}<>|=~*#«»‘’“”\"',;:!?.…_—–-+&%@$§\\/"
_TOKEN = re.compile(r"[\w.\-'’/@:+&]+")
_HUMPS = re.compile(r"[A-Z]?[a-z]+|[A-Z]+")    # `You` and `Tube`
_SHORTCUT = re.compile(r"\b(?:Ctrl|Shift|Alt|Super)\+\S+")     # stands beside a menu entry

# How the words of the languages here begin when they do not begin with a vowel or with one consonant and a vowel.
_BEGINNINGS = ("bl br ch chl chr cl cr dr dw fl fr gh gl gn gr kl kn kr ph pl pr ps rh sc sch schl schm schn schr schw scr sh shr sk sl sm "
               "sn sp spl spr sq st str sw th thr tr ts tw wh wr zw").split()
_BEGINS = re.compile(rf"(?:[^aeiouy]?|{'|'.join(_BEGINNINGS)})[aeiouy]")


def is_a_name(written):
    """Whether at least half of what was read stands in words, or all of it in short ones (`OK`, `Aç`)."""
    parts = _SHORTCUT.sub(" ", written or "").split()
    tokens = [token for token in (part.strip(_EDGES) for part in parts) if token]
    letters = sum(map(len, parts))
    in_words = sum(len(token) for token in tokens if _is_a_word(token))
    return in_words * 2 >= letters > 0 or bool(tokens) and all(map(_is_a_short_word, tokens))


def _is_a_word(token):
    """It has a part of three letters or more that can be spoken; in another script than ours, of two."""
    if not _TOKEN.fullmatch(token):
        return False
    if any(ch.isalpha() and "LATIN" not in unicodedata.name(ch, "") for ch in token):
        return re.search(r"[^\W\d_]{2,}", token) is not None
    runs = [_HUMPS.findall(run) for run in re.split(r"[^A-Za-z]+", _plain(token))]
    if any(len(humps) > 1 and min(map(len, humps)) < 3 for humps in runs):
        return False    # `NyyeSy`
    return any(len(hump) >= 3 and _can_be_spoken(hump) and _BEGINS.match(hump.lower()) for humps in runs for hump in humps)


def _is_a_short_word(token):
    return len(token) == 2 and token.isalpha() and token[0].isupper() and _can_be_spoken(_plain(token))


def _can_be_spoken(part):
    vowels = sum(ch in "aeiouy" for ch in part.lower())
    return 0 < vowels < len(part)


def _plain(token):
    """Without the marks on its letters; `ı` is an `i`."""
    folded = unicodedata.normalize("NFKD", token.replace("ı", "i"))
    return "".join(ch for ch in folded if not unicodedata.combining(ch))
