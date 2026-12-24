"""python listening.py ENGINE... : the blind listening set from the saved audio of at most four voices.

listening/A1.wav ... D6.wav: a letter is a voice, a number is a sentence; letters are drawn by lot, loudness is equal.
The key and the six texts are beside the folder, in listening-key.json, not in it.
"""
import json
import random
import re
import subprocess
import sys
from pathlib import Path

from engines import BENCH

HIGHEST_PEAK_DB = -1
LOUDEST_LUFS = -16


def loudness(path):
    """(integrated LUFS, true peak dB)"""
    log = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-af", "ebur128=peak=true", "-f", "null", "-"],
                         capture_output=True, text=True, check=True).stderr.rsplit("Summary:", 1)[1]
    return tuple(float(re.search(rf"{label}:\s+(-?[\d.]+)", log)[1]) for label in ("I", "Peak"))


def main(voices):
    texts = json.loads((Path(__file__).parent / "sentences.json").read_text())
    by_id = {s["id"]: s["text"] for s in texts["plain"] + texts["mixed"]}
    random.SystemRandom().shuffle(voices)
    letters = dict(zip("ABCD", voices, strict=False))
    clips = {f"{letter}{number}": BENCH / "audio" / voice / f"{sentence}-1.wav"
             for letter, voice in letters.items() for number, sentence in enumerate(texts["listening"], 1)}
    measured = {name: loudness(clip) for name, clip in clips.items()}
    target = min(LOUDEST_LUFS, *(lufs + HIGHEST_PEAK_DB - peak for lufs, peak in measured.values()))
    folder = BENCH / "listening"
    folder.mkdir(exist_ok=True)
    for name, clip in clips.items():
        gain = target - measured[name][0]
        subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", clip, "-af", f"volume={gain:.2f}dB",
                        "-map_metadata", "-1", "-bitexact", "-ar", "48000", "-ac", "1", folder / f"{name}.wav"], check=True)
    key = {"voices": letters, "sentences": {n: by_id[s] for n, s in enumerate(texts["listening"], 1)},
           "loudness_lufs": round(target, 1)}
    (BENCH / "listening-key.json").write_text(json.dumps(key, indent=1, ensure_ascii=False) + "\n")
    print(len(clips), "files in", folder, "at", round(target, 1), "LUFS")
    print("after matching:", {name: loudness(folder / f"{name}.wav")[0] for name in clips})


if __name__ == "__main__":
    main(sys.argv[1:5])
