#!/bin/bash
# The wall's remedy as the stage's audit corrected it (piece 14's SPEC §6.6) — run as root, once, on his word (it
# edits the machine's kernel wall):      pkexec bash "<this file>"      (one password box)
# The four port drops of chain company_front_door stay exactly as they are. One line is put before them: a TRACKED
# ANSWER to a connection this machine itself opened — and nothing else — skips the drops. A stranger's new connection
# to those ports, an invalid packet and an untracked one are dropped as before.
# The file is backed up beside itself, checked by nft before it is loaded, and loaded the way the boot unit loads it.
# 2026-12-08, after the first try (evidence/14e-wall-edit.out: nft refused `ct state` — "No such file or directory",
# the old wall put back, nothing loaded): this machine's kernel loads no module by itself (kernel.modprobe is empty,
# measured), and the rule's connection-state module, nft_ct, stood on the disk unloaded. So it is loaded here by
# name before the check — and named in /etc/modules-load.d/ so that it stands before the boot unit loads the wall:
# without that line a restart would leave the whole wall unloaded.
set -euo pipefail
F=/usr/local/share/dxb-company-wall.nft
B="$F.before-2026-12-08"
RULE='    tcp dport { 54321, 54322, 54421, 54422 } ct state established ct direction reply return \\\n      comment "an answer to a connection this machine opened is not a stranger at the door"'
[ "$(id -u)" = 0 ] || { echo "run as root"; exit 1; }
grep -cE '^\s*tcp dport (54322|54321|54422|54421) counter drop' "$F" | grep -qx 4 || { echo "the wall's four lines are not as measured on 2026-12-08 — nothing changed"; exit 1; }
grep -cE '^\s*iifname "lo" return\s*$' "$F" | grep -qx 1 || { echo "the chain's loopback line is not as measured on 2026-12-08 — nothing changed"; exit 1; }
if grep -q 'ct direction reply' "$F"; then echo "the wall already holds the line — nothing changed"; exit 1; fi
modprobe nft_ct || { echo "the connection-state module nft_ct could not be loaded — nothing changed"; exit 1; }
cp -p "$F" "$B"
sed -E -i "s/^(\s*iifname \"lo\" return)\s*\$/\1\n\n$RULE/" "$F"
nft -c -f "$F" || { cp -p "$B" "$F"; echo "nft refused the edited file — put back, nothing loaded"; exit 1; }
nft -f "$F" || { cp -p "$B" "$F"; nft -f "$F"; echo "nft could not load the edited file — the old wall is loaded again"; exit 1; }
printf '%s\n' '# The company wall (/usr/local/share/dxb-company-wall.nft) holds a connection-state rule: its module stands before dxb-company-wall.service loads the wall.' 'nft_ct' > /etc/modules-load.d/dxb-company-wall.conf
nft list chain inet dxb_wall company_front_door
echo "WALL_EDITED backup=$B"
