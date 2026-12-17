#!/usr/bin/env bash
# The runner of a live seat killed with -9 while its shell works: what is left after three seconds. kill.sh <receipt.json> <output>
H="$(dirname "$(readlink -f "$0")")"; : > "$1"
seen() { echo "scopes=$(systemctl --user list-units --all 'dxb-seat-live-*' --no-legend | wc -l) sleepers=$(pgrep -cx -f 'sleep 471[78]') boxes=$(systemctl --user list-units --all 'dxb-seat-live-*' --no-legend --plain | awk '{printf "%s ", $1}')"; }
{ node "$H/live.ts" hold "$1" & P=$!
  for _ in $(seq 240); do [ "$(pgrep -cx -f 'sleep 471[78]')" -ge 2 ] && break; sleep 0.5; done
  echo "before: $(seen)"; kill -9 "$P"; wait "$P" 2>/dev/null; echo "runner exit=$?"
  sleep 3; echo "after 3 s: $(seen)"; echo "sockets: $(ls -d /tmp/dxb-seat-* 2>/dev/null | wc -l)"; } > "$2" 2>&1
cat "$2"
