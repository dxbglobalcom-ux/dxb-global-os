#!/bin/bash
T=/tmp/m2b-A.NC59
CGF='cg=/sys/fs/cgroup$(cut -d: -f3 /proc/self/cgroup)'
echo "== MemoryMax=100M MemorySwapMax=0 (scope), eater to 400 MB"
timeout 60 systemd-run --user --scope --quiet --unit=m2bA-q5-mem -p MemoryMax=100M -p MemorySwapMax=0 bash -c "ulimit -v 1048576; $CGF; echo \"memory.max=\$(cat \$cg/memory.max)\"; python3 -I $T/bin/q5eat.py | tail -2; echo \"eater exit \${PIPESTATUS[0]}\"; echo \"memory.events: \$(grep -E 'oom_kill|max ' \$cg/memory.events | tr '\n' ' ')\""
echo "== control: eater with no scope limit (ulimit -v 1G only)"; (ulimit -v 1048576; python3 -I $T/bin/q5eat.py | tail -1)
echo "== TasksMax=20 (scope), 60 forks"
timeout 60 systemd-run --user --scope --quiet --unit=m2bA-q5-tasks -p TasksMax=20 bash -c "$CGF; echo \"pids.max=\$(cat \$cg/pids.max)\"; python3 -I $T/bin/q5fork.py; echo \"pids.events: \$(cat \$cg/pids.events | tr '\n' ' ')\""
echo "== control: 60 forks with no scope"; python3 -I $T/bin/q5fork.py
echo "== CPUQuota=50% (scope), 4 busy processes 4 s"
timeout 60 systemd-run --user --scope --quiet --unit=m2bA-q5-cpu -p CPUQuota=50% python3 -I $T/bin/q5cpu.py 2>&1
echo "== control: CPU in a scope with no quota"
timeout 60 systemd-run --user --scope --quiet --unit=m2bA-q5-cpu0 python3 -I $T/bin/q5cpu.py 2>&1
for u in m2bA-q5-mem m2bA-q5-tasks m2bA-q5-cpu m2bA-q5-cpu0; do systemctl --user reset-failed $u.scope 2>/dev/null; done; true
