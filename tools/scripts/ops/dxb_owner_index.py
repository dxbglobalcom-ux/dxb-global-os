"""Which committed owner (a board row or a CEO wishes bullet) a sentence is about. Addresses only.

Two local embedding models, served by Ollama on the loopback and kept on the CPU, score every owner's own text;
the two cosines are summed. The vectors live outside Git under ~/.local/state/dxb/lookup/, keyed by the blob ids
of the board and the wishes file, the model names and the owner-text recipe, and are believed only while they
match the present records. find() is the interface, and `python3 -B dxb_owner_index.py --refresh <root>` is the
detached rebuild that find() starts: one at a time, under a lock the refreshing process holds. Nothing here
decides what applies, and finding no owner never proves there is none.
"""
from array import array
import hashlib
import json
import math
import os
from pathlib import Path
import re
import signal
import subprocess
import sys
import threading
import time
from typing import NamedTuple

from dxb_decisions import BOARD, WISHES
from dxb_owner_index_file import (Index, NotOurs, OWNER, hold, open_folder, read, stamp, stamped_within,
                                  take_lock, write)
from dxb_owner_service import Unavailable, ollama_embed, ollama_revisions

RECIPE = "board row cells after code and date | section title: bullet; 2000 chars; gemma title none; 1"
# (model, query form, document form), the forms each model's card documents.
MODELS = (("embeddinggemma", "task: search result | query: {}", "title: none | text: {}"), ("bge-m3", "{}", "{}"))
NAMES = [m for m, _, _ in MODELS]
PER_OWNER = .2                          # seconds per owner, both models, on this CPU (266 owners in 42 s)
REFRESH = 900                           # seconds a refresh may live; at the end its process exits
BACKOFF = 300                           # seconds after a failed refresh in which no other is started
ROUNDS = 3                              # rebuilds one refresh makes when HEAD moves while it embeds
QUERY = 2000                            # characters of a sentence that are embedded
ROW = re.compile(r"^\| *([A-Z][0-9]+[a-z]?(?:-[a-z]+)?) *\|")
SECTION = re.compile(r"^## (\d+)\. (.*)")


class Mode(NamedTuple):
    seconds: float      # the whole lookup's time, index included
    most: int           # owners per sentence
    floor: float        # least summed cosine of the two models (0..2)
    spread: float       # how far below the best owner another may stand
    inline: bool        # may embed changed owners itself, and is told why the lookup failed
    owners_only: bool = False   # its rebuild checks HEAD by the board and the wishes file alone, no other record


# Tuned on the training probes only (2026-12-19): the prompt's floor stands mid-plateau (.85-.875 score alike);
# the proposal's is the knee below which unrelated sentences gain owners and positives gain almost nothing.
PROMPT = Mode(.25, 3, .862, .2, False)
PROPOSAL = Mode(10.0, 5, .80, .3, True)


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
    return {owner: text[:2000] for owner, text in found.items() if text and OWNER.fullmatch(owner)}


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


embed = ollama_embed    # the seam: (model, texts, seconds) -> vectors; tests put a fake here
revisions = ollama_revisions    # and beside it: (models, seconds) -> each model's digest as the service lists it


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
        raise Unavailable("the local embedding service did not answer in time", refresh=True)
    return [results[m] for m, _, _ in MODELS]


def _rank(index, queries, mode):
    """Owners above the mode's floor and within its spread of the best, best first, per sentence."""
    stride, view, found = sum(index.dims), memoryview(index.data), []
    if not index.owners:
        return [[] for _ in queries[0]]
    for q in range(len(queries[0])):
        vectors = [per_model[q] for per_model in queries]
        if [len(v) for v in vectors] != index.dims:
            raise Unavailable("a model changed its vector size; the index must be rebuilt", refresh=True)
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
    """One checkout's index file, refresh lock and failure stamp in the state folder, held open while in use."""

    def __init__(self, root):
        self.root = Path(root)
        self.name = "owners-" + hashlib.sha1(str(self.root.resolve()).encode()).hexdigest()[:16]
        self.folder = open_folder()

    def __enter__(self):
        return self

    def __exit__(self, *_):
        os.close(self.folder)

    def load(self):
        return read(self.folder, self.name + ".idx", NAMES)

    def lock(self):
        return take_lock(self.folder, self.name + ".lock")

    def failed(self, failed):
        stamp(self.folder, self.name + ".failed", failed)

    def rebuild(self, key, current, old, now, deadline, owners_only=False):
        """Embed only owners whose text is new and reuse the rest by digest; `now` is the models' digests.
        The caller holds the lock. The file is replaced only if HEAD's records are still the ones built for:
        the reader's whole read says so, or with `owners_only` the two records that decide ownership."""
        stride = sum(old.dims) if old else 0
        reuse = {digest: i for i, (_, digest) in enumerate(old.owners)} if old else {}
        digests = {owner: _digest(text) for owner, text in current.items()}
        todo = list(dict.fromkeys(t for o, t in current.items() if digests[o] not in reuse))
        fresh = dict(zip(todo, zip(*_embed(todo, deadline, 1)))) if todo else {}
        dims = [len(v) for v in next(iter(fresh.values()))] if fresh else (old.dims if old else [])
        if old and dims != old.dims:
            return self.rebuild(key, current, None, now, deadline, owners_only)    # a model's vectors changed size
        data = array("f")
        for owner, text in current.items():
            if text in fresh:
                for vector in fresh[text]:
                    data.extend(vector)
            else:
                at = reuse[digests[owner]] * stride
                data.extend(old.data[at:at + stride])
        index = Index(key, [(o, digests[o]) for o in current], dims, data, now)
        if _key(_owner_blobs(self.root) if owners_only else _snapshot(self.root)[0]) == key:
            write(self.folder, self.name + ".idx", index, NAMES)
        return index

    def refresh(self):
        """Start one detached rebuild and say what became of the index. None starts while another runs, and
        none within BACKOFF seconds of a failed one."""
        waiting = f"could not be refreshed and is tried again within {BACKOFF // 60} minutes"
        if stamped_within(self.folder, self.name + ".failed", BACKOFF):
            return waiting
        held = self.lock()
        if held is None:
            return "is being refreshed by another process"
        try:
            _spawn(self.root, held)
        except OSError:
            self.failed(True)
            return waiting
        finally:
            os.close(held)
        return "is being built in the background"


def _spawn(root, held):
    """The detached refresh. It inherits the lock `held` and holds it for as long as it lives."""
    subprocess.Popen([sys.executable, "-B", str(Path(__file__).resolve()), "--refresh", str(root), str(held)],
                     cwd=root, stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
                     start_new_session=True, close_fds=True, pass_fds=(held,))


def _snapshot(root):
    """HEAD's records, read the reader's one way (the reader imports this file, so its import waits until here)."""
    from dxb_project_memory import _records
    return _records(root)


def _owner_blobs(root):
    """HEAD's board and wishes file by blob id, listed the reader's way: a fault in any other record is not met."""
    from dxb_project_memory import RECORD_MOST, _listed
    return {path: oid for path, oid, size in _listed(root, BOARD, WISHES) if int(size) <= RECORD_MOST}


def _pairs(current):
    return {(owner, _digest(text)) for owner, text in current.items()}


def _reusable(index, deadline):
    """The models' digests as the service lists them now, and `index` only if these models made it with the
    vector sizes they give now. It leaves both models loaded."""
    now = revisions(NAMES, min(10, max(deadline - time.monotonic(), .01)))
    sizes = [len(vectors[0]) for vectors in _embed(["warm"], deadline, 0)]
    return now, index if index and index.revisions == now and index.dims == sizes else None


def _usable(store, files, texts, mode, deadline):
    """The index to answer from, only for owners whose text is unchanged, and what the answer lacks."""
    index, key, current = store.load(), _key(files), owner_texts(texts)
    wanted = _pairs(current)
    if index and index.key == key and set(index.owners) == wanted:
        return index, ""
    missing = len(wanted - set(index.owners)) if index else len(wanted)
    held = store.lock() if mode.inline and missing * PER_OWNER < deadline - time.monotonic() - 2 else None
    if held is not None:
        try:
            now, old = _reusable(store.load(), deadline)    # read again: a refresh may have ended before the lock
            missing = len(wanted - set(old.owners)) if old else len(wanted)
            if missing * PER_OWNER < deadline - time.monotonic() - 2:
                return store.rebuild(key, current, old, now, deadline, mode.owners_only), ""
        finally:
            os.close(held)
    state = f"the owner index {store.refresh()} ({missing} owners to embed)"
    if not index:
        return None, f"unavailable: {state}; ask again in about a minute"
    return index.keep(wanted), f"incomplete: {state}; owners added or changed since were not searched"


def find(root, files, texts, queries, mode):
    """Possible owners' addresses for each sentence, best first, and the reason the answer is short ("" if none).

    PROMPT never waits beyond its budget, never builds, and its every failure is the same silent absence;
    PROPOSAL may embed changed owners itself and is told why the lookup could not run."""
    empty = [[] for _ in queries]
    if not queries or not (BOARD in files or WISHES in files):
        return empty, ""
    deadline, found, cure = time.monotonic() + mode.seconds, None, False
    try:
        with Store(root) as store:
            try:
                index, reason = _usable(store, files, texts, mode, deadline)
                if index is not None:
                    found = _rank(index, _embed([q[:QUERY] for q in queries], deadline, 0), mode)
            except Unavailable as error:
                reason, cure = f"unavailable: {error}", error.refresh
            if cure:            # outside the handler: it warms the models or rebuilds, for a later prompt
                store.refresh()
    except NotOurs as error:
        return empty, f"unavailable: {error}"
    except Exception as error:  # the per-prompt path never breaks the hook
        return empty, f"unavailable: unexpected {type(error).__name__}"
    if found is None:
        return empty, reason
    if time.monotonic() > deadline:
        return empty, "unavailable: the lookup ran out of time"
    return [[a for owner in owners for a in address(owner, files)] for owners in found], reason


def _refresh(store, deadline):
    """Bring the index to HEAD's records and the service's present models: "" or why it could not be done."""
    try:
        for _round in range(ROUNDS):    # HEAD may move while owners are embedded; a moved round is made again
            files, _, texts = _snapshot(store.root)
            key, current = _key(files), owner_texts(texts)
            now, index = _reusable(store.load(), deadline)
            if index and index.key == key and set(index.owners) == _pairs(current):
                return ""
            store.rebuild(key, current, index, now, deadline)
        return f"the committed records changed during each of {ROUNDS} rebuilds"
    except Exception as error:      # whatever it was, the refresh ends as a failed one and leaves its stamp
        return str(error) or type(error).__name__


def main(argv):
    """--refresh <root> [lock descriptor]: bring the index to HEAD's records and leave both models loaded.

    One refresh runs at a time, holding the lock while its process lives. It ends within REFRESH seconds
    whatever it waits on, and one that failed leaves the stamp that holds the next one off."""
    if len(argv) not in (3, 4) or argv[1] != "--refresh":
        print("Usage: dxb_owner_index.py --refresh <repository root>", file=sys.stderr)
        return 2
    try:
        store = Store(argv[2])
        held = int(argv[3]) if len(argv) == 4 else store.lock()
    except (NotOurs, OSError, ValueError) as error:
        print(f"owner index not refreshed: {error}", file=sys.stderr)
        return 1
    if held is None or not hold(held):
        print("owner index not refreshed: another refresh is running", file=sys.stderr)
        return 3
    outcome = []
    worker = threading.Thread(target=lambda: outcome.append(_refresh(store, time.monotonic() + REFRESH)), daemon=True)
    worker.start()
    worker.join(REFRESH)
    error = outcome[0] if outcome else f"it did not end within {REFRESH} s"
    if error:
        print(f"owner index not refreshed: {error}", file=sys.stderr)
    try:
        store.failed(bool(error))
    finally:
        if not outcome:
            os._exit(1)         # the stalled thread is not waited for
    os.close(held)
    os.close(store.folder)
    return 1 if error else 0


if __name__ == "__main__":
    signal.alarm(REFRESH + 60)  # the kernel's end, should the deadline's own bookkeeping stall
    sys.exit(main(sys.argv))
