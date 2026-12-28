import hashlib
import json
import unittest
from copy import deepcopy

import bench
import test_step1 as step1
from test_step1 import LATER, PRICE, QUOTE, TODAY, fact, shop, source

PRICE_10 = dict(PRICE, value="€6.90")
DISAGREE = "meaning_mismatch"


def reading(data, confirmed):
    raw = json.dumps(data, sort_keys=True, separators=(",", ":"), ensure_ascii=False)
    return dict(client_id="alder", job_id="J1", confirmed=deepcopy(confirmed),
                evidence_id="sha256:" + hashlib.sha256(raw.encode()).hexdigest())


class Refinements(unittest.TestCase):
    check = step1.SourceCheck.check

    def test_required_cannot_be_empty(self):
        data = shop()
        data["job"]["required"] = []
        step1.SourceCheck().assert_malformed(data)

    def test_supplementary_note_on_regular_fact(self):
        data = shop()
        data["sources"] += [source("N", QUOTE, date=TODAY, kind="note"),
                            source("B", QUOTE, "birch", kind="note"),
                            source("T", QUOTE, date=LATER, kind="note")]
        data["facts"][0]["support"] = dict(source_id="N", quote=QUOTE)
        self.check(data, ["F1"])
        bad = "invalid_support"
        for sid, quote, changes, reason in [
            ("B", QUOTE, {}, bad), ("T", QUOTE, {}, bad),
            ("S1", QUOTE, {}, bad), ("missing", QUOTE, {}, bad),
            ("N", "10 L for €6.90", {}, bad), ("N", "costs €6.90", {}, bad),
            ("N", "Compost 10 L", {}, bad),
            ("N", "10 L costs €6.90", dict(value=["€6.90", "Compost"]), bad),
            ("B", QUOTE, dict(limits=["Delivery only"]), "limit_not_found"),
            ("B", QUOTE, dict(kind="promotion"), bad), ("B", QUOTE, dict(kind="review"), bad),
            ("B", QUOTE, dict(kind="promise"), "unsupported_promise"),
        ]:
            with self.subTest(sid=sid, quote=quote, changes=changes):
                data["facts"] = [fact("F1", support=dict(source_id=sid, quote=quote), **changes)]
                self.check(data, rejected=[("F1", reason)], missing=[PRICE])

    def compare(self, data, review, *errors):
        before = deepcopy((data, review))
        result = bench.compare_reading(data, review)
        self.assertEqual((data, review), before)
        self.assertEqual(result, dict(status="blocked" if errors else "ready", errors=list(errors)))

    def test_other_capacity_on_same_page_passes_only_literal_check(self):
        data = shop()
        text = QUOTE + ". Compost 25 L costs €12.90."
        data["sources"][0]["text"] = text
        data["facts"] = [fact("F1", quote=text, value="€12.90")]
        self.check(data, ["F1"])
        self.compare(data, reading(data, [PRICE_10]), DISAGREE)

    def test_exact_agreement_includes_optional_values_once(self):
        data = shop()
        data["sources"].append(source("N", "Open Monday and Friday."))
        extras = dict(field="days", scope="shop", value=["Monday", "Friday"])
        data["facts"] += [fact("F2"), fact("F3", "N", "Open Monday and Friday", **extras),
                          fact("F4", field="delivery", value="Free")]
        self.compare(data, reading(data, [dict(extras, value=["Friday", "Monday", "Monday"]), PRICE_10]))
        conflict = dict(PRICE_10, value="€7.50")
        for items in ([], [PRICE_10], [PRICE_10, dict(extras, value=["Monday"])],
                      [PRICE_10, extras, conflict], [conflict, PRICE_10, extras],
                      [PRICE_10, extras, dict(field="delivery", scope="BC10", value="Free")],
                      [PRICE_10, dict(extras, scope="BC10")], [PRICE_10, dict(extras, field="hours")]):
            with self.subTest(items=items):
                self.compare(data, reading(data, items), DISAGREE)

    def test_identity_freshness_and_combined_failures(self):
        data = shop()
        review = reading(data, [PRICE_10])
        self.compare(data, review)
        self.compare(data, dict(review, client_id="birch"), "identity_mismatch")
        self.compare(data, dict(review, job_id="J2"), "identity_mismatch")
        data["sources"][0]["text"] += " Closed Sundays."
        self.compare(data, review, "stale_evidence")
        data["facts"] = []
        self.compare(data, reading(data, []), "not_ready")
        self.compare(data, dict(review, client_id="birch", job_id="J2"),
                     "identity_mismatch", DISAGREE, "not_ready", "stale_evidence")
