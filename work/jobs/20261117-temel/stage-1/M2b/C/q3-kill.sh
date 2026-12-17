#!/bin/bash
# Death tests of the scoped shell box (question 3). Each case: start q3-kid.mjs, end it, look at +1 s and +4 s.
C="/home/dxb/DxB Global OS/work/jobs/20261117-temel/stage-1/M2b/C"; L=/tmp/m2b-C.GkpI/logs
export XDG_RUNTIME_DIR=/run/user/1000
alive() { local n=$1 out=""; for p in /proc/[0-9]*; do c=$(tr '\0' ' ' < $p/cmdline 2>/dev/null); case "$c" in *"sleep $n"*) out="$out ${p#/proc/}($(cat $p/comm 2>/dev/null))";; esac; done; echo "${out:- none}"; }
run() { local name=$1 mode=$2 n=$3 how=$4 launch=${5:-scope}
  node "$C/q3-kid.mjs" $mode $n $launch & local kid=$!
  sleep 1.5; read rp bp unit < $L/q3kid-$n.pids
  echo "== $name: runner $rp, launched bwrap $bp (ppid $(awk '{print $4}' /proc/$bp/stat 2>/dev/null)), unit $unit, sleep-$n before:$(alive $n)"
  case $how in kill9) kill -9 $rp;; term) kill -TERM $rp;; self) :;; esac
  sleep 1; echo "   +1s alive:$(alive $n)  runner: $( [ -d /proc/$rp ] && awk '{print $3}' /proc/$rp/stat || echo gone)  unit: $( [ "$unit" = - ] && echo n/a || systemctl --user is-active $unit 2>&1)"
  sleep 3; echo "   +4s alive:$(alive $n)  unit: $( [ "$unit" = - ] && echo n/a || systemctl --user is-active $unit 2>&1)"
  for p in $(alive $n); do kill -9 ${p%%(*} 2>/dev/null && echo "   (cleanup: killed ${p})"; done
  wait $kid 2>/dev/null; true
}
run "runner kill -9"              hold    3311 kill9
run "runner SIGTERM"              hold    3312 term
run "runner uncaught error"       throw   3313 self
run "runner event loop ends"      loopend 3314 self
run "CONTROL no die-with-parent, kill -9" hold-nodie 3315 kill9
run "direct form, kill -9 (B's)"  hold    3316 kill9 direct
