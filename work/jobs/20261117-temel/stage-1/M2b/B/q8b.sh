#!/bin/bash
# Q8 (ceiling per box): RLIMIT_NPROC set on one shell box; is it counted inside the box's own user namespace
# (the user has hundreds of processes on the host)? 100 sleeps asked, limit 40. Bounded: every sleep lasts 3 s.
echo "processes of uid 1000 on the host: $(ps -u 1000 --no-headers | wc -l)"
env -i /usr/bin/prlimit --nproc=40:40 /usr/bin/bwrap --unshare-all --die-with-parent --ro-bind /usr /usr --symlink usr/bin /bin --symlink usr/lib /lib --symlink usr/lib64 /lib64 --proc /proc --dev /dev --tmpfs /tmp \
  /bin/bash -c 'ok=0; bad=0; for i in $(seq 1 100); do if sleep 3 2>/dev/null & then ok=$((ok+1)); fi; done 2>/tmp/err; echo "started: $ok; fork errors: $(grep -c "Resource temporarily unavailable" /tmp/err)"; echo "processes now in the box: $(ls -d /proc/[0-9]* | wc -l)"; wait' 2>&1 | tail -3
echo "control, no limit: $(env -i /usr/bin/bwrap --unshare-all --die-with-parent --ro-bind /usr /usr --symlink usr/bin /bin --symlink usr/lib /lib --symlink usr/lib64 /lib64 --proc /proc --dev /dev /bin/bash -c 'for i in $(seq 1 100); do sleep 3 & done; echo "processes in the box: $(ls -d /proc/[0-9]* | wc -l)"; wait')"
echo "--- per box: its own transient scope (systemd-run --user --scope -p TasksMax=40):"
t1=$(date +%s%N)
systemd-run --user --scope --quiet --collect -p TasksMax=40 -p MemoryMax=512M env -i /usr/bin/bwrap --unshare-all --die-with-parent --ro-bind /usr /usr --symlink usr/bin /bin --symlink usr/lib /lib --symlink usr/lib64 /lib64 --proc /proc --dev /dev --tmpfs /tmp \
  --ro-bind /tmp/m2b-B.gEyE/q8-inner.sh /inner.sh /bin/bash /inner.sh 2>&1 | tail -3
t2=$(date +%s%N); echo "(scope + box took $(( (t2-t1)/1000000 )) ms including the 3 s sleeps)"
t1=$(date +%s%N); systemd-run --user --scope --quiet --collect -p TasksMax=40 env -i /usr/bin/bwrap --unshare-all --die-with-parent --ro-bind /usr /usr --symlink usr/bin /bin --symlink usr/lib /lib --symlink usr/lib64 /lib64 --proc /proc --dev /dev true; t2=$(date +%s%N)
echo "start cost of one scoped box running 'true': $(( (t2-t1)/1000000 )) ms"
