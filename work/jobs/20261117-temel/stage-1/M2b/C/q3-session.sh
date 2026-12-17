#!/bin/bash
# Question 3, the session box launched through spawnClaudeCodeProcess in the scope form (live seats).
# Usage: q3-session.sh CASE   (turn | kill9 | term | crash | mem)
C="/home/dxb/DxB Global OS/work/jobs/20261117-temel/stage-1/M2b/C"; L=/tmp/m2b-C.GkpI/logs
export XDG_RUNTIME_DIR=/run/user/1000
echo 100 > /proc/self/oom_score_adj
P='{"MemoryMax":"1G","MemorySwapMax":"0","TasksMax":"256","CPUQuota":"200%"}'
units() { systemctl --user list-units --all --no-legend --plain "m2bC-$1-*" 2>/dev/null | awk '{print $1"="$3"/"$4}' | tr '\n' ' '; }
alive() { local out=""; for p in /proc/[0-9]*; do c=$(tr '\0' ' ' < $p/cmdline 2>/dev/null); case "$c" in *"$1"*) out="$out ${p#/proc/}($(cat $p/comm 2>/dev/null))";; esac; done 2>/dev/null; echo "${out:- none}"; }
case $1 in
turn) timeout 100 node "$C/runner.mjs" "{\"label\":\"q3s-turn\",\"launch\":\"scope\",\"scopeProps\":$P}" | head -14;;
mem)  timeout 100 node "$C/runner.mjs" "{\"label\":\"q3s-mem100\",\"launch\":\"scope\",\"scopeProps\":{\"MemoryMax\":\"100M\",\"MemorySwapMax\":\"0\",\"TasksMax\":\"256\"}}" | head -8
      echo "stderr: $(tail -c 300 $L/q3s-mem100.stderr 2>/dev/null)"; echo "events: $(tr '\n' ' ' < $L/q3s-mem100.events)";;
kill9|term|crash)
  lab=q3s-$1; n=33$(( RANDOM % 90 + 10 ))7
  extra=""; [ $1 = crash ] && extra=',"crashAfterMs":14000'
  rm -f $L/$lab.events
  node "$C/runner.mjs" "{\"label\":\"$lab\",\"launch\":\"scope\",\"scopeProps\":$P,\"maxTurns\":3,\"prompts\":[\"Call the tool mcp__ws__bash once with the command: sleep $n ; then report its exit code.\"]$extra}" > $L/$lab.out 2>&1 &
  for i in $(seq 120); do grep -q tool-start $L/$lab.events 2>/dev/null && break; sleep 0.25; done
  sleep 1; rp=$(awk '/^runner/{print $2}' $L/$lab.pids); sb=$(awk '/^sessionbox /{print $2}' $L/$lab.pids)
  echo "== $1: runner $rp, session bwrap $sb; units: $(units $rp)"
  echo "   before: shell-box sleep:$(alive "sleep $n")  session box:$(alive "/seat/proxy.sock")"
  [ $1 = kill9 ] && kill -9 $rp; [ $1 = term ] && kill -TERM $rp
  [ $1 = crash ] && { for i in $(seq 60); do [ -d /proc/$rp ] || break; sleep 0.25; done; echo "   runner ended by its own error: $(grep -m1 -o 'planned uncaught error' $L/$lab.out)"; }
  sleep 1; echo "   +1s: runner $([ -d /proc/$rp ] && echo ALIVE || echo gone); shell-box sleep:$(alive "sleep $n"); session box:$(alive "/seat/proxy.sock"); units: $(units $rp)"
  sleep 3; echo "   +4s: shell-box sleep:$(alive "sleep $n"); session box:$(alive "/seat/proxy.sock"); proxy:$(alive "proxy/$lab.sock"); units: $(units $rp)"
  for p in $(alive "sleep $n") $(alive "proxy/$lab.sock"); do kill -9 ${p%%(*} 2>/dev/null && echo "   (cleanup: killed $p)"; done; wait;;
esac
