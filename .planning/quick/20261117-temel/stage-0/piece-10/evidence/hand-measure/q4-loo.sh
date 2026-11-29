#!/bin/bash
# Leave-one-out: each grant of the final list of a shape is revoked alone, the run repeated, the grant restored.
# usage: q4-loo.sh <shape> <from> <to>   (indices into the list below, 1-based)
W=/tmp/claude-1000/-home-dxb-DxB-Global-OS/76178abf-b794-4cfb-ba4a-5e7ea16fb6df/scratchpad/p10-measure
P() { PGPASSWORD=postgres psql -X -q -h 127.0.0.1 -p 54522 -U postgres -d postgres -v ON_ERROR_STOP=1 -c "set role os_owner" -c "$1" >/dev/null 2>&1 || echo "  (psql failed: $1)"; }
mapfile -t L < "$W/q4-list-$1.txt"
for ((i=$2; i<=$3 && i<=${#L[@]}; i++)); do
  g="${L[$((i-1))]}"; [ -z "$g" ] && continue
  priv="${g%% on *}"; rest="${g#* on }"
  P "revoke $priv on $rest from os_engine"
  out=$(node "$W/q4-run.mjs" "$1" fast 8 2>&1)
  P "grant $priv on $rest to os_engine"
  first=$(echo "$out" | grep -m3 -E "^ERROR|STOPPED" | tr '\n' ' ')
  echo "[$i] without: $g  =>  ${first:-NO REFUSAL (not needed)}"
done
