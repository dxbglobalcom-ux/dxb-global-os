#!/bin/bash
# Part 14e (piece 14 SPEC §3 items 1, 2, 7): the bench command's whole at the final revision — BENCH_GREEN is one
# whole run's word. The machine's wall is not edited yet (his word is awaited), so the four port numbers are held
# by the lead's holder, whose own line is kept here (SPEC §6.7). The lead's outside sidecar beside it. One
# background command; HEAD must not move and nothing may appear under foundation/ while it runs.
# usage: 14e-whole.sh <run number> <the file that holds the holder's own output>
echo 100 > /proc/self/oom_score_adj 2>/dev/null
R="/home/dxb/DxB Global OS"; E="$R/.planning/quick/20261117-temel/stage-0/piece-14/evidence"
N="${1:-1}"; K="${2:?the output file of the holder}"
cd "$R" || exit 1
S="$HOME/.local/state/dxb/foundation-bench-sidecar/14e-whole-$N-$(date -u +%Y%m%d-%H%M%S)"
bash "$R/.planning/quick/20261117-temel/stage-0/piece-13/evidence/timeout-sidecar.sh" "$S" $$ > "$S.sidecar.out" 2>&1 &
echo "== HEAD $(git rev-parse HEAD) $(date -Is) run=$N"
echo "== holder: $(head -1 "$K") — pid $(ps -eo pid,args | grep '[p]ort-keeper.py$' | awk '{print $1}' | tr '\n' ' ')"
pnpm -s foundation:bench > "$E/14e-bench-whole-$N.out" 2> "$E/14e-bench-whole-$N.err"; echo "whole exit=$?"
cut -c1-230 "$E/14e-bench-whole-$N.out"
D="$(grep -m1 '^BENCH_RUN dir=' "$E/14e-bench-whole-$N.out" | cut -d= -f2)"
if [ -n "$D" ]; then
  grep -hE "timeout expired|CONNECT_STOPPED|^ (FAIL|×)| × " "$D"/26-battery.1.stdout "$D"/27-locks.1.stdout "$D"/27-locks.1.stderr 2>/dev/null | grep -v " ✓ " | cut -c1-300 | head -30
  grep -E "^\s*(Test Files|Tests)\s" "$D"/26-battery.1.stdout 2>/dev/null
  tail -3 "$D"/27-locks.1.stdout 2>/dev/null | cut -c1-200
fi
echo "== holder still: $(ps -eo pid,args | grep -c '[p]ort-keeper.py$')"
echo "== ended $(date -Is) HEAD now $(git rev-parse HEAD) $(pnpm -s foundation:instance status | tail -1)  sidecar: $S sockets=$(wc -l < "$S/sockets.log" 2>/dev/null) db=$(wc -l < "$S/db.log" 2>/dev/null)"
