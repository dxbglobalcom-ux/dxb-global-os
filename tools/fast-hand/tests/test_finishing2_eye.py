"""Finishing pass 2: a run whose eye hangs is ended, however alive the rest of it is (contract 10.1)."""
from pathlib import Path
import sys
import time

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from harness import Isolated
from test_trial_guard import RealRun


class EyeSign(Isolated):
    def test_F16_the_eyes_own_sign(self):
        from guard import Sign
        now, eye = time.monotonic(), Sign()
        eye.alive()
        self.assertIsNone(eye.overdue(now + 2.9), "a run that has no eye yet")
        eye.seeing()
        eye._times[0] = now + 100       # all else lives on
        self.assertIsNone(eye.overdue(now + 9.9))
        self.assertRegex(eye.overdue(now + 10.2), "eye")
        eye.eye_closed()
        self.assertIsNone(eye.overdue(now + 10.2))


class EyeHangs(RealRun):
    def test_F17_a_living_run_with_a_hanging_eye_is_ended(self):
        run = self.real(["wait 9000"], eye_hangs=True, times={"SEEING_S": 1.5})
        self.until(lambda: list((self.home / "logs").glob("*.jsonl")), timeout=15, label="the log")
        error, _, _ = self.ended(run, time.monotonic(), within=5)
        self.assertIn("eye", error["message"])
