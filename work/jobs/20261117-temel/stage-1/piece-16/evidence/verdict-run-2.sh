#!/bin/bash
# Piece 16 after the blind pass, the lead's verdict in one chain: the audit's tests with every lock made again and
# committed alone; the changed locks seen red at that commit (the fixes absent); the chain's proof on the tree; the
# fixes' commit; the records; the whole bench command at that revision; tools:test.
set -u
echo 100 > /proc/self/oom_score_adj 2>/dev/null
R="/home/dxb/DxB Global OS"; P=".planning/quick/20261117-temel/stage-1/piece-16"; E="$R/$P/evidence"
say() { echo "$(date +%H:%M:%S) $*" | tee -a "$E/verdict-2.log"; }
: > "$E/verdict-2.log"
T="Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01B1e4GfesiWSnhhhddGd2Kp"
git -C "$R" add -A -- foundation/tests; say "tests staged exit=$?"
for n in 1 2 3 4 5 6 7 8 9 10 11 13 15 16; do
  pnpm -s --dir "$R" foundation:lock piece-$n > "$E/lock2-piece-$n.out" 2>&1; say "lock piece-$n exit=$? $(tail -1 "$E/lock2-piece-$n.out" | cut -c1-120)"
done
git -C "$R" add -- foundation/locks
GRAPHIFY_SKIP_HOOK=1 git -C "$R" commit -q -m "test(temel stage 1, piece 16): the blind pass's findings as cases, before their fixes

His own address takes no code; the step proves what it binds, prints no credential under a caller's debug
settings, and refuses a file that no longer signs in; no service row shadows him; a claim in no form is nobody,
not an error; the broadcast's own login in SQL; the API's fallback closed; the ninth file's timeout and a failed
pass; a refusal accepted only at its own object; the masks. The moved snapshot texts and the baseline by hand.
Each lock made again. The fixes are not in this commit.

$T" -- foundation/tests foundation/locks > "$E/commit2-tests.out" 2>&1; say "tests' commit exit=$? $(git -C "$R" log --oneline -1 | cut -c1-70)"
TC=$(git -C "$R" rev-parse --short HEAD)
for p in piece-16 piece-15 piece-1; do
  pnpm -s --dir "$R" foundation:verify $p --rev HEAD > "$E/verify2-red-$p.out" 2> "$E/verify2-red-$p.err"; say "red check $p at $TC exit=$? $(tail -1 "$E/verify2-red-$p.out" | cut -c1-70) $(tail -1 "$E/verify2-red-$p.out" | grep -o 'offences=[0-9]*')"
done
pnpm -s --dir "$R" foundation:bench --only proof > "$E/proof-2.out" 2> "$E/proof-2.err"; say "proof exit=$? $(tail -1 "$E/proof-2.out" | cut -c1-160)"
grep -q '^BENCH_PROOF_GREEN' "$E/proof-2.out" || { say "STOP: proof not green"; exit 1; }
FILES="db/functions/fn_actor.sql foundation/bench/src/ceo.ts foundation/bench/src/run.ts foundation/bench/src/the-sign-in-service.ts foundation/bench/src/the-sign-in-exchange.ts foundation/bench/supabase/config.toml"
git -C "$R" add -- $FILES
GRAPHIFY_SKIP_HOOK=1 git -C "$R" commit -q -m "fix(temel stage 1, piece 16): what the blind pass found — the actor door, the install step, the bench's sign-in settings

The door keeps the two kinds of session apart, parses nothing before it is known parseable and compares a uuid.
The step says CEO_BOUND only after the way is proven end to end, sees the account again inside the binding, and
carries every credential in a child closed to the caller's environment. The bench: a mail hook that refuses every
mail (no one-time code is stored for his address), a ten-digit code of one second behind it, a token of an hour,
and a start-up list of the API that does not serve public.

$T" -- $FILES > "$E/commit2-code.out" 2>&1; say "fixes' commit exit=$? $(git -C "$R" log --oneline -1 | cut -c1-70)"
REC="foundation/contracts/the-chain.md scripts/governance/ceo-approvals.json .planning/quick/20261117-temel/stage-1/BUILD.md .planning/quick/20261117-temel/stage-1/REVENUE-VS-FOUNDATION.md $P/SPEC.md $P/SOL.md $P/ASTRA.md $P/fable-audit.md $P/run-astra.sh $P/evidence/fn_actor.contract.sql $P/evidence/T3-report.md $P/evidence/verdict.log $P/evidence/verify-red-piece-1.out $P/evidence/verify-red-piece-9.out $P/evidence/verify-red-piece-6.out $P/evidence/lock-run.sh $P/evidence/verdict-run-2.sh"
git -C "$R" add -- $REC
GRAPHIFY_SKIP_HOOK=1 git -C "$R" commit -q -m "records(temel stage 1, piece 16): the blind pass by three and what was taken; the chain's contract brought up to the ninth file; his word that an important piece is audited by Astra too; the revenue work read against the foundation

$T" -- $REC > "$E/commit2-records.out" 2>&1; say "records' commit exit=$? $(git -C "$R" log --oneline -1 | cut -c1-70)"
git -C "$R" diff --quiet HEAD -- db foundation || { say "STOP: the tree differs from HEAD after the commits"; exit 1; }
pnpm -s --dir "$R" foundation:bench > "$E/bench-2.out" 2> "$E/bench-2.err"; say "bench exit=$? $(tail -1 "$E/bench-2.out" | cut -c1-200)"
pnpm -s --dir "$R" tools:test > "$E/tools-2.out" 2>&1; say "tools:test exit=$? $(grep -E 'Tests ' "$E/tools-2.out" | tail -1 | cut -c1-120)"
say END
