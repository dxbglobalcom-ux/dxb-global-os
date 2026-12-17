#!/bin/bash
# Q2 runs in sequence: five minutes at the module's default ceiling, then two minutes each at max 1, 2, 3.
out=/tmp/p33-2IpQ/m2
since=$(date -u +%Y-%m-%dT%H:%M:%SZ)
node $out/clock-rest.ts 300 default rest300 > $out/rest300.out 2>&1
for m in 1 2 3; do node $out/clock-rest.ts 120 $m max$m > $out/max$m.out 2>&1; done
docker logs --since "$since" p33-olcum 2>&1 | grep -a "os_engine@" > $out/server-log-os_engine.txt
echo done > $out/ALL_DONE
