#!/usr/bin/env python3
"""Tests for dxb-fable-credit in a home of their own, with a stub in Claude Code's place: no network, no real key,
no money."""
import json
import os
import shutil
import stat
import subprocess
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
COMMAND = os.path.join(HERE, "dxb-fable-credit")
DUMMY = "sk-ant-api03-" + "x" * 40
STUB = """#!/usr/bin/env python3
import json, os, sys, time
home = os.environ["HOME"]
mode = open(home + "/mode").read()
json.dump({"argv": sys.argv[1:], "stdin": sys.stdin.read(), "env": sorted(os.environ), "cwd": os.getcwd(),
  "key_ok": os.environ.get("ANTHROPIC_API_KEY", "").startswith("sk-ant-api"),
  "config": os.environ.get("CLAUDE_CONFIG_DIR", "")},
  open(home + "/saw", "w"))
if mode == "hang": time.sleep(60)
if mode == "garbage": print("broken " + os.environ["ANTHROPIC_API_KEY"]); sys.exit(1)
r = {"is_error": mode == "low", "result": "Credit balance too low" if mode == "low" else "REPORT", "session_id": "s1",
  "total_cost_usd": 0 if mode == "low" else 2.0 if "--resume" in sys.argv else 1.25,
  "modelUsage": {"claude-opus-5-5" if mode == "other" else "claude-fable-5-2": {}}}
print(json.dumps(r)); sys.exit(1 if mode == "low" else 0)
"""
passed = failed = 0


def check(name, ok):
    global passed, failed
    passed, failed = passed + bool(ok), failed + (not ok)
    if not ok:
        print("FAIL", name)


# under the real home, not /tmp: nothing about the wall depends on it, and it is removed at the end
home = tempfile.mkdtemp(prefix="fable-credit-test-")
try:
    for d in (".config/dxb", ".claude"):
        os.makedirs(os.path.join(home, d))
    path = lambda *a: os.path.join(home, *a)
    put = lambda p, t: open(p, "w").write(t)
    put(path(".claude/.credentials.json"), "SUBSCRIPTION")
    put(path("stub"), STUB)
    os.chmod(path("stub"), 0o755)
    put(path("brief.txt"), "do the thing")
    key = path(".config/dxb/claude-console.key")
    env = {"HOME": home, "PATH": os.environ["PATH"], "DXB_FABLE_CREDIT_CLAUDE": path("stub"), "CLAUDECODE": "1",
           "CLAUDE_CODE_SESSION_ID": "the-caller"}
    n = 0

    def call(*a):
        p = subprocess.run([sys.executable, "-B", COMMAND, *a], env=env, capture_output=True, text=True, timeout=90)
        check("the key is never printed: " + " ".join(a)[:40], DUMMY not in p.stdout + p.stderr)
        return p

    def go(mode="ok", *a):
        global n
        n += 1
        put(path("mode"), mode)
        if os.path.exists(path("saw")):
            os.remove(path("saw"))
        p = call("run", "--brief", path("brief.txt"), "--effort", "high", "--out", path(f"out{n}"), *a)
        return p, json.loads(p.stdout)

    p, r = go()
    check("no key: refused", p.returncode == 2 and "no key" in r["reason"] and not os.path.exists(path("saw")))
    put(key, DUMMY)
    os.chmod(key, 0o644)
    p, r = go()
    check("an open key file: refused", p.returncode == 2 and "chmod" in r["reason"])
    put(key, "sk-ant-oat01-" + "x" * 40)
    os.chmod(key, 0o600)
    check("a sign-in token is not a key", "does not hold" in go()[1]["reason"])
    put(key, "sk-ant-usr-" + "x" * 40)
    check("the Console's newer key is a key", "no balance" in go()[1]["reason"])
    put(key, DUMMY)
    p, r = go()
    check("no balance: refused", p.returncode == 2 and "no balance" in r["reason"])
    call("credit", "20")
    p, r = go("ok", "--budget", "5")
    if not os.path.exists(path("saw")):
        print("the stub never ran:", r)
    saw = json.load(open(path("saw")))
    argv = saw["argv"]
    first = r["out"]
    check("a run is done", p.returncode == 0 and r["ok"] and r["cost_usd"] == 1.25 and r["session"] == "s1")
    check("the answer is in its file", open(r["out"]).read() == "REPORT\n")
    check("the brief is the task", saw["stdin"] == "do the thing")
    check("Fable, at the level asked", argv[argv.index("--model") + 1] == "claude-fable-5-2"
          and argv[argv.index("--effort") + 1] == "high" and argv[argv.index("--max-budget-usd") + 1] == "5")
    check("the key is in no argument", DUMMY not in " ".join(argv) and saw["key_ok"])
    denied = json.loads(argv[argv.index("--settings") + 1])["permissions"]["deny"]
    check("the keys and the sign-in are denied", {"Read(~/.config/dxb/**)", "Read(~/.claude/.credentials.json)"} <= set(denied))
    check("its configuration holds no sign-in", saw["config"].endswith("fable-credit/claude") and os.listdir(saw["config"]) == [])
    check("the caller's session does not leak in", "CLAUDE_CODE_SESSION_ID" not in saw["env"] and "CLAUDECODE" not in saw["env"])
    check("shells are scrubbed", "CLAUDE_CODE_SUBPROCESS_ENV_SCRUB" in saw["env"])
    check("it works in the repository", os.path.isdir(os.path.join(saw["cwd"], "tools", "scripts", "ops")))
    check("the count", "spent $1.25" in call("status").stdout and "left $18.75" in call("status").stdout)
    p, r = go("ok", "--read-only")
    argv = json.load(open(path("saw")))["argv"]
    check("read-only has no writing tool", argv[argv.index("--tools") + 1] == "Read,Grep,Glob")
    rules = json.loads(argv[argv.index("--settings") + 1])["permissions"]
    check("its tools are allowed by name, commits denied", rules["allow"] == ["Read", "Grep", "Glob"] and "Bash(git commit *)" in rules["deny"])
    p, r = go("ok", "--resume", "s1")
    check("a resumed run is counted once", r["cost_usd"] == 0.75 and "spent $3.25" in call("status").stdout)
    check("an unknown session is refused", go("ok", "--resume", "zz")[0].returncode == 2)
    p, r = go("low")
    check("a balance too low is said", p.returncode == 1 and "too low" in r["reason"] and r["out"] is None)
    p, r = go("other")
    check("another model is not Fable", p.returncode == 1 and "Fable did not answer" in r["reason"])
    p, r = go("garbage", "--budget", "4")
    check("no price back: the whole budget is spent", p.returncode == 1 and r["cost_usd"] is None
          and "spent $8.50" in call("status").stdout)
    check("the key is taken out of an error", "[key]" in r["reason"])
    p, r = go("hang", "--budget", "2", "--timeout", "2")
    check("a run that hangs is stopped", p.returncode == 1 and r["reason"] == "timed out" and "spent $10.50" in call("status").stdout)
    p, r = go("ok", "--budget", "10")
    check("more than is left: refused", p.returncode == 2 and "$9.50 is left" in r["reason"] and not os.path.exists(path("saw")))
    p = call("run", "--brief", path("brief.txt"), "--effort", "high", "--out", first)
    check("an answer is never written over", p.returncode == 2 and "there already" in p.stdout)
    check("max is not a level here", call("run", "--brief", path("brief.txt"), "--effort", "max").returncode == 2)
    check("a new balance starts the count again", "spent $0.00" in call("credit", "199.95").stdout)
    ledger = path(".local/share/dxb/fable-credit/ledger.jsonl")
    check("the ledger is his alone and holds no key", stat.S_IMODE(os.stat(ledger).st_mode) == 0o600 and DUMMY not in open(ledger).read())
finally:
    shutil.rmtree(home, ignore_errors=True)
print(f"{passed} passed, {failed} failed")
sys.exit(1 if failed else 0)
