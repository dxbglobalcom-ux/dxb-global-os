"""A. bge-m3 568M via the local Ollama service on CPU; owner text: line. Settings frozen, tuned on train.tsv only."""
from _embed import Finder
OLLAMA_MODEL = "bge-m3"
T, D = 0.5455, 0.06   # top owner must score >= T; others kept only within D of the top
_f = Finder("bge", "line", T, D)
ranked, find = _f.ranked, _f.find
