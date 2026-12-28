"""Stage 1 only: client evidence in, source decision out."""

import hashlib
import json
import unittest
from copy import deepcopy

from bench import check_sources


TODAY = "2026-12-28"
OLD = "2026-12-20"
LATER = "2026-12-29"
PRICE = {"field": "price", "scope": "BC10"}
QUOTE = "Compost 10 L costs €6.90"
NEW = "Compost 10 L costs €7.50"


def source(sid, text, client="alder", date=OLD, kind="page"):
    return dict(source_id=sid, client_id=client, captured_on=date, kind=kind, text=text)


def fact(fid, sid="S1", quote=QUOTE, value="€6.90", **changes):
    return dict(fact_id=fid, source_id=sid, quote=quote, value=value,
                field="price", scope="BC10", kind="fact", limits=[],
                valid_from=None, valid_to=None, support=None) | changes


def shop():
    return {
        "job": dict(client_id="alder", job_id="J1", as_of=TODAY,
                    scopes={"BC10": "10 L", "shop": None}, required=[PRICE.copy()]),
        "sources": [source("S1", QUOTE + ". Pickup only.")],
        "facts": [fact("F1", limits=["Pickup only."])],
        "corrections": [],
        "excluded_claims": [{"claim": "Best in town", "reason": "no proof"}],
    }


def correction(sid="S2", old="S1", quote=NEW, **changes):
    return dict(source_id=sid, supersedes=old, quote=quote, **PRICE) | changes


class SourceCheck(unittest.TestCase):
    def check(self, data, accepted=(), rejected=(), missing=(), bad=()):
        before = deepcopy(data)
        encoded = json.dumps(before, sort_keys=True, separators=(",", ":"),
                             ensure_ascii=False).encode("utf-8")
        facts = {f["fact_id"]: f for f in before["facts"]}
        expected = {
            "status": "blocked" if missing else "ready",
            "client_id": before["job"]["client_id"], "job_id": before["job"]["job_id"],
            "as_of": TODAY, "evidence_id": "sha256:" + hashlib.sha256(encoded).hexdigest(),
            "accepted": [facts[fid] for fid in accepted],
            "rejected": [dict(fact_id=fid, reason=reason) for fid, reason in rejected],
            "missing": list(missing), "bad_corrections": list(bad),
            "excluded_claims": before["excluded_claims"],
        }
        result = check_sources(data)
        self.assertEqual(data, before)
        self.assertEqual(result, expected)

    def test_ready_shop_inclusive_dates_and_optional_rejection(self):
        data = shop()
        data["facts"][0].update(kind="promotion", valid_from=TODAY, valid_to=TODAY)
        data["sources"].append(source("R", "Friendly staff.", date=TODAY, kind="review"))
        data["facts"] += [
            fact("R2", "R", "Friendly staff", "Friendly", kind="review",
                 field="experience", scope="shop"),
            fact("R1", "S1", "Pickup only.", "Pickup", kind="review",
                 field="experience", scope="shop"),
        ]
        self.check(data, ["F1", "R2"], [("R1", "unsupported_review")])

    def test_other_shop_and_larger_bag_cannot_supply_price(self):
        data = shop()
        other = "Compost 25 L costs €6.90"
        data["sources"] += [source("B", QUOTE, "birch"), source("A", other)]
        data["facts"] = [fact("B", "B"), fact("A", "A", other, scope="BC25"),
                         fact("C", "A", other), fact("D", quote="costs €6.90")]
        self.check(data, rejected=[("B", "foreign_client"), ("A", "foreign_scope"),
                                   ("C", "scope_unproven"), ("D", "scope_unproven")],
                   missing=[PRICE])

    def test_service_missing_area_and_expired_offer(self):
        data = shop()
        area = {"field": "area", "scope": "repair"}
        offer = {"field": "discount", "scope": "repair"}
        data["job"] = dict(client_id="cedar", job_id="J3", as_of=TODAY,
                           scopes={"repair": None, "delivery": None},
                           required=[area, {"field": "work", "scope": "repair"}, offer])
        data["sources"] = [source("N", "Bike repair. Delivery in Köln. Save 15%.",
                                  "cedar", kind="note")]
        data["facts"] = [
            fact("W", "N", "Bike repair", "repair", field="work", scope="repair"),
            fact("A", "N", "Delivery in Köln", "Köln", field="area", scope="delivery"),
            fact("O", "N", "Save 15%", "15%", kind="promotion", valid_to=OLD, **offer),
        ]
        self.check(data, ["W", "A"], [("O", "expired")], [area, offer])

    def test_first_rejection_wins_before_conflict(self):
        data = shop()
        data["sources"] += [source("B", QUOTE, "birch", LATER),
                            source("T", QUOTE, date=LATER)]
        data["facts"] += [
            fact("u", "absent", scope="other"),
            fact("b", "B", scope="other"),
            fact("s", "T", scope="other"),
            fact("t", "T", "Missing"),
            fact("q", quote="Missing"),
            fact("m", quote="Compost", value="€9"),
            fact("v", value="€9", limits=["Free pickup"]),
            fact("l", limits=["Pickup only.", "Free pickup"], kind="promise"),
            fact("p", kind="promise", valid_to=OLD),
            fact("d", kind="promotion", valid_from=LATER),
            fact("r", kind="review", valid_to=OLD),
            fact("n", valid_from=LATER),
            fact("e", value="Compost", valid_to=OLD),
        ]
        self.check(data, ["F1"], [
            ("u", "unknown_source"), ("b", "foreign_client"), ("s", "foreign_scope"),
            ("t", "future_source"), ("q", "quote_not_found"), ("m", "scope_unproven"),
            ("v", "value_not_in_quote"), ("l", "limit_not_found"),
            ("p", "unsupported_promise"), ("d", "undated_promotion"),
            ("r", "unsupported_review"), ("n", "not_yet_valid"), ("e", "expired"),
        ])

    def test_match_boundaries(self):
        for text, value, reason in [
            ("Compost 110 L", "Compost", "scope_unproven"),
            ("Compost 10 Litres", "Compost", "scope_unproven"),
            ("Compost 10 l", "Compost", "scope_unproven"),
            (QUOTE, "compost", "value_not_in_quote"),
            (QUOTE, "6", "value_not_in_quote"),
            (QUOTE, "90", "value_not_in_quote"),
            ("10 L pour 6,90", "6", "value_not_in_quote"),
            ("10 L pour 6,90", "90", "value_not_in_quote"),
            ("10 L pack2", "pack", "value_not_in_quote"),
            ("10 L A2", "2", "value_not_in_quote"),
        ]:
            with self.subTest(text=text, value=value):
                data = shop()
                data["sources"] = [source("S1", text)]
                data["facts"] = [fact("F", quote=text, value=value)]
                self.check(data, rejected=[("F", reason)], missing=[PRICE])

    def test_quote_and_limit_must_also_match_at_boundaries(self):
        data = shop()
        data["sources"][0]["text"] = "Bio" + QUOTE + ". PrePickup only."
        data["facts"] = [fact("Q"), fact("L", quote="10 L costs €6.90",
                                         limits=["Pickup only."])]
        self.check(data, rejected=[("Q", "quote_not_found"), ("L", "limit_not_found")],
                   missing=[PRICE])

    def test_promise_needs_independent_proof_of_scope_and_every_value(self):
        text = "10 L includes delivery and setup"
        data = shop()
        data["sources"] = [source("S1", text), source("N", text, date=TODAY, kind="note"),
                           source("B", text, "birch"), source("T", text, date=LATER)]
        for sid, quote in [("S1", text), ("missing", text), ("B", text), ("T", text),
                           ("N", "10 L with delivery and setup"), ("N", "delivery and setup"),
                           ("N", "10 L includes delivery"), ("N", text)]:
            with self.subTest(sid=sid, quote=quote):
                data["facts"] = [fact("P", quote=text, value=["delivery", "setup"],
                                      kind="promise", field="extras",
                                      support={"source_id": sid, "quote": quote})]
                extras = {"field": "extras", "scope": "BC10"}
                data["job"]["required"] = [extras]
                if (sid, quote) == ("N", text):
                    self.check(data, ["P"])
                else:
                    self.check(data, rejected=[("P", "unsupported_promise")], missing=[extras])

    def test_list_values_are_sets_but_every_item_needs_evidence(self):
        data = shop()
        data["facts"] = [fact("Z", value=["Compost", "€6.90"]),
                         fact("A", value=["€6.90", "Compost", "Compost"]),
                         fact("X", value=["Compost", "peat"])]
        self.check(data, ["Z", "A"], [("X", "value_not_in_quote")])
        data["facts"].append(fact("D", value=["Compost"]))
        self.check(data, rejected=[("Z", "conflict"), ("A", "conflict"),
                                   ("X", "value_not_in_quote"), ("D", "conflict")],
                   missing=[PRICE])

    def test_conflict_then_targeted_correction(self):
        data = shop()
        data["sources"].append(source("S2", NEW, date=TODAY))
        data["facts"] += [fact("F2", "S2", NEW, "€7.50"),
                          fact("F3", field="product", value="Compost"),
                          fact("F4", scope="shop")]
        self.check(data, ["F3", "F4"], [("F1", "conflict"), ("F2", "conflict")], [PRICE])
        data["corrections"] = [correction()]
        data["facts"].append(fact("F5", quote="Wrong copy"))
        self.check(data, ["F2", "F3", "F4"], [("F1", "superseded"), ("F5", "superseded")])

    def test_invalid_corrections_are_indexed_and_ignored(self):
        data = shop()
        data["sources"] += [source("S2", NEW), source("B", NEW, "birch"),
                            source("T", NEW, date=LATER), source("E", NEW, date="2026-12-19")]
        data["corrections"] = [
            correction("missing"), correction(old="missing"), correction("B"),
            correction(old="B"), correction("T"), correction("E"),
            correction("S1", quote=QUOTE), correction(quote=QUOTE),
            correction(field="product"),  # valid, but leaves the price alone
            correction(quote="costs €7.50"),
        ]
        self.check(data, ["F1"], bad=[0, 1, 2, 3, 4, 5, 6, 7, 9])

    def test_entire_same_day_cycle_ignored_only_for_its_field_and_scope(self):
        data = shop()
        data["sources"] += [source("S2", NEW), source("S3", QUOTE)]
        data["facts"].append(fact("P", field="product", value="Compost"))
        data["corrections"] = [correction(), correction("S3", "S2", QUOTE),
                               correction("S1", "S3", QUOTE), correction(field="product")]
        self.check(data, ["F1"], [("P", "superseded")], bad=[0, 1, 2])

    def test_malformed_evidence(self):
        for section, changes in [
            ("job", {"job_id": "  "}), ("job", {"as_of": "2026-02-29"}),
            ("job", {"required": [dict(PRICE, scope="BC25")]}),
            ("sources", {"kind": "advert"}), ("sources", {"captured_on": "20261220"}),
            ("sources", {"text": ""}), ("facts", {"kind": "estimate"}),
            ("facts", {"value": []}), ("facts", {"value": ["Compost", 10]}),
            ("facts", {"limits": None}), ("facts", {"support": {"source_id": "S1"}}),
            ("facts", {"valid_from": TODAY, "valid_to": OLD}),
            ("facts", {"valid_to": "2026-12-32"}), ("facts", {"approved": True}),
            ("excluded_claims", {"reason": None}),
        ]:
            with self.subTest(section=section, changes=changes):
                data = shop()
                target = data["job"] if section == "job" else data[section][0]
                target.update(changes)
                self.assert_malformed(data)

    def test_required_keys_and_unique_ids(self):
        for section in ("sources", "facts"):
            with self.subTest(duplicate=section):
                data = shop()
                data[section].append(data[section][0].copy())
                self.assert_malformed(data)
        for key in ("job", "sources", "facts", "corrections", "excluded_claims"):
            with self.subTest(missing=key):
                data = shop()
                del data[key]
                self.assert_malformed(data)
        for key in fact("F"):
            with self.subTest(missing_fact_key=key):
                data = shop()
                del data["facts"][0][key]
                self.assert_malformed(data)

    def assert_malformed(self, data):
        before = deepcopy(data)
        with self.assertRaisesRegex(ValueError, "^malformed:"):
            check_sources(data)
        self.assertEqual(data, before)
