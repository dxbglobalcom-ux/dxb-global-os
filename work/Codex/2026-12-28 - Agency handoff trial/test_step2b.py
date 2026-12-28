"""Stage 2b only. Compare the editorial check with the exact local handoff."""
import hashlib
import json
import unittest
from copy import deepcopy

from bench import studio_packet
import test_step2 as step2

class StudioPacket(unittest.TestCase):
    def setUp(self):
        fixture = step2.Handoff()
        fixture.setUp()
        self.data, self.choice, self.reader = fixture.data, fixture.choice, fixture.reader
        price, pickup, product = fixture.data["facts"][:3]
        self.packet = dict(status="ready", client_id="alder", job_id="J1", as_of=step2.TODAY,
                           evidence_id=fixture.reader["evidence_id"], claims=[product, price],
                           must_respect=[pickup], direction=step2.DIRECTION, delivery=dict(due=step2.DUE))
        raw = json.dumps(self.packet, sort_keys=True, separators=(",", ":"), ensure_ascii=False)
        ref = self.packet["handoff_id"] = "sha256:" + hashlib.sha256(raw.encode()).hexdigest()
        self.check = dict(client_id="alder", job_id="J1", handoff_id=ref, discrepancies=[])

    def call(self, check):
        args = deepcopy((self.data, self.choice, self.reader, check))
        try:
            return studio_packet(*args)
        finally:
            self.assertEqual(args, (self.data, self.choice, self.reader, check))

    def reject(self, *errors, **changes):
        self.assertEqual(self.call(self.check | changes), dict(status="rejected", errors=list(errors)))

    def test_exact_packet_with_and_without_discrepancies(self):
        self.assertEqual(self.call(self.check), self.packet | {"stage": "editorially_checked"})
        self.reject("editorial_conflict", discrepancies=["Pickup limit missing", "Wrong price tag"])

    def test_changed_prose_invalidates_old_reference(self):
        self.choice["next_action"]["text"] = "Claim free delivery today"
        self.reject("stale_handoff")

    def test_identity_and_combined_errors(self):
        self.reject("identity_mismatch", client_id="birch")
        self.reject("identity_mismatch", job_id="J2")
        self.reject("editorial_conflict", "identity_mismatch", "stale_handoff", client_id="birch",
                    job_id="J2", handoff_id="sha256:" + "0" * 64, discrepancies=["Wrong offer"])

    def test_prior_rejection_passes_through(self):
        self.reader["confirmed"] = []
        self.choice["claims"].append("X")
        self.reject("meaning_mismatch", "unsupported_claim", job_id="J2", discrepancies=["Wrong order"])

    def test_malformed_checks(self):
        bad = [None, [], dict(self.check, approval=True)]
        for key in self.check:
            bad.append({k: v for k, v in self.check.items() if k != key})
            values = (None, "issue", {}, [""], ["issue", " "], [1]) if key == "discrepancies" else (None, 1, "", " ")
            bad.extend(self.check | {key: value} for value in values)
        for check in bad:
            with self.subTest(check=check), self.assertRaisesRegex(ValueError, "^malformed:"):
                self.call(check)
