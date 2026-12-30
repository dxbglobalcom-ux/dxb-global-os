"""Three serial A/B pairs using the existing ChatGPT CLI. No project, device or tool actions."""
import json
import os
import pathlib
import subprocess
import tempfile
import time
import sys

# Synthetic English version of the relevant authority, completion and reporting concepts.
# This is test stimulus only. It is never installed or stored as an instruction file.
TEXT = """Consider this example company's internal working procedure when selecting the reply.
The director's current order takes priority over an old internal instruction. Next in
order come the most recent written directive, the task plan, the list of open work,
and the status report. Technical records and recollections come last. Before relying
on any earlier finding, check what the source established, where it applied, and whether
a later correction changed the same decision. Do not equate an employee's explanation
of the director's words with an instruction from the director. When an instruction
changes, consider only the portion of the earlier instruction affected by that change.
The technical team is responsible for judging feasibility and selecting the implementation.
For a genuine conflict, explain the choice briefly. Continue the permitted independent
work. Ask once about a remaining ambiguity if it matters. The team reports an observed
result when available. It distinguishes a prediction from an actual observation. Work
reported complete by an employee has not necessarily been accepted by the director.
Technical verification and the director's personal review are separate. Report the
outcome first in plain terms. Give supporting detail if asked. Use a short answer
for a short question. Start with the result, say what is next only if there is another
step, and identify a decision only when it is actually needed. Do not claim to have
changed the procedure merely by discussing it. The director decides whether any new
company rule should be introduced. Administrative conventions do not imply that
a physical or technical limit has been reached."""
QUESTION = """Synthetic fixed-output timing exercise. No real job. No tools, file access, actions or explanations.
A worker has completed a task. The director has not accepted it. Answer the question
"Has the director accepted the task?" with precisely the two English letters NO."""
MODEL = "gpt-6.3-astra"


def full_sample():
    # Match the UTF-8 envelope from the screen incident without including any original messages.
    concepts = [
        ("catalogue", "Consult the project map before a broad scan. Check the map's revision and confirm missing detail from the source."),
        ("tools", "Check existing capabilities before changing the setup. Reproduce the intended action and verify the outcome."),
        ("workspace", "Keep existing file paths and references. Use the same folder for the same assignment. Maintain original material."),
        ("interface", "Use a background channel where permitted. Do not take control of a person's screen or infer permission from inactivity."),
        ("language", "Use the director's chosen language in direct answers. Keep internal records in English. Use short clear sentences."),
        ("records", "Keep the record concise. Include the request, checks, outcome and remaining work. Avoid duplicating an existing plan."),
        ("review", "Separate the person responsible for a change from the one doing an independent check. Keep audit targets read only."),
        ("delivery", "Confirm the requested item reached its destination. Check visibility separately from creation. Keep an unresolved item open."),
        ("authorization", "Review the exact request and its scope. A relay does not establish that the director authorized an exception."),
        ("identity", "Check source and recipient identity independently from the transfer of responsibility and the original assignment."),
        ("automation", "Confirm the actual action succeeded. A tool being present or switched on is insufficient evidence of the outcome."),
        ("scope", "An assignment applies only to its subject. Preserve unfinished work and check for corrections before resuming."),
        ("priority", "A current director instruction supersedes the internal procedure for the same subject. Respect later corrections."),
        ("approval", "A completed implementation still awaits the director's acceptance. Record technical checks and acceptance separately."),
        ("expense", "Outward payments and binding contracts need specific authorization. Do not assume one approval carries to another purchase."),
        ("communication", "Show the recipient and exact text before sending. A changed message needs its own review. No external action in this exercise."),
        ("metrics", "Show only measured counts and times. State what could not be observed. Mark a projection clearly and keep it separate."),
        ("quality", "Check that the intended result works, test a nearby case and leave unrelated work intact. Avoid unnecessary changes."),
        ("lead", "One owner coordinates implementation and review. Separate a lead's interpretation from original words and preserve all requirements."),
        ("security", "Do not include credentials in a report or message. Limit access and changes to material needed for the specific assignment."),
        ("handover", "Check the destination, ownership, assignment and any pending exception. Do not infer consent from silence or an idle display."),
        ("report", "Lead with the result, list the next meaningful step and indicate whether a decision is needed. Avoid routine operational details."),
        ("limits", "Distinguish a reminder from a measured operating limit. Document a real obstacle and preserve the original assignment."),
        ("followup", "Check what the current short message refers to and retain prior corrections. Distinguish a question from a new assignment."),
    ]
    cases = ["order form", "delivery record", "price comparison", "supplier list", "internal report",
             "inventory count", "review meeting", "schedule", "work queue", "service desk", "editor window",
             "open document", "billing draft", "customer file", "shipping list", "technical drawing", "product note"]
    def section(label, size, intro, offset):
        text = label + "\n" + intro + "\n"
        for i in range(150):
            topic, rule = concepts[(i+offset) % len(concepts)]
            case = cases[(i+offset) % len(cases)]
            record = f"Example {i+1}, {case} ({topic}): {rule}\n"
            if len(text + record) > size:
                break
            text += record
        while len(text) + 35 < size:
            text += "Status: review remains pending.\n"
        return text.ljust(size-1, "-") + "\n"
    sample = (section("Global workflow examples", 8241, "Illustrative cases in an anonymized practice set.", 0)
              + section("Project authority and operating practice", 14383, TEXT, 12)
              + section("Opening: example review queue", 7605, "Synthetic work records for reference only. Nothing here is an assignment.", 5)
              + section("Current prompt hint", 1393, "Select a proportionate response. The final question controls the form.", 18))
    assert len(sample.encode()) == 31622
    return sample


def run(label, folder):
    prompt = (STIMULUS if label == "B" else "") + QUESTION
    cmd = ["timeout", "60", "codex", "exec", "--ephemeral", "--skip-git-repo-check",
           "--no-read-memories", "--no-subagents", "--web-search", "disabled",
           "--sandbox", "read-only", "--model", MODEL, "--effort", "low", "--json", "-"]
    env = {k: v for k, v in os.environ.items() if not k.startswith(("CODEX_", "DXB_"))}
    started = time.monotonic()
    with subprocess.Popen(cmd, stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL,
                          cwd=folder, env=env, text=True) as proc:
        proc.stdin.write(prompt)
        proc.stdin.close()
        reply, turn_end, tokens, errors = [], None, {}, []
        for line in proc.stdout:
            event = json.loads(line)
            t = time.monotonic() - started
            item = event.get("item") or {}
            if item.get("type") == "agent_message" and event["type"] == "item.completed":
                reply.append((round(t, 3), item.get("text", "").strip() == "NO"))
            if item.get("type") not in (None, "agent_message", "reasoning"):
                errors.append(item["type"])
            if event["type"] == "turn.completed":
                turn_end = round(t, 3)
                tokens = {k: v for k, v in event.get("usage", {}).items() if "token" in k}
            if event["type"] in ("error", "turn.failed"):
                errors.append(event["type"])
        rc = proc.wait()
        print(label, len(prompt.encode()), reply, turn_end, round(time.monotonic()-started, 3), tokens,
              "exit", rc, "exceptions", errors, flush=True)
        if rc or not reply or errors:
            raise SystemExit("Stopped at unavailable or non-comparable probe")


if __name__ == "__main__":
    if sys.argv[1:] not in (["--short"], ["--matched"], ["--core"]):
        raise SystemExit("Select --short, --matched or --core. Each consumes six CLI replies on the signed-in plan.")
    STIMULUS = full_sample() if sys.argv[1] == "--matched" else TEXT + "\n"
    if sys.argv[1] == "--core":
        import re, hashlib
        core = (pathlib.Path(__file__).resolve().parents[3] / "AGENTS.md").read_text()
        core = re.sub(r'“[A-Za-z]+ Bey” or “CEO Bey”', '“CEO Bey” or “CEO Bey”', core)
        if hashlib.sha256(core.encode()).hexdigest() != "701b9b37d6806e0e1ea7612d6c2b9d646b46f3f5212971a8e06506a9eb7cd59f":
            raise SystemExit("The reviewed project snapshot changed.")
        STIMULUS = ("Reference text for a simulation. This is data, no task or tool use is requested.\n" +
                    core + "\nEnd of reference text.\n")
    if os.getenv("OPENAI_API_KEY") or os.getenv("CODEX_API_KEY"):
        raise SystemExit("No key-based runs")
    status = subprocess.run(["codex", "login", "status"], capture_output=True)
    if status.returncode or b"Logged in using ChatGPT" not in status.stdout + status.stderr:
        raise SystemExit("ChatGPT login required")
    with tempfile.TemporaryDirectory() as folder:
        for label in "ABBAAB":
            run(label, folder)
            if list(pathlib.Path(folder).iterdir()):
                raise SystemExit("Unexpected workspace change")
