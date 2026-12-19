"""A fake embedder for the owner lookup's tests: fixed small vectors, no service.

A text containing one of a concept's stems gets that concept's axis; a text with none gets an axis of its own
(a hash of the text over many spare axes), so unrelated texts stand apart from every owner.
"""
import hashlib
import threading
import time

CONCEPTS = (("review", "incele"), ("watch", "izle", "sürüm"), ("financ", "fatura"), ("client card", "müşteri kart"),
            ("web studio", "web stüdyo"), ("dream", "rüya"), ("loop", "döngü"), ("master", "usta"),
            ("revision", "düzelt"), ("supply", "tedarik"), ("ghost", "hayalet"))
SPARE = 1000


def vector(text):
    low = text.lower()
    hits = [1.0 if any(stem in low for stem in stems) else 0.0 for stems in CONCEPTS]
    spare = [0.0] * SPARE
    if not any(hits):
        spare[int(hashlib.sha1(text.encode()).hexdigest(), 16) % SPARE] = 1.0
    return hits + spare


class FakeEmbedder:
    """Call it as the module's embed(model, texts, seconds). Records every text it was asked for."""

    def __init__(self, *, fail=None, delay=0.0):
        self.calls, self.fail, self.delay = [], fail, delay
        self.lock = threading.Lock()

    def __call__(self, model, texts, seconds):
        with self.lock:
            self.calls.append((model, list(texts)))
        if self.delay:
            time.sleep(self.delay)
        if self.fail:
            raise self.fail
        return [vector(t) for t in texts]

    def embedded(self, model):
        return [t for m, texts in self.calls if m == model for t in texts]
