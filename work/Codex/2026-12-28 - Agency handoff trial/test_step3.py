"""Stage 3 of the local agency rehearsal."""
from copy import deepcopy
import unittest

from bench import bind_correction, route_comments


JOB = dict(client_id="alder", job_id="J1")
ORDER = dict(**JOB, handoff_id="sha256:" + "1" * 64)
OTHER = dict(client_id="birch", job_id="J2", handoff_id="sha256:" + "2" * 64)
A, B = "a" * 64, "b" * 64


def note(key="N1", start=50, end=74, **changes):
    return dict(**JOB, comment_id=key, cut_id="C1", cut_sha256=A, author="Editor",
                text="Hold the price longer", start_frame=start, end_frame=end) | changes


def retained_note(raw, batch_id):
    return dict(raw, batch_id=batch_id, handoff_id=ORDER["handoff_id"])


def review(*accepted, current="C1", batch_id="B1", rounds=None):
    cuts = [dict(cut_id="C1", sha256=A, frame_count=100, fps=[25, 1]),
            dict(cut_id="C2", sha256=B, frame_count=120, fps=[30000, 1001])]
    return dict(**ORDER, current_cut_id=current, cuts=cuts,
                seen={n["comment_id"]: retained_note(n, batch_id) for n in accepted},
                revisions=rounds if rounds is not None else ([["C1", batch_id]] if accepted else []))


def batch(*notes, key="B1"):
    return dict(**ORDER, batch_id=key, comments=list(notes))


def item(key="N1", before=(50, 74), after=(50, 119)):
    return dict(comment_id=key, before=list(before), after=list(after))


def fix(*items):
    return dict(**ORDER, from_cut_id="C1", to_cut_id="C2", items=list(items))


class ReviewTests(unittest.TestCase):
    def call(self, function, manifest, request):
        args = deepcopy((manifest, request))
        try:
            return function(*args)
        finally:
            self.assertEqual(args, (manifest, request))

    def route(self, manifest, request, accepted, aside, expected):
        rows = [n | dict(batch_id=request["batch_id"], handoff_id=ORDER["handoff_id"],
                         fps=[25, 1] if n["cut_id"] == "C1" else [30000, 1001], kind=kind)
                for n, kind in accepted]
        result = self.call(route_comments, manifest, request)
        self.assertEqual(result, dict(rows=rows, revision_count=len(expected["revisions"]),
                                      review=expected, set_aside=[
                                          dict(comment_id=k, reason=r) for k, r in aside]))
        return result["review"]

    def test_rounds_replay_and_same_frame_across_versions(self):
        a, b = note("Z", 0, None), note("G", None, None)
        c, d = note(), note("D", 0, None, text="Check contrast")
        request = batch(a, b, c, d, a, c | {"author": "Producer"})
        first = review(a, b, c, d)
        state = self.route(review(), request,
                           [(a, "frame"), (b, "general"), (c, "range"), (d, "frame")],
                           [("Z", "duplicate"), ("N1", "changed_content")], first)
        state = self.route(state, batch(a, b, c, d), [],
                           [(k, "duplicate") for k in ("Z", "G", "N1", "D")], first)
        e = note("E", 99, None)
        state = self.route(state, batch(e), [(e, "frame")], [], review(a, b, c, d, e))
        state["current_cut_id"] = "C2"
        f = note("F", 0, None, cut_id="C2", cut_sha256=B)
        second = review(a, b, c, d, e, f, current="C2", rounds=[["C1", "B1"], ["C2", "B1"]])
        state = self.route(state, batch(a, note("old", 0, None), f), [(f, "frame")],
                           [("Z", "duplicate"), ("old", "stale_cut")], second)
        g = note("H", 118, 119, cut_id="C2", cut_sha256=B)
        third = deepcopy(second)
        third["seen"]["H"] = retained_note(g, "B2")
        third["revisions"].append(["C2", "B2"])
        self.route(state, batch(g, key="B2"), [(g, "range")], [], third)

    def test_replay_in_another_batch_keeps_first_batch_and_round_count(self):
        original, fresh = note(), note("N2")
        first = review(original)
        state = self.route(first, batch(original, key="B2"), [], [("N1", "duplicate")], first)
        second = deepcopy(first)
        second["seen"]["N2"] = retained_note(fresh, "B2")
        second["revisions"].append(["C1", "B2"])
        self.route(state, batch(original, fresh, key="B2"), [(fresh, "range")],
                   [("N1", "duplicate")], second)

    def test_routing_priority_and_no_round_for_rejections(self):
        state = review(note())
        for field, value in OTHER.items():
            with self.subTest(field=field):
                self.route(state, batch(note(cut_id="?"), note("X"), key="B2") | {field: value},
                           [], [("N1", "identity_mismatch"), ("X", "identity_mismatch")], state)
        notes = [note(client_id="birch", cut_id="?"), note(job_id="J2"), note(cut_id="?"),
                 note(text="Replace the price"), note(start=49), note(cut_sha256=B),
                 note("old", -1, None, cut_id="C2", cut_sha256=B), note("bad", cut_sha256=B)]
        reasons = [("N1", "identity_mismatch")] * 2 + [("N1", "unknown_cut")] + [
            ("N1", "changed_content")] * 3 + [("old", "stale_cut"), ("bad", "stale_cut")]
        self.route(state, batch(*notes, key="B2"), [], reasons, state)

    def test_bad_frames_do_not_reserve_an_id(self):
        invalid = [note("X", a, b) for a, b in
                   [(-1, None), (100, None), (99, 100), (5, 4), (None, 0)]]
        good = note("X", 0, 99)
        self.route(review(), batch(*invalid, good), [(good, "range")],
                   [("X", "out_of_bounds")] * 5, review(good))

    def test_bind_in_order_with_inclusive_limits(self):
        state = review(note(), note("Z", None, None), note("F", 99, None))
        request = fix(item("Z", (0, 0), (2, 2)), item(), item("F", (90, 99), (0, 119)))
        checks = [dict(comment_id=k, before=dict(cut_id="C1", sha256=A, frames=x),
                       after=dict(cut_id="C2", sha256=B, frames=y))
                  for k, x, y in [("Z", [0, 0], [2, 2]), ("N1", [50, 74], [50, 119]),
                                  ("F", [90, 99], [0, 119])]]
        self.assertEqual(self.call(bind_correction, state, request),
                         dict(status="bound", **ORDER, checks=checks))

    def reject(self, state, request, *codes):
        with self.subTest(request=request, codes=codes):
            self.assertEqual(self.call(bind_correction, state, request),
                             dict(status="rejected", errors=list(codes)))

    def test_binding_identity_and_cut_history(self):
        state, request = review(note()), fix(item())
        for field, value in OTHER.items():
            self.reject(state, request | {field: value}, "identity_mismatch")
        self.reject(state | {"current_cut_id": "C2"}, request, "stale_cut")
        state["cuts"][1]["sha256"] = A
        self.reject(state, request, "unchanged_cut")
        self.reject(review(note()), fix(item(after=(0, 99))) | {"to_cut_id": "C1"},
                    "not_newer", "unchanged_cut")
        newer = note(cut_id="C2", cut_sha256=B)
        state = review(newer, current="C2", batch_id="B2", rounds=[["C2", "B2"]])
        self.reject(state, fix(item(after=(0, 99))) | {"from_cut_id": "C2", "to_cut_id": "C1"},
                    "not_newer")
        self.reject(review(note(), current="C2"),
                    fix(item()) | {"from_cut_id": "C2", "to_cut_id": "C2"},
                    "not_newer", "unchanged_cut", "wrong_cut")

    def test_binding_bounds_coverage_and_partial_information(self):
        state = review(note(), note("F", 0, None))
        for span in [(51, 74), (50, 73)]:
            self.reject(state, fix(item(before=span)), "range_misses_comment")
        self.reject(state, fix(item("F", (1, 2))), "range_misses_comment")
        for span in [(-1, 20), (75, 74), (80, 100)]:
            self.reject(state, fix(item(before=span)), "out_of_bounds")
        for span in [(-1, 119), (119, 118), (0, 120)]:
            self.reject(state, fix(item(after=span)), "out_of_bounds")
        self.reject(state, fix(item("?")), "unknown_comment")
        self.reject(state, fix(item()) | {"to_cut_id": "?"}, "unknown_cut")
        self.reject(state, fix(item(after=(0, 120))) | {"from_cut_id": "?"},
                    "out_of_bounds", "unknown_cut")
        self.reject(state, fix(item(before=(0, 100))) | {"to_cut_id": "?"},
                    "out_of_bounds", "unknown_cut")
        self.reject(state, fix(item("?", after=(0, 120)), item("F", (1, 2)), item(before=(0, 1)))
                    | OTHER, "identity_mismatch", "out_of_bounds", "range_misses_comment", "unknown_comment")

    def malformed(self, function, state, request):
        with self.subTest(function=function.__name__, state=state, request=request):
            with self.assertRaisesRegex(ValueError, "^malformed:"):
                self.call(function, state, request)

    def test_manifest_validation_for_both_calls(self):
        state = review(note())
        retained = state["seen"]["N1"]
        first, second = state["cuts"]
        invalid = [dict(current_cut_id="?"), dict(cuts=[first, first]), dict(extra=True),
                   dict(seen={"wrong": retained}), dict(seen=[])]
        invalid += [dict(cuts=[first | {field: value}, second])
                    for field, values in [("frame_count", [0, -1, True, 1.5]),
                                          ("fps", [[0, 1], [25, 0], [-1, 1], [25], [25, True], [25.0, 1]])]
                    for value in values]
        invalid += [dict(seen={"N1": retained | change}) for change in
                    [dict(client_id="birch"), dict(job_id="J2"), dict(cut_id="?"),
                     dict(cut_sha256=B), dict(end_frame=100), dict(start_frame=None)]]
        for change in invalid:
            for function, request in [(route_comments, batch(note("X"))), (bind_correction, fix(item()))]:
                self.malformed(function, state | change, request)

    def test_populated_review_cannot_move_to_another_handoff(self):
        original = note()
        state = self.route(review(), batch(original), [(original, "range")], [], review(original))
        copied = deepcopy(state)
        new_id = OTHER["handoff_id"]
        copied["handoff_id"] = new_id
        self.assertEqual(copied["seen"]["N1"]["handoff_id"], ORDER["handoff_id"])
        self.malformed(route_comments, copied, dict(batch(original, note("X"), key="B2"),
                                                    handoff_id=new_id))
        self.malformed(bind_correction, copied, dict(fix(item()), handoff_id=new_id))

    def test_damaged_rounds_for_both_calls(self):
        state = review(note())
        invalid = {
            "missing": dict(revisions=[]),
            "orphan": dict(revisions=[["C1", "B1"], ["C1", "B2"]]),
            "substituted same-cut batch": dict(revisions=[["C1", "B2"]]),
            "repeated": dict(revisions=[["C1", "B1"], ["C1", "B1"]]),
            "missing seen batch_id": dict(seen={"N1": note(handoff_id=ORDER["handoff_id"])}),
            "missing seen handoff_id": dict(seen={"N1": note(batch_id="B1")}),
            "missing both retained ids": dict(seen={"N1": note()}),
        }
        for case, change in invalid.items():
            with self.subTest(case=case):
                self.malformed(route_comments, state | change, batch(note("X")))
                self.malformed(bind_correction, state | change, fix(item()))

    def test_request_validation(self):
        for function, request in [(route_comments, batch(note())), (bind_correction, fix(item()))]:
            for key in request:
                missing = request.copy()
                del missing[key]
                self.malformed(function, review(note()), missing)
            for change in [dict(handoff_id=None), dict(job_id="  "), dict(extra=1)]:
                self.malformed(function, review(note()), request | change)
        unsigned = note()
        del unsigned["cut_sha256"]
        for bad in [unsigned, note(" "), note(start=True), note(end=74.0), note(start="50"),
                    note(text=""), note(extra=True), note(batch_id="B1"),
                    note(handoff_id=ORDER["handoff_id"])]:
            self.malformed(route_comments, review(), batch(bad))
        for items in [[], [item(), item()], [item() | {"extra": 0}]]:
            self.malformed(bind_correction, review(note()), fix(*items))
        for field in ("before", "after"):
            for bad in [None, [], [50], [50, 74, 99], [50, None], [True, 74], [50, 74.0], ["50", 74]]:
                self.malformed(bind_correction, review(note()), fix(item() | {field: bad}))
