"""The harness proves itself before any engine is timed: python selfcheck.py [--sabotage ear|watch]

--sabotage breaks one half of the harness on purpose, to show that its check then goes red:
  ear    counts any chunk as sound, silence included
  watch  never calls an engine busy
"""
import statistics
import subprocess
import sys
import time
from pathlib import Path

import fake_engines as fake
from measure import interruptions
from stream_client import Endpoint, speak
from unit_activity import UnitActivity

PORT = 8790
UNIT = "voice-bench-fake"
RUNS = 20


def endpoint(path):
    return Endpoint(f"http://127.0.0.1:{PORT}{path}", body=lambda text: {"text": text}, sample_rate=fake.SAMPLE_RATE)


def check(name, ok, seen):
    print(f"{'PASS' if ok else 'FAIL'}  {name}: {seen}")
    return ok


def first_sound_check(silence_db):
    speak(endpoint("/timed"), "ısınma")
    times = [speak(endpoint("/timed"), "deneme").first_sound_ms(silence_db) for _ in range(RUNS)]
    off = max(abs(t - fake.DELAY_MS) for t in times)
    return check(
        f"first sound of a voice that speaks after {fake.DELAY_MS} ms behind {fake.LEAD_MS} ms of silence",
        off <= 15,
        f"median {statistics.median(times):.1f} ms, furthest from the truth {off:.1f} ms, n={RUNS}",
    )


def runaway_check(path, expect_runaway, blind):
    activity = UnitActivity(UNIT)
    activity.calibrate(endpoint(path), "uzun bir cevap")
    if blind:
        activity.threshold = float("inf")
    result = interruptions(endpoint(path), activity, ["uzun bir cevap"], ["kısa"], watched=12, followed=0, seed=1)
    ran = result["runaways"]
    return check(
        f"{path[1:]} engine after {result['watched_drops']} drops",
        ran == (12 if expect_runaway else 0),
        f"{ran} runaways, freed in median {result['freed_ms']['median']} ms",
    )


def main():
    sabotage = sys.argv[2] if sys.argv[1:2] == ["--sabotage"] else None
    here = Path(__file__).parent
    subprocess.run([here / "run-unit.sh", "fake", sys.executable, here / "fake_engines.py", str(PORT)], check=True)
    try:
        time.sleep(1)
        results = [
            first_sound_check(silence_db=-200 if sabotage == "ear" else -45),
            runaway_check("/stops", expect_runaway=False, blind=sabotage == "watch"),
            runaway_check("/runaway", expect_runaway=True, blind=sabotage == "watch"),
        ]
    finally:
        subprocess.run(["systemctl", "--user", "stop", UNIT])
    print("SELF-CHECK", "GREEN" if all(results) else "RED")
    sys.exit(not all(results))


if __name__ == "__main__":
    main()
