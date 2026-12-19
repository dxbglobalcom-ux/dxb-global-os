"""The owner lookup inside the shared reader. Synthetic Git fixtures and a fake embedder; no real service.

Run with python3 -B tools/tests/hooks/dxb-owner-index.test.py.
"""
import http.server
import json
import os
from pathlib import Path
import re
import socket
import sys
import tempfile
import threading
import time
import unittest
from unittest.mock import patch

HOOKS = Path(__file__).resolve().parent
sys.path[:0] = [str(HOOKS.parents[1] / "scripts/ops"), str(HOOKS)]
import dxb_owner_index as owners
from dxb_project_memory import project_references, proposal_references
from dxb_owner_fixture import FakeEmbedder, vector
from dxb_proposal_fixture import BOARD, ROWS, git, holding_fixture, init_repo, write

REVIEW = "Kod incelemesini kim yapıyor?"
WATCH = "Kullandığımız araçların yeni sürümlerini izleyelim"
ADDRESS = re.compile(r"(?:[\w./ -]+\.(?:md|json))(?: \[[\w, ().-]+\]| §\d+:\d+)?")


class Service(http.server.BaseHTTPRequestHandler):
    """A stand-in for the local embedding service: answers as told, records what it was sent."""
    mode, bodies = "ok", []

    def do_POST(self):
        body = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
        Service.bodies.append(body)
        if Service.mode == "slow":
            time.sleep(1.5)
        if Service.mode == "missing":
            self.answer(404, {"error": f"model \"{body['model']}\" not found, try pulling it first"})
        elif Service.mode == "malformed":
            self.answer(200, {"embeddings": [[1, "x"] for _ in body["input"]]})
        elif Service.mode == "short":
            self.answer(200, {"embeddings": []})
        else:
            self.answer(200, {"embeddings": [vector(t) for t in body["input"]]})

    def answer(self, status, data):
        raw = json.dumps(data).encode()
        try:
            self.send_response(status)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(raw)))
            self.end_headers()
            self.wfile.write(raw)
        except (BrokenPipeError, ConnectionResetError):
            pass    # the lookup gave up on a slow answer, as it must

    def log_message(self, *args):
        pass


class OwnerLookup(unittest.TestCase):
    def setUp(self):
        private = tempfile.TemporaryDirectory()
        self.addCleanup(private.cleanup)
        self.home = Path(private.name)
        self.root = self.home / "holding with spaces"
        self.root.mkdir()
        env = patch.dict(os.environ, {"HOME": private.name, "PATH": os.environ["PATH"],
                                     "GIT_CONFIG_NOSYSTEM": "1"}, clear=True)
        env.start()
        self.addCleanup(env.stop)
        init_repo(self.root)
        holding_fixture(self.root)
        self.fake = FakeEmbedder()
        self.use(self.fake)
        self.spawned = []
        spawn = patch.object(owners, "_spawn", side_effect=self.spawned.append)
        spawn.start()
        self.addCleanup(spawn.stop)
        self.state = self.home / ".local/state/dxb/lookup"

    def use(self, embedder):
        swap = patch.object(owners, "embed", embedder)
        swap.start()
        self.addCleanup(swap.stop)

    def build(self):
        self.assertEqual(owners.main(["dxb_owner_index.py", "--refresh", str(self.root)]), 0)

    def index_file(self):
        found = [p for p in self.state.iterdir() if p.suffix == ".idx"]
        self.assertEqual(len(found), 1)
        return found[0]

    def commit_board(self, old, new):
        write(self.root, BOARD, ROWS.replace(old, new))
        git(self.root, "commit", "-qam", "Synthetic board edit")

    def service(self, mode):
        Service.mode, Service.bodies = mode, []
        server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), Service)
        threading.Thread(target=server.serve_forever, daemon=True).start()
        self.addCleanup(server.server_close)
        self.addCleanup(server.shutdown)
        self.use(owners.ollama_embed)
        address = patch.object(owners, "SERVICE", server.server_address)
        address.start()
        self.addCleanup(address.stop)

    def closed_port(self):
        probe = socket.socket()
        probe.bind(("127.0.0.1", 0))
        port = probe.getsockname()[1]
        probe.close()
        self.use(owners.ollama_embed)
        address = patch.object(owners, "SERVICE", ("127.0.0.1", port))
        address.start()
        self.addCleanup(address.stop)

    def test_the_right_owner_comes_first_in_the_addresses_the_reader_uses(self):
        self.build()
        result = project_references(REVIEW, self.root)
        self.assertTrue(result.startswith("Check primary sources"))
        first = result.split("assignment. ", 1)[1].split(" | ")
        self.assertEqual(first[:2], [f"{BOARD} [B30]", "board/rows/B30.md"])
        wish = project_references("Her ofisi bir usta yönetsin", self.root)
        self.assertIn("ceo/00-CEO-WISHES.md §7:5", wish)
        self.assertNotIn("[B30]", wish)

    def test_an_unrelated_sentence_gets_nothing(self):
        self.build()
        for prompt in ("Bugün hava çok güzel, yürüyüşe çıktım.", "Biraz dışarı çıkıyorum, birazdan dönerim"):
            with self.subTest(prompt=prompt):
                self.assertEqual(project_references(prompt, self.root), "")

    def test_the_prompt_path_gives_up_silently_and_keeps_the_other_pointers(self):
        self.build()
        prompt = "B42 için kod incelemesi"
        working = project_references(prompt, self.root)
        self.assertIn(f"{BOARD} [B30]", working)
        answers = set()
        for mode in ("down", "slow", "malformed", "short", "missing", "fake-slow"):
            with self.subTest(mode=mode):
                if mode == "down":
                    self.closed_port()
                elif mode == "fake-slow":
                    self.use(FakeEmbedder(delay=1.5))
                else:
                    self.service(mode)
                start = time.monotonic()
                result = project_references(prompt, self.root)
                self.assertLess(time.monotonic() - start, 0.6)
                self.assertNotIn("[B30]", result)
                self.assertIn(BOARD, result)
                self.assertIn("board/rows/B42.md", result)
                self.assertNotIn("unavailable", result)
                answers.add(result)
        self.assertEqual(len(answers), 1)

    def test_the_proposal_path_says_the_lookup_was_unavailable_and_why(self):
        self.build()
        self.closed_port()
        result = proposal_references(REVIEW, WATCH, self.root)
        first = result.splitlines()[0]
        self.assertIn("unavailable", first)
        self.assertIn("not running", first)
        self.assertIn("Question:", result)
        self.assertIn("Proposal:", result)
        self.service("missing")
        self.assertIn("missing", proposal_references(REVIEW, WATCH, self.root).splitlines()[0])
        self.service("malformed")
        self.assertIn("malformed", proposal_references(REVIEW, WATCH, self.root).splitlines()[0])

    def test_the_request_keeps_both_models_loaded_on_the_cpu(self):
        self.build()
        self.service("ok")
        self.assertIn(f"{BOARD} [B30]", project_references(REVIEW, self.root))
        self.assertEqual({b["model"] for b in Service.bodies}, {"embeddinggemma", "bge-m3"})
        for body in Service.bodies:
            self.assertEqual(body["options"]["num_gpu"], 0)
            self.assertNotIn(str(body["keep_alive"]), ("0", "0s", "", "None"))

    def test_question_and_proposal_are_looked_up_apart_in_one_call_per_model(self):
        self.build()
        self.fake.calls.clear()
        result = proposal_references(REVIEW, "Araçların yeni sürümlerini izleyen bir bekçi kuralım", self.root)
        question, proposal = result.split("\nProposal:", 1)
        self.assertTrue(question.startswith("Question:"))
        self.assertIn("possible owners to read before proposing", question)
        self.assertIn("[B30]", question)
        self.assertNotIn("[B42]", question)
        self.assertIn("[B42]", proposal)
        self.assertNotIn("[B30]", proposal)
        self.assertEqual(sorted(m for m, _ in self.fake.calls), ["bge-m3", "embeddinggemma"])
        self.assertTrue(all(len(texts) == 2 for _, texts in self.fake.calls))

    def test_no_index_starts_the_build_and_the_prompt_answers_without_the_layer(self):
        result = project_references(REVIEW, self.root)
        self.assertNotIn("[B30]", result)
        self.assertEqual(len(self.spawned), 1)
        self.assertNotIn("[B30]", project_references(REVIEW, self.root))
        self.assertEqual(len(self.spawned), 1)
        self.assertEqual(self.fake.calls, [])

    def test_a_stale_index_answers_only_unchanged_owners_and_starts_one_refresh(self):
        self.build()
        self.commit_board("the world upgrades its tools every month and nobody here watches",
                          "tools are watched again, the new wording")
        self.assertNotIn("[B42]", project_references(WATCH, self.root))
        self.assertIn(f"{BOARD} [B30]", project_references(REVIEW, self.root))
        self.assertEqual(len(self.spawned), 1)
        self.build()
        self.assertFalse([p for p in self.state.iterdir() if p.suffix == ".lock"])
        self.assertIn(f"{BOARD} [B42]", project_references(WATCH, self.root))
        self.assertEqual(len(self.spawned), 1)

    def test_a_lock_left_by_a_dead_refresh_does_not_block_the_next_one_forever(self):
        self.build()
        self.commit_board("THE CLIENT CARD.", "THE CLIENT CARD, renamed.")
        project_references(REVIEW, self.root)
        self.assertEqual(len(self.spawned), 1)
        lock = next(p for p in self.state.iterdir() if p.suffix == ".lock")
        os.utime(lock, (time.time() - 3600,) * 2)
        project_references(REVIEW, self.root)
        self.assertEqual(len(self.spawned), 2)

    def test_an_edited_row_re_embeds_only_that_owner(self):
        self.build()
        self.fake.calls.clear()
        self.commit_board("Every client has one card", "Every client has one card, CHANGED WORDING")
        self.build()
        for model in ("embeddinggemma", "bge-m3"):
            texts = self.fake.embedded(model)
            self.assertEqual(len(texts), 1)
            self.assertIn("CHANGED WORDING", texts[0])

    def test_a_corrupt_or_foreign_index_file_is_rebuilt_never_trusted(self):
        self.build()
        path = self.index_file()
        good = path.read_bytes()
        for broken in (b"garbage", good[:len(good) // 2], good.replace(b"B30", b"B31", 1)):
            with self.subTest(size=len(broken)):
                path.write_bytes(broken)
                self.spawned.clear()
                result = project_references(REVIEW, self.root)
                self.assertNotIn("[B31]", result)
                self.assertNotIn("[B30]", result)
                self.assertEqual(len(self.spawned), 1)
                for lock in self.state.glob("*.lock"):
                    lock.unlink()
                self.assertIn("[B30]", proposal_references(REVIEW, "", self.root))
                self.assertIn(f"{BOARD} [B30]", project_references(REVIEW, self.root))
        path.unlink()
        path.symlink_to(self.home / "elsewhere.idx")
        (self.home / "elsewhere.idx").write_bytes(good)
        self.assertNotIn("[B30]", project_references(REVIEW, self.root))

    def test_the_index_lives_outside_the_repository_in_a_private_directory(self):
        self.build()
        self.assertEqual(self.state.stat().st_mode & 0o777, 0o700)
        self.assertTrue(self.index_file().is_relative_to(self.home / ".local/state/dxb/lookup"))
        git_status = os.popen(f"git -C '{self.root}' status --porcelain").read()
        self.assertEqual(git_status, "")

    def test_nothing_but_addresses_is_emitted(self):
        self.build()
        for prompt in (REVIEW, WATCH, "Rüya ve döngü, B42 ile birlikte", "web stüdyosu"):
            with self.subTest(prompt=prompt):
                result = project_references(prompt, self.root)
                primary = result.split("\n")[0].split("assignment. ", 1)[1]
                for pointer in primary.split(" | "):
                    self.assertRegex(pointer, ADDRESS)
                    self.assertEqual(ADDRESS.fullmatch(pointer)[0], pointer)
                for word in ("PRIVATE", "ARSENAL", "Award", "dreaming", "supply"):
                    self.assertNotIn(word, result)

    def test_the_byte_limits_and_owner_counts_hold(self):
        many = "".join(f"| B{n} | 2026-09-01 | **Review seat {n}.** Every review is read. |\n" for n in range(100, 160))
        write(self.root, BOARD, ROWS + many)
        git(self.root, "commit", "-qam", "Many review rows")
        self.build()
        prompt = " ".join(["Kod incelemesi, araç sürümleri, rüya, döngü, usta, B30 B41 B42 B84."] * 30)
        result = project_references(prompt[:8000], self.root)
        self.assertLessEqual(len(result.encode()), 2300)
        self.assertLessEqual(len(re.findall(r"\[B1\d\d\]", result)), 3)
        both = proposal_references(prompt[:8000], prompt[:8000], self.root)
        question, proposal = both.split("\nProposal:", 1)
        for part in (question, proposal):
            self.assertLessEqual(len(part.encode()), 2400)
            self.assertLessEqual(len(re.findall(r"\[B1\d\d\]", part)), 5)

    def test_the_proposal_path_builds_a_small_index_inline_and_says_when_a_large_one_is_being_built(self):
        self.assertIn("[B30]", proposal_references(REVIEW, "", self.root))
        self.assertEqual(self.spawned, [])
        rows = "".join(f"| B{n} | 2026-09-01 | **Seat {n}.** Work number {n}. |\n" for n in range(100, 400))
        write(self.root, BOARD, ROWS + rows)
        git(self.root, "commit", "-qam", "A large board")
        result = proposal_references(REVIEW, "", self.root)
        self.assertIn("being built", result.splitlines()[0])
        self.assertEqual(len(self.spawned), 1)

    def test_uncommitted_board_edits_are_not_read(self):
        self.build()
        write(self.root, BOARD, ROWS + "| B77 | 2026-12-01 | **THE REVIEW LIGHTHOUSE.** review review |\n")
        self.assertNotIn("B77", project_references(REVIEW, self.root))
        git(self.root, "add", BOARD)
        self.assertNotIn("B77", project_references(REVIEW, self.root))
        self.assertNotIn("B77", proposal_references(REVIEW, REVIEW, self.root))
        self.assertEqual(self.spawned, [])


if __name__ == "__main__":
    unittest.main()
