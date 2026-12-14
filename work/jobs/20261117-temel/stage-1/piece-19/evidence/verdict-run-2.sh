#!/bin/bash
# Piece 19, the verdict's second run: the first stopped at `verify --all` (7d91e253: LOCKS_RED red=1 — one step of
# tells/ carried no assertion, which the lock's runner refuses and an ordinary run does not). The step given its
# assertion, lock piece-19 made again, committed alone; then, at that one named revision, the typecheck, every lock,
# the battery, tools:test. No chain file and no product code changes in this round.
set -u
echo 100 > /proc/self/oom_score_adj 2>/dev/null
R="/home/dxb/DxB Global OS"; P="work/jobs/20261117-temel/stage-1/piece-19"; E="$R/$P/evidence"
say() { echo "$(date +%H:%M:%S) $*" | tee -a "$E/verdict-2.log"; }
stop() { say "STOP: $*"; exit 1; }
: > "$E/verdict-2.log"
T="Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01B1e4Ggtr7wosKMeDy8h4mx"
F="foundation/tests/tells/what-the-system-tells-on-a-fresh-instance.test.ts"
[ "$(git -C "$R" status --porcelain -- db foundation)" = " M $F" ] || stop "something other than the one test file differs"
[ "$(pnpm -s --dir "$R" foundation:instance status | tail -1)" = "INSTANCE_ABSENT" ] || stop "an instance stands"
git -C "$R" add -- "$F"; say "the test staged exit=$?"
pnpm -s --dir "$R" foundation:lock piece-19 > "$E/lock2-piece-19.out" 2>&1; x=$?; say "lock piece-19 exit=$x $(tail -1 "$E/lock2-piece-19.out" | cut -c1-120)"
[ $x -eq 0 ] || stop "lock piece-19"
git -C "$R" add -- foundation/locks/piece-19.json
GRAPHIFY_SKIP_HOOK=1 git -C "$R" commit -q -m "test(temel stage 1, piece 19): the step that reads the instance holds an assertion

The lock's runner refuses a case with no assertion; an ordinary run does not, so the step passed where it was
written and was red on the clean copy (verify --all at 7d91e253). Lock piece-19 made again. No chain file changes.

$T" -- "$F" foundation/locks/piece-19.json > "$E/commit2-tests.out" 2>&1; x=$?; say "tests' commit exit=$x $(git -C "$R" log --oneline -1 | cut -c1-70)"
[ $x -eq 0 ] || stop "the tests' commit"
REV=$(git -C "$R" rev-parse HEAD); say "the revision judged: $REV"
git -C "$R" diff --quiet "$REV" -- db foundation || stop "the tree differs from the revision after the commit"
[ -z "$(git -C "$R" status --porcelain -- db foundation)" ] || stop "untracked files under db or foundation"
pnpm -s --dir "$R" foundation:typecheck > "$E/typecheck-2.out" 2>&1; x=$?; say "typecheck exit=$x"; [ $x -eq 0 ] || stop "typecheck"
pnpm -s --dir "$R" foundation:verify --all --rev "$REV" > "$E/verify-all-2.out" 2> "$E/verify-all-2.err"; x=$?; say "verify --all --rev ${REV:0:8} exit=$x $(tail -1 "$E/verify-all-2.out" | cut -c1-120)"; [ $x -eq 0 ] || stop "verify --all"
pnpm -s --dir "$R" foundation:test > "$E/battery-2.out" 2>&1; x=$?; say "battery exit=$x $(grep -E 'Tests ' "$E/battery-2.out" | tail -1 | cut -c1-120)"; [ $x -eq 0 ] || stop "the battery"
git -C "$R" diff --quiet "$REV" -- db foundation || stop "db or foundation moved under the battery"
say "HEAD at tools:test: $(git -C "$R" rev-parse HEAD)"
pnpm -s --dir "$R" tools:test > "$E/tools-2.out" 2>&1; x=$?; say "tools:test exit=$x $(grep -E 'Tests ' "$E/tools-2.out" | tail -1 | cut -c1-120)"; [ $x -eq 0 ] || stop "tools:test — $(grep -E '^ FAIL' "$E/tools-2.out" | cut -c1-140 | tr '\n' ';')"
say END
