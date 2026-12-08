#!/bin/bash
# Part 13e, second half: the bench command's whole at the revision that holds every lock — BENCH_GREEN is one whole
# run's word (SPEC §9.5 item 4). The lead's outside sidecar beside it. One background command.
echo 100 > /proc/self/oom_score_adj 2>/dev/null
R="/home/dxb/DxB Global OS"; E="$R/.planning/quick/20261117-temel/stage-0/piece-13/evidence"
N="${1:-1}"   # which run of this revision: 1, or 2 for the one re-run the working rule allows
cd "$R" || exit 1
S="$HOME/.local/state/dxb/foundation-bench-sidecar/13e-whole-$N-$(date -u +%Y%m%d-%H%M%S)"
bash "$E/timeout-sidecar.sh" "$S" $$ > "$S.sidecar.out" 2>&1 &
# A third argument `keeper`: the four port numbers the machine's wall drops answers to are held for the run's length
# by an unprivileged holder (timeout-cause/port-keeper.py), so the kernel hands them to nobody — the remedy measured.
if [ "${2:-}" = keeper ]; then python3 "$E/timeout-cause/port-keeper.py" $$ & sleep 1; fi
echo "== HEAD $(git rev-parse HEAD) $(date -Is) run=$N ${2:-}"
pnpm -s foundation:bench > "$E/13e-bench-whole-$N.out" 2> "$E/13e-bench-whole-$N.err"; echo "whole exit=$?"
cut -c1-230 "$E/13e-bench-whole-$N.out"
D="$(grep -m1 '^BENCH_RUN dir=' "$E/13e-bench-whole-$N.out" | cut -d= -f2)"
if [ -n "$D" ]; then
  grep -hE "timeout expired|CONNECT_STOPPED|^ (FAIL|×)| × " "$D"/26-battery.1.stdout "$D"/27-locks.1.stdout "$D"/27-locks.1.stderr 2>/dev/null | cut -c1-300 | head -30
  grep -E "^\s*(Test Files|Tests)\s" "$D"/26-battery.1.stdout 2>/dev/null
  tail -3 "$D"/27-locks.1.stdout 2>/dev/null | cut -c1-200
fi
echo "== ended $(date -Is) $(pnpm -s foundation:instance status | tail -1)  sidecar: $S sockets=$(wc -l < "$S/sockets.log" 2>/dev/null) db=$(wc -l < "$S/db.log" 2>/dev/null)"
