"""Which committed owner (a board row or a CEO wishes bullet) a sentence is about. Addresses only.

Two local embedding models, served by Ollama on the loopback and kept on the CPU, score every owner's own text;
the two cosines are summed. The vectors live outside Git under ~/.local/state/dxb/lookup/, keyed by the blob ids
of the board and the wishes file, the model names and the owner-text recipe. find() is the interface, and
`python3 -B dxb_owner_index.py --refresh <root>` is the detached rebuild that find() starts. Nothing here decides
what applies, and finding no owner never proves there is none.
"""
from array import array
import hashlib
import json
import math
import os
from pathlib import Path
import re
import subprocess
import sys
import threading
import time
from typing import NamedTuple

from dxb_decisions import BOARD, WISHES
from dxb_owner_index_file import Index, read, write

RECIPE = "board row cells after code and date | section title: bullet; 2000 chars; gemma title none; 1"
# (model, query form, document form), the forms each model's card documents.
MODELS = (("embeddinggemma", "task: search result | query: {}", "title: none | text: {}"), ("bge-m3", "{}", "{}"))
NAMES = [m for m, _, _ in MODELS]
SERVICE = ("127.0.0.1", 11434)
KEEP = "24h"                            # every request renews it: both models stay loaded while sessions work
OPTIONS = {"num_gpu": 0, "num_thread": 8}
PER_OWNER = .2                          # seconds per owner, both models, on this CPU (266 owners in 42 s)
DEAD_LOCK = 900                         # seconds after which a refresh's lock is a dead refresh's
QUERY = 2000                            # characters of a sentence that are embedded
ROW = re.compile(r"^\| *([A-Z][0-9]+[a-z]?(?:-[a-z]+)?) *\|")
SECTION = re.compile(r"^## (\d+)\. (.*)")


class Mode(NamedTuple):
    seconds: float      # the whole lookup's time, index included
    most: int           # owners per sentence
    floor: float        # least summed cosine of the two models (0..2)
    spread: float       # how far below the best owner another may stand
    inline: bool        # may embed changed owners itself, and is told why the lookup failed


# Tuned on the training probes only (2026-12-19): the prompt's floor stands mid-plateau (.85-.875 score alike);
# the proposal's is the knee below which unrelated sentences gain owners and positives gain almost nothing.
PROMPT = Mode(.25, 3, .862, .2, False)
PROPOSAL = Mode(10.0, 5, .80, .3, True)


class Unavailable(Exception):
    """The lookup could not run. `cold` marks a timeout, after which the models are warmed in the background."""

    def __init__(self, why, cold=False):
        super().__init__(why)
        self.cold = cold


def _clean(text):
    text = re.sub(r"<!--.*?-->", " ", text, flags=re.S)
    text = re.sub(r"Full record: board/rows/\S+", " ", text)
    text = re.sub(r"`[^`]*/[^`]*`", " ", text)
    text = re.sub(r"\[\[([^\]]+)\]\]", r"\1", text)
    text = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", text)
    text = text.replace("**", "").replace("`", "").replace("*", "")
    return re.sub(r"\s+", " ", text).strip()


def owner_texts(texts):
    """Every owner's id and own text, in file order: board rows (`B41`), then wishes bullets (`W7:140`)."""
    found = {}
    for line in texts.get(BOARD, "").split("\n"):
        if row := ROW.match(line):
            cells = [c.strip() for c in line.strip().strip("|").split(" | ")]
            dated = len(cells) > 1 and re.fullmatch(r"\d{4}-\d{2}-\d{2}.*", cells[1])
            found.setdefault(row[1], _clean(" ".join(cells[2:] if dated else cells[1:])))
    lines, section = texts.get(WISHES, "").split("\n"), None
    for number, line in enumerate(lines, 1):
        if heading := SECTION.match(line):
            section, title = int(heading[1]), heading[2].strip()
        elif line.startswith("- ") and section is not None:
            body = [line[2:]]
            for more in lines[number:]:
                if not more.strip() or more.startswith(("- ", "#")):
                    break
                body.append(more.strip())
            found[f"W{section}:{number}"] = f"{title}: {_clean(' '.join(body))}"
    return {owner: text[:2000] for owner, text in found.items() if text}


def address(owner, files):
    """The addresses the reader already uses for an owner; the row file only when it is in the tree."""
    if ":" in owner:
        section, line = owner[1:].split(":")
        return [f"{WISHES} §{section}:{line}"]
    row = f"board/rows/{owner}.md"
    return [f"{BOARD} [{owner}]", *([row] if row in files else [])]


def _digest(text):
    return hashlib.sha1(text.encode()).hexdigest()[:20]


def _key(files):
    blobs = [files.get(path, b"-").decode("ascii", "replace") for path in (BOARD, WISHES)]
    return hashlib.sha1(json.dumps([RECIPE, NAMES, blobs]).encode()).hexdigest()


def ollama_embed(model, texts, seconds):
    """One request to the local service. Returns its raw vectors; every fault is Unavailable, said plainly."""
    import http.client
    body = json.dumps({"model": model, "input": texts, "keep_alive": KEEP, "options": OPTIONS})
    connection = http.client.HTTPConnection(*SERVICE, timeout=max(seconds, .01))
    try:
        connection.request("POST", "/api/embed", body, {"Content-Type": "application/json"})
        answer = connection.getresponse()
        raw = answer.read(64 << 20)
    except ConnectionRefusedError:
        raise Unavailable("the local embedding service is not running (connection refused)") from None
    except TimeoutError:
        raise Unavailable(f"{model} did not answer within {seconds:.2f} s", cold=True) from None
    except (OSError, http.client.HTTPException) as error:
        raise Unavailable(f"the local embedding service failed ({type(error).__name__})") from None
    finally:
        connection.close()
    if answer.status == 404:
        raise Unavailable(f"the model {model} is missing from the local service")
    if answer.status != 200:
        raise Unavailable(f"the local embedding service answered HTTP {answer.status}")
    try:
        return json.loads(raw)["embeddings"]
    except (ValueError, KeyError, TypeError):
        raise Unavailable(f"{model} gave a malformed answer") from None


embed = ollama_embed    # the seam: (model, texts, seconds) -> vectors; tests put a fake here


def _unit(model, vectors, count):
    """Check an answer's shape and scale each vector to unit length."""
    try:
        if not isinstance(vectors, list) or len(vectors) != count:
            raise ValueError
        out, size = [], None
        for vector in vectors:
            if (not isinstance(vector, list) or not 8 <= len(vector) <= 8192 or size not in (None, len(vector))
                    or not all(type(x) in (int, float) for x in vector)):
                raise ValueError
            size, norm = len(vector), math.sqrt(math.sumprod(vector, vector))
            if not 0 < norm < math.inf:
                raise ValueError
            out.append([x / norm for x in vector])
        return out
    except ValueError:
        raise Unavailable(f"{model} gave a malformed answer") from None


def _embed(texts, deadline, form):
    """Embed the same texts with both models at once, in batches of 16; per model, a list of unit vectors."""
    results, errors = {}, []

    def run(model, shape):
        try:
            vectors = []
            for start in range(0, len(texts), 16):
                batch = [shape.format(t) for t in texts[start:start + 16]]
                vectors += _unit(model, embed(model, batch, deadline - time.monotonic()), len(batch))
            results[model] = vectors
        except Unavailable as error:
            errors.append(error)
        except Exception as error:      # a fault in an adapter is the same silent absence on the prompt path
            errors.append(Unavailable(f"{model} failed ({type(error).__name__})"))

    threads = [threading.Thread(target=run, args=(m, forms[form]), daemon=True) for m, *forms in MODELS]
    for thread in threads:
        thread.start()
    for thread in threads:
        thread.join(max(0, deadline - time.monotonic()))
    if errors:
        raise errors[0]
    if len(results) < len(MODELS):
        raise Unavailable("the local embedding service did not answer in time", cold=True)
    return [results[m] for m, _, _ in MODELS]


def _rank(index, queries, mode):
    """Owners above the mode's floor and within its spread of the best, best first, per sentence."""
    stride, view, found = sum(index.dims), memoryview(index.data), []
    if not index.owners:
        return [[] for _ in queries[0]]
    for q in range(len(queries[0])):
        vectors = [per_model[q] for per_model in queries]
        if [len(v) for v in vectors] != index.dims:
            raise Unavailable("a model changed its vector size; the index must be rebuilt")
        scores = {}
        for i, (owner, _) in enumerate(index.owners):
            at, score = i * stride, 0.0
            for vector, size in zip(vectors, index.dims):
                score += math.sumprod(vector, view[at:at + size])
                at += size
            scores[owner] = max(score, scores.get(owner, -9.0))
        ranked = sorted(scores.items(), key=lambda pair: -pair[1])[:mode.most]
        top = ranked[0][1] if ranked else 0
        found.append([o for o, score in ranked if score >= mode.floor and score >= top - mode.spread])
    return found


class Store:
    """One checkout's index file and refresh lock, private to this user, outside the repository."""

    def __init__(self, root):
        self.root = Path(root)
        self.state = Path.home() / ".local/state/dxb/lookup"
        name = "owners-" + hashlib.sha1(str(self.root.resolve()).encode()).hexdigest()[:16]
        self.path, self.lock = self.state / f"{name}.idx", self.state / f"{name}.lock"

    def load(self):
        return read(self.path, NAMES)

    def save(self, index):
        write(self.path, index, NAMES)

    def rebuild(self, key, current, old, deadline):
        """Embed only owners whose text is new, reuse the rest by digest, and save the index atomically."""
        stride = sum(old.dims) if old else 0
        reuse = {digest: i for i, (_, digest) in enumerate(old.owners)} if old else {}
        digests = {owner: _digest(text) for owner, text in current.items()}
        todo = list(dict.fromkeys(t for o, t in current.items() if digests[o] not in reuse))
        fresh = dict(zip(todo, zip(*_embed(todo, deadline, 1)))) if todo else {}
        dims = [len(v) for v in next(iter(fresh.values()))] if fresh else (old.dims if old else [])
        if old and dims != old.dims:
            return self.rebuild(key, current, None, deadline)     # a model's vectors changed size: all again
        data = array("f")
        for owner, text in current.items():
            if text in fresh:
                for vector in fresh[text]:
                    data.extend(vector)
            else:
                at = reuse[digests[owner]] * stride
                data.extend(old.data[at:at + stride])
        index = Index(key, [(o, digests[o]) for o in current], dims, data)
        self.save(index)
        return index

    def refresh(self):
        """Start one detached rebuild unless one is already running."""
        try:
            self.state.mkdir(parents=True, exist_ok=True, mode=0o700)
            try:
                os.close(os.open(self.lock, os.O_CREAT | os.O_EXCL | os.O_WRONLY, 0o600))
            except FileExistsError:
                if time.time() - os.stat(self.lock).st_mtime < DEAD_LOCK:
                    return
                os.unlink(self.lock)
                os.close(os.open(self.lock, os.O_CREAT | os.O_EXCL | os.O_WRONLY, 0o600))
            _spawn(self.root)
        except OSError:
            self.lock.unlink(missing_ok=True)


def _spawn(root):
    subprocess.Popen([sys.executable, "-B", str(Path(__file__).resolve()), "--refresh", str(root)], cwd=root,
                     stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
                     start_new_session=True, close_fds=True)


def _usable(store, files, texts, mode, deadline):
    """The index to answer from, only for owners whose text is unchanged, and what the answer lacks."""
    index, key = store.load(), _key(files)
    if index and index.key == key:
        return index, ""
    current = owner_texts(texts)
    wanted = {(owner, _digest(text)) for owner, text in current.items()}
    missing = len(wanted - set(index.owners)) if index else len(wanted)
    if mode.inline and missing * PER_OWNER < deadline - time.monotonic() - 2:
        return store.rebuild(key, current, index, deadline), ""
    store.refresh()
    building = f"the owner index is being built in the background ({missing} owners to embed)"
    if not index:
        return None, f"unavailable: {building}; ask again in about a minute"
    return index.keep(wanted), f"incomplete: {building}; owners added or changed since were not searched"


def find(root, files, texts, queries, mode):
    """Possible owners' addresses for each sentence, best first, and the reason the answer is short ("" if none).

    PROMPT never waits beyond its budget, never builds, and its every failure is the same silent absence;
    PROPOSAL may embed changed owners itself and is told why the lookup could not run."""
    empty = [[] for _ in queries]
    if not queries or not (BOARD in files or WISHES in files):
        return empty, ""
    deadline, store = time.monotonic() + mode.seconds, Store(root)
    try:
        index, reason = _usable(store, files, texts, mode, deadline)
        if index is None:
            return empty, reason
        found = _rank(index, _embed([q[:QUERY] for q in queries], deadline, 0), mode)
    except Unavailable as error:
        if error.cold and not mode.inline:
            store.refresh()     # warms the models in the background; a later prompt finds them loaded
        return empty, f"unavailable: {error}"
    except Exception as error:  # the per-prompt path never breaks the hook
        return empty, f"unavailable: unexpected {type(error).__name__}"
    if time.monotonic() > deadline:
        return empty, "unavailable: the lookup ran out of time"
    return [[a for owner in owners for a in address(owner, files)] for owners in found], reason


def main(argv):
    """--refresh <root>: bring the index to HEAD's records and leave both models loaded."""
    if len(argv) != 3 or argv[1] != "--refresh":
        print("Usage: dxb_owner_index.py --refresh <repository root>", file=sys.stderr)
        return 2
    store = Store(argv[2])
    try:
        from dxb_project_memory import _records     # the reader's one way of reading HEAD (it imports this file)
        files, _, texts = _records(store.root)
        index, key = store.load(), _key(files)
        if index and index.key == key:
            _embed(["warm"], time.monotonic() + 60, 0)
        else:
            store.rebuild(key, owner_texts(texts), index, time.monotonic() + 900)
        return 0
    except (Unavailable, OSError, ValueError, subprocess.SubprocessError) as error:
        print(f"owner index not refreshed: {error}", file=sys.stderr)
        return 1
    finally:
        store.lock.unlink(missing_ok=True)


if __name__ == "__main__":
    sys.exit(main(sys.argv))
