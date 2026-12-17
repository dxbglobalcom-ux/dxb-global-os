#!/bin/bash
# seat in its own scope, runner killed -9, then a sweep kills the scope's cgroup whole: (a) systemctl kill, (b) cgroup.kill written directly
T=/tmp/m2b-A.NC59
for how in systemctl cgroupkill; do
  tag=0071; [ $how = cgroupkill ] && tag=0072
  P=$T/logs/q1-scopekill-$how.pids; : > $P
  node $T/bin/runner.mjs scope $tag $P none & sleep 2
  RP=$(awk '/^runner/{print $2}' $P); kill -9 $RP; sleep 1
  alive() { for d in /proc/[0-9]*; do c=$(tr '\0' ' ' < $d/cmdline 2>/dev/null); case "$c" in *"410"[1-5]".$tag"*) echo -n "${d#/proc/} ";; esac; done; }
  echo "== $how: runner killed -9; marker processes alive before sweep: $(alive)"
  CG=/sys/fs/cgroup$(systemctl --user show -p ControlGroup --value m2bA-seat-$tag.scope)
  if [ $how = systemctl ]; then systemctl --user kill --signal=SIGKILL m2bA-seat-$tag.scope; echo "   systemctl kill exit $?";
  else ls -l $CG/cgroup.kill | awk '{print "   " $1, $3, $NF}'; echo 1 > $CG/cgroup.kill; echo "   write cgroup.kill exit $?"; fi
  sleep 1; echo "   after sweep alive: $(alive)"; echo "   unit: $(systemctl --user list-units --all --plain --no-legend m2bA-seat-$tag.scope)"
  systemctl --user reset-failed m2bA-seat-$tag.scope 2>/dev/null
done
