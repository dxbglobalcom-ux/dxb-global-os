#!/bin/bash
# Names and birth times of ~ , ~/.config and ~/.claude top levels (no content read). Usage: homesnap.sh LABEL
out=/tmp/m2b-B.gEyE/home-snap/$1.txt
for d in /home/dxb /home/dxb/.config /home/dxb/.claude; do find "$d" -mindepth 1 -maxdepth 1 -printf '%p\n' 2>/dev/null | while read -r p; do stat -c '%W %n' "$p"; done; done | sort -k2 > $out
echo "$(wc -l < $out) entries -> $out"
