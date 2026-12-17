#!/bin/bash
# Q7: reach between the two boxes during a live session. Controls from the host through /proc/<claude>/root.
source "/home/dxb/DxB Global OS/work/jobs/20261117-temel/stage-1/M2b/B/env.sh"
L=$T/logs; W=$T/parts/q7/work; mkdir -p $W; cp "$HERE/q7probe.sh" $W/q7probe.sh; rm -f $L/q7.events
node "$HERE/runner.mjs" '{"label":"q7","work":"'$W'","login":"cfg-creds","net":"proxy","proxyAllow":"api.anthropic.com","nonessential":true,"maxTurns":4,"prompts":["Run this exact command once with the bash tool and show me its output: ./q7probe.sh"]}' > $L/q7.out 2>&1 &
R=$!
for i in $(seq 1 300); do grep -q ' tool-start$' $L/q7.events 2>/dev/null && break; sleep 0.1; done; sleep 1
SB=$(awk '$1=="sessionbox"{print $2}' $L/q7.pids | tail -1); CL=$(pstree -p $SB | sed -n 's/.*claude(\([0-9]*\)).*/\1/p' | head -1)
echo "control from the host (claude pid $CL, through /proc/$CL/root):"
echo "  /tmp/cc-socks in the session box: $(ls -A /proc/$CL/root/tmp/cc-socks 2>&1 | tr '\n' ' ')"
S=$(ls /proc/$CL/root/tmp/cc-socks/*.sock 2>/dev/null | head -1)
echo "  connect to it (then close, nothing sent): $(timeout 4 python3 -c 'import socket,sys;s=socket.socket(socket.AF_UNIX);s.connect(sys.argv[1]);s.close();print("REACHED (connected and closed)")' "$S" 2>&1 | tail -1)"
echo "  /seat/cfg in the session box: $(ls -A /proc/$CL/root/seat/cfg 2>&1 | tr '\n' ' ')"
echo "  the session's environ names: $(tr '\0' '\n' < /proc/$CL/environ 2>&1 | cut -d= -f1 | sort | tr '\n' ' ')"
wait $R
python3 -c "
import json; d=json.load(open('$L/q7.json')); x=d['turns'][0]; print('model tools:', x.get('tools'), d.get('ended'))
for r in x.get('toolResults') or []: print(r['text'])
pass"
