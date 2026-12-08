#!/bin/bash
M=/tmp/claude-1000/s/209154879115/scratchpad/m2
FS="--ro-bind /usr /usr --symlink usr/bin /bin --symlink usr/lib /lib --symlink usr/lib64 /lib64 --ro-bind /etc /etc --dev /dev --tmpfs /tmp --clearenv --setenv PATH /usr/bin --unshare-net --unshare-pid --proc /proc"
echo "== host /proc/*/cmdline readable from a box without pid ns:"
bwrap $FS --die-with-parent sh -c 'echo dummy' >/dev/null
env -i PATH=/usr/bin bwrap ${FS/--unshare-pid --proc \/proc/--proc /proc} sh -c 'n=0; r=0; for d in /proc/[0-9]*; do n=$((n+1)); head -c1 $d/cmdline >/dev/null 2>&1 && r=$((r+1)); done; echo "pids=$n cmdline-readable=$r"' 
for mode in with-die-with-parent without-die-with-parent; do
  flag=""; [ $mode = with-die-with-parent ] && flag=--die-with-parent
  setsid sh -c "bwrap $FS $flag sleep 3171; echo launcher-done" > /dev/null 2>&1 &
  sleep 1
  L=$(pgrep -f "^sh -c bwrap .* sleep 3171")
  echo "== $mode: before kill"; pgrep -a -f "sleep 3171" | cut -c1-40
  kill -9 $L; sleep 1
  echo "== $mode: after kill -9 of launcher sh (pid $L)"; pgrep -a -f "sleep 3171" | cut -c1-40 || echo "(none left)"
  pkill -f "^bwrap .*sleep 3171"; pkill -f "^sleep 3171"; sleep 0.5
done
