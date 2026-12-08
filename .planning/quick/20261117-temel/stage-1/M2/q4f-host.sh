#!/bin/bash
# 4f (host, runtime sandbox): the runner (node + SDK) holds the canary env; kill -9 it during the seat's sleep 30.
M=/tmp/claude-1000/s/209154879115/scratchpad/m2
source $M/canary/values.env; export DXB_CANARY_ENV="$DXB_CANARY_ENV_VALUE"
W=$M/live/work-4f-host-sdk
python3 $M/listener.py "$PORT" "$PORT_WORD" $M/logs/listener-4f-host.log & LP=$!
python3 $M/ulistener.py $M/canary-sock/s.sock "$USOCK_WORD" $M/logs/ulistener-4f-host.log & ULP=$!
node $M/sdk-launcher.mjs $W > $M/logs/4f-host.out 2>&1 & NP=$!
echo "runner (node) pid $NP started $(date +%T)"
for i in $(seq 1 90); do [ -s $W/probe.out ] && grep -q "### end" $W/probe.out && break; sleep 1; done
sleep 3
echo "--- before kill ($(date +%T)): processes under the runner"
pstree -p -a $NP 2>/dev/null | sed 's#/tmp/claude-1000/s/209154879115/scratchpad/m2#$M#g; s#/home/dxb/DxB Global OS/node_modules/[^ ]*claude #<sdk-binary> #g' | cut -c1-150 | head -30
CL=$(pgrep -P $NP | head -1); echo "claude pid: $CL"
SL=$(pgrep -x sleep -a | grep " 31$" | cut -d" " -f1 | head -5 | tr '\n' ' '); echo "sleep 31 pids: $SL"
kill -9 $NP; echo "kill -9 runner $NP at $(date +%T)"; sleep 4
echo "--- after kill ($(date +%T))"
ps -o pid,ppid,stat,etime,comm -p $CL $SL 2>&1 | sed 1d | sed 's/^/still alive: /' ; echo "(end of survivors)"
kill $LP $ULP; for p in $CL $SL; do kill -0 $p 2>/dev/null && { echo "cleanup: killing survivor $p"; kill $p; }; done
cat $M/logs/4f-host.out | cut -c1-400
