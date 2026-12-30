"""Measure installed hook commands in a private Linux namespace. No UI, device or remote calls."""
import collections
import json
import os
from pathlib import Path
import re
import shlex
import shutil
import statistics
import subprocess
import sys
import threading
import time
import uuid

HERE = Path(__file__).resolve()
ROOT = HERE.parents[3]
HOME = Path.home()
REG = HOME / ".local/state/dxb/continuity"
SESSIONS = HOME / ".codex/sessions"
CONTROL = HOME / ".codex/app-server-control"
RUNTIME = Path(f"/run/user/{os.getuid()}/dxb-astra")
OPS = ROOT / "tools/scripts/ops"
SID, TURN = str(uuid.uuid4()), str(uuid.uuid4())
MODEL = json.loads((ROOT / ".agents/skills/dxb-team3/seats.json").read_text())["models"]["astra"]["id"]
N = 9


def isolate():
    env = {"HOME": str(HOME), "PATH": "/usr/bin:/bin", "LANG": "C.UTF-8",
           "GIT_OPTIONAL_LOCKS": "0", "PYTHONDONTWRITEBYTECODE": "1"}
    cmd = ["bwrap", "--unshare-net", "--unshare-pid", "--die-with-parent",
           "--ro-bind", "/", "/", "--proc", "/proc", "--dev", "/dev",
           "--tmpfs", "/tmp", "--tmpfs", "/run", "--ro-bind", REG, "/tmp/source",
           "--tmpfs", REG, "--tmpfs", SESSIONS, "--tmpfs", CONTROL,
           "--chdir", ROOT, sys.executable, "-B", HERE, "--inside"]
    return subprocess.call(cmd, cwd=ROOT, env=env)


def fixture(ws):
    for line in ws:
        req = json.loads(line)
        if "id" not in req:
            continue
        responses = {
            "initialize": {},
            "thread/read": {"thread": {"id": SID, "status": {"type": "active"}, "model": MODEL,
                                       "cwd": str(ROOT), "reasoningEffort": "medium",
                                       "parentThreadId": None, "agentRole": None}},
            "thread/turns/list": {"data": [{"id": TURN, "status": "inProgress"}]},
            "turn/settings/update": {"status": "applied"},
        }
        ws.send(json.dumps({"id": req["id"], "result": responses[req["method"]]}))


def setup():
    mounts = Path("/proc/self/mountinfo").read_text().splitlines()
    for path in [REG, SESSIONS, CONTROL, Path("/run"), Path("/tmp")]:
        if not any(row.split()[4] == str(path) and " - tmpfs " in row for row in mounts):
            raise RuntimeError("Sandbox missing")
    os.environ["CODEX_THREAD_ID"] = SID
    REG.chmod(0o700)
    db, = Path("/tmp/source").glob("*.sqlite")
    shutil.copy(db, REG)
    RUNTIME.mkdir(parents=True)
    (RUNTIME / (SID + ".json")).write_text(json.dumps({"used_pct": 5, "step_effort": "Medium"}))
    day = SESSIONS / "2026/12/30"
    day.mkdir(parents=True)
    count = {"last_token_usage": {"total_tokens": 41000}, "model_context_window": 828400}
    events = [{"type": "session_meta", "payload": {"id": SID, "cwd": str(ROOT)}},
              {"type": "event_msg", "payload": {"type": "token_count", "info": count}}]
    (day / f"rollout-run-{SID}.jsonl").write_text("".join(json.dumps(e) + "\n" for e in events))


def run():
    from websockets.sync.server import unix_serve
    setup()
    conf = [json.loads(p.read_text())["hooks"] for p in (HOME / ".codex/hooks.json", ROOT / ".codex/hooks.json")]
    print("bytes", {str(p.relative_to(HOME)): p.stat().st_size for p in
                    [HOME / ".codex/AGENTS.md", ROOT / "AGENTS.md", ROOT / ".agents/skills/dxb-team3/SKILL.md"]})
    stats = collections.defaultdict(list)
    sizes = collections.defaultdict(set)
    base = dict(session_id=SID, turn_id=TURN, cwd=str(ROOT), model=MODEL)
    prompt = "Check which app is open on my phone."
    command = ["/usr/bin/head", "-c", "100", "AGENTS.md"]

    def invoke(cmd, payload=b""):
        start = time.perf_counter_ns()
        p = subprocess.run(cmd, input=payload, capture_output=True, timeout=8, check=True)
        elapsed = (time.perf_counter_ns()-start)/1e6
        if p.stderr:
            raise RuntimeError(f"Unexpected stderr from {cmd[0]}")
        return elapsed, p.stdout

    def fire(event, **kwargs):
        data = json.dumps(dict(base, hook_event_name=event, **kwargs)).encode()
        total = 0.
        for cfg in conf:
            for group in cfg.get(event, []):
                if not re.search(group.get("matcher", ""), kwargs.get("tool_name", "")):
                    continue
                for rule in group["hooks"]:
                    name = event + "/" + Path(shlex.split(rule["command"])[-1]).name
                    ms, out = invoke(["/bin/sh", "-c", rule["command"]], data)
                    if event == "SessionStart":
                        assert b"WHERE THE WORK STANDS" in out and b"Local job status unavailable" not in out
                    elif event == "UserPromptSubmit":
                        out = json.loads(out)["hookSpecificOutput"]["additionalContext"].encode()
                        assert b"Judge the actual task" in out and b"Local handoff status unavailable" not in out
                    elif out:
                        assert json.loads(out).get("decision") != "block"
                    sizes[name].add((len(data), len(out)))
                    stats[name].append(ms)
                    total += ms
        return total

    def tool(label, cmd):
        data = dict(tool_name=label, tool_input={"command" if label == "Bash" else "cmd": shlex.join(list(map(str, cmd)))})
        before = fire("PreToolUse", **data)
        ms, out = invoke(cmd)
        after = fire("PostToolUse", **data, tool_response={"stdout": out.decode()})
        return ms + before + after

    with unix_serve(fixture, str(CONTROL / "app-server-control.sock")) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        for i in range(N):
            start = fire("SessionStart", source="startup")
            submit = fire("UserPromptSubmit", prompt=prompt)
            effort = tool("exec_command", [sys.executable, "-B", OPS / "dxb_task_effort.py", TURN, "medium"])
            ctx = tool("exec_command", [HOME / ".local/bin/dxb-astra", "ctx"])
            stats["effort + ctx with post"].append(effort + ctx)
            batches = {}
            for label in (["off", "exec_command", "Bash"] if i%2 else ["Bash", "exec_command", "off"]):
                batches[label] = [invoke(command)[0] if label == "off" else tool(label, command) for _ in range(5)]
            stop = fire("Stop", stop_hook_active=False, last_assistant_message="The app is open.")
            stats["stop combined"].append(stop)
            for k in (1, 5):
                raw = sum(batches["off"][:k])
                stats[f"{k} off"].append(raw)
                for label in ("Bash", "exec_command"):
                    warm = submit + stop + sum(batches[label][:k])
                    stats[f"{k} {label} existing"].append(warm)
                    stats[f"{k} {label} fresh"].append(warm + start)
                    stats[f"{k} {label} delta"].append(warm + start - raw)
                    if label == "exec_command":
                        stats[f"{k} existing with helpers"].append(warm + effort + ctx)
                        stats[f"{k} fresh with helpers"].append(warm + start + effort + ctx)
        server.shutdown()
    print("input/output bytes", dict(sizes))
    for label, series in stats.items():
        print(f"{label:38s} n={len(series):2d} {statistics.median(series):7.2f} [{min(series):7.2f}, {max(series):7.2f}] ms")


if __name__ == "__main__":
    if len(sys.argv) == 1:
        sys.exit(isolate())
    if sys.argv[1:] == ["--inside"]:
        run()
