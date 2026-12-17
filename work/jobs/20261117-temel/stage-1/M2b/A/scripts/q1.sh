#!/bin/bash
# Q1 matrix driver: runner mode x death. Reports which marked processes survive 3 s after the runner's death.
T=/tmp/m2b-A.NC59; mode=$1; death=$2; tag=$3; wrap=$4   # wrap=service runs the runner itself in a transient user service
P=$T/logs/q1-$mode-$death-$tag.pids; : > $P
if [ "$wrap" = service ]; then
  U=m2bA-runner-$tag.service
  systemd-run --user --quiet --unit=$U --setenv=RUNNER_UNIT=$U -p KillMode=control-group -p TimeoutStopSec=5 /usr/bin/node $T/bin/runner.mjs $mode $tag $P $death
else
  node $T/bin/runner.mjs $mode $tag $P $death & 
fi
sleep 2
RP=$(awk '/^runner/{print $2}' $P)
ALL=$(awk '!/^launched/{print $2}' $P | sort -u | tr '\n' ' ')
echo "== mode=$mode death=$death wrap=${wrap:-none} runner=$RP tracked: $(grep -v '^launched' $P | tr '\n' ' ')"
SM=$(awk '/^seatmain/{print $2}' $P); DF=$(awk '/^doublefork/{print $2}' $P); echo "   cgroup seatmain: $(cut -d: -f3 /proc/$SM/cgroup 2>/dev/null | sed s#.*/user@1000.service/##)  doublefork: $(cut -d: -f3 /proc/$DF/cgroup 2>/dev/null | sed s#.*/user@1000.service/##)"
case $death in kill9) kill -9 $RP;; term) kill -TERM $RP;; throw) : ;; esac
sleep 3.5
kill -0 $RP 2>/dev/null && echo "   runner STILL ALIVE"
surv=""; for line in $(grep -v -e '^launched' -e '^runner' $P | tr ' ' ':'); do n=${line%%:*}; p=${line##*:}; if kill -0 $p 2>/dev/null; then surv+="$n($p) "; fi; done
# also find any process carrying this tag's markers (orphans not in the file)
extra=$(for d in /proc/[0-9]*; do c=$(tr '\0' ' ' < $d/cmdline 2>/dev/null); case "$c" in *"410"[1-5]".$tag"*) echo -n "${d#/proc/} ";; esac; done)
echo "   at +3.5s survivors: ${surv:-none}   marker-processes alive: ${extra:-none}"
sleep 5; extra=$(for d in /proc/[0-9]*; do c=$(tr '\0' ' ' < $d/cmdline 2>/dev/null); case "$c" in *"410"[1-5]".$tag"*) echo -n "${d#/proc/} ";; esac; done); echo "   at +8.5s marker-processes alive: ${extra:-none}"
for p in $extra; do kill -9 $p 2>/dev/null; done
[ "$wrap" = service ] && { systemctl --user show -p ActiveState -p Result $U | tr '\n' ' '; echo; systemctl --user stop $U 2>/dev/null; systemctl --user reset-failed $U 2>/dev/null; }
systemctl --user list-units --all --plain --no-legend "m2bA-seat-$tag*" | sed 's/^/   unit: /'
systemctl --user stop "m2bA-seat-$tag.scope" 2>/dev/null; systemctl --user reset-failed "m2bA-seat-$tag.scope" 2>/dev/null
true
