"""What is measured of one take of one line, and which take is used."""
import difflib
import re
import unicodedata

import numpy as np

STEP_S = 0.01
QUIET_DB = -40  # below the take's loud level: no speech
NOISY_QUIET_DB = -25  # the same in the noisiest room; between the two, ROOM_DB above the room's own noise
ROOM_DB = 8
HOLE_S = 0.8
TAIL_S = 0.6
CLOSING_SOUND_S = 2.0  # a laugh that ends a line: six heard ones ended within 1.53 s of the last word, their own gaps at most 0.40 s
CLOSING_GAP_S = 0.5
SILENT_DB = -60  # of full scale
SHORTEST_S = 0.1  # less sound than this is a click
SMALL_SOUNDS = {  # as a recogniser may write them; left out of the comparison with the script
    "en": r"m+[\s-]*h+m+|uh[\s-]*huh|h+m+|u+h*m+|uh+|(ha|he)+h*|m+",
    "de": r"m+[\s-]*h+m+|h+m+|ä+h*m*|e+h+m*|(ha|he)+h*|m+",
    "tr": r"h?[ıi]+h*[\s-]+h[ıi]+h?|h*ı*m+|(ha|he|hı)+h*|e+",
    "ar": r"[أاآ]ه?ها+|[اأ]?م+|ه+|آه|[أا]ها",
}
NUMBERS = {"3.49": "three forty nine", "$3.49": "three forty nine", "9th": "ninth", "349": "three forty nine", "2": "zwei",
           "15": "on beş", "1.250": "bin iki yüz elli", "1250": "bin iki yüz elli"}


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


NO_SPEECH = {"from_s": 0.0, "to_s": 0.0, "longest_pause_s": 0.0}


def speaks(found):
    """Is there speech in the take of this entry of heard.json?"""
    return found["to_s"] > found["from_s"]


def after_closing_sound(loud, last_word_s):
    """Seconds of sound that are left once the laugh or breath that ends the line is over. Without a word before it, it
    begins with the first sound."""
    tail = loud[loud * STEP_S >= last_word_s] if last_word_s else loud
    if not len(tail):
        return 0.0
    ends = np.flatnonzero(np.diff(tail) * STEP_S > CLOSING_GAP_S + STEP_S)
    end = min(tail[ends[0]] if len(ends) else tail[-1], (last_word_s or tail[0] * STEP_S) / STEP_S + CLOSING_SOUND_S / STEP_S)
    return float((tail > end).sum()) * STEP_S


def faults(samples, rate, last_word_s, ends_in_sound=False):
    """Seconds of speech, and what a listener would trip over. `ends_in_sound`: the line is meant to end in a laugh or a
    breath. A take without speech has a fault and lasts from 0 to 0."""
    levels = levels_db(samples, rate)
    audible = levels[levels > SILENT_DB]
    if not len(audible):
        return NO_SPEECH | {"faults": ["no speech"]}
    speech = np.percentile(levels, 95)
    speech = speech if speech > SILENT_DB else np.percentile(audible, 95)  # a short sound in a long silence
    loud = np.flatnonzero(levels > speech + np.clip(np.percentile(levels, 5) + ROOM_DB - speech, QUIET_DB, NOISY_QUIET_DB))
    if len(loud) * STEP_S < SHORTEST_S:
        return NO_SPEECH | {"faults": [f"no speech, only {len(loud) * STEP_S:.2f} s of sound"]}
    first, last = loud[0] * STEP_S, (loud[-1] + 1) * STEP_S
    hole = float(np.diff(loud).max() - 1) * STEP_S if len(loud) > 1 else 0.0
    clipped = int((np.abs(samples) >= 0.999).sum())
    found = []
    if clipped > 3:
        found.append(f"{clipped} clipped samples")
    if hole > HOLE_S:
        found.append(f"hole of {hole:.2f} s")
    if ends_in_sound:
        left = after_closing_sound(loud, last_word_s)
        if left >= SHORTEST_S:
            found.append(f"{left:.2f} s of sound after the closing sound")
    elif last_word_s and last - last_word_s > TAIL_S:
        found.append(f"{last - last_word_s:.2f} s of sound after the last word")
    return {"from_s": round(first, 2), "to_s": round(last, 2), "longest_pause_s": round(hole, 2), "faults": found}


def chosen(heard, wanted_s=None):
    """The take number to use, of {take number: its entry in heard.json}: no fault first, then the words, then the
    length the swap wants. A take without speech is none."""
    heard = {take: found for take, found in heard.items() if speaks(found)}
    if not heard:
        raise ValueError("no take with speech in it")

    def worth(take):
        found = heard[take]
        length = found["to_s"] - found["from_s"]
        return (len(found["faults"]), -round(found["match"], 2), abs(length - wanted_s) if wanted_s else 0, take)
    return min(heard, key=worth)
