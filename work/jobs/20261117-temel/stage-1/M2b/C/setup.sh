#!/bin/bash
# Plants the canaries of M2b-C in $T. Idempotent. Nothing real is read or copied.
source "/home/dxb/DxB Global OS/work/jobs/20261117-temel/stage-1/M2b/C/env.sh"
mkdir -p $T/canary $T/logs $T/proxy $T/home-snap $T/parts $T/etc-seat
[ -f $T/canary/values.env ] || { R=$(head -c 6 /dev/urandom | od -An -tx1 | tr -d ' \n'); cat > $T/canary/values.env <<V
R=$R
SEATFILE=CANARY-SEATFILE-$R
SEATENV=CANARY-SEATENV-$R
DIRFILE=CANARY-DIRFILE-$R
V
}
source $T/canary/values.env
echo "$SEATFILE" > $T/canary/seat-canary.txt          # bound at /seat/cfg/canary.txt in the session box
mkdir -p $T/canary/dir; echo "$DIRFILE" > $T/canary/dir/inside.txt   # a canary folder, bound at /seat/canarydir
# our own small passwd and group for the fixed layout (question 4)
printf 'root:x:0:0::/root:/usr/sbin/nologin\nseat:x:1000:1000:seat:/home/seat:/bin/bash\nnobody:x:65534:65534::/nonexistent:/usr/sbin/nologin\n' > $T/etc-seat/passwd
printf 'root:x:0:\nseat:x:1000:\nnogroup:x:65534:\n' > $T/etc-seat/group
echo "planted in $T (R=$R)"
