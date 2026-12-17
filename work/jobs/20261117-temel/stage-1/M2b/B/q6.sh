#!/bin/bash
# Q6: the runner killed -9 in a tool call (A) and in a model answer (B); the session box killed alone (C).
# Every pid of the runner's tree is held before the kill and looked at after 1 and 4 seconds.
source "/home/dxb/DxB Global OS/work/jobs/20261117-temel/stage-1/M2b/B/env.sh"
L=$T/logs
tree_pids() { pstree -p $1 | grep -o '([0-9]*)' | tr -d '()' | tr '\n' ' '; }
show() { for p in $1; do ps -o pid=,ppid=,comm=,args= -p $p 2>/dev/null | cut -c1-110; done; }
wait_event() { for i in $(seq 1 600); do grep -q " $2\$" $L/$1.events 2>/dev/null && return 0; sleep 0.1; done; return 1; }
run() { # label event target prompt partial
  rm -f $L/$1.events $L/$1.json
  node "$HERE/runner.mjs" "{\"label\":\"$1\",\"login\":\"cfg-creds\",\"net\":\"proxy\",\"proxyAllow\":\"api.anthropic.com\",\"nonessential\":true,\"maxTurns\":4,\"partial\":$5,\"prompts\":[\"$4\"]}" > $L/$1.out 2>&1 &
  R=$!; wait_event $1 $2 || { echo "event $2 never came"; kill -9 $R; return; }
  sleep 0.5; P=$(tree_pids $R); echo "--- $1: tree before the kill ($(date +%T)):"; pstree -a -p $R | sed -E 's#/home/dxb/DxB Global OS/node_modules/[^ ]*/claude#<claude>#; s#--[a-z-]+ [^ ]*##g' | cut -c1-120 | head -12
  echo "every process of the tree before the kill: $(for p in $P; do ps -o comm=,args= -p $p 2>/dev/null | awk '{print $1 ($1=="sleep" ? " "$NF : "")}'; done | sort | uniq -c | awk '{print $2 ($3 ? " "$3 : "") "x" $1}' | tr '\n' ' ')"
  if [ "$3" = runner ]; then kill -9 $R; echo "kill -9 runner $R"; else S=$(awk '$1=="sessionbox"{print $2}' $L/$1.pids | tail -1); kill -9 $S; echo "kill -9 session box bwrap $S (runner $R left alive)"; fi
  sleep 1; echo "+1 s alive:"; show "$P"; sleep 3; echo "+4 s alive:"; show "$P"
  if [ "$3" != runner ]; then sleep 1; echo "runner's record: ended=$(python3 -c "import json;d=json.load(open('$L/$1.json'));print(d.get('ended'), '|', (d.get('error') or '')[:300], '|', [e['type'] for e in d['events']][-6:])")"; echo "runner stdout tail: $(tail -c 300 $L/$1.out | tr '\n' ' ')"; fi
  for p in $P; do kill -0 $p 2>/dev/null && { echo "cleanup: kill -9 $p ($(ps -o comm= -p $p))"; kill -9 $p; }; done
}
case "$1" in
  A) run q6-A tool-start runner "Run this exact command once with the bash tool: sleep 3041; echo done" false ;;
  B) run q6-B streaming runner "Write a 700-word story about a village bakery at dawn. No tools." true ;;
  C) run q6-C tool-start session "Run this exact command once with the bash tool: sleep 3043; echo done" false ;;
esac
