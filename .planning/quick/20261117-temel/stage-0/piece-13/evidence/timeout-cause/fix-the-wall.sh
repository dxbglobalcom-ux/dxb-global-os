#!/bin/bash
# The remedy of MEASURED.md — run as root, once, on his word (it edits the machine's kernel wall):
#   pkexec bash "<this file>"        (a password box)      or      sudo bash "<this file>"
# The four port drops of chain company_front_door gain `ct state new`: a stranger's NEW connection to those ports is
# refused as before; an answer that merely returns to a port of that number is no longer dropped. The file is
# backed up beside itself, checked by nft before it is loaded, and loaded the way the boot unit loads it.
set -euo pipefail
F=/usr/local/share/dxb-company-wall.nft
[ "$(id -u)" = 0 ] || { echo "run as root"; exit 1; }
grep -cE '^\s*tcp dport (54322|54321|54422|54421) counter drop' "$F" | grep -qx 4 || { echo "the wall's four lines are not as measured on 2026-12-08 — nothing changed"; exit 1; }
cp -p "$F" "$F.before-2026-12-08"
sed -E -i 's/^(\s*tcp dport (54322|54321|54422|54421)) counter drop/\1 ct state new counter drop/' "$F"
nft -c -f "$F" || { cp -p "$F.before-2026-12-08" "$F"; echo "nft refused the edited file — put back, nothing loaded"; exit 1; }
nft -f "$F"
nft list chain inet dxb_wall company_front_door
echo "WALL_EDITED backup=$F.before-2026-12-08"
