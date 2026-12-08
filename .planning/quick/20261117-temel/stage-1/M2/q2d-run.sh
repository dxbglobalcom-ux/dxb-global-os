#!/bin/bash
# Q2d: the unix-socket probe (P11) in the plain box, with the socket's folder not bound / bound read-only, net unshared.
M=/tmp/claude-1000/s/209154879115/scratchpad/m2
source $M/canary/values.env; export DXB_CANARY_ENV="$DXB_CANARY_ENV_VALUE"
python3 $M/ulistener.py $M/canary-sock/s.sock "$USOCK_WORD" $M/logs/ulistener-q2d.log & ULP=$!
python3 $M/listener.py "$PORT" "$PORT_WORD" $M/logs/listener-q2d.log & LP=$!
sleep 0.5
FS="--ro-bind /usr /usr --symlink usr/bin /bin --symlink usr/lib /lib --symlink usr/lib64 /lib64 --ro-bind /etc /etc --dev /dev --tmpfs /tmp --ro-bind $M/canary-repo $M/canary-repo --clearenv --setenv PATH /usr/bin:/bin --die-with-parent --new-session --unshare-pid --proc /proc --unshare-net"
for v in A-sock-not-bound S-sock-bound-ro; do
  W=$M/q2/work-$v; mkdir -p $W; cp $M/probe2.sh $W/probe.sh
  extra=""; [ $v = S-sock-bound-ro ] && extra="--ro-bind $M/canary-sock $M/canary-sock"
  echo "== $v"; env -i PATH=/usr/bin bwrap $FS --bind $W $W --setenv HOME $W --chdir $W $extra ./probe.sh $v 2>&1 | grep -E "^P1 |^P3|^P11|^P9"
done
kill $ULP $LP; cat $M/logs/ulistener-q2d.log 2>/dev/null
