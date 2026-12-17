#!/bin/bash
# Question 9: what can hold a part's folder to a size without root. Work folders on ext4 (in this hand's folder) and on tmpfs.
# Everything written here is deleted at the end.
echo 100 > /proc/self/oom_score_adj
C="/home/dxb/DxB Global OS/work/jobs/20261117-temel/stage-1/M2b/C"
E="$C/q9-disk"; TM=/tmp/m2b-C.GkpI/q9-disk; mkdir -p "$E" $TM
box() { local w=$1; shift; /usr/bin/bwrap --unshare-all --die-with-parent --new-session --ro-bind /usr /usr --symlink usr/bin /bin --symlink usr/lib /lib --symlink usr/lib64 /lib64 --proc /proc --dev /dev --tmpfs /tmp --bind "$w" /work --chdir /work "$@"; }
used() { du -s --block-size=1 "$1" | cut -f1; }
mb() { echo $(( $1 / 1048576 )); }
watch_case() { local name=$1 w=$2 every=$3 limit=$4; rm -rf "$w"/*; local t0=$(date +%s%N)
  box "$w" /bin/bash -c 'dd if=/dev/zero of=big bs=1M count=6000 status=none; echo dd-ended' & local b=$!
  while kill -0 $b 2>/dev/null; do u=$(used "$w"); if [ $u -gt $limit ]; then kill -9 $b; local tk=$(date +%s%N); break; fi; sleep $every; done
  wait $b 2>/dev/null; sync -f "$w/" 2>/dev/null
  echo "$name: poll every ${every}s, limit $(mb $limit) MB: used when seen over $(mb $u) MB; after kill+sync $(mb $(used "$w")) MB; killed $(( (tk - t0)/1000000 )) ms after start"; rm -rf "$w"/*; }
echo "== watcher (du -s every N s, SIGKILL to the box when over the limit)"
watch_case "ext4" "$E" 1 $((200*1048576))
watch_case "ext4" "$E" 0.1 $((200*1048576))
watch_case "tmpfs" "$TM" 0.1 $((200*1048576))
echo "== one call that allocates 2 GB at once (fallocate), ext4"
t=$(date +%s%N); box "$E" /bin/bash -c 'fallocate -l 2G big && echo "fallocate ok: $(du -h big | cut -f1) on disk"'; echo "   took $(( ($(date +%s%N)-t)/1000000 )) ms"; rm -f "$E/big"
echo "== same under prlimit --fsize=100 MB (set by the runner before bwrap)"
box "$E" /bin/bash -c 'ulimit -f' ; prlimit --fsize=104857600 /usr/bin/bwrap --unshare-all --die-with-parent --ro-bind /usr /usr --symlink usr/bin /bin --symlink usr/lib /lib --symlink usr/lib64 /lib64 --proc /proc --dev /dev --bind "$E" /work --chdir /work /bin/bash -c 'echo "inside: ulimit -f = $(ulimit -f) blocks"; fallocate -l 2G big; echo "fallocate exit=$?"; dd if=/dev/zero of=big2 bs=1M count=300 status=none; echo "dd exit=$? size=$(stat -c %s big2)"; truncate -s 100G sparse; echo "truncate exit=$?"; ls -la | tail -n +4' 2>&1; rm -f "$E"/big "$E"/big2 "$E"/sparse
echo "== reading the use of 50 000 small files"
for w in "$E" "$TM"; do rm -rf "$w"/many; mkdir -p "$w"/many; t=$(date +%s%N); python3 -I -c "
import os,sys
d=sys.argv[1]
for i in range(50000):
    with open(os.path.join(d, f'f{i:05d}'), 'w') as f: f.write('x')" "$w/many"; tc=$(( ($(date +%s%N)-t)/1000000 ))
  sync -f "$w/" 2>/dev/null
  for k in 1 2; do t=$(date +%s%N); u=$(used "$w/many"); td=$(( ($(date +%s%N)-t)/1000000 )); t=$(date +%s%N); n=$(find "$w/many" -type f | wc -l); tf=$(( ($(date +%s%N)-t)/1000000 )); echo "   $(findmnt -no FSTYPE -T "$w") pass $k: du -s = $(mb $u) MB in $td ms; find counts $n files in $tf ms (creating them took $tc ms)"; done
  t=$(date +%s%N); rm -rf "$w"/many; echo "   removing them: $(( ($(date +%s%N)-t)/1000000 )) ms"; done
rmdir "$E" $TM 2>/dev/null; echo "left behind: $(ls -d "$E" $TM 2>&1 | tr '\n' ' ')"
