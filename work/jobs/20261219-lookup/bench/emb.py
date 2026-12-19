"""Local embeddings through the machine's running Ollama service (loopback only), CPU forced (num_gpu 0).
Prefixes are the ones each model's card documents (checked 2026-12-19, cards saved under cards/)."""
import json, time, urllib.request, sys
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).parent))
import owners as O
HERE = Path(__file__).parent
URL = "http://127.0.0.1:11434/api/embed"
OPTS = {"num_gpu": 0, "num_thread": 8}
KEEP = "30m"
QWEN_TASK = "Given a web search query, retrieve relevant passages that answer the query"
MODELS = {
    # name: (ollama model, query format, document format)
    "gemma": ("embeddinggemma", "task: search result | query: {q}", "title: {title} | text: {text}"),
    "bge":   ("bge-m3", "{q}", "{text}"),
    "qwen":  ("qwen3-embedding:0.6b", "Instruct: " + QWEN_TASK + "\nQuery:{q}", "{text}"),
}
MAXC = {"line": 2000, "lineopen": 2400, "chunks": 1000}

def embed(model, texts, batch=16):
    out = []
    for i in range(0, len(texts), batch):
        body = json.dumps({"model": model, "input": texts[i:i+batch], "options": OPTS, "keep_alive": KEEP}).encode()
        req = urllib.request.Request(URL, body, {"Content-Type": "application/json"})
        with urllib.request.urlopen(req, timeout=600) as r:
            out += json.load(r)["embeddings"]
    v = np.asarray(out, dtype=np.float32)
    return v / np.linalg.norm(v, axis=1, keepdims=True)

def doc_texts(o, variant):
    if variant == "line": items = [o["line"]]
    elif variant == "lineopen": items = [(o["title"] + ". " if o["title"] and o["kind"] == "board" else "") + o["line"][:1000] + " " + o["opening"][:1200]]
    else: items = o["chunks"] if o["kind"] == "board" else [o["line"]]
    return [t[:MAXC[variant]] for t in items if t.strip()]

def build(name, variant):
    model, _, dfmt = MODELS[name]
    ids, texts = [], []
    for o in O.owners():
        for t in doc_texts(o, variant):
            ids.append(o["id"]); texts.append(dfmt.format(title=(o["title"] or "none"), text=t))
    t0 = time.time(); M = embed(model, texts); dt = time.time() - t0
    p = HERE / "index" / f"{name}-{variant}.npz"
    np.savez(p, M=M, ids=np.array(ids), key=O.tree_key())
    return p, len(texts), dt

def load(name, variant):
    z = np.load(HERE / "index" / f"{name}-{variant}.npz")
    return z["M"], list(z["ids"]), str(z["key"])

def query(name, sentences):
    model, qfmt, _ = MODELS[name]
    return embed(model, [qfmt.format(q=s) for s in sentences])

if __name__ == "__main__":       # python emb.py <model> <variant>  -> (re)build that index
    p, n, dt = build(sys.argv[1], sys.argv[2]); print(p, n, "texts", f"{dt:.1f}s")
