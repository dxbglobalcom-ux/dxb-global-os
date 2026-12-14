#!/usr/bin/env bash
# Runs the named trials (default: all) against TEZGAH_DB_URL (default: the throwaway container on 127.0.0.1:55499)
# and prints only their decisive lines. Each trial drops and recreates its own schemas; none outlives its run.
set -u
here="$(dirname "$(readlink -f "$0")")"
trials=("$@")
[ ${#trials[@]} -eq 0 ] && trials=(t01-claim-once t02-fencing t03-downtime t04-his-stop t05-human-wait t06-due-and-deps t07-capacity t07x-insert-group t08-one-transaction)
status=0
for t in "${trials[@]}"; do
  echo "=== $t"
  start=$(date +%s)
  node "$here/$t.ts" ${T_ARGS:-} 2>&1 | grep -E '^(PASS|FAIL|NATIVE|TRIAL_)|Error' || status=1
  echo "--- $t $(( $(date +%s) - start )) s"
done
exit $status
