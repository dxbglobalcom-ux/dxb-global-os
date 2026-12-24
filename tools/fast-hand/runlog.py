"""The log of one run: one JSON object per line, and the times a bench reads from it."""
import json
import os
from pathlib import Path
import time

from lines import ACTING


class RunLog:
    def __init__(self, path):
        self.path = Path(path)
        # The log holds requests and typed text: for its owner only.
        self._file = os.fdopen(os.open(self.path, os.O_WRONLY | os.O_CREAT | os.O_APPEND, 0o600), "w",
                               encoding="utf-8")

    def write(self, ev, **fields):
        """Append one event and give it back as it stands in the file. `t` is the wall clock,
        for the reader; `m` never goes back or jumps: durations come from it."""
        return self._append({"t": time.time(), "m": time.monotonic(), "ev": ev, **fields})

    def end(self, outcome, exit_code, message):
        """The last line: how it ended, with the times of the whole run."""
        event = {"t": time.time(), "m": time.monotonic(), "ev": "end", "outcome": outcome, "exit_code": exit_code,
                 "message": message}
        rows = [*events(self.path), event]
        event["saved"] = [row["path"] for row in rows if row["ev"] == "saved"]
        return self._append(event | _times(rows))

    def close(self):
        self._file.close()

    def _append(self, event):
        self._file.write(json.dumps(event, ensure_ascii=False) + "\n")
        self._file.flush()
        return event


def events(path):
    with open(path, encoding="utf-8") as rows:
        return [json.loads(row) for row in rows]


def summary(path):
    """Seconds and counts of a run, from its file alone."""
    return _times(events(path))


def _times(rows):
    request = next((row for row in rows if row["ev"] == "request"), {})     # none: it froze at its start
    done_step = "acknowledged" if request.get("dry_run") else "carried"
    clock = "m" if all("m" in row for row in rows) else "t"
    called = request.get("called")

    def seconds_to(wanted):
        return next((round(row[clock] - request[clock], 3) for row in rows if request and wanted(row)), None)

    lines = [row["batch"] for row in rows if row["ev"] == "line"]
    return {
        "start_s": None if called is None else round(request["m"] - called, 3),
        "first_input_s": next((row["at"] for row in rows if row["ev"] == "input"), None),
        "first_decision_s": seconds_to(lambda row: row["ev"] == "line"),
        "first_step_s": seconds_to(lambda row: row["ev"] == "step" and row["verb"] in ACTING
                                   and row["outcome"] == done_step),
        "done_s": seconds_to(lambda row: row["ev"] == "end" and row["outcome"] == "done"),
        "batches": max(lines, default=0),
        "carried": sum(row["ev"] == "step" and row["verb"] in ACTING and row["outcome"] == "carried" for row in rows),
        "questions": sum(row["ev"] == "question" for row in rows),
        "asked_s": round(sum(row["seconds"] for row in rows if row["ev"] == "answer"), 6),
    }
