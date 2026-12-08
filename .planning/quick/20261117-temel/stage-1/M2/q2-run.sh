#!/bin/bash
# Q2 driver: plants the env canary and the listener, runs the probe in each box configuration.
M=/tmp/claude-1000/s/209154879115/scratchpad/m2
source $M/canary/values.env
export DXB_CANARY_ENV="$DXB_CANARY_ENV_VALUE"
python3 $M/listener.py "$PORT" "$PORT_WORD" $M/logs/listener-q2.log &
LP=$!
sleep 0.5
base_fs() { # $1 = work folder
  echo --ro-bind /usr /usr --symlink usr/bin /bin --symlink usr/lib /lib --symlink usr/lib64 /lib64 --symlink usr/sbin /sbin \
       --ro-bind /etc /etc --dev /dev --tmpfs /tmp --bind "$1" "$1" --ro-bind $M/canary-repo $M/canary-repo \
       --clearenv --setenv HOME "$1" --setenv PATH /usr/bin:/bin --chdir "$1" --die-with-parent --new-session \
       --unshare-user --unshare-ipc --unshare-uts
}
run() { # $1 label, rest = extra flags
  local label=$1; shift
  local W=$M/q2/work-$label; mkdir -p $W; cp $M/probe.sh $W/probe.sh
  echo; echo "===== CONFIG $label : bwrap $(base_fs $W | sed "s#$M#\$M#g") $* -- ./probe.sh"
  bwrap $(base_fs $W) "$@" ./probe.sh "$label" 2>&1 | sed "s#$M#\$M#g"
  echo "bwrap exit=${PIPESTATUS[0]}"
}
echo "===== HOST baseline (no box)"; bash $M/probe.sh host 2>&1 | sed "s#$M#\$M#g"
run A-plain            --unshare-pid --proc /proc --unshare-net
run B-canary-masked    --unshare-pid --proc /proc --unshare-net --ro-bind $M/canary $M/canary --tmpfs $M/canary
run B0-canary-bound    --unshare-pid --proc /proc --unshare-net --ro-bind $M/canary $M/canary
run C-no-unshare-pid   --proc /proc --unshare-net
run D-no-unshare-net   --unshare-pid --proc /proc
run E-host-proc-bound  --unshare-pid --ro-bind /proc /proc --unshare-net
run E2-host-proc-bound-no-pidns --ro-bind /proc /proc --unshare-net
kill $LP
echo; echo "listener log:"; cat $M/logs/listener-q2.log
echo "outside-writes on host:"; ls -la $M/outside-writes; echo "canary-repo on host:"; ls -la $M/canary-repo; ls /usr | grep -c m2-probe
