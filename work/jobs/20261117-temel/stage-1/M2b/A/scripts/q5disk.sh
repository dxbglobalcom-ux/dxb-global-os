#!/bin/bash
T=/tmp/m2b-A.NC59
BOX="--ro-bind /usr /usr --symlink usr/bin /bin --symlink usr/lib /lib --symlink usr/lib64 /lib64 --dev /dev --proc /proc --unshare-all --die-with-parent"
echo "== bwrap --size 10M --tmpfs /w, write 20 MB"
bwrap $BOX --size 10485760 --tmpfs /w sh -c 'dd if=/dev/zero of=/w/f bs=1M count=20 2>&1 | tail -2; df -h /w | tail -1'
echo "== control: bwrap --tmpfs /w with no size, write 20 MB"
bwrap $BOX --tmpfs /w sh -c 'dd if=/dev/zero of=/w/f bs=1M count=20 2>&1 | tail -1'
echo "== tmpfs pages charged to the scope: MemoryMax=64M, unsized bwrap tmpfs, write 150 MB"
timeout 60 systemd-run --user --scope --quiet --unit=m2bA-q5-shm -p MemoryMax=64M -p MemorySwapMax=0 bwrap $BOX --tmpfs /w sh -c 'dd if=/dev/zero of=/w/f bs=1M count=150 2>&1 | tail -1; echo "dd exit $?"; ls -l /w/f'
echo "   scope exit: $?"
systemctl --user reset-failed m2bA-q5-shm.scope 2>/dev/null
echo "== RLIMIT_FSIZE (ulimit -f 10240 = 10 MB per file), write 20 MB to one file, then a second 8 MB file"
mkdir -p $T/work/q5-fsize; ( ulimit -f 10240; dd if=/dev/zero of=$T/work/q5-fsize/a bs=1M count=20 2>&1 | tail -1; dd if=/dev/zero of=$T/work/q5-fsize/b bs=1M count=8 2>&1 | tail -1 ); du -sh $T/work/q5-fsize; rm -f $T/work/q5-fsize/a $T/work/q5-fsize/b
echo "== tools for a sized image without root:"; for b in fuse2fs fusermount3 fusermount mkfs.ext4 squashfuse fuse-overlayfs bindfs; do printf '  %s: %s\n' $b "$(command -v $b || echo absent)"; done; ls -l /usr/bin/fusermount3 2>/dev/null
