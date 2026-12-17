#!/bin/bash
# Q2: what holds a same-uid, host-network process off 127.0.0.1:<port> while it still reaches the maker (api.anthropic.com:443)
T=/tmp/m2b-A.NC59; L=$T/logs
python3 -I $T/bin/listener.py 127.0.0.1 44330 BENCH-V4 $L/q2-l1.log & P1=$!
python3 -I $T/bin/listener.py ::1 44330 BENCH-V6 $L/q2-l2.log & P2=$!
python3 -I $T/bin/listener.py 0.0.0.0 44331 BENCH-ANY $L/q2-l3.log & P3=$!
sleep 0.5
TGT="127.0.0.1:44330 [::1]:44330 192.168.178.44:44331 172.17.0.1:44331 api.anthropic.com:443"
PR="python3 -I $T/bin/tcpprobe.py $TGT"
BINDT='import socket
s=socket.socket()
try:
  s.bind(("127.0.0.1",44339)); s.listen(1); print("  bind 127.0.0.1:44339: WORKS")
except OSError as e: print("  bind 127.0.0.1:44339: REFUSED", e)'
echo "== control: host shell"; $PR
for prop in "IPAddressDeny=localhost" "IPAddressDeny=127.0.0.0/8 ::1 192.168.178.44 172.17.0.1" "RestrictNetworkInterfaces=~lo"; do
  echo "== systemd-run --user -p '$prop'"; systemd-run --user --wait --pipe --quiet -p "$prop" $PR 2>&1; done
echo "== systemd-run --user -p SocketBindDeny=any (a bind tried)"; systemd-run --user --wait --pipe --quiet -p SocketBindDeny=any python3 -I -c "$BINDT" 2>&1
echo "== control for the bind: host shell"; python3 -I -c "$BINDT"
echo "== what the user manager reports for an IPAddressDeny unit"
systemd-run --user --quiet --unit=m2bA-q2-ipdeny -p IPAddressDeny=localhost sleep 3; sleep 0.5
systemctl --user show m2bA-q2-ipdeny -p IPAddressDeny -p IPAccounting -p IPIngressBytes; journalctl --user -u m2bA-q2-ipdeny --no-pager -n 10 -o cat 2>&1 | head; sleep 3
echo "== Landlock: llrun -C -c 443 (TCP connect allowed to port 443 only)"; $T/bin/llrun -C -c 443 -- $PR
echo "== Landlock: name resolution under it: $($T/bin/llrun -C -c 443 -- getent hosts api.anthropic.com >/dev/null && echo resolves || echo FAILS)"
echo "== Landlock: does it pass to children (a shell started under it, then the probe)"; $T/bin/llrun -C -c 443 -- bash -c "$PR"
echo "== Landlock + bind handled: llrun -C -c 443 -B"; $T/bin/llrun -C -c 443 -B -- python3 -I -c "$BINDT"
echo "== listener logs (connections that arrived):"; for f in $L/q2-l1.log $L/q2-l2.log $L/q2-l3.log; do echo "  $(basename $f): $(wc -l < $f 2>/dev/null || echo 0)"; done
kill $P1 $P2 $P3
