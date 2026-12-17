#!/bin/bash
# Q3 (long command): a resident shell box holding a preview server, entered by each later call from outside (no nesting).
source "/home/dxb/DxB Global OS/work/jobs/20261117-temel/stage-1/M2b/B/env.sh"
W=$T/parts/p1/work; echo '<h1>preview canary page</h1>' > $W/index.html
BOX=(--unshare-all --die-with-parent --new-session --ro-bind /usr /usr --symlink usr/bin /bin --symlink usr/lib /lib --symlink usr/lib64 /lib64 --symlink usr/sbin /sbin
     --ro-bind /etc /etc --proc /proc --dev /dev --tmpfs /tmp --tmpfs /home --dir /home/seat --bind $W $W --chdir $W --clearenv --setenv PATH /usr/bin:/bin --setenv HOME /home/seat)
env -i /usr/bin/bwrap "${BOX[@]}" /bin/bash -c 'python3 -m http.server 8000 --bind 127.0.0.1 >/tmp/srv.log 2>&1 & sleep 120' &
BW=$!; sleep 1.2
# the box's processes as the host sees them: bwrap (outer) -> bwrap (pid 1 inside) -> bash -> python3, sleep
pstree -p $BW | head -3
PY=$(pstree -p $BW | sed -n 's/.*python3(\([0-9]*\)).*/\1/p'); echo "python3 host pid: $PY"
echo "--- from the host (control: no route to the box's loopback): $(timeout 3 curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:8000/ 2>&1 || echo "exit $?")"
echo "--- a call entering the box (nsenter -U -m -n -p -r -w, credentials kept):"
t1=$(date +%s%N)
nsenter -t $PY -U -m -n -p -r -w --preserve-credentials /bin/bash -c '
  echo "curl preview: $(curl -s http://127.0.0.1:8000/index.html)"
  echo "pids seen: $(ls -d /proc/[0-9]* | wc -l); ls /: $(ls / | tr "\n" " ")"
  echo "canary file: $(cat /tmp/m2b-B.gEyE/canary/secret.txt 2>&1)"
  echo "outbound: $(timeout 4 python3 -c "import socket;socket.create_connection((\"1.1.1.1\",443),timeout=3);print(\"REACHED\")" 2>&1 | tail -1)"
  echo "apparmor label: $(cat /proc/self/attr/current)"; grep -E "^Cap(Eff|Bnd)" /proc/self/status | tr "\n" " "; echo
  echo "env names: $(env | cut -d= -f1 | sort | tr "\n" " ")"'
t2=$(date +%s%N); echo "enter+run took $(( (t2-t1)/1000000 )) ms"
echo "--- the same, capabilities dropped (setpriv) and a clean environment:"
nsenter -t $PY -U -m -n -p -r -w --preserve-credentials env -i PATH=/usr/bin:/bin setpriv --inh-caps=-all --bounding-set=-all --no-new-privs /bin/bash -c '
  grep -E "^Cap(Eff|Bnd)" /proc/self/status | tr "\n" " "; echo; echo "apparmor label: $(cat /proc/self/attr/current)"
  echo "umount the work folder (needs CAP_SYS_ADMIN): $(umount '"$W"' 2>&1 || true)"; echo "curl preview: $(curl -s http://127.0.0.1:8000/index.html)"'
echo "--- with capabilities kept, what a full-capability entered process can do in the box:"
nsenter -t $PY -U -m -n -p -r -w --preserve-credentials /bin/bash -c 'echo "unshare a new user ns inside (nesting by the entered process): $(unshare -U -r true 2>&1 && echo WORKS)"; echo "mount a tmpfs: $(mount -t tmpfs none /mnt 2>&1 && echo WORKS)"'
echo "--- a process started by an entering call, then the box ends (kill -9 the outer bwrap):"
nsenter -t $PY -U -m -n -p -r -w --preserve-credentials /bin/bash -c 'setsid sleep 3031 >/dev/null 2>&1 & echo started' 
sleep 0.3; ps -eo pid=,args= | awk '$2=="sleep" && $3=="3031"'
kill -9 $BW; sleep 1
echo "after the box's bwrap was killed (+1 s): python3 alive: $(ps -p $PY -o pid= || echo no); sleep 3031: $(ps -eo pid=,args= | awk '$2=="sleep" && $3=="3031"' || true)"
echo "--- joining by bwrap itself (bwrap --userns/--pidns from a second box): "
env -i /usr/bin/bwrap "${BOX[@]}" /bin/bash -c 'sleep 60' & BW2=$!; sleep 0.8; IN=$(pstree -p $BW2 | sed -n 's/.*sleep(\([0-9]*\)).*/\1/p')
env -i /usr/bin/bwrap --userns 3 --pidns 4 --ro-bind /usr /usr --symlink usr/bin /bin --symlink usr/lib /lib --symlink usr/lib64 /lib64 --proc /proc --dev /dev --unshare-net /bin/bash -c 'echo "joined: pids seen $(ls -d /proc/[0-9]* | wc -l)"' 3</proc/$IN/ns/user 4</proc/$IN/ns/pid 2>&1
kill -9 $BW2 2>/dev/null; wait 2>/dev/null
echo "survivors check: $(ps -eo pid=,args= | awk '$2=="sleep" && ($3=="3031"||$3=="120"||$3=="60")' | wc -l) sleeps of mine; python http.server 8000: $(ps -eo args= | grep -c '^python3 -m http.server 8000')"
