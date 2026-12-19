"""The owner lookup's test double and test case: a fake embedder with fixed small vectors, no service.

A text containing one of a concept's stems gets that concept's axis; a text with none gets an axis of its own
(a hash of the text over many spare axes), so unrelated texts stand apart from every owner. The two fake models
differ as the real ones do: each has its own vector size and one concept it cannot see, so an owner found
through that concept is found by the other model alone.
"""
import hashlib
import os
from pathlib import Path
import tempfile
import threading
import time
import unittest
from unittest.mock import patch

import dxb_owner_index as owners
from dxb_proposal_fixture import BOARD, ROWS, git, holding_fixture, init_repo, write

CONCEPTS = (("review", "incele"), ("watch", "izle", "sürüm"), ("financ", "fatura"), ("client card", "müşteri kart"),
            ("web studio", "web stüdyo"), ("dream", "rüya"), ("loop", "döngü"), ("master", "usta"),
            ("revision", "düzelt"), ("supply", "tedarik"), ("ghost", "hayalet"))
SPARE = {"embeddinggemma": 1000, "bge-m3": 1200}
BLIND = {"embeddinggemma": ("supply", "tedarik"), "bge-m3": ("ghost", "hayalet")}
DOCUMENTS = 14      # the synthetic holding's owners: nine board rows and five wishes bullets


def vector(text, model="bge-m3", extra=0):
    low = text.lower()
    hits = [1.0 if stems != BLIND[model] and any(stem in low for stem in stems) else 0.0 for stems in CONCEPTS]
    spare = [0.0] * (SPARE[model] + extra)
    if not any(hits):
        spare[int(hashlib.sha1(text.encode()).hexdigest(), 16) % len(spare)] = 1.0
    return hits + spare


class FakeEmbedder:
    """Call it as the module's embed(model, texts, seconds). Records every text it was asked for."""

    def __init__(self, *, fail=None, delay=0.0, extra=0):
        self.calls, self.fail, self.delay, self.extra = [], fail, delay, extra
        self.digests = {"embeddinggemma": "digest-gemma-1", "bge-m3": "digest-bge-1"}
        self.lock = threading.Lock()

    def __call__(self, model, texts, seconds):
        with self.lock:
            self.calls.append((model, list(texts)))
        if self.delay:
            time.sleep(self.delay)
        if self.fail:
            raise self.fail
        return [vector(t, model, self.extra) for t in texts]

    def revisions(self, models, seconds):
        """The module's revisions(models, seconds): each model's digest as the service would list it."""
        if self.fail:
            raise self.fail
        return [self.digests[m] for m in models]

    def embedded(self, model):
        return [t for m, texts in self.calls if m == model for t in texts]


class LookupCase(unittest.TestCase):
    """The synthetic holding committed under a private HOME, the fake embedder in place of the service, and a
    stand-in for the detached refresh: it starts nothing and holds the refresh lock it was handed until finish()."""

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
        self.spawned, self.held = [], []
        self.swap(owners, "_spawn", self.spawn)
        self.addCleanup(self.finish)
        self.state = self.home / ".local/state/dxb/lookup"

    def swap(self, target, name, value, **how):
        change = patch.object(target, name, value, **how)
        change.start()
        self.addCleanup(change.stop)

    def use(self, embedder):
        self.swap(owners, "embed", embedder)
        if isinstance(embedder, FakeEmbedder):
            self.swap(owners, "revisions", embedder.revisions)

    def spawn(self, root, lock):
        self.spawned.append(root)
        self.held.append(os.dup(lock))

    def finish(self):
        """The stand-in refresh ends: its lock is free again."""
        while self.held:
            os.close(self.held.pop())

    def refresh(self):
        """Run the refresh itself in this process; its exit code."""
        return owners.main(["dxb_owner_index.py", "--refresh", str(self.root)])

    def build(self):
        self.finish()
        self.assertEqual(self.refresh(), 0)

    def index_file(self):
        found = [p for p in self.state.iterdir() if p.suffix == ".idx"]
        self.assertEqual(len(found), 1)
        return found[0]

    def commit_board(self, old, new):
        write(self.root, BOARD, ROWS.replace(old, new))
        git(self.root, "commit", "-qam", "Synthetic board edit")
