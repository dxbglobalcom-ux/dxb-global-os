"""D1. Hybrid of two local embedders: owner score = embeddinggemma cosine + bge-m3 cosine (owner text: row line / bullet).
Both queries go to the local Ollama service on CPU in parallel. Settings frozen, tuned on train.tsv only."""
import numpy as np
from concurrent.futures import ThreadPoolExecutor
from _embed import Finder
OLLAMA_MODEL = "bge-m3"          # the bench unloads this one for its cold-start figure (gemma stays as it is)
T, D = 0.862, 0.2
_a, _b = Finder("gemma", "line", 0, 0), Finder("bge", "line", 0, 0)
assert _a.owners == _b.owners
_pool = ThreadPoolExecutor(2)
def ranked(sentence, k=5):
    fa, fb = _pool.submit(_a.scores, sentence), _pool.submit(_b.scores, sentence)
    s = fa.result() + fb.result(); o = np.argsort(-s)[:k]
    return [(str(_a.owners[i]), float(s[i])) for i in o]
def find(sentence):
    r = ranked(sentence); top = r[0][1]
    return [o for o, s in r if s >= T and s >= top - D]
