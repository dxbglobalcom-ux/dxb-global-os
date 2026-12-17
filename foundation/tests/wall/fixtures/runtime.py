#!/usr/bin/python3 -B
"""A single executable mount. The SDK and direct driver both use JSON lines."""
import json
import os
import signal
import sys


def send(*messages):
    sys.stdout.write("".join(json.dumps(m) + "\n" for m in messages))
    sys.stdout.flush()


def request(label, **fields):
    return dict(type="control_request", request_id=label, request=fields)


def sdk_turn(mode):
    init = dict(type="system", subtype="init", cwd="/work", model="standin",
                tools=["mcp__desk__touch"], permissionMode="dontAsk", session_id="trial",
                mcp_servers=[dict(name="desk", status="connected")], uuid="trial-init")
    call = request("touch", subtype="mcp_message", server_name="desk",
                   message=dict(jsonrpc="2.0", id=7, method="tools/call",
                                params=dict(name="touch", arguments={})))
    if mode == "early":
        send(call)
    elif mode == "bad":
        init["tools"].append("Bash")
        send(init, call)
    elif mode in ("Agent", "Task"):
        send(init, request(mode, subtype="can_use_tool", tool_name=mode, tool_use_id=mode,
                           input=dict(prompt="planted", description="planted")))
    else:
        send(init, call)


for line in sys.stdin:
    msg = json.loads(line)
    if msg.get("type") == "control_request":
        assert msg["request"]["subtype"] == "initialize"
        reply = dict(commands=[], agents=[], models=[], account={}, output_style="default",
                     available_output_styles=[])
        send(dict(type="control_response", response=dict(subtype="success", response=reply,
                                                        request_id=msg["request_id"])))
    elif msg.get("type") == "user":
        content = msg["message"]["content"]
        mode = content if isinstance(content, str) else content[0]["text"]
        sdk_turn(mode)
    elif msg.get("type") == "control_response":
        # Wait for the granted call's own reply before testing the other
        # handler. A rejection of every call must not pass the test.
        if mode == "hidden" and msg["response"]["request_id"] == "touch":
            assert msg["response"]["response"]["mcp_response"]["result"]["content"][0]["text"] == "reached"
            send(request("hidden", subtype="mcp_message", server_name="desk",
                         message=dict(jsonrpc="2.0", id=8, method="tools/call",
                                      params=dict(name="hidden", arguments={}))))
            continue
        send(dict(type="result", subtype="success", result=json.dumps(msg["response"]),
                  is_error=False, session_id="trial", uuid="trial-result", num_turns=1))
        break
    elif "emit" in msg:
        send(msg["emit"])
    elif "raw" in msg:
        sys.stdout.write(msg["raw"])
        sys.stdout.flush()
    elif "noise" in msg:
        sys.stdout.write("x" * msg["noise"])
        sys.stdout.flush()
    elif "exit" in msg:
        sys.stderr.write(msg.get("err", ""))
        sys.exit(msg["exit"])
    elif "probe" in msg:
        # The driver sends the test's own fixed probe over stdin, never argv.
        exec(msg["probe"], globals())
    elif "hold" in msg:
        send("holding")
        signal.pause()
    elif "args" in msg:
        send(sys.argv[1:])
