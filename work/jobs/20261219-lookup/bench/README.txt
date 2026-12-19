Lookup bench, 2026-12-19. Python: /tmp/dxb-lookup-bench/venv/bin/python (numpy, scikit-learn). Embeddings: the machine's running Ollama (127.0.0.1:11434), CPU forced.
Run any candidate on any probe file:  venv/bin/python bench.py <candidate> <probes.tsv> [--misses] [--no-cold]   (all paths absolute, e.g. /tmp/dxb-lookup-bench/bench.py)
lexical          B. char 3-5-gram TF-IDF over row line / bullet, T 0.12:            bench.py lexical <probes.tsv>
emb_gemma        A. embeddinggemma 300M, row line / bullet, T 0.348 D 0.1:         bench.py emb_gemma <probes.tsv>
emb_bge          A. bge-m3 568M, row line / bullet, T 0.5455 D 0.06:               bench.py emb_bge <probes.tsv>
emb_qwen         A. qwen3-embedding 0.6B, row line / bullet, T 0.4294 D 0.1:       bench.py emb_qwen <probes.tsv>
fuse_gemma_bge   D1. gemma + bge cosine sum, T 0.862 D 0.2 (the hook shape):       bench.py fuse_gemma_bge <probes.tsv>
claude_haiku     C. claude -p Haiku 5.5 over index/gists.txt (spends quota, ~2.3 s/call; use --no-cold): bench.py claude_haiku <probes.tsv> --no-cold
fuse_then_haiku  D2. fusion top 10 -> Haiku picks or NONE (spends quota, ~3 s/call; use --no-cold):    bench.py fuse_then_haiku <probes.tsv> --no-cold
Rebuild after a board / wishes edit: venv/bin/python emb.py gemma line; venv/bin/python emb.py bge line; venv/bin/python gists.py   (a stale index prints a warning on stderr)
Training-only tuning tools: tune.py <model> <variant>, tune_fuse.py gemma:line bge:line, tune_ranked.py <candidate>. Model cards used for the prefixes: cards/.
