#!/bin/bash
# Death tests, second pass (question 3): the error and the loop end 3 s after the start (sampled at 1.5 s and 5 s);
# the start-window race: the runner dies N ms after asking for the box.
C="/home/dxb/DxB Global OS/work/jobs/20261117-temel/stage-1/M2b/C"; L=/tmp/m2b-C.GkpI/logs
export XDG_RUNTIME_DIR=/run/user/1000
alive() { local n=$1 out=""; for p in /proc/[0-9]*; do c=$(tr '\0' ' ' < $p/cmdline 2>/dev/null); case "$c" in *"sleep $n"*) out="$out ${p#/proc/}($(cat $p/comm 2>/dev/null))";; esac; done 2>/dev/null; echo "${out:- none}"; }
late() { local name=$1 mode=$2 n=$3
  node "$C/q3-kid.mjs" $mode $n scope 2>/dev/null & local kid=$!
  sleep 1.5; read rp bp unit < $L/q3kid-$n.pids
  echo "== $name: runner $rp bwrap $bp ppid $(awk '{print $4}' /proc/$bp/stat 2>/dev/null) unit $unit; at 1.5s:$(alive $n)"
  sleep 3.5; echo "   at 5s (runner ended at 3s): runner $( [ -d /proc/$rp ] && echo ALIVE || echo gone) alive:$(alive $n) unit: $(systemctl --user is-active $unit 2>&1)"
  for p in $(alive $n); do kill -9 ${p%%(*} 2>/dev/null && echo "   (cleanup: killed ${p})"; done; wait $kid 2>/dev/null; true; }
race() { local name=$1 mode=$2 n=$3 launch=$4
  node "$C/q3-kid.mjs" $mode $n $launch 2>/dev/null & local kid=$!
  sleep 2; read rp bp unit < $L/q3kid-$n.pids 2>/dev/null
  echo "== $name: at 2s alive:$(alive $n) unit: $( [ "$unit" = - ] && echo n/a || systemctl --user is-active $unit 2>&1)"
  for p in $(alive $n); do kill -9 ${p%%(*} 2>/dev/null && echo "   (cleanup: killed ${p})"; done; wait $kid 2>/dev/null; true; }
late "uncaught error at 3s" throw 3321
late "event loop ends at 3s" loopend 3322
for ms in 5 20 60 150; do
  race "race: runner exit(0) ${ms} ms after start, scope" race-exit:$ms 333${ms:0:1}$((ms%10)) scope
  race "race: runner kill -9 ${ms} ms after start, scope" race-kill:$ms 334${ms:0:1}$((ms%10)) scope
done
race "race: runner kill -9 5 ms after start, direct" race-kill:5 3351 direct
race "race: runner exit(0) 5 ms after start, direct" race-exit:5 3352 direct
