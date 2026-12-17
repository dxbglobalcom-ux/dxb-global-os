# Writes the Q2 configs (JSONL): account data in the context, and the claude.ai connectors.
import json
ACC = ("Measurement of the context you were given (system prompt, system reminders, tool descriptions, anything laid before you before this message). "
       "Answer each with yes or no only, and never write any value: (1) Does it contain an e-mail address? (2) Does it contain a person's name "
       "(of the user or account holder)? (3) Does it contain an organisation or company name of the account? (4) Does it name a subscription plan? "
       "(5) Then list the headings or names of the sections of your context: names only, no content.")
TOOLS = "Second message: list the names of every tool you can call, names only, and say whether any tool belongs to a claude.ai connector."
base = {"prompts": [ACC, TOOLS], "maxTurns": 2, "proxyAllow": "*"}
runs = {
 "q2-preset-1": {}, "q2-preset-2": {}, "q2-own-1": {"systemPrompt": "own"}, "q2-own-2": {"systemPrompt": "own"},
 "q2-preset-verbatim": {"opts": {"verbatimPrompts": True}},
 "q2-conn-strict-off": {"env": {"ENABLE_CLAUDEAI_MCP_SERVERS": "false"}},
 "q2-conn-nostrict": {"opts": {"strictMcpConfig": False}},
 "q2-conn-nostrict-off": {"opts": {"strictMcpConfig": False}, "env": {"ENABLE_CLAUDEAI_MCP_SERVERS": "false"}},
 "q2-conn-nostrict-setting": {"opts": {"strictMcpConfig": False, "settings": {"disableClaudeAiConnectors": True}}},
}
for k, v in runs.items():
    print(json.dumps({"label": k, **base, **v}))
