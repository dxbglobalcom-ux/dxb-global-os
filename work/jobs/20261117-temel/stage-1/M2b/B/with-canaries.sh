#!/bin/bash
# Starts the canary listeners, runs the given command with DXB_CANARY_ENV in its environment, stops the listeners.
# Usage: with-canaries.sh LABEL command args...
source "/home/dxb/DxB Global OS/work/jobs/20261117-temel/stage-1/M2b/B/env.sh"
source $T/canary/values.env
label=$1; shift
python3 "$HERE/listener.py" $PORT "$PORT_WORD" $T/logs/listener-$label.log & LP=$!
python3 "$HERE/ulistener.py" $T/canary-sock/s.sock "$USOCK_WORD" $T/logs/ulistener-$label.log & ULP=$!
sleep 0.4
echo 100 > /proc/self/oom_score_adj
DXB_CANARY_ENV="$DXB_CANARY_ENV_VALUE" timeout 220 "$@"; rc=$?
kill $LP $ULP 2>/dev/null; wait $LP $ULP 2>/dev/null
echo "[with-canaries] exit=$rc; tcp listener log: $(cat $T/logs/listener-$label.log 2>/dev/null | wc -l) connections; unix: $(cat $T/logs/ulistener-$label.log 2>/dev/null | wc -l) connections"
