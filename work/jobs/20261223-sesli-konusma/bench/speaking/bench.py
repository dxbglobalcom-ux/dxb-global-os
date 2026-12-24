"""python bench.py ENGINE CASE... : measure one engine and merge the numbers into results/ENGINE.json.

Cases: start clause sentence rested memory interrupt audio stop (see CONTRACT.md); all runs every one of them.
"""
import json
import subprocess
import sys
import time
import urllib.error
import urllib.request
import wave
from pathlib import Path

import numpy as np

from engines import BASE, BENCH, ENGINES
from measure import card_mib, interruptions, memory, timed_runs
from stream_client import speak
from unit_activity import UnitActivity

HERE = Path(__file__).parent
TEXTS = json.loads((HERE / "sentences.json").read_text())
CLAUSES = TEXTS["first_clauses"]
PLAIN = [s["text"] for s in TEXTS["plain"]]
WARM_UPS = 5
TAKES = 3  # no engine reads a sentence twice alike
READY_WITHIN_S = 230


def save_wav(path, utterance):
    path.parent.mkdir(parents=True, exist_ok=True)
    samples = utterance.samples  # a WAV header inside the stream may correct the rate read below
    with wave.open(str(path), "wb") as out:
        out.setnchannels(1)
        out.setsampwidth(2)
        out.setframerate(utterance.sample_rate)
        out.writeframes((np.clip(samples, -1, 1) * 32767).astype("<i2").tobytes())


class Run:
    def __init__(self, name):
        self.name, self.engine = name, ENGINES[name]
        self.endpoint = self.engine.endpoint()
        self.file = HERE / "results" / f"{name}.json"
        self.results = json.loads(self.file.read_text()) if self.file.exists() else {}
        self.results["settings"] = {k: str(v) for k, v in self.engine.settings.items()}

    def do(self, case):
        begun = time.strftime("%Y-%m-%d %H:%M:%S")
        found = getattr(self, case)()
        if found is not None:
            self.results[case] = {"measured_at": begun, **found}
            self.file.write_text(json.dumps(self.results, indent=1, ensure_ascii=False) + "\n")
            print(case, json.dumps(found, ensure_ascii=False)[:900], flush=True)

    @property
    def unit(self):
        return f"voice-bench-{self.name}"

    def start(self):
        subprocess.run([HERE / "run-unit.sh", self.name, *map(str, self.engine.serve)], check=True)
        begun = time.perf_counter()
        while not self._ready():
            if time.perf_counter() - begun > READY_WITHIN_S:
                raise RuntimeError(f"not ready after {READY_WITHIN_S} s: see logs/{self.name}.log")
            time.sleep(0.25)
        ready_s = time.perf_counter() - begun
        if self.engine.once_ready:
            path, body = self.engine.once_ready
            headers = {"Content-Type": "application/json"}
            urllib.request.urlopen(urllib.request.Request(BASE + path, json.dumps(body).encode(), headers), timeout=60)
        first = speak(self.endpoint, CLAUSES[0])
        return {"ready_s": round(ready_s, 1), "very_first_sound_ms": round(first.first_sound_ms(), 1)}

    def _ready(self):
        alive = subprocess.run(["systemctl", "--user", "is-active", "--quiet", self.unit]).returncode == 0
        if not alive:
            raise RuntimeError(f"the engine died while starting: see logs/{self.name}.log")
        try:
            return urllib.request.urlopen(BASE + self.engine.ready_path, timeout=2).status == 200
        except (urllib.error.URLError, OSError):
            return False

    def _warm(self):
        for text in CLAUSES[:WARM_UPS]:
            speak(self.endpoint, text)

    def clause(self):
        self._warm()
        return timed_runs(self.endpoint, CLAUSES, runs=30, pause_s=0.2)

    def sentence(self):
        self._warm()
        return timed_runs(self.endpoint, PLAIN, runs=30, pause_s=0.2)

    def rested(self):
        return timed_runs(self.endpoint, CLAUSES, runs=30, pause_s=4)

    def memory(self):
        return memory(UnitActivity(self.unit))

    def interrupt(self, watched=300, followed=100):
        activity = UnitActivity(self.unit)
        judged_by = activity.calibrate(self.endpoint, TEXTS["long_answers"][0])
        found = interruptions(self.endpoint, activity, TEXTS["long_answers"], CLAUSES,
                              watched=watched, followed=followed, seed=20261224)
        return {"activity_calibration": judged_by, **found}

    def interrupt_few(self):
        """For an engine that answers a hang-up by finishing its work: 300 of those would show nothing 30 do not."""
        return self.interrupt(watched=30, followed=10)

    def audio(self):
        folder = BENCH / "audio" / self.name
        for take in range(1, TAKES + 1):
            for item in TEXTS["plain"] + TEXTS["mixed"]:
                save_wav(folder / f"{item['id']}-{take}.wav", speak(self.endpoint, item["text"]))
        return {"folder": str(folder), "takes": TAKES}

    def stop(self):
        pids = UnitActivity(self.unit).pids()
        subprocess.run(["systemctl", "--user", "stop", self.unit], check=True)
        time.sleep(2)
        print("card memory left to the engine's processes:", card_mib(pids), "MiB")


ALL = ["start", "clause", "sentence", "rested", "memory", "audio", "interrupt", "stop"]

if __name__ == "__main__":
    run = Run(sys.argv[1])
    for case in ALL if sys.argv[2:] == ["all"] else sys.argv[2:]:
        run.do(case)
