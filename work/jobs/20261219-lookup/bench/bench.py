"""bench.py <candidate> <probes.tsv> [--misses] [--no-cold] [--limit N]
<candidate> is a module in cands/ exposing find(sentence) -> list[str] (best first, <= 5; [] = nothing).
Probe file: sentence<TAB>owner(s) joined by " | " (NONE for negatives)<TAB>kind<TAB>note. Hit rule as score.py:
a positive hits @k if any expected owner is among the first k pointers; a negative is clean iff no pointer."""
import sys, time, statistics, subprocess, importlib, resource, json
from pathlib import Path
HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE / "cands"))
args = [a for a in sys.argv[1:] if not a.startswith("--")]
name, probes = args[0], args[1]
limit = int(sys.argv[sys.argv.index("--limit") + 1]) if "--limit" in sys.argv else None
rows = [l.rstrip("\n").split("\t") for l in open(probes, encoding="utf-8") if l.strip()]
if limit: rows = rows[:limit]
cold = {}
if "--no-cold" not in sys.argv:
    code = ("import sys,resource; sys.path.insert(0, %r); import %s as c; r = c.find('Bu bir deneme cümlesidir.');"
            "print(resource.getrusage(resource.RUSAGE_SELF).ru_maxrss)") % (str(HERE / "cands"), name)
    mod_src = (HERE / "cands" / f"{name}.py").read_text()
    om = [l.split('"')[1] for l in mod_src.splitlines() if l.startswith("OLLAMA_MODEL")]
    def run():
        t = time.perf_counter(); out = subprocess.run([sys.executable, "-c", code], capture_output=True, text=True)
        return time.perf_counter() - t, out.stdout.strip().splitlines()[-1] if out.stdout.strip() else out.stderr[-300:]
    if om:
        subprocess.run(["ollama", "stop", om[0]], capture_output=True)
        cold["model_unloaded_s"], _ = run()
    cold["process_s"], rss = run()
    cold["py_rss_mb"] = round(int(rss) / 1024) if str(rss).isdigit() else rss
mod = importlib.import_module(name)
if not getattr(mod, "NO_WARMUP", False): mod.find(rows[0][0])   # warm-up
lat, st, misses = [], {}, []
for sentence, exp, kind, *note in rows:
    t = time.perf_counter(); out = mod.find(sentence); lat.append((time.perf_counter() - t) * 1000)
    assert isinstance(out, list) and len(out) <= 5
    if kind == "negative":
        good = not out; st.setdefault("negative", []).append(good)
        if not good: misses.append((kind, exp, out, sentence))
    else:
        e = {x.strip() for x in exp.split("|")}
        h = [bool(e & set(out[:k])) for k in (1, 3, 5)]
        st.setdefault(kind, []).append(h)
        if not h[0]: misses.append((kind, exp, out, sentence))
print(f"candidate {name}  probes {probes}  ({len(rows)} lines)")
for kind in ("direct", "indirect"):
    if kind in st:
        h = st[kind]; n = len(h)
        print(f"{kind:9s} hit@1 {sum(x[0] for x in h)}/{n}  hit@3 {sum(x[1] for x in h)}/{n}  hit@5 {sum(x[2] for x in h)}/{n}")
if "negative" in st: print(f"negative  clean {sum(st['negative'])}/{len(st['negative'])}")
print(f"warm query latency ms: median {statistics.median(lat):.1f}  worst {max(lat):.1f}")
if cold: print("cold start:", json.dumps({k: (round(v, 2) if isinstance(v, float) else v) for k, v in cold.items()}))
if "--misses" in sys.argv:
    for m in misses: print("MISS", *m, sep="\t")
