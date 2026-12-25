import json
from pathlib import Path
import stat
import sys
import time

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from harness import NoDesktop
with NoDesktop():
    from runlog import RunLog, events, summary
from harness import Run, Sandbox, K, TOKEN, CLICK, BATCH, records


class Summary(Sandbox):
    def write(self, *rows):
        path = self.home / "sample.jsonl"
        path.write_text("".join(json.dumps(r)+"\n" for r in rows))
        return summary(path)

    def example(self, outcome):
        return self.write({"ev": "request", "t": 100, "dry_run": False},
                          {"ev": "line", "batch": 1, "t": 101.5},
                          {"ev": "step", "verb": "click", "outcome": "carried", "t": 102},
                          {"ev": "line", "batch": 2, "t": 104},
                          {"ev": "end", "outcome": outcome, "t": 106.25})

    def test_L1_done(self):
        self.assertEqual(self.example("done"), dict(start_s=None, first_decision_s=1.5, first_input_s=None,
                         first_step_s=2.0, done_s=6.25, batches=2, carried=1, questions=0, asked_s=0))  # audit A10, B6

    def test_L2_error(self):
        self.assertEqual(self.example("error"), dict(start_s=None, first_decision_s=1.5, first_input_s=None,
                         first_step_s=2.0, done_s=None, batches=2, carried=1, questions=0, asked_s=0))  # audit A10, B6

    def test_L3_request_only(self):
        self.assertEqual(self.write({"ev": "request", "t": 100}),
                         dict(start_s=None, first_decision_s=None, first_input_s=None, first_step_s=None, done_s=None,
                              batches=0, carried=0, questions=0, asked_s=0))  # audit A10, B6

    def test_L4_first_carried(self):
        data = self.write({"ev": "request", "t": 100, "dry_run": False},
                          {"ev": "step", "verb": "wait", "outcome": "acknowledged", "t": 101},
                          {"ev": "step", "verb": "click", "outcome": "refused", "t": 102},
                          {"ev": "step", "verb": "click", "outcome": "carried", "t": 103})
        self.assertEqual(data["first_step_s"], 3.0)
        self.assertIsNone(data["done_s"])

    def test_dry_first_action_and_sum(self):
        data = self.write({"ev": "request", "t": 100, "dry_run": True},
                          {"ev": "step", "verb": "note", "outcome": "acknowledged", "t": 101},
                          {"ev": "step", "verb": "click", "outcome": "acknowledged", "t": 102},
                          {"ev": "question", "n": 1, "t": 103}, {"ev": "answer", "seconds": 0.5, "t": 103.5},
                          {"ev": "question", "n": 2, "t": 104}, {"ev": "answer", "seconds": 1.25, "t": 105.25})
        self.assertEqual((data["first_step_s"], data["questions"], data["asked_s"]), (2, 2, 1.75))

    def test_immediate_flush_wall_time_and_mode(self):
        path = self.home / "events.jsonl"
        log = RunLog(path)
        if callable(getattr(log, "close", None)):
            self.addCleanup(log.close)
        self.assertEqual(Path(log.path), path)
        before = time.time()
        log.write("say", text="İstanbul")
        [line] = records(path)
        self.assertEqual((line["ev"], line["text"]), ("say", "İstanbul"))
        self.assertTrue(before <= line["t"] <= time.time())
        self.assertEqual(stat.S_IMODE(path.stat().st_mode), 0o600)

    def test_half_a_line_at_the_end_is_not_there_yet(self):
        """Another process reads the log while the run writes it, or after the run was killed in the middle of a line."""
        path, first = self.home / "half.jsonl", {"ev": "request", "text": "bir"}
        line = json.dumps({"ev": "say", "text": "yarın"}, ensure_ascii=False).encode()
        for half in (line[:line.index(b"yar")], line[:line.index("ı".encode()) + 1], line):
            with self.subTest(half=half):
                path.write_bytes(json.dumps(first).encode() + b"\n" + half)
                self.assertEqual(events(path), [first])


class LogRuns(Run):
    def test_L5_guard_order_and_batches(self):
        self.on_click(self.change_window)
        self.launch([BATCH, ['type "abc"']])
        self.finish()
        self.results(True, "stale_target", True)
        self.assertEqual(self.calls, CLICK+K(97)+K(98)+K(99))
        rows = records(self.path)
        times = [e["t"] for e in rows]
        self.assertTrue(all(type(t) in (float, int) for t in times))
        self.assertEqual(times, sorted(times))
        self.assertEqual(rows[0]["ev"], "request")
        self.assertEqual(rows[-1]["ev"], "end")
        self.assertLess(next(i for i,e in enumerate(rows) if e["ev"] == "session"),
                        next(i for i,e in enumerate(rows) if e["ev"] == "frame"))
        self.assertLess(next(i for i,e in enumerate(rows) if e["ev"] == "frame"),
                        next(i for i,e in enumerate(rows) if e["ev"] == "line"))
        self.assertEqual([e["ev"] for e in rows if e["ev"] in {"request","session","line","step","scene","end"}],
                         ["request","session","line","step","line","scene","step","line","step","end"])
        self.assertEqual([(e["batch"], e["line"], e["cmd_id"]) for e in self.events("line")],
                         [(1, "click 860 360", "c_000000000001"), (1, 'type "dxb-bench"', "c_000000000002"),
                          (2, 'type "abc"', "c_000000000003")])
        self.assertEqual([(e["verb"], e["outcome"]) for e in self.events("step")],
                         [("click", "carried"), ("type", "refused"), ("type", "carried")])
        self.refusal("front", "c_000000000002", self.commands()[1]["frame_seq"])
        self.assertEqual(rows[-1]["batches"], 2)  # audit B6: named for what it is

    def test_L6_answer_time(self):
        self.launch([["press del", "press a"]])
        self.question(2, "press del")
        self.assertIs(self.client.answer(True), True)
        self.finish()
        self.results(True, True)
        self.assertEqual(self.calls, K(0xFFFF)+K(97))
        self.answers("yes")
        data = summary(self.path)
        self.assertEqual(data["questions"], 1)
        self.assertGreater(data["asked_s"], 0)
        self.assertEqual(data["asked_s"], self.events("answer")[0]["seconds"])
        end = self.events("end")[0]
        self.assertEqual((end["questions"], end["asked_s"]), (1, data["asked_s"]))

    def test_L7_no_token(self):
        self.launch([['done "x"']])
        self.finish(message="x")
        self.assertNotIn(TOKEN, self.path.read_text())
        self.assertNotIn(TOKEN, json.dumps(self.out))
