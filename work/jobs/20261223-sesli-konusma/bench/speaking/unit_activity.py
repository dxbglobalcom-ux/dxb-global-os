"""Is an engine working? Read from outside: the processor time of its systemd unit.

An engine that produces audio, on the card or not, keeps a processor core turning; one that waits does not.
calibrate() measures both states of this engine first and refuses to judge where they cannot be told apart.
"""
import collections
import subprocess
import threading
import time
from pathlib import Path

from stream_client import speak

QUIET_S = 0.15  # this long under the threshold means free


class UnitActivity:
    def __init__(self, unit):
        path = subprocess.run(["systemctl", "--user", "show", "-P", "ControlGroup", unit],
                              capture_output=True, text=True, check=True).stdout.strip()
        self.cgroup = Path("/sys/fs/cgroup" + path)
        self.threshold = None
        self.busy = None

    def _used_s(self):
        with open(self.cgroup / "cpu.stat") as stat:
            return int(stat.readline().split()[1]) / 1e6

    def pids(self):
        return [int(p) for f in self.cgroup.rglob("cgroup.procs") for p in f.read_text().split()]

    def _load(self, stop):
        """Lowest and mean load, over QUIET_S windows, until stop() is true."""
        marks, loads = collections.deque(), []
        while not stop():
            now, used = time.perf_counter(), self._used_s()
            marks.append((now, used))
            while now - marks[0][0] > QUIET_S + 0.01:
                marks.popleft()
            if now - marks[0][0] >= QUIET_S:
                loads.append((used - marks[0][1]) / (now - marks[0][0]))
            time.sleep(0.01)
        return min(loads), sum(loads) / len(loads)

    def calibrate(self, endpoint, long_text):
        speak(endpoint, long_text)
        time.sleep(1.5)
        start, used = time.perf_counter(), self._used_s()
        time.sleep(3)
        idle = (self._used_s() - used) / (time.perf_counter() - start)
        speaking = threading.Thread(target=speak, args=(endpoint, long_text))
        speaking.start()
        time.sleep(0.1)
        begun = time.perf_counter()
        busy_low, self.busy = self._load(lambda: not speaking.is_alive())
        speaking.join()
        if busy_low < 4 * max(idle, 0.02):
            raise RuntimeError(f"cannot tell working from waiting: idle {idle:.2f} cores, busy as low as {busy_low:.2f}")
        self.threshold = (idle + busy_low) / 2
        return {"idle_cores": round(idle, 3), "busy_cores": round(self.busy, 3),
                "busy_lowest_cores": round(busy_low, 3),
                "threshold_cores": round(self.threshold, 3), "long_answer_s": round(time.perf_counter() - begun, 2)}

    def freed_ms(self, since, give_up_s):
        """Milliseconds from `since` until the engine fell quiet; None if it was still working after give_up_s."""
        marks = [(time.perf_counter(), self._used_s())]
        while True:
            time.sleep(0.01)
            now, used = time.perf_counter(), self._used_s()
            marks.append((now, used))
            begin = next((m for m in reversed(marks) if now - m[0] >= QUIET_S), None)
            if begin and (used - begin[1]) / (now - begin[0]) < self.threshold:
                still_worked = (used - begin[1]) / self.busy  # the window's own first, working part
                return (begin[0] + still_worked - since) * 1000
            if now - since > give_up_s:
                return None
