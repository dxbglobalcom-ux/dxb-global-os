#!/bin/bash
# Q1 (renewal): a single file bound into a box, then changed on the host - first in place, then by rename (atomic). Canary file only.
D=/tmp/m2b-B.gEyE/inode; mkdir -p $D; echo "token-v1 (canary)" > $D/creds.canary
env -i /usr/bin/bwrap --ro-bind /usr /usr --symlink usr/bin /bin --symlink usr/lib /lib --symlink usr/lib64 /lib64 --proc /proc --dev /dev --die-with-parent \
  --ro-bind $D/creds.canary /seat/creds --unshare-all /bin/bash -c 'for i in 1 2 3; do echo "box sees: $(cat /seat/creds)"; sleep 1; done' &
sleep 0.4; echo "token-v2 (canary, in place)" > $D/creds.canary; echo "host: rewritten in place -> host reads: $(cat $D/creds.canary)"
sleep 1; echo "token-v3 (canary, by rename)" > $D/creds.tmp && mv $D/creds.tmp $D/creds.canary; echo "host: replaced by rename -> host reads: $(cat $D/creds.canary)"
wait
