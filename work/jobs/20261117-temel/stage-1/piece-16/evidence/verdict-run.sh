#!/bin/bash
# Piece 16, the lead's verdict in one chain: the new lock and piece 15's seen red at the tests' commit (the chain
# files and the step absent), the chain's proof on the tree with the files, the code's commit, the whole bench
# command at that revision (typecheck, the proofs, the battery, every lock), tools:test. Outputs kept beside this script.
set -u
echo 100 > /proc/self/oom_score_adj 2>/dev/null
R="/home/dxb/DxB Global OS"; E="$R/.planning/quick/20261117-temel/stage-1/piece-16/evidence"
say() { echo "$(date +%H:%M:%S) $*" | tee -a "$E/verdict.log"; }
: > "$E/verdict.log"
say "tests' commit $(git -C "$R" rev-parse --short HEAD)"
for p in piece-16 piece-15; do
  pnpm -s --dir "$R" foundation:verify $p --rev HEAD > "$E/verify-red-$p.out" 2> "$E/verify-red-$p.err"; say "red check $p exit=$? $(tail -1 "$E/verify-red-$p.out" | cut -c1-160)"
done
pnpm -s --dir "$R" foundation:bench --only proof > "$E/proof.out" 2> "$E/proof.err"; say "proof exit=$? $(tail -1 "$E/proof.out" | cut -c1-160)"
grep -q '^BENCH_PROOF_GREEN' "$E/proof.out" || { say "STOP: proof not green"; exit 1; }
FILES="db/schema/0009-his-sign-in.sql db/functions/fn_actor.sql db/functions/fn_is_ceo.sql foundation/bench/src/ceo.ts foundation/bench/src/the-ceos-file.ts foundation/bench/src/the-sign-in-service.ts foundation/bench/src/cli.ts foundation/bench/src/decisions.ts foundation/bench/src/index.ts foundation/bench/supabase/config.toml"
git -C "$R" add -- $FILES
GRAPHIFY_SKIP_HOOK=1 git -C "$R" commit -q -m "feat(temel stage 1, piece 16): his sign-in and the way to a door — sign-up closed, the install step that binds one identity to the CEO's row, the door that believes the platform's two logins and nobody else

The chain's ninth file and the two function files are the contract's bytes (stage-1/piece-16/SPEC.md §4): the data
API serves os alone, a signed-in client may enter os and holds there what a door's file grants it, a private os:
topic is read by him alone. The bench: sign-up closed in its config, and the call ceo. The chain's proof on this
tree: BENCH_PROOF_GREEN.

Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01B1e4GfesiWSnhhhddGd2Kp" -- $FILES > "$E/commit-code.out" 2>&1; say "commit exit=$? $(git -C "$R" log --oneline -1 | cut -c1-60)"
git -C "$R" diff --quiet HEAD -- db foundation || { say "STOP: the tree differs from HEAD after the commit"; exit 1; }
pnpm -s --dir "$R" foundation:bench > "$E/bench.out" 2> "$E/bench.err"; say "bench exit=$? $(tail -1 "$E/bench.out" | cut -c1-200)"
pnpm -s --dir "$R" tools:test > "$E/tools.out" 2>&1; say "tools:test exit=$? $(grep -E 'Tests ' "$E/tools.out" | tail -1 | cut -c1-120)"
say END
