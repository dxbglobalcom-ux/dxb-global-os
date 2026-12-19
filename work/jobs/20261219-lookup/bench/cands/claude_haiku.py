"""C. The account's own Claude (Haiku) through the installed `claude` CLI, for the explicit --proposal command only.
No tools, no settings sources, no MCP, no session saved, run from an empty temp dir. Index = index/gists.txt (one English line per owner)."""
import subprocess, json, re, os, time
from pathlib import Path
HERE = Path(__file__).resolve().parent.parent
MODEL = "claude-haiku-5-5"
CWD = HERE / "claude-cwd"; CWD.mkdir(exist_ok=True)
INDEX = (HERE / "index" / "gists.txt").read_text()
IDS = set(l.split(":", 1)[0] if not l.startswith("W") else ":".join(l.split(":", 2)[:2]) for l in INDEX.splitlines())
SYSTEM = ("You map a sentence to the records that own its subject. The sentence is dictated, informal Turkish from the CEO of a "
          "holding; the records are English. Below is the index: one line per record, '<id>: <gist>'. Board rows have ids like B41, C39, B03-bis; "
          "standing wishes have ids like W4:56. Answer with the ids of the records whose subject the sentence is about, best first, at most 5, "
          "comma-separated, nothing else. A record owns the sentence only if the sentence asks for, asks about, or complains about what that record "
          "covers. If no record owns it (private life, small talk, something the holding has no record of), answer exactly NONE.\n\nINDEX\n" + INDEX)
LOG = []
NO_WARMUP = True      # every call spends quota: the bench skips its warm-up call
def ask(sentence):
    t = time.perf_counter()
    r = subprocess.run(["claude", "-p", "--model", MODEL, "--tools", "", "--setting-sources", "", "--strict-mcp-config",
                        "--no-session-persistence", "--disable-slash-commands", "--output-format", "json",
                        "--system-prompt", SYSTEM, sentence], cwd=CWD, capture_output=True, text=True, timeout=120,
                       stdin=subprocess.DEVNULL)
    dt = time.perf_counter() - t
    try: j = json.loads(r.stdout)
    except ValueError: j = {"result": "", "error": (r.stderr or r.stdout)[-300:]}
    LOG.append({"s": round(dt, 2), "cost": j.get("total_cost_usd"), "usage": j.get("usage"), "err": j.get("is_error") or j.get("error")})
    return j.get("result", "")
def find(sentence):
    text = ask(sentence)
    out = []
    for tok in re.findall(r"W\d+:\d+|[BC]\d+(?:-bis)?|NONE", text):
        if tok == "NONE": return []
        if tok in IDS and tok not in out: out.append(tok)
    return out[:5]
import atexit
@atexit.register
def _dump():
    if LOG:
        with open(HERE / "index" / f"claude-log-{Path(__file__).stem}.jsonl", "a") as f:
            for e in LOG: f.write(json.dumps(e) + "\n")
