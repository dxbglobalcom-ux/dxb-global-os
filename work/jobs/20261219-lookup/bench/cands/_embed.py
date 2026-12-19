"""Shared body of the embedding candidates: precomputed owner index (index/<model>-<variant>.npz) + one query embedding."""
import sys, numpy as np
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
import emb, owners as O

class Finder:
    def __init__(self, model, variant, T, D):
        self.model, self.T, self.D = model, T, D
        M, ids, key = emb.load(model, variant)
        if key != O.tree_key():
            print(f"[{model}-{variant}] index built on records {key}, HEAD now {O.tree_key()}: rebuild with emb.py", file=sys.stderr)
        self.M = M; self.owners = sorted(set(ids), key=ids.index)
        self.col = np.array([self.owners.index(i) for i in ids])
    def scores(self, sentence):
        s = (emb.query(self.model, [sentence]) @ self.M.T)[0]
        out = np.full(len(self.owners), -1.0); np.maximum.at(out, self.col, s)
        return out
    def ranked(self, sentence, k=5):
        sc = self.scores(sentence); o = np.argsort(-sc)[:k]
        return [(str(self.owners[i]), float(sc[i])) for i in o]
    def find(self, sentence):
        r = self.ranked(sentence)
        top = r[0][1]
        return [o for o, s in r if s >= self.T and s >= top - self.D]
