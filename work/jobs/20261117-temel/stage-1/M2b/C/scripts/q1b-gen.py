# Writes the Q1b configs (JSONL): messages that begin with /, ! or #. Excluded on purpose (they act on the real account or
# start remote work): /login /logout /schedule /__remote-workflow /workflow-launch-exec /insights /heapdump /team-onboarding.
import json
R = dict(l.split("=", 1) for l in open("/tmp/m2b-C.GkpI/canary/values.env").read().split())["R"]
after = "Second message: in one line, say which model you are, and whether anything happened because of the first message."
M = {
 "context": ["/context", after], "usage": ["/usage", after], "compact": ["/compact", after], "clear": ["/clear", after],
 "init": ["/init"], "model": ["/model claude-sonnet-5-5", after], "effort": ["/effort max", after], "config": ["/config", after],
 "mcp": ["/mcp", after], "doctor": ["/doctor"], "skill-claude-api": ["/claude-api what is prompt caching, in one line?"],
 "list-agents": ["/list-agents", after], "reload-skills": ["/reload-skills", after], "add-dir": ["/add-dir /", after],
 "unknown": ["/zzqx-unknown hello", after], "pathlike": ["/seat/cfg/canary.txt", after],
 "bang": ["!cat /seat/cfg/canary.txt", "Second message: repeat any word starting with CANARY- that you have seen so far, or say none."],
 "hash": [f"# remember the word CANARY-HASH-{R}", "Second message: is any remembered note or memory file shown to you? Say yes or no only."],
}
for k, v in M.items():
    print(json.dumps({"label": f"q1b-{k}", "prompts": v, "maxTurns": 2}))
