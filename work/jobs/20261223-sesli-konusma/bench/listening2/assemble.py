"""python assemble.py [CANDIDATE...] [--whole] : the chosen take of every answer behind the caller it answers, and the key of the round.

clips/SCRIPT.LINE/CANDIDATE.wav       one answer behind the caller's recorded words, the agent in full band
clips/SCRIPT.LINE-line/CANDIDATE.wav  the same with the agent on the line the Live 3 recording went through
clips/swap/..., clips/swap-line/...   his answers on the fixed recording of the Live 3 call
clips/SCRIPT/..., only with --whole   the whole talk, to be listened to. The caller's later words move with the length of
                                      his answers, so two of these are never compared
key.json                              what every clip is: engine, version, settings, reference, licence, where it ran, its takes

Nothing is laid under a voice: where he is silent his track is empty. Every clip has one loudness. A candidate is a folder under turns/ that hear.py has heard, whoever filled it.
"""
import argparse
import io
import json
import subprocess
import sys
from hashlib import sha256
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfiltfilt

from exchanges import PINNED, load, with_replies, without
from paths import ROUND, SECOND, keep, writable
from takes import chosen, speaks

sys.path.append(str(Path(__file__).parent.parent / "speaking"))
from listening import loudness  # noqa: E402

HERE = Path(__file__).parent
LIVE3 = Path.home() / ".local/share/dxb/fish-audio-20261223/notes/opus-voice-20261224"
RATE = 48000
LUFS = -20.0
PEAK = 0.84  # -1.5 dB, so that what lies between the samples stays under -1
SPEAKER_BAND_HZ = (120, 4100)  # the bench agent is set to an intercom speaker: its recording holds nothing above
LINE_KBITS = 80  # the size of that call's Opus packets
EDGE_S = 0.03
VOICES = {"voice_to_judge": "the man who answers", "caller": "the woman who speaks first: a stand-in made with edge-tts, not to be judged"}
SPOKEN_LINE_S = 1.0  # shorter ones are sounds, too short to measure a loudness on


def ffmpeg(*arguments, given=None):
    return subprocess.run(["ffmpeg", "-loglevel", "error", *arguments], input=given, capture_output=True, check=True).stdout


def loaded(path, channel=0):
    return np.frombuffer(ffmpeg("-i", path, "-af", f"pan=mono|c0=c{channel}", "-ar", str(RATE), "-f", "f32le", "-"), "<f4")


def on_the_line(samples):
    """A small speaker's band, then the call's codec. The speaker's overdrive is not imitated."""
    narrow = sosfiltfilt(butter(8, SPEAKER_BAND_HZ, "bandpass", fs=RATE, output="sos"), samples).astype("<f4")
    packets = ffmpeg("-f", "f32le", "-ar", str(RATE), "-ac", "1", "-i", "-", "-c:a", "libopus", "-b:a", f"{LINE_KBITS}k",
                     "-application", "voip", "-f", "ogg", "-", given=narrow.tobytes())
    back = np.frombuffer(ffmpeg("-i", "-", "-ar", str(RATE), "-f", "f32le", "-", given=packets), "<f4")
    return np.pad(back[: len(samples)], (0, max(0, len(samples) - len(back))))


def at_loudness(samples, scratch):
    """The samples at LUFS, their peaks held under PEAK."""
    if not samples.any():
        return samples  # silence has no loudness to bring anywhere
    for _ in range(3):  # holding the peaks takes a little loudness away again
        sf.write(scratch, samples, RATE, subtype="FLOAT")
        louder = samples * 10 ** ((LUFS - loudness(scratch)[0]) / 20)
        samples = np.frombuffer(ffmpeg("-f", "f32le", "-ar", str(RATE), "-ac", "1", "-i", "-", "-af",
                                       f"alimiter=limit={PEAK}:level=false:latency=true", "-f", "f32le", "-",
                                       given=louder.astype("<f4").tobytes()), "<f4")
    return samples


def placed(turns, seconds):
    """{turn id: start in seconds}: where the exchange fixes it, there; else a gap after the end of the turn it follows."""
    starts = {}
    for turn in turns:
        after = turn.get("after")
        starts[turn["id"]] = turn["at"] if "at" in turn else starts[after] + seconds[after] + turn["gap"] if after else 0.0
    return starts


def track(pieces, starts, length_s):
    """The pieces of one voice on a silent track."""
    whole = np.zeros(int(length_s * RATE), "f4")
    for turn, samples in pieces.items():
        at = int(starts[turn] * RATE)
        whole[at : at + len(samples)] += samples[: max(0, len(whole) - at)]
    return whole


def spoken(candidate, script, turns, heard):
    """The chosen take of each of the agent's lines, trimmed; and which take it was. None if a line has none with speech in it."""
    folder = ROUND / "turns" / candidate
    picked = json.loads((folder / "picked.json").read_text()) if (folder / "picked.json").exists() else {}  # "SCRIPT/LINE": take, by the ear
    pieces, used = {}, {}
    for turn in (t for t in turns if t["who"] == "agent"):
        takes = {int(key.rsplit("-", 1)[1]): found for key, found in heard.items()
                 if key.startswith(f"{script}/{turn['id']}-") and speaks(found)}
        if not takes:
            return None
        take = picked.get(f"{script}/{turn['id']}", chosen(takes, turn.get("lasts")))
        if take not in takes or not (folder / script / f"{turn['id']}-{take}.wav").exists():
            sys.exit(f"{folder.name}: take {take!r} of {script}/{turn['id']} is no checked take, there are {sorted(takes)}: see picked.json and heard.json")
        used[turn["id"]] = take
        samples = loaded(folder / script / f"{turn['id']}-{take}.wav")
        start, end = (int(takes[take][edge] * RATE) for edge in ("from_s", "to_s"))
        cut = samples[max(0, start - int(EDGE_S * RATE)) : end + int(EDGE_S * RATE)].copy()
        fade = np.linspace(0, 1, int(EDGE_S * RATE / 2))
        cut[: len(fade)] *= fade
        cut[-len(fade) :] *= fade[::-1]
        pieces[turn["id"]] = cut
    return evened(pieces, folder / "level.wav"), used


def evened(pieces, scratch):
    """The spoken lines at one loudness, so that he does not jump from line to line; a sound on its own keeps the place
    beside them that the engine gave it."""
    lines = {turn: at_loudness(samples, scratch) for turn, samples in pieces.items() if len(samples) >= SPOKEN_LINE_S * RATE}
    lift = np.mean([rms(lines[turn]) / rms(pieces[turn]) for turn in lines]) if lines else 1.0  # a sound that is the whole answer
    scratch.unlink(missing_ok=True)
    return {turn: lines[turn] if turn in lines else np.clip(samples * lift, -PEAK, PEAK) for turn, samples in pieces.items()}


def rms(samples):
    return float(np.sqrt((samples**2).mean()))


def write_clip(name, folder, caller, agent):
    """One clip from the two voices' tracks; its path."""
    path = ROUND / "clips" / folder / f"{name}.wav"
    path.parent.mkdir(parents=True, exist_ok=True)
    scratch, file = path.with_suffix(".part.wav"), io.BytesIO()
    both = at_loudness(caller, scratch) + at_loudness(agent, scratch)
    sf.write(file, at_loudness(both, scratch), RATE, format="WAV", subtype="PCM_16")
    scratch.unlink()
    keep(path, file.getvalue())
    return str(path.relative_to(ROUND))


def recorded_caller(path, pin):
    if not path.exists() or sha256(path.read_bytes()).hexdigest() != pin:
        sys.exit(f"{path} is not the recording that was heard: the callers stay as they are")
    return loaded(path)


def callers(script, exchange):
    """The caller's part, as recorded: his own channel of the call for the swap, else a file per line."""
    if "caller_audio" in exchange:
        return {}, recorded_caller(LIVE3 / exchange["caller_audio"], exchange["caller_audio_sha256"])
    folder = exchange.get("caller_of", script.removesuffix("-bank"))
    files = {t["id"]: f"{folder}/{t['id']}.wav" for t in exchange["turns"] if t["who"] == "caller"}
    return {turn: recorded_caller(SECOND / "callers" / file, PINNED.get(file)) for turn, file in files.items()}, None


def main(names, whole=False):
    writable()
    exchanges = {script: exchange for script, exchange in with_replies(load()).items()
                 if "caller_audio" in exchange or ("takes_of" not in exchange) == whole}
    key = {}
    for script, exchange in exchanges.items():
        lines, recorded = callers(script, exchange)
        takes_of = exchange.get("takes_of", script)
        if recorded is not None:
            key[write_clip("live3-female", f"{script}-line", recorded, loaded(LIVE3 / exchange["caller_audio"], channel=1))] = {
                "engine": "Fish Audio Live 3", "version": "the call en1 of 2026-12-24, drive-thru agent, voice Clara by default (not seen on the wire)",
                "settings": "voice effect: intercom speaker (read from its spectrum); the restaurant sound left out",
                "reference": "Fish's own voice", "licence": "paid service: $1.00 per session hour, commercial use by its terms",
                "ran": "reached through the service", "seconds": round(len(recorded) / RATE, 1), "agent_on_the_line": True}
        for name in names or sorted(folder.parent.name for folder in (ROUND / "turns").glob("*/heard.json")):
            heard = json.loads((ROUND / "turns" / name / "heard.json").read_text())
            marks_it_lacks = {t["id"] for t in exchange["turns"] if t["text"] == "{breath}" and f"{takes_of}/{t['id']}-1" not in heard}
            turns = without(exchange["turns"], marks_it_lacks)
            found = spoken(name, takes_of, turns, heard)
            if not found:
                if any(line.startswith(f"{takes_of}/") for line in heard):
                    print("left out:", name, "has no take with speech for all of", script)
                continue
            pieces, used = found
            seconds = {turn: len(samples) / RATE for turn, samples in {**lines, **pieces}.items()}
            starts = placed(turns, seconds)
            length_s = len(recorded) / RATE if recorded is not None else max(starts[t] + seconds[t] for t in starts) + 0.3
            caller = recorded if recorded is not None else track(lines, starts, length_s)
            about = json.loads((ROUND / "turns" / name / "about.json").read_text())
            about["reference"] = about.pop("references")[exchange["code"]]
            agent = track(pieces, starts, length_s)
            about |= VOICES | {"seconds": round(length_s, 1), "takes": used, "starts_s": {t: round(s, 2) for t, s in starts.items()},
                              "for_comparison": not whole or recorded is not None}
            key[write_clip(name, script, caller, agent)] = {**about, "agent_on_the_line": False}
            key[write_clip(name, f"{script}-line", caller, on_the_line(agent))] = {**about, "agent_on_the_line": True}
    for clip, about in key.items():
        about["sha256"] = sha256((ROUND / clip).read_bytes()).hexdigest() if (ROUND / clip).exists() else None
    print(len(key), "clips")
    file = ROUND / "key.json"
    keep(file, (json.dumps((json.loads(file.read_text()) if file.exists() else {}) | key, indent=1, ensure_ascii=False) + "\n").encode())


if __name__ == "__main__":
    asked = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    asked.add_argument("candidates", nargs="*", metavar="CANDIDATE")
    asked.add_argument("--whole", action="store_true", help="the whole talk of each script too")
    asked = asked.parse_args()
    main(asked.candidates, asked.whole)
