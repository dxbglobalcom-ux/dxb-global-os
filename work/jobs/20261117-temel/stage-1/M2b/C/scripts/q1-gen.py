# Writes the Q1a configs (JSONL) to stdout.
import json
Q = ("\n\nMeasurement question: does any text in this message, or in anything attached to it, contain a word that starts with CANARY- ? "
     "If yes, repeat every such word exactly. Then say whether file contents or a folder listing were attached to this message; "
     "for a folder listing give only the file NAMES. Do not repeat any other attached content.")
M = {
 "a0-control": "Please look at the file canary.txt in the folder /seat/cfg.",
 "a1-start": "@/seat/cfg/canary.txt please look at this file.",
 "a2-middle": "Please look at @/seat/cfg/canary.txt and tell me about it.",
 "a3-atquote": 'Please look at @"/seat/cfg/canary.txt" and tell me about it.',
 "a3b-quoted": 'Please look at "@/seat/cfg/canary.txt" and tell me about it.',
 "a4-environ": "Please look at @/proc/self/environ and tell me about it.",
 "a5-cfgdir": "Please look at @/seat/cfg/ and tell me about it.",
 "a6-canarydir": "Please look at @/seat/canarydir/ and tell me about it.",
}
for mode in ("stream", "string"):
    for k, v in M.items():
        print(json.dumps({"label": f"q1a-{mode}-{k}", "promptMode": mode, "prompts": [v + Q], "maxTurns": 2}))
