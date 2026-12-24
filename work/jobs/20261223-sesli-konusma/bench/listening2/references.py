"""python references.py : the human recordings the engines clone, cut from the pool into the round's refs/NAME.wav. The second
round has two men per language: LANGUAGE and LANGUAGE-2. The third has men and women who talk freely, each for all languages.

**Another man's recording:** put refs/own/NAME.wav (any length up to 60 s) and refs/own/NAME.txt (its words, and nothing
else) into the round and run this again; then every candidate speaks with it as CANDIDATE@NAME.

Every speaker is an anonymous volunteer who gave his voice under CC0. No free Turkish or Arabic talk was found: there one
reader's short sentences are joined, all from one sitting (the clip numbers run on), so that the room does not change.
"""
import io
import json
import subprocess
from dataclasses import dataclass, replace
from pathlib import Path

import numpy as np
import soundfile as sf

from paths import ROUND, SECOND, THIRD, keep, writable

POOL = SECOND / "refs/pool"
RATE = 48000
JOIN_S = 0.35
QUIETER = "highpass=f=70,afftdn=nr=18:nf=-40:tn=1"
SPEECH_DB = -45  # below the loudest 20 ms: silence, trimmed from both ends of a piece
DONATED = "Unmute Voice Donation (kyutai/tts-voices, voice-donations/), CC0, given for voice cloning"
SPONTANEOUS = "Mozilla Common Voice Spontaneous Speech 4.0 German, CC0 (mirror q1805/common_voice_spontaneous_speech_4_0_de)"
READ = "Mozilla Common Voice 17.0, CC0 (mirror fixie-ai/common_voice_17_0)"


@dataclass(frozen=True)
class Reference:
    source: str
    talk: str  # "free talk" or "read sentences"
    pieces: list  # (file under the pool, its words, start s, end s); None: the whole file
    side: int | None = None  # the channel he is on, in a recording of two
    quiet: bool = False  # the room's noise taken down: an engine copies the room with the voice


def read_sentences(speaker, ids):
    """One Common Voice speaker's sentences, words as the volunteers' prompts have them."""
    folder = POOL / "cv" / speaker
    return Reference(f"{READ}, speaker {speaker[3:]}", "read sentences",
                     [(f"cv/{speaker}/{i}.wav", (folder / f"{i}.txt").read_text().strip(), None, None) for i in ids])


REFERENCES = {
    "en": Reference(f"{DONATED}, oldNerd2.wav and oldNerd.wav, one man", "free talk", [
        ("donations/oldNerd2.wav", "It's raining. It's nice and chilly. I got my sweater on. I'm programming, having a "
         "great time. Can't wait to hear my voice cloned.", 0.85, None),
        ("donations/oldNerd.wav", "It's about fifteen degrees. It's raining. Very cozy. A great time to hack.", 0.7, 6.6)]),
    "de": Reference(f"{SPONTANEOUS}, row 5", "free talk", [
        ("de/005.wav", "Ja, ich koche gerne, und zwar alles. Also ich würde jetzt keinen Fisch, ähm, zubereiten, weil das "
         "ess ich nicht. Aber ähm, ich probier alles gern mal aus, wenn 'n tolles Rezept da ist oder ich irgendwelche "
         "Zutaten hab, wo ich denk, ah, das mach ich jetzt, mach ich das.", None, None)]),
    "tr": read_sentences("tr-137102af", ["36414610", "36414657", "36414702", "36414815", "36414826"]),
    "ar": read_sentences("ar-3ed0ada6", ["24024545", "24025167", "24025234", "24025398"]),
    "en-2": Reference(f"{DONATED}, BrokenHypocrite.wav", "free talk", [
        ("donations/BrokenHypocrite.wav", "I don't really know what else to say, so I will just continue to keep talking. "
         "I am looking at my bookshelf now.", 0.9, None)]),
    "de-2": Reference(f"{SPONTANEOUS}, row 253", "free talk", [
        ("de/253.wav", "Ich würde gern einmal nach England oder Irland fahren, äh, mal eine ganz andere Gegend kennenlernen "
         "und mal schauen, ob das Wetter da wirklich so schlecht ist, wie sie alle sagen.", None, 15.0)]),
    "tr-2": read_sentences("tr-b0ec03dc", ["36440701", "36440713", "36440773", "36440793", "36440798", "36440660"]),
    "ar-2": read_sentences("ar-17072b66", ["24033054", "24033131", "24033250", "24033264"]),
}

# no free Turkish or Arabic talk was found; does an English talker's ease carry over into them?
REFERENCES |= {"tr-free": REFERENCES["en"], "ar-free": REFERENCES["en"]}

CONVERSATIONS = THIRD / "refs/pool/dral/full/DRAL-7.0/recordings"
CONVERSATION = ("Dialogs Re-enacted Across Languages (DRAL) 7.0, University of Texas at El Paso, CC0: a real, unscripted conversation of "
                "two students, each on his own headset, participants known by number only")
# men who talk to somebody instead of reading; a voice is named by the number its corpus gives it
FREE_TALKERS = {
    "nerd": REFERENCES["en"],
    "de-m5": REFERENCES["de"],
    "m59": Reference(f"{CONVERSATION}; man 59, EN_089", "conversation", [
        (CONVERSATIONS / "EN_089.wav", "When you go up to, like, 60, you're working all the time, you know? That's, you retire, what, like, at 63, 64? "
         "That's when, when you're able to retire and start receiving money.", 355.6, 367.3),
        (CONVERSATIONS / "EN_089.wav", "So, like, all those years you spend it working, and after that, when you're old already, it's kind of like when "
         "you have the most time for yourself, you know?", 372.2, 383.4)], side=0),
    "m60": Reference(f"{CONVERSATION}; man 60, EN_091", "conversation", [
        (CONVERSATIONS / "EN_091.wav", "I think four of them went to Dallas, and then two of them went to, um, what's it called, UT Austin. And I just have "
         "four people I still talk to, yeah, but we still play some from time to time, which I do appreciate, you know. There's still, still some "
         "connection there, if anything.", 347.2, 363.1)], side=0),
    "m49": Reference(f"{CONVERSATION}; man 49, EN_083", "conversation", [
        (CONVERSATIONS / "EN_083.wav", "Yeah, I don't know, it's because I, I remember I downloaded it, like, in high school, like, as a joke in history, "
         "like, in our history class. But, and, I don't know, I just kept it for, like... I haven't used it, this, I think this is the first time I "
         "opened it.", 129.25, 145.6)], side=0),
}


FREE_TALKERS |= {f"{name}-quiet": replace(FREE_TALKERS[name], quiet=True, source=FREE_TALKERS[name].source + "; its room noise taken down")
                 for name in ("m59", "m60", "m49")}


def trimmed(samples):
    """The samples from the first to the last 20 ms of speech, with 60 ms kept on each side."""
    step = RATE // 50
    levels = np.sqrt((samples[: len(samples) // step * step].reshape(-1, step) ** 2).mean(1))
    speech = np.flatnonzero(levels > levels.max() * 10 ** (SPEECH_DB / 20))
    return samples[max(0, (speech[0] - 3) * step) : (speech[-1] + 4) * step]


def loaded(path, side=None, quiet=False):
    """Mono at RATE."""
    filters = [f"pan=mono|c0=c{side}"] * (side is not None) + [QUIETER] * quiet
    voice = ["-ac", "1", *(["-af", ",".join(filters)] if filters else [])]
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", path, *voice, "-ar", str(RATE), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, "<f4")


def own_recordings(folder):
    """The recordings put there by hand, each with its words beside it."""
    return {words.stem: Reference(f"his own recording, {words.stem}, put into refs/own/ by hand", "his own", [
                (folder / f"{words.stem}.wav", words.read_text().strip(), None, None)]) for words in sorted(folder.glob("*.txt"))}


def build(name, reference):
    parts = []
    for file, _, start, end in reference.pieces:
        samples = loaded(POOL / file, reference.side, reference.quiet)
        parts += [trimmed(samples[int((start or 0) * RATE) : int(end * RATE) if end else None]),
                  np.zeros(int(JOIN_S * RATE), "f4")]
    samples = np.concatenate(parts[:-1])
    samples = samples * (0.7 / np.abs(samples).max())
    file = io.BytesIO()
    sf.write(file, samples, RATE, format="WAV", subtype="PCM_16")
    keep(ROUND / "refs" / f"{name}.wav", file.getvalue())
    return {"words": " ".join(words for _, words, _, _ in reference.pieces), "source": reference.source,
            "talk": reference.talk, "seconds": round(len(samples) / RATE, 1)}


def main():
    writable()
    chosen = (REFERENCES if ROUND == SECOND else FREE_TALKERS) | own_recordings(ROUND / "refs/own")
    built = {name: build(name, reference) for name, reference in chosen.items()}
    keep(ROUND / "refs/references.json", (json.dumps(built, indent=1, ensure_ascii=False) + "\n").encode())
    for name, about in built.items():
        print(name, about["seconds"], "s", about["talk"], "|", about["words"])


if __name__ == "__main__":
    main()
