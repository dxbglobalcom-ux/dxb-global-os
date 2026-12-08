#!/bin/bash
# The wall's remedy as the stage's audit corrected it (piece 14's SPEC §6.6) — run as root, once, on his word (it
# edits the machine's kernel wall):      pkexec bash "<this file>"      (one password box)
# The four port drops of chain company_front_door stay exactly as they are. One line is put before them: a TRACKED
# ANSWER to a connection this machine itself opened — and nothing else — skips the drops. A stranger's new connection
# to those ports, an invalid packet and an untracked one are dropped as before.
# The file is backed up beside itself, checked by nft before it is loaded, and loaded the way the boot unit loads it.
set -euo pipefail
F=/usr/local/share/dxb-company-wall.nft
B="$F.before-2026-12-08"
RULE='    tcp dport { 54321, 54322, 54421, 54422 } ct state established ct direction reply return \\\n      comment "an answer to a connection this machine opened is not a stranger at the door"'
[ "$(id -u)" = 0 ] || { echo "run as root"; exit 1; }
grep -cE '^\s*tcp dport (54322|54321|54422|54421) counter drop' "$F" | grep -qx 4 || { echo "the wall's four lines are not as measured on 2026-12-08 — nothing changed"; exit 1; }
grep -cE '^\s*iifname "lo" return\s*$' "$F" | grep -qx 1 || { echo "the chain's loopback line is not as measured on 2026-12-08 — nothing changed"; exit 1; }
if grep -q 'ct direction reply' "$F"; then echo "the wall already holds the line — nothing changed"; exit 1; fi
cp -p "$F" "$B"
sed -E -i "s/^(\s*iifname \"lo\" return)\s*\$/\1\n\n$RULE/" "$F"
nft -c -f "$F" || { cp -p "$B" "$F"; echo "nft refused the edited file — put back, nothing loaded"; exit 1; }
nft -f "$F" || { cp -p "$B" "$F"; nft -f "$F"; echo "nft could not load the edited file — the old wall is loaded again"; exit 1; }
nft list chain inet dxb_wall company_front_door
echo "WALL_EDITED backup=$B"
