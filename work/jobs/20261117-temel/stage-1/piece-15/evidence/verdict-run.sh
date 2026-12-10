#!/bin/bash
# Piece 15, the lead's verdict in one chain: the chain's proof on the tree with the two files, their commit,
# every lock at that revision, the typecheck, the battery. Each step's output is kept beside this script.
set -u
echo 100 > /proc/self/oom_score_adj 2>/dev/null
R="/home/dxb/DxB Global OS"; E="$R/.planning/quick/20261117-temel/stage-1/piece-15/evidence"
say() { echo "$(date +%H:%M:%S) $*" | tee -a "$E/verdict.log"; }
: > "$E/verdict.log"
pnpm -s --dir "$R" foundation:bench --only proof > "$E/proof.out" 2> "$E/proof.err"; say "proof exit=$? $(tail -1 "$E/proof.out")"
grep -q '^BENCH_PROOF_GREEN' "$E/proof.out" || { say "STOP: proof not green"; exit 1; }
git -C "$R" add db/schema/0008-principals.sql db/functions/fn_actor.sql
GRAPHIFY_SKIP_HOOK=1 git -C "$R" commit -q -m "feat(temel stage 1, piece 15): principals — who acts: the table, its five seeded rows and the door that answers a session's principal

The bytes are the contract's (stage-1/piece-15/SPEC.md §4). The chain's proof on this tree: BENCH_PROOF_GREEN.

Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01B1e4Ghb5KYt4i5wVLi3D5u" -- db/schema/0008-principals.sql db/functions/fn_actor.sql > "$E/commit.out" 2>&1; say "commit exit=$? $(git -C "$R" log --oneline -1 | cut -c1-50)"
pnpm -s --dir "$R" foundation:verify --all --rev HEAD > "$E/verify.out" 2> "$E/verify.err"; say "verify exit=$? $(tail -1 "$E/verify.out")"
pnpm -s --dir "$R" foundation:typecheck > "$E/typecheck.out" 2>&1; say "typecheck exit=$?"
pnpm -s --dir "$R" foundation:test > "$E/battery.out" 2>&1; say "foundation:test exit=$? $(grep -E 'Tests|Test Files' "$E/battery.out" | tr '\n' ' ' | cut -c1-200)"
pnpm -s --dir "$R" tools:test > "$E/tools.out" 2>&1; say "tools:test exit=$? $(grep -E 'Tests ' "$E/tools.out" | tail -1 | cut -c1-120)"
say END
