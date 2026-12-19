"""The owner lookup's two calls to the local embedding service (Ollama on the loopback, kept on the CPU).

Each call is one HTTP exchange that ends within its seconds as a whole and within a byte limit, however the
service answers. Every fault is Unavailable, said plainly.
"""
import http.client
import io
import json
import socket
import time

SERVICE = ("127.0.0.1", 11434)
KEEP = "24h"                            # every request renews it: both models stay loaded while sessions work
OPTIONS = {"num_gpu": 0, "num_thread": 8}
PER_TEXT = 32 << 10                     # bytes of answer allowed per embedded text (a 1024-float vector is 13 KB)
LISTING = 1 << 20                       # bytes allowed for the service's list of models


class Unavailable(Exception):
    """The lookup could not run. `refresh` marks a fault the background refresh cures: a model that timed out
    is warmed there, an index made with other vector sizes is rebuilt there."""

    def __init__(self, why, refresh=False):
        super().__init__(why)
        self.refresh = refresh


class _Received:
    """The bytes already read, in the one shape http.client parses an answer from."""

    def __init__(self, raw):
        self.raw = raw

    def makefile(self, *_):
        return io.BytesIO(self.raw)


def _exchange(method, path, body, seconds, most, who):
    """Send one request and read the whole answer before `seconds` pass and within `most` bytes: (status, body)."""
    deadline, raw = time.monotonic() + seconds, bytearray()
    head = (f"{method} {path} HTTP/1.1\r\nHost: {SERVICE[0]}\r\nConnection: close\r\n"
            f"Content-Type: application/json\r\nContent-Length: {len(body)}\r\n\r\n").encode()
    try:
        with socket.create_connection(SERVICE, timeout=max(seconds, .01)) as sock:
            sock.settimeout(max(deadline - time.monotonic(), .001))
            sock.sendall(head + body)
            while piece := sock.recv(1 << 16):
                raw += piece
                if len(raw) > most:
                    raise Unavailable(f"{who} sent more than the {most} bytes its answer may have")
                sock.settimeout(max(deadline - time.monotonic(), .001))     # the time left, not a fresh allowance
                if time.monotonic() >= deadline:
                    raise TimeoutError
        answer = http.client.HTTPResponse(_Received(bytes(raw)), method=method)
        answer.begin()
        return answer.status, answer.read()
    except ConnectionRefusedError:
        raise Unavailable("the local embedding service is not running (connection refused)") from None
    except TimeoutError:
        raise Unavailable(f"{who} did not answer within {seconds:.2f} s", refresh=True) from None
    except (OSError, http.client.HTTPException) as error:
        raise Unavailable(f"the local embedding service failed ({type(error).__name__})") from None


def ollama_embed(model, texts, seconds):
    """One embedding request. Returns the service's raw vectors, one per text."""
    body = json.dumps({"model": model, "input": texts, "keep_alive": KEEP, "options": OPTIONS}).encode()
    status, raw = _exchange("POST", "/api/embed", body, seconds, 4096 + PER_TEXT * len(texts), model)
    if status == 404:
        raise Unavailable(f"the model {model} is missing from the local service")
    if status != 200:
        raise Unavailable(f"the local embedding service answered HTTP {status}")
    try:
        return json.loads(raw)["embeddings"]
    except (ValueError, KeyError, TypeError):
        raise Unavailable(f"{model} gave a malformed answer") from None


def ollama_revisions(models, seconds):
    """Each model's digest as the service lists it now (GET /api/tags), in the models' order."""
    status, raw = _exchange("GET", "/api/tags", b"", seconds, LISTING, "the local embedding service")
    if status != 200:
        raise Unavailable(f"the local embedding service answered HTTP {status}")
    try:
        listed = {entry["name"]: entry["digest"] for entry in json.loads(raw)["models"]}
    except (ValueError, KeyError, TypeError):
        raise Unavailable("the local embedding service listed its models in a malformed answer") from None
    digests = [listed.get(model) or listed.get(f"{model}:latest") for model in models]
    for model, digest in zip(models, digests):
        if not isinstance(digest, str) or not 0 < len(digest) <= 128:
            raise Unavailable(f"the model {model} is missing from the local service")
    return digests
