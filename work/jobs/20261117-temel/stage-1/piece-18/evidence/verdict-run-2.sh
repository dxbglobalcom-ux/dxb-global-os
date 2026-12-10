#!/bin/bash
# Piece 18 after the build's blind pass: the audit's cases with every lock made again, committed alone; then, at that
# one named revision, the typecheck, every lock, the battery, tools:test. No chain file and no product code changes in
# this round, so no lock is owed a red at the tests' commit. It stops at the first step that is not green.
set -u
echo 100 > /proc/self/oom_score_adj 2>/dev/null
R="/home/dxb/DxB Global OS"; P=".planning/quick/20261117-temel/stage-1/piece-18"; E="$R/$P/evidence"
say() { echo "$(date +%H:%M:%S) $*" | tee -a "$E/verdict-2.log"; }
stop() { say "STOP: $*"; exit 1; }
: > "$E/verdict-2.log"
T="Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01B1e4GhktgE5ckBRMprMcw9"
[ -z "$(git -C "$R" status --porcelain -- db foundation | grep -v ' foundation/tests/workers/')" ] || stop "something outside foundation/tests/workers differs"
[ "$(pnpm -s --dir "$R" foundation:instance status | tail -1)" = "INSTANCE_ABSENT" ] || stop "an instance stands"
git -C "$R" add -A -- foundation/tests/workers; say "tests staged exit=$?"
for n in 1 2 3 4 5 6 7 8 9 10 11 13 15 16 17 18; do
  pnpm -s --dir "$R" foundation:lock piece-$n > "$E/lock2-piece-$n.out" 2>&1; x=$?; say "lock piece-$n exit=$x $(tail -1 "$E/lock2-piece-$n.out" | cut -c1-120)"
  [ $x -eq 0 ] || stop "lock piece-$n"
done
git -C "$R" add -- foundation/locks
GRAPHIFY_SKIP_HOOK=1 git -C "$R" commit -q -m "test(temel stage 1, piece 18): the build's blind pass as cases

What a later record names and can still be changed after it is written, held as cases named OPEN with what
closes each: a pinned book's version renumbered, a signed version's needs added to and removed, a model's maker
and name, a tool's slug. The probe of the key a job will use made whole — every pairing of an empty and a given
type and book, and the check that refuses a book without a type. Nobody but the owner swept over every role
that can log in and every privilege, by membership too. The OPEN cases read at each step; the committing case
judged before it commits; his sign-in masked on every path an expectation can print; each of the six refusals
over the rows that stood with an agent of its own; the bytes of the file-11 root's function and vocabulary
files pinned; the failing twin's SQLSTATE shown apart; a slug that begins with a digit. No chain file changes.

$T" -- foundation/tests/workers foundation/locks > "$E/commit2-tests.out" 2>&1; x=$?; say "tests' commit exit=$x $(git -C "$R" log --oneline -1 | cut -c1-70)"
[ $x -eq 0 ] || stop "the tests' commit"
REV=$(git -C "$R" rev-parse HEAD); say "the revision judged: $REV"
git -C "$R" diff --quiet "$REV" -- db foundation || stop "the tree differs from the revision after the commit"
[ -z "$(git -C "$R" status --porcelain -- db foundation)" ] || stop "untracked files under db or foundation"
pnpm -s --dir "$R" foundation:typecheck > "$E/typecheck-2.out" 2>&1; x=$?; say "typecheck exit=$x"; [ $x -eq 0 ] || stop "typecheck"
pnpm -s --dir "$R" foundation:verify --all --rev "$REV" > "$E/verify-all-2.out" 2> "$E/verify-all-2.err"; x=$?; say "verify --all --rev $REV exit=$x $(tail -1 "$E/verify-all-2.out" | cut -c1-120)"; [ $x -eq 0 ] || stop "verify --all"
pnpm -s --dir "$R" foundation:test > "$E/battery-2.out" 2>&1; x=$?; say "battery exit=$x $(grep -E 'Tests ' "$E/battery-2.out" | tail -1 | cut -c1-120)"; [ $x -eq 0 ] || stop "the battery"
git -C "$R" diff --quiet "$REV" -- db foundation || stop "db or foundation moved under the battery"
say "HEAD at tools:test: $(git -C "$R" rev-parse HEAD)"
pnpm -s --dir "$R" tools:test > "$E/tools-2.out" 2>&1; x=$?; say "tools:test exit=$x $(grep -E 'Tests ' "$E/tools-2.out" | tail -1 | cut -c1-120)"; [ $x -eq 0 ] || stop "tools:test — $(grep -E '^ FAIL' "$E/tools-2.out" | cut -c1-140 | tr '\n' ';')"
say END
