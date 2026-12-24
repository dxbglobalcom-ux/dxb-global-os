"""python references.py : the human recordings the engines clone, two men per language, cut from the pool into refs/LANGUAGE.wav
and refs/LANGUAGE-2.wav.

Every speaker is an anonymous volunteer who gave his voice under CC0. No free Turkish or Arabic talk was found: there one
reader's short sentences are joined, all from one sitting (the clip numbers run on), so that the room does not change.
"""
import json
import subprocess
from dataclasses import dataclass
from pathlib import Path

import numpy as np
import soundfile as sf

from paths import ROUND

POOL = ROUND / "refs/pool"
RATE = 48000
JOIN_S = 0.35
SPEECH_DB = -45  # below the loudest 20 ms: silence, trimmed from both ends of a piece
DONATED = "Unmute Voice Donation (kyutai/tts-voices, voice-donations/), CC0, given for voice cloning"
SPONTANEOUS = "Mozilla Common Voice Spontaneous Speech 4.0 German, CC0 (mirror q1805/common_voice_spontaneous_speech_4_0_de)"
READ = "Mozilla Common Voice 17.0, CC0 (mirror fixie-ai/common_voice_17_0)"


@dataclass(frozen=True)
class Reference:
    source: str
    talk: str  # "free talk" or "read sentences"
    pieces: list  # (file under the pool, its words, start s, end s); None: the whole file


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


def trimmed(samples):
    """The samples from the first to the last 20 ms of speech, with 60 ms kept on each side."""
    step = RATE // 50
    levels = np.sqrt((samples[: len(samples) // step * step].reshape(-1, step) ** 2).mean(1))
    speech = np.flatnonzero(levels > levels.max() * 10 ** (SPEECH_DB / 20))
    return samples[max(0, (speech[0] - 3) * step) : (speech[-1] + 4) * step]


def loaded(path):
    """Mono at RATE."""
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", path, "-ac", "1", "-ar", str(RATE), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, "<f4")


def build(name):
    reference = REFERENCES[name]
    parts = []
    for file, _, start, end in reference.pieces:
        samples = loaded(POOL / file)
        parts += [trimmed(samples[int((start or 0) * RATE) : int(end * RATE) if end else None]),
                  np.zeros(int(JOIN_S * RATE), "f4")]
    samples = np.concatenate(parts[:-1])
    samples = samples * (0.7 / np.abs(samples).max())
    sf.write(ROUND / "refs" / f"{name}.wav", samples, RATE, subtype="PCM_16")
    return {"words": " ".join(words for _, words, _, _ in reference.pieces), "source": reference.source,
            "talk": reference.talk, "seconds": round(len(samples) / RATE, 1)}


if __name__ == "__main__":
    built = {name: build(name) for name in REFERENCES}
    (ROUND / "refs/references.json").write_text(json.dumps(built, indent=1, ensure_ascii=False) + "\n")
    for name, about in built.items():
        print(name, about["seconds"], "s", about["talk"], "|", about["words"])
