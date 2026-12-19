"""What the owner lookup may never do to a prompt: outlast its budget, break the hook, or leave its own folder.

Synthetic Git fixtures, a fake embedder and stand-in services on the loopback; no real service.
Run with python3 -B tools/tests/hooks/dxb-owner-guard.test.py.
"""
import json
import os
from pathlib import Path
import socket
import subprocess
import sys
import threading
import time
import unittest
from unittest.mock import patch

HOOKS = Path(__file__).resolve().parent
sys.path[:0] = [str(HOOKS.parents[1] / "scripts/ops"), str(HOOKS)]
import dxb_owner_index as owners
import dxb_owner_service as service
import dxb_project_memory as reader
from dxb_project_memory import project_references, proposal_references
from dxb_owner_fixture import FakeEmbedder, LookupCase, vector
from dxb_proposal_fixture import BOARD, ROWS, git, write

REVIEW = "Kod incelemesini kim yapıyor?"
NAMED = "B42 için kod incelemesi"       # a literal pointer (the code) and an owner (the review row)
ABSENT = lambda root, files, texts, queries, mode: ([[] for _ in queries], "")


def timed(call):
    start = time.monotonic()
    return call(), time.monotonic() - start


class Stalling:
    """A stand-in service on the loopback: accepts one request, then answers the way `how` says."""

    def __init__(self, case, how, answer=b""):
        self.how, self.answer, self.sent = how, answer, 0
        self.server = socket.create_server(("127.0.0.1", 0))
        case.addCleanup(self.server.close)
        case.swap(service, "SERVICE", self.server.getsockname())
        threading.Thread(target=self.serve, daemon=True).start()

    def serve(self):
        try:
            peer, _ = self.server.accept()
            with peer:
                peer.recv(1 << 16)
                if self.how == "silent":
                    time.sleep(3)
                    return
                head = b"HTTP/1.1 200 OK\r\nContent-Type: application/json\r\nContent-Length: %d\r\n\r\n"
                peer.sendall(head % len(self.answer))
                step = 1 if self.how == "trickle" else 1 << 16
                for at in range(0, len(self.answer), step):
                    peer.sendall(self.answer[at:at + step])
                    self.sent = at + step
                    if self.how == "trickle":
                        time.sleep(.05)
        except OSError:
            pass                        # the caller hung up, as it must


class OneDeadline(LookupCase):
    def test_an_index_that_loads_slower_than_the_budget_does_not_hold_the_prompt(self):
        self.build()
        with patch.object(reader, "find", ABSENT):
            absent, alone = timed(lambda: project_references(NAMED, self.root))
        self.assertIn("board/rows/B42.md", absent)
        self.swap(owners.Store, "load", lambda store: time.sleep(1.5))
        result, took = timed(lambda: project_references(NAMED, self.root))
        self.assertEqual(result, absent)
        self.assertLess(took - alone, owners.PROMPT.seconds + .05)

    def test_a_service_that_trickles_its_answer_is_left_at_the_deadline(self):
        vectors = json.dumps({"embeddings": [vector("x")]}).encode()
        for how in ("trickle", "silent"):
            with self.subTest(how=how):
                Stalling(self, how, vectors)
                start = time.monotonic()
                with self.assertRaises(owners.Unavailable):
                    service.ollama_embed("bge-m3", ["x"], .2)
                self.assertLess(time.monotonic() - start, .35)

    def test_an_oversized_answer_is_not_read_to_its_end(self):
        padded = json.dumps({"embeddings": [vector("x")]}).encode()[:-1] + b" " * (32 << 20) + b"}"
        stall = Stalling(self, "whole", padded)
        with self.assertRaises(owners.Unavailable):
            service.ollama_embed("bge-m3", ["x"], 5)
        time.sleep(.2)
        self.assertLess(stall.sent, 16 << 20)

    def test_a_fifo_where_the_index_should_be_is_refused_without_waiting_on_it(self):
        self.build()
        path = self.index_file()
        path.unlink()
        os.mkfifo(path)
        loaded = []
        worker = threading.Thread(target=lambda: loaded.append(owners.Store(self.root).load()), daemon=True)
        worker.start()
        worker.join(2)
        self.assertEqual(loaded, [None])
        self.assertNotIn("[B30]", project_references(REVIEW, self.root))


class Contained(LookupCase):
    def absent(self, prompt):
        with patch.object(reader, "find", ABSENT):
            return project_references(prompt, self.root)

    def test_a_refresh_that_fails_while_a_failure_is_handled_changes_nothing_else(self):
        self.build()
        expected = self.absent(NAMED)
        self.assertIn("board/rows/B42.md", expected)
        self.use(FakeEmbedder(fail=owners.Unavailable("the model timed out", True)))

        def denied(store):
            raise PermissionError("the state folder cannot be written")
        self.swap(owners.Store, "refresh", denied)
        self.assertEqual(project_references(NAMED, self.root), expected)

    def test_no_fault_of_the_layer_leaves_the_reader(self):
        self.build()
        expected = self.absent(NAMED)
        for fault in (RuntimeError("a bug"), OSError("a disk"), KeyError("a shape"), MemoryError()):
            with self.subTest(fault=type(fault).__name__), patch.object(reader, "find", side_effect=fault):
                self.assertEqual(project_references(NAMED, self.root), expected)
                self.assertIn("unavailable", proposal_references(REVIEW, "", self.root).splitlines()[0])

    def test_the_proposal_says_when_the_committed_records_could_not_be_read(self):
        self.build()
        with patch.object(reader, "_git", side_effect=subprocess.TimeoutExpired("git", .35)):
            result = proposal_references(REVIEW, "Bir bekçi kuralım", self.root)
        self.assertIn("could not be read", result)
        self.assertNotIn("no committed pointer found", result)
        self.assertNotIn("only the literal pointers", result)

    def test_owners_found_in_an_incomplete_index_are_not_called_literal_pointers(self):
        self.build()
        rows = "".join(f"| B{n} | 2026-09-01 | **Seat {n}.** Work number {n}. |\n" for n in range(100, 400))
        write(self.root, BOARD, ROWS + rows)
        git(self.root, "commit", "-qam", "A large board")
        notice, question = proposal_references(REVIEW, "", self.root).split("\nQuestion:", 1)
        self.assertIn("incomplete", notice)
        self.assertNotIn("only the literal pointers", notice)
        self.assertIn("[B30]", question)

    def test_a_code_of_3001_characters_is_never_an_address_and_the_byte_limit_holds(self):
        long = "B" + "7" * 3000
        write(self.root, BOARD, ROWS + f"| {long} | 2026-09-01 | **Review seat.** Every review is read. |\n")
        git(self.root, "commit", "-qam", "A row with an unbounded code")
        self.build()
        self.assertNotIn("7" * 40, project_references(REVIEW, self.root))
        both = proposal_references(REVIEW, REVIEW, self.root)
        self.assertNotIn("7" * 40, both)
        for part in both.split("\nProposal:", 1):
            self.assertIn("[B30]", part)
            self.assertLessEqual(len(part.encode()), 2400)


class OurFolder(LookupCase):
    """~/.local/state/dxb/lookup is used only when every step to it is this user's own real directory."""

    def refused(self, elsewhere):
        self.assertNotEqual(self.refresh(), 0)
        self.assertNotIn("[B30]", project_references(REVIEW, self.root))
        self.assertEqual(self.spawned, [])
        self.assertIn("unavailable", proposal_references(REVIEW, "", self.root).splitlines()[0])
        self.assertEqual(sorted(p.name for p in elsewhere.rglob("*")), [])

    def test_a_linked_lookup_folder_is_not_followed(self):
        elsewhere = self.home / "elsewhere"
        elsewhere.mkdir()
        self.state.parent.mkdir(parents=True)
        self.state.symlink_to(elsewhere)
        self.refused(elsewhere)

    def test_a_linked_parent_folder_is_not_followed(self):
        elsewhere = self.home / "elsewhere"
        elsewhere.mkdir()
        self.state.parent.parent.mkdir(parents=True)
        self.state.parent.symlink_to(elsewhere)
        self.refused(elsewhere)

    def test_a_folder_of_another_user_is_neither_used_nor_changed(self):
        self.state.mkdir(parents=True, mode=0o755)
        with patch.object(os, "getuid", return_value=os.getuid() + 1):
            self.assertNotEqual(self.refresh(), 0)
        self.assertEqual(self.state.stat().st_mode & 0o777, 0o755)
        self.assertEqual(list(self.state.iterdir()), [])


if __name__ == "__main__":
    unittest.main()
