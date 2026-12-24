"""python assemble.py [CANDIDATE...] : the chosen take of every line put into its exchange, and the key of the round.

clips/SCRIPT/CANDIDATE.wav       the exchange, both voices, the agent in full band
clips/SCRIPT-line/CANDIDATE.wav  the same with the agent on the line the Live 3 recording went through
key.json                         what every clip is: engine, version, settings, reference, licence, where it ran, its takes

Every clip has one loudness. A candidate is a folder under turns/ that hear.py has heard, whoever filled it.
"""
import json
import subprocess
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfiltfilt

from exchanges import load, without
from paths import ROUND
from takes import chosen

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
    """The chosen take of each of the agent's lines, trimmed; and which take it was. None if a line has none."""
    folder = ROUND / "turns" / candidate
    pieces, used = {}, {}
    for turn in (t for t in turns if t["who"] == "agent"):
        takes = {int(key.rsplit("-", 1)[1]): found for key, found in heard.items() if key.startswith(f"{script}/{turn['id']}-")}
        if not takes:
            return None
        used[turn["id"]] = take = chosen(takes, turn.get("lasts"))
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
    lift = np.mean([rms(lines[turn]) / rms(pieces[turn]) for turn in lines])
    scratch.unlink()
    return {turn: lines[turn] if turn in lines else np.clip(samples * lift, -PEAK, PEAK) for turn, samples in pieces.items()}


def rms(samples):
    return float(np.sqrt((samples**2).mean()))


def write_clip(name, folder, caller, agent):
    """One clip from the two voices' tracks; its path."""
    path = ROUND / "clips" / folder / f"{name}.wav"
    path.parent.mkdir(parents=True, exist_ok=True)
    both = at_loudness(caller, path) + at_loudness(agent, path)
    sf.write(path, at_loudness(both, path), RATE, subtype="PCM_16")
    return str(path.relative_to(ROUND))


def callers(script, exchange):
    """The caller's part: his own channel of the recording for the swap, else a file per line."""
    if "caller_audio" in exchange:
        return {}, loaded(LIVE3 / exchange["caller_audio"])
    folder = ROUND / "callers" / script.removesuffix("-bank")
    return {t["id"]: loaded(folder / f"{t['id']}.wav") for t in exchange["turns"] if t["who"] == "caller"}, None


def main(names):
    exchanges = load()
    (ROUND / "clips").mkdir(exist_ok=True)
    key = {}
    for script, exchange in exchanges.items():
        lines, recorded = callers(script, exchange)
        if recorded is not None:
            key[write_clip("live3-female", f"{script}-line", recorded, loaded(LIVE3 / exchange["caller_audio"], channel=1))] = {
                "engine": "Fish Audio Live 3", "version": "the call en1 of 2026-12-24, drive-thru agent, voice Clara by default (not seen on the wire)",
                "settings": "voice effect: intercom speaker (read from its spectrum); the restaurant sound left out",
                "reference": "Fish's own voice", "licence": "paid service: $1.00 per session hour, commercial use by its terms",
                "ran": "reached through the service", "seconds": round(len(recorded) / RATE, 1), "agent_on_the_line": True}
        for name in names or sorted(folder.parent.name for folder in (ROUND / "turns").glob("*/heard.json")):
            heard = json.loads((ROUND / "turns" / name / "heard.json").read_text())
            marks_it_lacks = {t["id"] for t in exchange["turns"] if t["text"] == "{breath}" and f"{script}/{t['id']}-1" not in heard}
            turns = without(exchange["turns"], marks_it_lacks)
            found = spoken(name, script, turns, heard)
            if not found:
                if any(line.startswith(f"{script}/") for line in heard):
                    print("left out:", name, "has not every line of", script)
                continue
            pieces, used = found
            seconds = {turn: len(samples) / RATE for turn, samples in {**lines, **pieces}.items()}
            starts = placed(turns, seconds)
            length_s = len(recorded) / RATE if recorded is not None else max(starts[t] + seconds[t] for t in starts) + 0.3
            caller = recorded if recorded is not None else track(lines, starts, length_s)
            about = json.loads((ROUND / "turns" / name / "about.json").read_text())
            about["reference"] = about.pop("references")[exchange["code"]]
            agent = track(pieces, starts, length_s)
            about |= {"seconds": round(length_s, 1), "takes": used, "starts_s": {t: round(s, 2) for t, s in starts.items()}}
            key[write_clip(name, script, caller, agent)] = {**about, "agent_on_the_line": False}
            key[write_clip(name, f"{script}-line", caller, on_the_line(agent))] = {**about, "agent_on_the_line": True}
    print(len(key), "clips")
    file = ROUND / "key.json"
    file.write_text(json.dumps((json.loads(file.read_text()) if names and file.exists() else {}) | key,
                               indent=1, ensure_ascii=False) + "\n")


if __name__ == "__main__":
    main(sys.argv[1:])
