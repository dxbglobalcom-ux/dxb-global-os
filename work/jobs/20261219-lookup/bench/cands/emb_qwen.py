"""A. qwen3-embedding 0.6B via the local Ollama service on CPU; owner text: line. Settings frozen, tuned on train.tsv only."""
from _embed import Finder
OLLAMA_MODEL = "qwen3-embedding:0.6b"
T, D = 0.4294, 0.1   # top owner must score >= T; others kept only within D of the top
_f = Finder("qwen", "line", T, D)
ranked, find = _f.ranked, _f.find
