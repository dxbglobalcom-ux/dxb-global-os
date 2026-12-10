#!/usr/bin/env bash
# The lead's outside instrument for the intermittent connect timeout (PLAN §12's row): run BESIDE a whole run of
# the bench command, never inside it. It touches nothing the run judges: no connection to the database, no
# statement, no setting. It keeps two things, so that a strike is split at the second it happens:
#   1. sockets.log — every 200 ms, the kernel's own view (ss) of every TCP socket of this host whose far port is
#      the bench's published port (the test's leg, to docker-proxy) or 5432 (the proxy's leg, to the container):
#      its state (SYN-SENT | ESTAB | …), the two ports, bytes_acked, bytes_received, lastsnd, lastrcv.
#      A connect that ends at its 10 s bound then reads as one of: never established (SYN-SENT for 10 s);
#      established, bytes sent, nothing or little received (the server's side stalled — and how many bytes came
#      back says at which message); established and everything received (the test's own process stalled).
#   2. db.log — the database container's own log lines (statements by pid and time, FATALs, lock waits), followed
#      for every instance the run makes; the instance and its log are gone once the run removes it.
# Usage: timeout-sidecar.sh <out-dir> <pid-to-outlive>   — ends when that pid is gone.
set -u
out="${1:?out dir}"; pid="${2:?pid}"
mkdir -p "$out"
PORT=54522
DB=supabase_db_DxB_Foundation

follow_logs() {
  while kill -0 "$pid" 2>/dev/null; do
    if id="$(docker inspect -f '{{.Id}}' "$DB" 2>/dev/null)"; then
      echo "== container ${id:0:12} followed from $(date -u +%FT%T.%3NZ)" >> "$out/db.log"
      docker logs -f --timestamps "$DB" >> "$out/db.log" 2>&1
      echo "== container ${id:0:12} ended at $(date -u +%FT%T.%3NZ)" >> "$out/db.log"
    else
      sleep 0.5
    fi
  done
}
follow_logs &
follower=$!

while kill -0 "$pid" 2>/dev/null; do
  now="$(date -u +%T.%3N)"
  ss -tniH state all "( dport = :$PORT or dport = :5432 )" 2>/dev/null | awk -v now="$now" '
    /^[A-Z]/ { state=$1; from=$4; to=$5; next }
    { if (state == "TIME-WAIT" || state == "") next
      acked="-"; rcvd="-"; ls="-"; lr="-"
      for (i = 1; i <= NF; i++) {
        if ($i ~ /^bytes_acked:/) acked=substr($i, 13)
        else if ($i ~ /^bytes_received:/) rcvd=substr($i, 16)
        else if ($i ~ /^lastsnd:/) ls=substr($i, 9)
        else if ($i ~ /^lastrcv:/) lr=substr($i, 9)
      }
      print now, state, from, to, "acked=" acked, "rcvd=" rcvd, "lastsnd=" ls, "lastrcv=" lr
      state="" }' >> "$out/sockets.log"
  sleep 0.2
done
kill "$follower" 2>/dev/null
pkill -P "$follower" 2>/dev/null
echo "SIDECAR_DONE sockets=$(wc -l < "$out/sockets.log" 2>/dev/null) db=$(wc -l < "$out/db.log" 2>/dev/null)"
