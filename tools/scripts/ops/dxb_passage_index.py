"""The in-process index of committed text behind construction recall: words, passages and their ranking."""
from collections import Counter, defaultdict
import math
import re

import dxb_project_memory as memory
from dxb_decisions import ALIASES, IGNORE, LEDGER, ledger
from dxb_recall import _normalize

CODE = re.compile(r"foundation/[a-z0-9-]+/src/(?:[a-z0-9_-]+/)*[a-zA-Z0-9_-]+\.ts|tools/scripts/ops/dxb_[a-z0-9_]+\.py")
STOP = IGNORE | memory.GENERIC | set(
    "every each than then also into after before over make made could would want using used through "
    "their them those these other some more most need first last work holding company global please "
    "because doing being were yourself makes tell give wants without whether will gets help "
    "like about good better much many even also everything each different such possible same during "
    "answer question explain doing know best must then something anything right here find "
    "the and for you how its all are can was has who why but not one any may new use our out "
    "bir birsey bunu ayni bunlar olarak isini varsa bizim bununla ilgili tumu bana nasil".split())


def _words(text):
    return [ALIASES.get(w, w) for w in _normalize(text).split()
            if w not in STOP and len(w) >= 3 and not w.isnumeric()]


def _passages(path, text):
    """Point to the start of a paragraph, ledger entry or matching code line."""
    if path == LEDGER:
        entries = ledger(text)
        line, offset = 1, 0
        for match in re.finditer(r'"([a-z0-9._-]{1,110})"\s*:\s*\{', text):
            line += text.count("\n", offset, match.start())
            offset = match.start()
            if match[1] in entries:
                row = entries[match[1]][1]
                yield line, match[1] + " " + " ".join(
                    s for k, s in row.items() if isinstance(s, str) and k not in ("where", "date"))
        return
    if CODE.fullmatch(path):
        for number, line in enumerate(text.split("\n"), 1):
            if line.strip():
                yield number, re.sub(r"(?<=[a-z])(?=[A-Z])", " ", line)
        return
    paragraph = []
    for number, line in enumerate(text.split("\n"), 1):
        if paragraph and (not line.strip() or line.startswith("#") or len(paragraph) >= 10):
            yield start, " ".join(paragraph)
            paragraph.clear()
        if line.strip():
            if not paragraph:
                start = number
            paragraph.append(line)
    if paragraph:
        yield start, " ".join(paragraph)


class Passages:
    """An in-process inverted index of the selected committed text only."""

    def __init__(self):
        self.items = []
        self.postings = defaultdict(list)

    def add(self, pointer, text):
        words = _words(text)
        if not words:
            return
        for word in set(words):
            self.postings[word].append(len(self.items))
        self.items.append((pointer, words))

    def rank(self, sentences):
        scores = Counter()
        for sentence in sentences:
            words = _words(sentence)
            pairs = memory._pairs(words)
            weights = Counter()
            count = Counter()
            terms = set(words)
            for word in sorted(terms):
                postings = self.postings.get(word)
                if not postings:
                    continue
                weight = math.log((len(self.items) + 1) / len(postings))
                for i in postings:
                    weights[i] += weight
                    count[i] += 1
            for i, n in count.items():
                # Two incidental words in a large collection are common. Require
                # a phrase or wider agreement, plus evidence that is distinctive
                # in this corpus. No single-word guessing from a longer request.
                if n < 2:
                    continue
                pointer, passage = self.items[i]
                adjacent = len(pairs & memory._pairs(passage))
                coverage = n / len(terms)
                specificity = weights[i] / math.log(len(self.items) + 1)
                if n == 2 and (not adjacent or specificity < 1.05 or coverage < .4):
                    continue
                if n >= 3 and (specificity < 1.2 or (coverage < .35 and adjacent < 2)):
                    continue
                score = (weights[i] + 4 * adjacent) / (1 + len(passage) / 200)
                scores[pointer] = max(score, scores[pointer])
        return scores
