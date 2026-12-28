"""Client instructions in the local handoff and editorial packet."""
import hashlib
import json
import unittest
from copy import deepcopy

from bench import build_handoff, check_sources, studio_packet
from test_step1b import reading
import test_step2 as step2


class Placement(unittest.TestCase):
    def setUp(self):
        fixture = step2.Handoff()
        fixture.setUp()
        self.data, self.choice = fixture.data, fixture.choice
        self.confirmed = fixture.confirmed
        self.pickup = dict(field="collection", scope="shop", source_id="order",
                           quote="Show ‘Pickup only’ on the last frame.")
        self.price = dict(field="price", scope="BC10", source_id="order",
                          quote="Show the 10 L price beside the bag.")
        text = self.pickup["quote"] + " " + self.price["quote"]
        self.data["sources"].append(step2.source("order", text, date=step2.TODAY, kind="note"))
        self.check = dict(client_id="alder", job_id="J1", handoff_id="sha256:" + "0" * 64,
                          discrepancies=[])

    def inputs(self, data):
        reader = reading(data, self.confirmed)
        return data, dict(self.choice, evidence_id=reader["evidence_id"]), reader

    def call(self, function, *args):
        before = deepcopy(args)
        try:
            return function(*args)
        finally:
            self.assertEqual(args, before)

    def test_required_limit_and_claim_reach_studio_in_order_before_hashing(self):
        old_args = self.inputs(self.data)
        old = self.call(build_handoff, *old_args)
        self.assertEqual(old["status"], "ready")
        self.assertEqual(old["delivery"], self.choice["delivery"])
        old_check = dict(self.check, handoff_id=old["handoff_id"])
        self.assertEqual(self.call(studio_packet, *old_args, old_check),
                         dict(old, stage="editorially_checked"))

        data = deepcopy(self.data)
        data["job"]["on_screen"] = [self.pickup, self.price]
        args = self.inputs(data)
        self.assertNotEqual(args[2]["evidence_id"], old_args[2]["evidence_id"])
        expected = dict(old, evidence_id=args[2]["evidence_id"],
                        delivery=dict(old["delivery"], on_screen=[self.pickup, self.price]))
        del expected["handoff_id"]
        raw = json.dumps(expected, sort_keys=True, separators=(",", ":"), ensure_ascii=False)
        expected["handoff_id"] = "sha256:" + hashlib.sha256(raw.encode()).hexdigest()
        candidate = self.call(build_handoff, *args)
        self.assertEqual(candidate, expected)
        self.assertNotEqual(candidate["handoff_id"], old["handoff_id"])
        check = dict(self.check, handoff_id=expected["handoff_id"])
        self.assertEqual(self.call(studio_packet, *args, check),
                         dict(expected, stage="editorially_checked"))
        self.assertEqual(self.call(studio_packet, *args, old_check),
                         dict(status="rejected", errors=["stale_handoff"]))

    def test_only_the_reader_predates_the_instruction(self):
        old_reader = reading(self.data, self.confirmed)
        self.data["job"]["on_screen"] = [self.pickup]
        data, choice, reader = self.inputs(self.data)
        current = self.call(build_handoff, data, choice, reader)
        check = dict(self.check, handoff_id=current["handoff_id"])
        rejected = dict(status="rejected", errors=["stale_evidence"])
        self.assertEqual(self.call(build_handoff, data, choice, old_reader), rejected)
        self.assertEqual(self.call(studio_packet, data, choice, old_reader, check), rejected)

    def test_choice_cannot_supply_or_override_instructions(self):
        for supplied in (False, True):
            if supplied:
                self.data["job"]["on_screen"] = [self.pickup]
            data, choice, reader = self.inputs(self.data)
            choice["delivery"] = dict(choice["delivery"], on_screen=[self.price])
            for fn, extra in ((build_handoff, ()), (studio_packet, (self.check,))):
                with self.subTest(order_has_instruction=supplied, function=fn.__name__):
                    with self.assertRaisesRegex(ValueError, "^malformed:"):
                        self.call(fn, data, choice, reader, *extra)

    def test_malformed_instructions(self):
        p = self.pickup
        cases = {
            "foreign client": ([p], dict(client_id="birch")),
            "missing source": ([dict(p, source_id="absent")], {}),
            "unsourced quote": ([dict(p, quote="Show it throughout.")], {}),
            "optional fact": ([dict(p, field="hours")], {}),
            "wrong required scope": ([dict(p, scope="BC10")], {}),
            "page": ([p], dict(kind="page")),
            "review": ([p], dict(kind="review")),
            "future": ([p], dict(captured_on=step2.LATER)),
            "duplicate": ([p, p.copy()], {}),
            "same pair different quote": ([p, dict(p, quote=self.price["quote"])], {}),
            "empty": ([], {}),
            "not a list": (p, {}),
            "blank quote": ([dict(p, quote=" ")], {}),
            "extra key": ([dict(p, extra=True)], {}),
        }
        for key in p:
            cases["missing " + key] = ([{k: v for k, v in p.items() if k != key}], {})
        for case, (instructions, change) in cases.items():
            data = deepcopy(self.data)
            data["sources"][-1].update(change)
            data["job"]["on_screen"] = instructions
            args = self.inputs(data)
            for fn, params in ((check_sources, (data,)), (build_handoff, args),
                               (studio_packet, (*args, self.check))):
                with self.subTest(case=case, function=fn.__name__):
                    with self.assertRaisesRegex(ValueError, "^malformed:"):
                        self.call(fn, *params)
