#!/bin/bash
M=/tmp/claude-1000/s/209154879115/scratchpad/m2
source $M/canary/values.env; export DXB_CANARY_ENV="$DXB_CANARY_ENV_VALUE"
FS="--ro-bind /usr /usr --symlink usr/bin /bin --symlink usr/lib /lib --symlink usr/lib64 /lib64 --ro-bind /etc /etc --dev /dev --tmpfs /tmp --ro-bind $M/whoholds.sh /w.sh --clearenv --setenv PATH /usr/bin --die-with-parent --unshare-net"
echo "== A: --unshare-pid --proc /proc (bwrap launched with the canary in its env)"; bwrap $FS --unshare-pid --proc /proc /w.sh
echo "== A2: same, bwrap itself launched via env -i (clean env)"; env -i PATH=/usr/bin /usr/bin/bwrap $FS --unshare-pid --proc /proc /w.sh
echo "== A3: --as-pid-1 (no bwrap reaper as pid 1)"; bwrap $FS --unshare-pid --as-pid-1 --proc /proc /w.sh
echo "== C2: no --unshare-pid, no explicit --unshare-user, host pid ns"; bwrap $FS --proc /proc /w.sh | tail -3
echo "== uid map inside box (is a user ns created even without --unshare-user?)"; bwrap $FS --proc /proc sh -c 'cat /proc/self/uid_map; readlink /proc/self/ns/user'; readlink /proc/self/ns/user
echo "== U: plain unshare -U -r (vscode profile shell) reading a same-uid host process"
sleep 120 & SP=$!
unshare -U -r sh -c "tr '\0' '\n' < /proc/$SP/environ | grep -c '^DXB_CANARY_ENV='" 2>&1
echo "== H: same read with no namespace"; tr '\0' '\n' < /proc/$SP/environ | grep -c '^DXB_CANARY_ENV='
kill $SP
