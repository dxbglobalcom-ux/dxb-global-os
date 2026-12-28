"""Stage 2 only. Exercise the local Media Studio handoff through its public interface."""
import hashlib
import json
import unittest
from copy import deepcopy

from bench import build_handoff
from test_step1 import TODAY, OLD, LATER, QUOTE, shop, fact, source
from test_step1b import PRICE_10, reading

DUE = "2027-01-05"
PRODUCT = dict(field="product", scope="BC10", value="Compost")
PICKUP = dict(field="collection", scope="shop", value="Pickup only")
DIRECTION = dict(buyer="Balcony gardeners", purpose="Store visits",
                 proof_moment=dict(text="Show the bag", fact_id="P"),
                 next_action=dict(text="Check the price in store", fact_id="F1"))

class Handoff(unittest.TestCase):
    def setUp(self):
        self.data = shop()
        self.data["job"]["required"].append(dict(field="collection", scope="shop"))
        self.data["sources"].append(source("N", "Open Monday."))
        self.data["facts"] += [
            fact("K", quote="Pickup only.", valid_to=DUE, **PICKUP),
            fact("P", **PRODUCT), fact("X", field="offer", value="Free delivery"),
            fact("H", "N", "Open Monday", "Monday", field="hours", scope="shop", valid_to=TODAY)]
        self.confirmed = [PRICE_10, PRODUCT, PICKUP, dict(field="hours", scope="shop", value="Monday")]
        self.choice = dict(client_id="alder", job_id="J1", on=TODAY, claims=["P", "F1"],
                           delivery=dict(due=DUE), **deepcopy(DIRECTION))
        self.refresh()

    def refresh(self):
        self.reader = reading(self.data, self.confirmed)
        self.choice["evidence_id"] = self.reader["evidence_id"]

    def call(self, choice):
        args = self.data, choice, self.reader
        before = deepcopy(args)
        try:
            return build_handoff(*args)
        finally:
            self.assertEqual(args, before)

    def reject(self, *errors, **changes):
        self.assertEqual(self.call(self.choice | changes), dict(status="rejected", errors=list(errors)))

    def test_exact_record_chosen_order_required_limit_and_inclusive_dates(self):
        price, pickup, product = self.data["facts"][:3]
        price["valid_to"] = DUE
        self.refresh()
        for delivery in (dict(due=DUE), dict(due=TODAY, format="9:16", seconds=1,
                                              language="de", captions=False)):
            with self.subTest(delivery=delivery):
                expected = dict(status="ready", client_id="alder", job_id="J1", as_of=TODAY,
                                evidence_id=self.reader["evidence_id"], claims=[product, price],
                                must_respect=[pickup], direction=DIRECTION, delivery=delivery)
                raw = json.dumps(expected, sort_keys=True, separators=(",", ":"), ensure_ascii=False)
                expected["handoff_id"] = "sha256:" + hashlib.sha256(raw.encode()).hexdigest()
                self.assertEqual(self.call(dict(self.choice, delivery=delivery.copy())), expected)

    def test_changed_source_invalidates_each_old_reference(self):
        old = self.reader
        self.data["sources"][0]["text"] += " Closed Sundays."
        self.reject("stale_evidence")
        self.reader = reading(self.data, self.confirmed)
        self.reject("stale_evidence")
        self.choice["evidence_id"] = self.reader["evidence_id"]
        self.reader = old
        self.reject("stale_evidence")

    def test_cross_sell_price_present_but_disputed(self):
        text = QUOTE + ". Compost 25 L costs €12.90."
        self.data["sources"][0]["text"] = text + " Pickup only."
        self.data["facts"][0].update(quote=text, value="€12.90")
        self.refresh()
        self.reject("meaning_mismatch")

    def test_old_order_or_wrong_client(self):
        for change in (dict(job_id="J2"), dict(client_id="birch")):
            self.reject("identity_mismatch", **change)
            self.reader = dict(self.reader, **change)
            self.reject("identity_mismatch")
            self.refresh()
        self.reject("stale_evidence", on=LATER)
        self.data["job"]["job_id"] = "J2"
        self.reject("identity_mismatch", "stale_evidence")

    def test_unaccepted_claim_or_unchosen_reference(self):
        for extra in ("X", "missing"):
            self.reject("unsupported_claim", claims=["P", "F1", extra])
        for key in ("proof_moment", "next_action"):
            self.reject("unsupported_claim", **{key: dict(DIRECTION[key], fact_id="K")})

    def test_expiry_of_chosen_or_required_fact(self):
        for item in self.data["facts"][:2]:
            item["valid_to"] = LATER
            self.refresh()
            self.reject("expires_before_delivery")
            item["valid_to"] = DUE

    def test_blocked_evidence_and_mixed_orders_return_only_unique_errors(self):
        self.data["job"]["required"].append(dict(field="stock", scope="BC10"))
        self.refresh()
        self.reject("not_ready")
        self.reader.update(job_id="J2", confirmed=[])
        self.choice.update(client_id="birch", on=LATER, claims=["X"])
        self.reject("identity_mismatch", "meaning_mismatch", "not_ready",
                    "stale_evidence", "unsupported_claim")

    def malformed(self, choice):
        with self.subTest(choice=choice), self.assertRaisesRegex(ValueError, "^malformed:"):
            self.call(choice)

    def test_missing_and_extra_keys(self):
        for section in (None, "delivery", "proof_moment", "next_action"):
            target = self.choice if section is None else self.choice[section]
            variants = [{k: v for k, v in target.items() if k != key} for key in target]
            variants.append(dict(target, approval="Best in town"))
            for variant in variants:
                self.malformed(variant if section is None else self.choice | {section: variant})

    def test_invalid_values(self):
        for key, value in (("claims", []), ("claims", ["P", "F1", "P"]), ("claims", "F1"),
                           ("on", "2026-02-29"), ("buyer", ""), ("purpose", None),
                           ("job_id", " "), ("proof_moment", None), ("delivery", [])):
            self.malformed(self.choice | {key: value})
        for key, value in (("due", OLD), ("due", "2027-02-29"), ("format", " "),
                           ("language", ""), ("seconds", 0), ("seconds", True),
                           ("seconds", 1.5), ("captions", 1)):
            self.malformed(dict(self.choice, delivery={"due": DUE, key: value}))
