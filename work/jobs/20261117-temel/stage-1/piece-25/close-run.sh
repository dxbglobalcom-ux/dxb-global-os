#!/usr/bin/env bash
# Piece 25, after the second audit's fixes: the halal suites whole, then the older files the corrected texts reach. One wake for the lead.
D="$(dirname "$(readlink -f "$0")")"
"$D/run-halal.sh" audit-2-green || exit 1
mapfile -t F < /tmp/p25-moved-files.txt
OUT=moved-2 "$D/moved-run.sh" "${F[@]}"
