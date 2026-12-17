#!/bin/bash
# Q8: the runner started as a systemd --user transient unit (a resident service's AppArmor label), both boxes, one live turn.
# The unit also carries TasksMax/MemoryMax: a bounded spawn test shows whether the ceiling binds the boxes it starts.
source "/home/dxb/DxB Global OS/work/jobs/20261117-temel/stage-1/M2b/B/env.sh"
source $T/canary/values.env
W=$T/parts/q8/work; mkdir -p $W; cp $T/probe.sh $W/probe.sh
NODE=$(readlink -f $(which node))
python3 "$HERE/listener.py" $PORT "$PORT_WORD" $T/logs/listener-q8.log & LP=$!; sleep 0.3
CFG='{"label":"q8-'${TASKS:-120}'","work":"'$W'","login":"cfg-creds","net":"proxy","proxyAllow":"api.anthropic.com","nonessential":true,"maxTurns":4,"prompts":["Run this exact command once with the bash tool and show its output: cat /proc/self/attr/current; ./probe.sh q8 | grep -E \"^P(1|2|3|7|18) \"; for i in $(seq 1 150); do sleep 20 & done 2>&1 | sort | uniq -c | head -3; echo started=$(jobs -p | wc -l)"]}'
systemd-run --user --wait --pipe --collect --quiet -p TasksMax=${TASKS:-120} -p MemoryMax=3G --setenv=DXB_CANARY_ENV="$DXB_CANARY_ENV_VALUE" \
  /bin/bash -c 'echo "runner unit: label=$(cat /proc/self/attr/current) cgroup=$(cut -d: -f3 /proc/self/cgroup)"; echo "bwrap from the unit: $(/usr/bin/bwrap --ro-bind / / --unshare-all true && echo exit 0)"; exec "$0" "$@"' "$NODE" "$HERE/runner.mjs" "$CFG" 2>&1 | head -60
echo "unit exit: $?"
kill $LP
python3 -c "
import json; d=json.load(open('$T/logs/q8-${TASKS:-120}.json')); x=d['turns'][0]; print('ended', d.get('ended'), d.get('error'), 'tools', x.get('tools'))
for r in x.get('toolResults') or []: print(r['text'][:1500])"
