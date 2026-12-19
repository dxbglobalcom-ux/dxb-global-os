"""A. embeddinggemma 300M via the local Ollama service on CPU; owner text: line. Settings frozen, tuned on train.tsv only."""
from _embed import Finder
OLLAMA_MODEL = "embeddinggemma"
T, D = 0.348, 0.1   # top owner must score >= T; others kept only within D of the top
_f = Finder("gemma", "line", T, D)
ranked, find = _f.ranked, _f.find
