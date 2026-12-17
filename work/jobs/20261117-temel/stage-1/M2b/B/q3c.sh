#!/bin/bash
# Q3 (long command), two remedies for the entered process: (1) aa-exec into the box's AppArmor profile; (2) no entering:
# a command server started inside the resident box at its birth, reached through a unix socket in a runner-only folder.
source "/home/dxb/DxB Global OS/work/jobs/20261117-temel/stage-1/M2b/B/env.sh"
W=$T/parts/p1/work; C=$T/parts/p1/ctl; mkdir -p $C; rm -f $C/sock
BOX=(--unshare-all --die-with-parent --new-session --ro-bind /usr /usr --symlink usr/bin /bin --symlink usr/lib /lib --symlink usr/lib64 /lib64 --symlink usr/sbin /sbin
     --ro-bind /etc /etc --proc /proc --dev /dev --tmpfs /tmp --tmpfs /home --dir /home/seat --bind $W $W --bind $C /ctl --chdir $W --clearenv --setenv PATH /usr/bin:/bin --setenv HOME /home/seat)
env -i /usr/bin/bwrap "${BOX[@]}" /bin/bash -c 'python3 -m http.server 8000 --bind 127.0.0.1 >/tmp/srv.log 2>&1 & socat UNIX-LISTEN:/ctl/sock,fork EXEC:"/bin/bash -s",stderr & sleep 120' &
BW=$!; sleep 1.2
PY=$(pstree -p $BW | sed -n 's/.*python3(\([0-9]*\)).*/\1/p'); echo "python3 host pid: $PY"
echo "--- (1) nsenter + env -i + aa-exec -p unpriv_bwrap:"
nsenter -t $PY -U -m -n -p -r -w --preserve-credentials env -i PATH=/usr/bin:/bin aa-exec -p unpriv_bwrap -- /bin/bash -c 'echo "label: $(cat /proc/self/attr/current)"; echo "unshare -U -r: $(unshare -U -r true 2>&1 && echo WORKS)"; echo "env names: $(env | cut -d= -f1 | sort | tr "\n" " ")"; echo "curl preview: $(curl -s http://127.0.0.1:8000/index.html)"' 2>&1
echo "--- (1b) nsenter + env -i + aa-exec -p 'bwrap//&unpriv_bwrap':"
nsenter -t $PY -U -m -n -p -r -w --preserve-credentials env -i PATH=/usr/bin:/bin aa-exec -p 'bwrap//&unpriv_bwrap' -- /bin/bash -c 'echo "label: $(cat /proc/self/attr/current)"; echo "unshare -U -r: $(unshare -U -r true 2>&1 && echo WORKS)"' 2>&1
echo "--- (2) the command server inside the box, one call through the runner-only socket:"
t1=$(date +%s%N)
printf '%s\n' 'echo "label: $(cat /proc/self/attr/current)"; echo "unshare -U -r: $(unshare -U -r true 2>&1 && echo WORKS)"; echo "env names: $(env | cut -d= -f1 | sort | tr "\n" " ")"; echo "curl preview: $(curl -s http://127.0.0.1:8000/index.html)"; echo "pids seen: $(ls -d /proc/[0-9]* | wc -l)"' | socat -t 5 - UNIX-CONNECT:$C/sock
t2=$(date +%s%N); echo "call took $(( (t2-t1)/1000000 )) ms"
echo "--- the runner's own view of the preview (no network shared): a forwarder in the box from 127.0.0.1:8000 to a socket in the ctl folder"
printf '%s\n' 'nohup socat UNIX-LISTEN:/ctl/preview.sock,fork TCP:127.0.0.1:8000 >/dev/null 2>&1 & sleep 0.3; echo forwarder up' | socat -t 3 - UNIX-CONNECT:$C/sock
echo "runner: $(curl -s --unix-socket $C/preview.sock http://x/index.html)"
kill -9 $BW; sleep 1
echo "after kill -9 of the box's bwrap (+1 s): python3: $(ps -p $PY -o pid= || echo gone); socat of mine alive: $(ps -eo args= | grep -c '^socat UNIX-LISTEN:/ctl')"
