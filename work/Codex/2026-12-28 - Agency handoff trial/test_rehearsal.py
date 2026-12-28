"""Replay the three frozen synthetic orders, without model, web or database access."""
import json
import unittest
from pathlib import Path

import bench

EXAMPLES = Path(__file__).with_name("examples")


def load(name):
    return json.loads((EXAMPLES / (name + ".json")).read_text(encoding="utf-8"))


def evidence(client):
    case = load("cases")[client]
    order = dict(client_id=client, job_id=case["job_id"], as_of="2026-12-28",
                 scopes={case["item"]: None},
                 required=[dict(field=f, scope=case["item"]) for f in case["required"]])
    if 'on_screen' in case:
        order['on_screen'] = case['on_screen']
    sources = []
    for name in case["source_files"]:
        page = name.endswith(".html")
        sources.append(dict(source_id=name, client_id=client, kind="page" if page else "note",
                            captured_on="2026-12-27" if page else "2026-12-28",
                            text=(EXAMPLES / name).read_text(encoding="utf-8")))
    return dict(job=order, sources=sources, **load(client))


def reading(client):
    review = load("meaning")[client]
    options = load("options")[client]
    item = load("cases")[client]["item"]
    answers = review.pop("answers")
    review["confirmed"] = [
        dict(field=options[key][0], scope=item, value=options[key][1])
        for key, answer in answers.items() if answer["usable"]
    ]
    return review


class SourceTrial(unittest.TestCase):
    def test_orders_against_independent_reading(self):
        # The answer key is the lead's reading of the original synthetic documents.
        options, readings = load("options"), load("meaning")
        for client, good in (("shore", "bde"), ("pine", "klo"), ("bell", "tuv")):
            with self.subTest(client=client):
                self.assertEqual(readings[client]["answers"].keys(), options[client].keys())
                for key, answer in readings[client]["answers"].items():
                    self.assertIs(answer["usable"], key in good)
                result = bench.check_sources(evidence(client))
                self.assertEqual(result["status"], "ready")
                expected = {tuple(options[client][key]) for key in good}
                actual = {(fact["field"], fact["value"]) for fact in result["accepted"]}
                self.assertEqual(actual, expected)
                self.assertEqual(bench.compare_reading(evidence(client), reading(client)),
                                 {"status": "ready", "errors": []})

    def test_cross_sell_requires_a_second_read(self):
        order = evidence("shore")
        order["facts"][0].update(value="25 L", quote="Trail 25 with 25 L capacity")
        literal = bench.check_sources(order)
        self.assertEqual(literal["status"], "ready")
        second = reading("shore")
        second["evidence_id"] = literal["evidence_id"]  # simulate reading this altered extraction
        result = bench.compare_reading(order, second)
        self.assertEqual(result, {"status": "blocked", "errors": ["meaning_mismatch"]})

    def test_change_only_the_disputed_fact(self):
        original = evidence("pine")
        original["sources"] = original["sources"][:2]
        original["facts"] = [f for f in original["facts"] if f["source_id"] != "pine-update.txt"]
        original["corrections"] = []
        before = bench.check_sources(original)
        self.assertEqual(before["status"], "blocked")
        self.assertEqual(before["missing"], [dict(field="capacity", scope="Trail 10")])
        self.assertEqual([r["reason"] for r in before["rejected"]], ["conflict", "conflict"])
        after = bench.check_sources(evidence("pine"))
        self.assertEqual(after["status"], "ready")
        self.assertEqual(after["rejected"], [dict(fact_id="F1", reason="superseded")])
        self.assertEqual(before["accepted"], [f for f in after["accepted"] if f["field"] != "capacity"])

    def test_same_item_name_is_not_a_source(self):
        wrong = evidence("shore")
        wrong["sources"] = evidence("pine")["sources"]
        wrong.update(load("pine"))
        result = bench.check_sources(wrong)
        self.assertEqual(result["status"], "blocked")
        self.assertEqual(result["accepted"], [])
        self.assertEqual(len(result["rejected"]), 5)
        self.assertEqual({r["reason"] for r in result["rejected"]}, {"foreign_client"})

    def test_partial_decimal_quote_is_not_a_value(self):
        for quote, value in (("The amount is €6.", "€6"), ("The amount is €6,", "€6"),
                             (".90 per unit", "90"), (",90 per unit", "90")):
            with self.subTest(quote=quote):
                case = evidence("shore")
                sep = "," if "," in quote else "."
                case["sources"][1]["text"] += f"The amount is €6{sep}90 per unit"
                case["facts"][0].update(quote=quote, value=value)
                self.assertEqual(bench.check_sources(case)["status"], "blocked")


def choice(client):
    review = reading(client)
    return {key: review[key] for key in ("client_id", "job_id", "evidence_id")} | dict(
        on="2026-12-28", **load("direction")[client])


def packet(client):
    return bench.build_handoff(evidence(client), choice(client), reading(client))


class StudioTrial(unittest.TestCase):
    def test_each_packet_keeps_required_terms(self):
        for client, good in (("shore", "bde"), ("pine", "klo"), ("bell", "tuv")):
            with self.subTest(client=client):
                result = packet(client)
                self.assertEqual(result["status"], "ready")
                carried = result["claims"] + result["must_respect"]
                self.assertEqual({(f["field"], f["value"]) for f in carried},
                                 {tuple(load("options")[client][k]) for k in good})
                self.assertNotIn("excluded_claims", result)
                self.assertNotIn("sources", result)
                expected_delivery = load("direction")[client]["delivery"]
                if client == "pine":
                    expected_delivery["on_screen"] = [dict(
                        field="fulfilment", scope="Trail 10", source_id="pine.txt",
                        quote="Please keep collection terms on screen.")]
                self.assertEqual(result["delivery"], expected_delivery)
                self.assertEqual(result["client_id"], client)

    def test_similar_clients_and_previous_order_cannot_cross(self):
        first = evidence("shore")
        wrong = bench.build_handoff(first, choice("pine"), reading("pine"))
        self.assertEqual(set(wrong), {"status", "errors"})
        self.assertIn("identity_mismatch", wrong["errors"])
        first["sources"][0]["text"] += " Hold for the new packaging."
        stale = bench.build_handoff(first, choice("shore"), reading("shore"))
        self.assertIn("stale_evidence", stale["errors"])
        self.assertEqual(stale["status"], "rejected")

    def test_unrelated_product_held_even_if_text_is_in_source(self):
        case = evidence("shore")
        case["facts"][0].update(value="25 L", quote="Trail 25 with 25 L capacity")
        fresh_id = bench.check_sources(case)["evidence_id"]
        wrong = bench.build_handoff(case, dict(choice("shore"), evidence_id=fresh_id),
                                    dict(reading("shore"), evidence_id=fresh_id))
        self.assertEqual(wrong, {"status": "rejected", "errors": ["meaning_mismatch"]})


def checked_packet(client):
    return bench.studio_packet(evidence(client), choice(client), reading(client),
                               load("editorial")[client]["candidate"])


class CopyTrial(unittest.TestCase):
    def test_pine_placement_required_even_with_correct_terms(self):
        packet = checked_packet("pine")
        instruction, = packet["delivery"]["on_screen"]
        self.assertEqual(instruction["quote"], "Please keep collection terms on screen.")
        self.assertEqual(instruction["field"], "fulfilment")
        self.assertIn(instruction["quote"], (EXAMPLES / "pine.txt").read_text())
        reader = load("studio_reads")["pine"]["checked_repeat"]
        self.assertIn("on screen", reader["terms"][2])
        self.assertIn("Bremen", reader["terms"][2])
        omitted = load("editorial")["pine"]["omission"]
        self.assertTrue(omitted["discrepancies"])
        self.assertNotEqual(omitted["handoff_id"], packet["handoff_id"])
        stripped = evidence("pine")
        del stripped["job"]["on_screen"]
        result = bench.build_handoff(stripped, choice("pine"), reading("pine"))
        self.assertIn("stale_evidence", result["errors"])

    def test_exact_packet_and_three_planted_contradictions(self):
        for client, review in load("editorial").items():
            with self.subTest(client=client):
                clean = checked_packet(client)
                self.assertEqual(clean["status"], "ready")
                self.assertEqual(clean, dict(packet(client), stage="editorially_checked"))
                altered = choice(client)
                if client == "shore":
                    altered["next_action"]["text"] = "Order today with a free lid."
                elif client == "pine":
                    altered["delivery"]["due"] = "2027-01-15"
                elif client == "bell":
                    altered["proof_moment"]["text"] = "Show the mechanic completing the included repairs the same day."
                inputs = (evidence(client), altered, reading(client))
                self.assertEqual(bench.build_handoff(*inputs)["status"], "ready")
                for check, reason in (("variant", "editorial_conflict"), ("candidate", "stale_handoff")):
                    self.assertEqual(bench.studio_packet(*inputs, review[check]),
                                     {"status": "rejected", "errors": [reason]})
