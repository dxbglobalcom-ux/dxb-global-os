#!/bin/bash
# Part 13d, measured before its contract (BUILD.md §5.2): what the four texts say on a clean real chain, and what
# each says again once the auditor's login is made (SPEC §7.6 item 8 — the last look's expected difference).
# One background command; the instance is removed on every path. Nothing secret is read or printed.
echo 100 > /proc/self/oom_score_adj 2>/dev/null
R="/home/dxb/DxB Global OS"; T="$R/foundation/tests"
E="$R/.planning/quick/20261117-temel/stage-0/piece-13/evidence"; S="$E/13d-measure"
mkdir -p "$S"
run() { env -i PATH="$PATH" HOME="$HOME" node "$@"; }
chain() { run "$R/foundation/chain/src/cli.ts" "$@" 2>>"$S/chain.err"; }
bench() { run "$R/foundation/bench/src/cli.ts" "$@" 2>>"$S/bench.err" | tail -1 | sed 's/sysid=[0-9]*/sysid=<n>/'; }
down() { echo "== down: $(bench down)"; echo "== $(bench status)"; ls "$HOME/.local/state/dxb/foundation-bench/"; }
trap down EXIT
echo "== HEAD $(git -C "$R" rev-parse HEAD) $(date -Is)"
echo "== before: $(bench status)"
echo "== fresh: $(bench fresh)"
chain inventory > "$S/fresh.inventory.txt"; echo "inventory exit=$? lines=$(wc -l < "$S/fresh.inventory.txt")"
echo "fresh inventory: lines marked in = $(grep -cE '^(row|owner|acl) in ' "$S/fresh.inventory.txt")"
chain up | tail -1
texts() { # $1 = a name for this look
  chain snapshot > "$S/$1.snapshot.txt"; echo "$1 snapshot exit=$? lines=$(wc -l < "$S/$1.snapshot.txt")"
  chain outside --before "$S/fresh.inventory.txt" > "$S/$1.outside.txt"; echo "$1 outside exit=$? lines=$(wc -l < "$S/$1.outside.txt")"
  chain separation > "$S/$1.separation.txt"; echo "$1 separation exit=$? lines=$(wc -l < "$S/$1.separation.txt")"
  chain rows > "$S/$1.rows.txt"; echo "$1 rows exit=$? lines=$(wc -l < "$S/$1.rows.txt")"
  chain snapshot --check "$T/snapshot/expected/real.snapshot.txt" | tail -1
  chain outside --before "$S/fresh.inventory.txt" --check "$T/outside/expected/real.outside.txt" | tail -1
  chain separation --check "$T/separation/expected/real.separation.txt" | tail -1
  chain rows --kept "$S/clean.rows.txt" | tail -1
}
echo "== the clean chain"; texts clean
echo "== auditor: $(bench auditor)"
echo "== after the auditor"; texts audited
for t in snapshot outside separation rows; do
  echo "== difference in $t (clean → audited): $(diff "$S/clean.$t.txt" "$S/audited.$t.txt" | grep -c '^[<>]') lines"
  diff "$S/clean.$t.txt" "$S/audited.$t.txt"
done
echo "== auditor again: $(bench auditor)"
chain snapshot > "$S/audited2.snapshot.txt"; cmp "$S/audited.snapshot.txt" "$S/audited2.snapshot.txt" && echo "snapshot after a second call: the same bytes"
