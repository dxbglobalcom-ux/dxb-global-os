#!/bin/bash
R="/home/dxb/DxB Global OS"; S=/tmp/claude-1000/s/043698010452/scratchpad/a6
run() { env -i PATH="$PATH" HOME="$HOME" node "$@"; }
chain() { run "$R/foundation/chain/src/cli.ts" "$@" 2>>"$S/chain.err"; }
bench() { run "$R/foundation/bench/src/cli.ts" "$@" 2>>"$S/bench.err" | tail -1 | sed 's/sysid=[0-9]*/sysid=<n>/'; }
down() { echo "== down: $(bench down)"; echo "== $(bench status)"; }
trap down EXIT
echo "== before: $(bench status)"
echo "== up: $(bench up)"
echo "== up again while it stands: $(bench up) exit=${PIPESTATUS[0]}"
run "$R/foundation/bench/src/cli.ts" up >/dev/null 2>&1; echo "up-again exit=$?"
chain inventory > "$S/fresh.inventory.txt"
chain up | tail -1
chain inventory > "$S/pre.inventory.txt"; echo "pre inventory lines=$(wc -l < "$S/pre.inventory.txt") in=$(grep -cE '^(row|owner|acl) in ' "$S/pre.inventory.txt")"
chain outside --before "$S/pre.inventory.txt" > "$S/nothing.outside.txt"; echo "outside pre→pre (nothing done) exit=$? lines=$(wc -l < "$S/nothing.outside.txt")"; cat "$S/nothing.outside.txt"
echo "== auditor: $(bench auditor)"
chain outside --before "$S/pre.inventory.txt" > "$S/since.outside.txt"; echo "outside pre→audited exit=$? lines=$(wc -l < "$S/since.outside.txt")"; cat "$S/since.outside.txt"
echo "== auditor again: $(bench auditor)"
chain outside --before "$S/pre.inventory.txt" > "$S/since2.outside.txt"; cmp "$S/since.outside.txt" "$S/since2.outside.txt" && echo "same bytes after a second call"
