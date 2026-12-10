#!/bin/bash
# Piece 17 after the build's blind pass: the audit's cases with every lock made again, committed; then every lock at
# that revision, the typecheck, the battery, tools:test. No chain file and no product code changes in this round, so
# no lock is owed a red at the tests' commit. It stops at the first step that is not green, with that step's exit.
set -u
echo 100 > /proc/self/oom_score_adj 2>/dev/null
R="/home/dxb/DxB Global OS"; P=".planning/quick/20261117-temel/stage-1/piece-17"; E="$R/$P/evidence"
say() { echo "$(date +%H:%M:%S) $*" | tee -a "$E/verdict-2.log"; }
stop() { say "STOP: $*"; exit 1; }
: > "$E/verdict-2.log"
T="Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01B1e4GjkeqoJqJJeg3erBkR"
[ -z "$(git -C "$R" status --porcelain -- db foundation | grep -v ' foundation/tests/shape/\| foundation/tests/auditor/\| foundation/contracts/the-chain.md')" ] || stop "something outside the two test directories differs"
git -C "$R" add -A -- foundation/tests; say "tests staged exit=$?"
for n in 1 2 3 4 5 6 7 8 9 10 11 13 15 16 17; do
  pnpm -s --dir "$R" foundation:lock piece-$n > "$E/lock2-piece-$n.out" 2>&1; x=$?; say "lock piece-$n exit=$x $(tail -1 "$E/lock2-piece-$n.out" | cut -c1-120)"
  [ $x -eq 0 ] || stop "lock piece-$n"
done
git -C "$R" add -- foundation/locks foundation/contracts/the-chain.md
GRAPHIFY_SKIP_HOOK=1 git -C "$R" commit -q -m "test(temel stage 1, piece 17): the build's blind pass as cases

The probes of the keys later tables will use made whole — each with its own key onto the company and the client,
a company that does not exist refused; two companies with two clients each; the twelve tables held exactly and
effective access set against the separation text's own inventory; an accepted change that touched no row is no
acceptance; a failed vocabulary pass shown atomic; a missing parent, a missing value and a doubled key for each
table; one half of a client's pair removed at a real commit. What the database still takes after a row is
written — a use's or an authority's identity changed, an end written ahead, changed or cleared, a closed row
beside an open one, the holding's row removed — held as cases named OPEN with what closes each. The auditor's
rows planted inside their try. No chain file changes; the chain's contract text follows the audit's words.

$T" -- foundation/tests foundation/locks foundation/contracts/the-chain.md > "$E/commit2-tests.out" 2>&1; x=$?; say "tests' commit exit=$x $(git -C "$R" log --oneline -1 | cut -c1-70)"
[ $x -eq 0 ] || stop "the tests' commit"
git -C "$R" diff --quiet HEAD -- db foundation || stop "the tree differs from HEAD after the commit"
[ -z "$(git -C "$R" status --porcelain -- db foundation)" ] || stop "untracked files under db or foundation"
pnpm -s --dir "$R" foundation:typecheck > "$E/typecheck-2.out" 2>&1; x=$?; say "typecheck exit=$x"; [ $x -eq 0 ] || stop "typecheck"
pnpm -s --dir "$R" foundation:verify --all --rev HEAD > "$E/verify-all-2.out" 2> "$E/verify-all-2.err"; x=$?; say "verify --all exit=$x $(tail -1 "$E/verify-all-2.out" | cut -c1-120)"; [ $x -eq 0 ] || stop "verify --all"
pnpm -s --dir "$R" foundation:test > "$E/battery-2.out" 2>&1; x=$?; say "battery exit=$x $(grep -E 'Tests ' "$E/battery-2.out" | tail -1 | cut -c1-120)"; [ $x -eq 0 ] || stop "the battery"
pnpm -s --dir "$R" tools:test > "$E/tools-2.out" 2>&1; x=$?; say "tools:test exit=$x $(grep -E 'Tests ' "$E/tools-2.out" | tail -1 | cut -c1-120)"; [ $x -eq 0 ] || stop "tools:test — $(grep -E '^ FAIL' "$E/tools-2.out" | cut -c1-140 | tr '\n' ';')"
say END
