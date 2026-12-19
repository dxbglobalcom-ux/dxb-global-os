"""The owner index's refresh and its cache: one refresh at a time, a failure waited out, a cache believed only
when it matches the present records and models. Synthetic Git fixtures and a fake embedder; no real service.

Run with python3 -B tools/tests/hooks/dxb-owner-refresh.test.py.
"""
from array import array
import hashlib
import json
import math
from pathlib import Path
import re
import subprocess
import sys
import time
import unittest
from unittest.mock import patch

HOOKS = Path(__file__).resolve().parent
OPS = HOOKS.parents[1] / "scripts/ops"
sys.path[:0] = [str(OPS), str(HOOKS)]
import dxb_owner_index as owners
import dxb_project_memory as reader
from dxb_project_memory import project_references, proposal_references
from dxb_owner_fixture import DOCUMENTS, FakeEmbedder, LookupCase
from dxb_proposal_fixture import BOARD, ROWS, git, write

REVIEW = "Kod incelemesini kim yapıyor?"
WATCH = "Kullandığımız araçların yeni sürümlerini izleyelim"
# A refresh in its own process whose embedder says it was reached and then never answers.
WORKER = ("import sys, time; sys.path[:0] = [%r, %r]; import dxb_owner_index as o; "
          "from dxb_owner_fixture import FakeEmbedder; o.revisions = FakeEmbedder().revisions; "
          "o.embed = lambda *a: (print('embedding', flush=True), time.sleep(60)); %s"
          "sys.exit(o.main(['dxb_owner_index.py', '--refresh', sys.argv[1]]))")


def forge(path, change):
    """Rewrite an index file's header and vectors and give it a correct checksum again."""
    raw = path.read_bytes()
    start = raw.index(b"\n") + 1
    body = raw[start + 20:]
    size = int.from_bytes(body[:4], "big")
    head, data = json.loads(body[4:4 + size]), array("f", body[4 + size:])
    change(head, data)
    new = json.dumps(head).encode()
    body = len(new).to_bytes(4, "big") + new + data.tobytes()
    path.write_bytes(raw[:start] + hashlib.sha1(body).digest() + body)


class OneRefresh(LookupCase):
    def worker(self, setup=""):
        process = subprocess.Popen([sys.executable, "-B", "-c", WORKER % (str(OPS), str(HOOKS), setup),
                                    str(self.root)], stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True)
        self.addCleanup(process.stdout.close)
        self.addCleanup(process.wait)
        self.addCleanup(process.kill)
        return process

    def test_a_second_process_does_not_refresh_while_one_runs_and_the_lock_dies_with_its_process(self):
        running = self.worker()
        self.assertEqual(running.stdout.readline().strip(), "embedding")
        self.assertEqual(self.refresh(), 3)
        self.assertEqual(self.fake.calls, [])
        project_references(REVIEW, self.root)
        self.assertEqual(self.spawned, [])
        self.assertIn("refresh", proposal_references(REVIEW, "", self.root).splitlines()[0])
        self.assertEqual(self.fake.calls, [])
        running.kill()
        running.wait()
        project_references(REVIEW, self.root)
        self.assertEqual(len(self.spawned), 1)

    def test_a_refresh_that_cannot_end_is_stopped_at_its_deadline(self):
        stalled = self.worker("o.REFRESH = .5; ")
        try:
            self.assertEqual(stalled.wait(timeout=10), 1)
        except subprocess.TimeoutExpired:
            self.fail("the refresh outlived its deadline")
        project_references(REVIEW, self.root)
        self.assertEqual(self.spawned, [])

    def test_a_failed_refresh_is_not_started_again_until_the_backoff_has_passed(self):
        self.use(FakeEmbedder(fail=owners.Unavailable("the local embedding service is not running")))
        self.assertEqual(self.refresh(), 1)
        for _ in range(3):
            project_references(REVIEW, self.root)
        self.assertEqual(self.spawned, [])
        with patch.object(time, "time", return_value=time.time() + 3600):
            project_references(REVIEW, self.root)
        self.assertEqual(len(self.spawned), 1)

    def test_a_refresh_that_could_not_start_is_not_tried_again_on_the_next_prompt(self):
        tried = []

        def fails(root, lock):
            tried.append(root)
            raise OSError("no more processes")
        self.swap(owners, "_spawn", fails)
        for _ in range(3):
            project_references(REVIEW, self.root)
        self.assertEqual(len(tried), 1)


class BelievedCache(LookupCase):
    def test_a_checksummed_cache_that_is_not_the_present_corpus_is_a_miss(self):
        def renamed(to):
            def change(head, data):
                head["owners"][0][0] = to
            return change

        def not_a_number(head, data):
            data[0] = math.nan

        def too_long(head, data):
            for i in range(sum(head["dims"])):
                data[i] *= 9
        for name, change in (("B31", renamed("B31")), ("NOT A BOARD ADDRESS", renamed("NOT A BOARD ADDRESS")),
                             ("B30", not_a_number), ("B30", too_long)):
            with self.subTest(change=change.__name__, name=name):
                self.build()
                self.spawned.clear()
                forge(self.index_file(), change)
                result = project_references(REVIEW, self.root)
                self.assertNotIn(f"[{name}]", result)
                self.assertEqual(len(self.spawned), 1)
                self.index_file().unlink()

    def test_a_writer_for_an_older_snapshot_does_not_replace_a_newer_index(self):
        self.build()
        self.commit_board("THE CLIENT CARD.", "THE CLIENT CARD, first edit.")
        older = reader._records(self.root)
        self.commit_board("nobody here watches", "nobody here watches, second edit")
        self.build()
        newer = self.index_file().read_bytes()
        found, _ = owners.find(self.root, older[0], older[2], [REVIEW], owners.PROPOSAL)
        self.assertIn(f"{BOARD} [B30]", found[0])
        self.assertEqual(self.index_file().read_bytes(), newer)
        self.assertIn(f"{BOARD} [B42]", project_references(WATCH, self.root))
        self.assertEqual(self.spawned, [])

    def test_the_same_model_name_with_another_digest_is_embedded_again(self):
        self.build()
        self.fake.calls.clear()
        self.build()
        self.assertEqual([t for t in self.fake.embedded("bge-m3") if t != "warm"], [])
        self.fake.digests["bge-m3"] = "digest-bge-2"
        self.build()
        for model in ("embeddinggemma", "bge-m3"):
            self.assertEqual(len([t for t in self.fake.embedded(model) if "warm" not in t]), DOCUMENTS)
        self.assertIn(f"{BOARD} [B30]", project_references(REVIEW, self.root))

    def test_a_query_vector_of_another_size_invalidates_the_index(self):
        self.build()
        self.fake = FakeEmbedder(extra=8)
        self.use(self.fake)
        self.assertNotIn("[B30]", project_references(REVIEW, self.root))
        self.assertEqual(len(self.spawned), 1)
        self.build()
        self.assertEqual(len([t for t in self.fake.embedded("bge-m3") if t != "warm" and t != REVIEW]), DOCUMENTS)
        self.assertIn(f"{BOARD} [B30]", project_references(REVIEW, self.root))


class Ranking(LookupCase):
    def test_each_model_finds_an_owner_the_other_cannot_see(self):
        self.build()
        self.assertIn(f"{BOARD} [B41]", project_references("Tedarik zinciri nasıl işliyor?", self.root))
        self.assertIn(f"{BOARD} [B99]", project_references("Hayalet satır neydi?", self.root))

    def test_more_eligible_owners_than_the_cap_are_cut_to_the_cap(self):
        many = "".join(f"| B{n} | 2026-09-01 | **Review seat {n}.** Every review is read. |\n" for n in range(100, 160))
        write(self.root, BOARD, ROWS + many)
        git(self.root, "commit", "-qam", "Many review rows")
        self.build()
        named = lambda text: set(re.findall(r"\[(B\d+)\]", text))
        self.assertEqual(len(named(project_references(REVIEW, self.root))), owners.PROMPT.most)
        both = proposal_references(REVIEW, REVIEW, self.root)
        for part in both.split("\nProposal:", 1):
            self.assertEqual(len(named(part)), owners.PROPOSAL.most)
            self.assertLessEqual(len(part.encode()), 2400)

    def test_a_lone_generic_word_gets_nothing(self):
        self.build()
        for word in ("proje", "sistem", "bilgi", "konu", "nasıl", "project"):
            with self.subTest(word=word):
                self.assertEqual(project_references(word, self.root), "")
        self.assertEqual(self.spawned, [])


if __name__ == "__main__":
    unittest.main()
