"""python say.py CANDIDATE... [--only SCRIPT...] : the agent's lines of every exchange, spoken by engines on this machine.

turns/CANDIDATE/SCRIPT/LINE-TAKE.wav, with turns/CANDIDATE/about.json saying what spoke. One engine is on the card at a
time: candidates that share a server follow each other, and the server is stopped after them. Existing takes are kept.
A folder of the same shape from a paid service stands beside these with nothing else to change.
"""
import argparse
import json
import subprocess
import time
import urllib.error
import urllib.request
import wave
from itertools import groupby, takewhile
from pathlib import Path

from candidates import CANDIDATES, PORT, SERVERS, Line
from exchanges import load
from paths import ROUND

HERE = Path(__file__).parent
RUN_UNIT = HERE.parent / "speaking/run-unit.sh"
BASE = f"http://127.0.0.1:{PORT}"
TAKES = 4  # no engine says a line twice alike
READY_WITHIN_S = 900
CARD_IN_USE_MIB = 3000  # the desktop holds about 1,400; more means another engine is on the card


def card_used_mib():
    return int(subprocess.run(["nvidia-smi", "--query-gpu=memory.used", "--format=csv,noheader,nounits"],
                              capture_output=True, text=True, check=True).stdout)


class Serving:
    """One engine on the card for as long as the block lasts."""

    def __init__(self, name):
        self.server, self.unit = SERVERS[name], f"round2-{name}"

    def __enter__(self):
        if card_used_mib() > CARD_IN_USE_MIB:
            raise SystemExit(f"the card already holds {card_used_mib()} MiB: something else is running on it")
        subprocess.run([RUN_UNIT, self.unit, *map(str, self.server.command)], check=True)
        begun = time.monotonic()
        while not self._ready():
            if time.monotonic() - begun > READY_WITHIN_S:
                self.__exit__()
                raise RuntimeError(f"{self.unit} not ready in {READY_WITHIN_S} s: see logs/{self.unit}.log")
            time.sleep(1)
        print(self.unit, "ready after", round(time.monotonic() - begun), "s,", card_used_mib(), "MiB on the card", flush=True)
        return self.server

    def _ready(self):
        if subprocess.run(["systemctl", "--user", "is-active", "--quiet", f"voice-bench-{self.unit}"]).returncode:
            raise RuntimeError(f"{self.unit} died while starting: see logs/{self.unit}.log")
        try:
            return urllib.request.urlopen(BASE + self.server.ready_path, timeout=2).status == 200
        except (urllib.error.URLError, OSError):
            return False

    def __exit__(self, *_):
        subprocess.run(["systemctl", "--user", "stop", f"voice-bench-{self.unit}"], check=False)
        time.sleep(4)


def said(server, body):
    """The answer's audio as the bytes of a WAV file."""
    request = urllib.request.Request(BASE + server.speak_path, json.dumps(body).encode(), {"Content-Type": "application/json"})
    return urllib.request.urlopen(request, timeout=300).read()


def write_take(path, audio, raw_rate):
    if raw_rate is None:
        path.write_bytes(audio)
        return
    with wave.open(str(path), "wb") as out:
        out.setnchannels(1)
        out.setsampwidth(2)
        out.setframerate(raw_rate)
        out.writeframes(audio)


def lines(scripts):
    """(script, turn id, text, times it was said before in that script, language code, language name) for each agent's line."""
    exchanges = load()
    for script in scripts or (script for script in exchanges if not script.endswith("-bank")):
        exchange, spoken = exchanges[script], []
        for turn in exchange["turns"]:
            if turn["who"] == "agent":
                yield script, turn["id"], turn["text"], spoken.count(turn["text"]), exchange["code"], exchange["language"]
                spoken.append(turn["text"])


def fill(name, about, scripts, takes, speak):
    """turns/NAME/ made complete: about.json, and every missing take of the scripts by speak(path, text, language code,
    language name, seed)."""
    folder = ROUND / "turns" / name
    folder.mkdir(parents=True, exist_ok=True)
    (folder / "about.json").write_text(json.dumps(about, indent=1, ensure_ascii=False) + "\n")
    for script, turn, text, repeated, language, language_name in lines(scripts):
        for take in range(1, takes + 1):
            path = folder / script / f"{turn}-{take}.wav"
            if path.exists():
                continue
            try:
                path.parent.mkdir(parents=True, exist_ok=True)
                speak(path, text, language, language_name, take + TAKES * repeated)  # nobody says "Okay" twice alike
            except urllib.error.HTTPError as refused:
                print("REFUSED", name, script, turn, take, refused.code, refused.read()[:300], flush=True)
    print("done", name, flush=True)


def said_before(path, candidate, language):
    """His earlier lines of the same talk, in the same take: ((spelled text, audio file), ...)."""
    turn, take = path.stem.rsplit("-", 1)
    earlier = takewhile(lambda t: t["id"] != turn, load()[path.parent.name]["turns"])
    files = ((candidate.spelled(t["text"], language), path.with_name(f"{t['id']}-{take}.wav")) for t in earlier if t["who"] == "agent")
    return tuple((text, file) for text, file in files if file.exists())


def speak_all(name, server, scripts):
    candidate = CANDIDATES[name]
    references = json.loads((ROUND / "refs/references.json").read_text())

    def speak(path, text, language, language_name, seed):
        voice = language + candidate.voice
        spelled = candidate.spelled(text, language)
        if spelled:  # a piece that is only a mark this engine does not have is left out of its bank
            line = Line(spelled, language, language_name, (ROUND / "refs" / f"{voice}.wav").read_bytes(),
                        references[voice]["words"], seed, said_before(path, candidate, language) if candidate.remembers else ())
            write_take(path, said(server, candidate.ask(line)), server.raw_rate)
    fill(name, {"engine": candidate.engine, "version": candidate.version, "settings": candidate.settings,
                "licence": candidate.licence, "ran": "on this machine",
                "references": {code: references[code + candidate.voice]["source"] for code in ("en", "de", "tr", "ar")
                               if code + candidate.voice in references}}, scripts, TAKES, speak)


def main():
    asked = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    asked.add_argument("candidates", nargs="+", choices=CANDIDATES)
    asked.add_argument("--only", nargs="+", default=[], metavar="SCRIPT")
    asked = asked.parse_args()
    for server_name, names in groupby(asked.candidates, lambda name: CANDIDATES[name].server):
        with Serving(server_name) as server:
            for name in names:
                speak_all(name, server, asked.only)


if __name__ == "__main__":
    main()
