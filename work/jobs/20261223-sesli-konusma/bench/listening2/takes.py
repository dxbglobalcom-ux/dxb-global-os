"""What is measured of one take of one line, and which take is used."""
import difflib
import re
import unicodedata

import numpy as np

STEP_S = 0.01
QUIET_DB = -40  # below the take's loud level: no speech
HOLE_S = 0.8
TAIL_S = 0.6
SMALL_SOUNDS = {  # as a recogniser may write them; left out of the comparison with the script
    "en": r"m+[\s-]*h+m+|uh[\s-]*huh|h+m+|u+h*m+|uh+|(ha|he)+h*|m+",
    "de": r"m+[\s-]*h+m+|h+m+|ä+h*m*|e+h+m*|(ha|he)+h*|m+",
    "tr": r"h?[ıi]+h*[\s-]+h[ıi]+h?|h*ı*m+|(ha|he|hı)+h*|e+",
    "ar": r"[أاآ]ه?ها+|[اأ]?م+|ه+|آه|[أا]ها",
}
NUMBERS = {"3.49": "three forty nine", "$3.49": "three forty nine", "9th": "ninth", "349": "three forty nine", "2": "zwei"}


def plain(text, language):
    """The words of a line without its small sounds, spelling differences ironed out."""
    text = text.replace("{laugh}", " ").replace("{breath}", " ")
    for digits, words in NUMBERS.items():
        text = re.sub(rf"(?<!\w){re.escape(digits)}(?!\w)", words, text)
    text = text.replace("İ", "i").replace("I", "ı") if language == "tr" else text
    text = unicodedata.normalize("NFKD", text.lower()) if language == "ar" else text.lower()
    if language == "ar":
        text = re.sub(r"[\u064b-\u0655\u0670\u0640]", "", text).replace("ى", "ي").replace("ة", "ه")
    text = re.sub(r"['’]", "", text)
    text = re.sub(rf"(?<!\w)({SMALL_SOUNDS[language]})(?!\w)", " ", text)
    return re.findall(r"\w+", text)


def match(text, written_down, language):
    """How much of the line the recogniser wrote, 0 to 1. A line that is only a small sound is held against that sound."""
    wanted, got = plain(text, language), plain(written_down, language)
    if not wanted:
        wanted, got = (re.findall(r"\w+", line.lower()) for line in (text, written_down))
    return round(difflib.SequenceMatcher(None, " ".join(wanted), " ".join(got)).ratio(), 3)


def levels_db(samples, rate):
    step = int(rate * STEP_S)
    return 20 * np.log10(np.sqrt((samples[: len(samples) // step * step].reshape(-1, step) ** 2).mean(1)) + 1e-9)


def faults(samples, rate, last_word_s):
    """Seconds of speech, and what a listener would trip over."""
    levels = levels_db(samples, rate)
    loud = np.flatnonzero(levels > np.percentile(levels, 95) + QUIET_DB)
    first, last = loud[0] * STEP_S, (loud[-1] + 1) * STEP_S
    hole = float(np.diff(loud).max() - 1) * STEP_S if len(loud) > 1 else 0.0
    clipped = int((np.abs(samples) >= 0.999).sum())
    found = []
    if clipped > 3:
        found.append(f"{clipped} clipped samples")
    if hole > HOLE_S:
        found.append(f"hole of {hole:.2f} s")
    if last_word_s and last - last_word_s > TAIL_S:
        found.append(f"{last - last_word_s:.2f} s of sound after the last word")
    return {"from_s": round(first, 2), "to_s": round(last, 2), "longest_pause_s": round(hole, 2), "faults": found}


def chosen(heard, wanted_s=None):
    """The take number to use, of {take number: its entry in heard.json}: no fault first, then the words, then the
    length the swap wants."""
    def worth(take):
        found = heard[take]
        length = found["to_s"] - found["from_s"]
        return (len(found["faults"]), -round(found["match"], 2), abs(length - wanted_s) if wanted_s else 0, take)
    return min(heard, key=worth)
