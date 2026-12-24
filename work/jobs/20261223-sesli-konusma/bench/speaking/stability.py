"""python stability.py ENGINE... : faults a machine can find in the saved audio, merged into results/ENGINE.json.

Clipping, length beyond any reading of the text, long holes inside a sentence, the voice's pitch from file to file,
and clicks where the VoxCPM2 engine joins its 160 ms chunks. What it cannot find is whether a sentence sounds right.
"""
import json
import sys
from pathlib import Path

import librosa
import numpy as np

HERE = Path(__file__).parent
AUDIO = Path.home() / ".local/share/dxb/voice-bench-20261224/audio"
CHUNK_S = 0.16
CLIPPED = 0.999
HOLE_S = 0.8


def longest_hole_s(wave, rate):
    size = rate // 100
    loud = np.flatnonzero(np.sqrt((wave[: len(wave) // size * size].reshape(-1, size) ** 2).mean(axis=1)) > 10 ** (-45 / 20))
    return float(np.diff(loud).max() / 100) if len(loud) > 1 else 0.0


def steps_at_joints(wave, rate, offset_s):
    """The jump between samples at each chunk joint, and the mean jump within 5 ms of it; a click makes the first tower."""
    jump, near = np.abs(np.diff(wave)), rate // 200
    joints = np.arange(int((CHUNK_S + offset_s) * rate), len(jump) - near, int(CHUNK_S * rate))
    around = np.array([jump[j - near : j + near].mean() for j in joints])
    heard = around > 1e-3
    return jump[joints - 1][heard], around[heard]


def ratio(steps, around):
    return round(float(np.sum(steps) / np.sum(around)), 3)


def examine(name, texts):
    faults, pitches, joint, middle = [], [], [[], []], [[], []]
    clips = sorted((AUDIO / name).glob("*-*.wav"))
    for clip in clips:
        text = texts[clip.stem.rsplit("-", 1)[0]]
        wave, rate = librosa.load(clip, sr=None)
        clipped = int((np.abs(wave) >= CLIPPED).sum())
        found = {
            "clipped_samples": clipped if clipped > 3 else 0,
            "too_long_s": round(len(wave) / rate, 1) if len(wave) / rate > 2 + 0.15 * len(text) else 0,
            "hole_s": round(longest_hole_s(wave, rate), 2) if longest_hole_s(wave, rate) > HOLE_S else 0,
        }
        if any(found.values()):
            faults.append({"file": str(clip), **{k: v for k, v in found.items() if v}})
        pitch, voiced, _ = librosa.pyin(librosa.resample(wave, orig_sr=rate, target_sr=16000), fmin=65, fmax=400, sr=16000)
        pitches.append(float(np.median(pitch[voiced])))
        for offset, (steps, around) in ((0, joint), (CHUNK_S / 2, middle)):
            a, b = steps_at_joints(wave, rate, offset)
            steps.extend(a)
            around.extend(b)
    low, mid, high = np.percentile(pitches, [5, 50, 95])
    return {"files": len(clips), "faults": faults,
            "pitch_hz": {"p5": round(low), "median": round(mid), "p95": round(high)},
            "jump_at_chunk_joints": ratio(*joint), "jump_in_mid_chunk": ratio(*middle), "joints": len(joint[0])}


if __name__ == "__main__":
    sentences = json.loads((HERE / "sentences.json").read_text())
    texts = {s["id"]: s["text"] for s in sentences["plain"] + sentences["mixed"]}
    for name in sys.argv[1:]:
        file = HERE / "results" / f"{name}.json"
        results = json.loads(file.read_text())
        results["stability"] = examine(name, texts)
        file.write_text(json.dumps(results, indent=1, ensure_ascii=False) + "\n")
        print(name, json.dumps(results["stability"]), flush=True)
