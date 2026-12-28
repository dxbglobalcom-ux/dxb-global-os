"""Reproduce the offline three-order trial from frozen readings and two pinned source files."""

import argparse
import hashlib
import importlib.util
import json
import sys
import unittest
from pathlib import Path
from unittest.mock import patch

from test_rehearsal import EXAMPLES, checked_packet, load

PRODUCT_PAGE = "36cdbb21175db487d7f04b771d2bcf979f05bf3b04f18afc02e54a2a2fa5540b"
COMMENT_EXPORT = "b2b28e95e5dfc8697e4fa742be8dfab9776ac47dbe69e6ac1432e9707234ba18"


def pinned(name, path, digest):
    source = path.read_bytes()
    if hashlib.sha256(source).hexdigest() != digest:
        raise SystemExit(f"{name}: source differs from the measured revision")
    spec = importlib.util.spec_from_file_location(name, path)
    module = importlib.util.module_from_spec(spec)
    sys.modules[name] = module
    # Compile precisely the bytes just measured, ignoring any cached bytecode.
    exec(compile(source, str(path), "exec"), module.__dict__)
    return module


def run_tests(stage, *names):
    suite = unittest.defaultTestLoader.loadTestsFromNames(names)
    result = unittest.TextTestRunner(verbosity=2, stream=sys.stdout, failfast=True).run(suite)
    if not result.wasSuccessful() or result.skipped or not result.testsRun:
        raise SystemExit(f"Stopped at {stage}")
    print(f"PASS {stage} ({result.testsRun})", flush=True)


def check_pages(product):
    with patch.object(product.requests.sessions.Session, "request", side_effect=AssertionError("HTTP")):
        for client in load("cases"):
            page = (EXAMPLES / (client + ".html")).read_text(encoding="utf-8")
            facts = product.product_facts(f"https://{client}.example/", page)
            if facts != load("raw_extracts")[client]:
                raise SystemExit(f"Extraction changed for {client}")
            print(f"Reproduced original extract: {client}")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("product_page", type=Path)
    parser.add_argument("comment_export", type=Path)
    args = parser.parse_args()
    check_pages(pinned("product_page", args.product_page, PRODUCT_PAGE))
    run_tests("sources", "test_step1", "test_step1b", "test_rehearsal.SourceTrial")
    run_tests("handoff", "test_step2", "test_step2b", "test_placement", "test_rehearsal.StudioTrial",
              "test_rehearsal.CopyTrial")
    for client in load("cases"):
        packet = checked_packet(client)
        terms = {item["field"]: item["value"] for item in packet["claims"] + packet["must_respect"]}
        print(client, packet["stage"], json.dumps(terms, sort_keys=True))
        for instruction in packet["delivery"].get("on_screen", []):
            print(client, instruction["field"], instruction["quote"])
    pinned("comment_export", args.comment_export, COMMENT_EXPORT)
    run_tests("revisions", "test_step3", "media_trial")


if __name__ == "__main__":
    main()
