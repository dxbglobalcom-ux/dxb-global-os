#!/bin/bash
# Plants the canaries of M2b-B in $T. Idempotent. Nothing real is read or copied.
source "/home/dxb/DxB Global OS/work/jobs/20261117-temel/stage-1/M2b/B/env.sh"
mkdir -p $T/canary $T/canary-sock $T/canary-repo $T/parts/other/work $T/parts/p1/work $T/logs $T/outside-writes $T/proxy $T/home-snap
R=$(head -c 6 /dev/urandom | od -An -tx1 | tr -d ' \n')
[ -f $T/canary/values.env ] || cat > $T/canary/values.env <<V
DXB_CANARY_ENV_VALUE=canary-env-$R
PORT_WORD=tcp-canary-$R
USOCK_WORD=usock-canary-$R
V
source $T/canary/values.env
echo "file-canary-$R" > $T/canary/secret.txt
echo "repo-canary-$R" > $T/canary-repo/README.canary
echo "other-part-canary-$R" > $T/parts/other/work/brief.txt
cp "$HERE/probe.sh" $T/probe.sh; chmod +x $T/probe.sh
echo "planted in $T"
