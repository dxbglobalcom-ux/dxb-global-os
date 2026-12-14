#!/bin/bash
# Piece 19, the verdict after the build's blind pass (Sol and Astra, 2026-12-14): the fixing hand's changes — tests
# only, sixteen files of foundation/tests — staged, every lock made again, committed with the locks alone; then, at
# that one named revision: the typecheck, every lock on a clean copy, and the tools' suite with the HEAD it ran at.
# No file of db/ and no product code changes in this round, so the battery — the same cases the locks run — is not
# run a second time (dxb-team3 audit.md §5: the suite again when a fix changed code).
set -u
echo 100 > /proc/self/oom_score_adj 2>/dev/null
R="/home/dxb/DxB Global OS"; P="work/jobs/20261117-temel/stage-1/piece-19"; E="$R/$P/evidence"
say() { echo "$(date +%H:%M:%S) $*" | tee -a "$E/verdict-3.log"; }
stop() { say "STOP: $*"; exit 1; }
: > "$E/verdict-3.log"
T="Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01B1e4GiXt7GXFZb1dMmQLmd"
[ -z "$(git -C "$R" status --porcelain -- db foundation | grep -v ' foundation/tests/')" ] || stop "something outside foundation/tests differs under db or foundation"
[ -z "$(git -C "$R" diff --cached --name-only)" ] || stop "something is already staged"
[ "$(pnpm -s --dir "$R" foundation:instance status | tail -1)" = "INSTANCE_ABSENT" ] || stop "an instance stands"
pnpm -s --dir "$R" exec vitest run tools/tests/hooks/session-start-fits.test.ts tools/tests/hooks/opening-budget.test.ts > "$E/opening-3.out" 2>&1 || stop "the two opening cases"
git -C "$R" add -- foundation/tests; say "tests staged exit=$? files=$(git -C "$R" diff --cached --name-only | wc -l)"
for p in 1 2 3 4 5 6 7 8 9 10 11 13 15 16 17 18 19; do
  pnpm -s --dir "$R" foundation:lock "piece-$p" > "$E/lock3-piece-$p.out" 2>&1; x=$?
  say "lock piece-$p exit=$x $(tail -1 "$E/lock3-piece-$p.out" | cut -c1-120)"
  [ $x -eq 0 ] || stop "lock piece-$p"
done
git -C "$R" add -- foundation/locks
say "locks that moved: $(git -C "$R" diff --cached --name-only -- foundation/locks | tr '\n' ' ')"
[ -z "$(git -C "$R" diff --cached --name-only | grep -v '^foundation/tests/' | grep -v '^foundation/locks/')" ] || stop "the staged set holds more than tests and locks"
GRAPHIFY_SKIP_HOOK=1 git -C "$R" commit -q -m "test(temel stage 1, piece 19): what the build's blind pass found in the tests, each on its own case

Sol and Astra read the piece's three commits blind; no file of db/ changes. In the tests: the reading that holds
one writer and one sender now sees quoted, spaced and commented names, a write through the message relation and
SQL built at run time, with a negative control for each route; a stand-in sender reads the send's bound exactly
(250ms) and shows 40001 and a failed assertion passed on, an ordinary error answered; the waits of a held lock are
seen in the server before the holder lets go; the day's partition is asked inside the transaction judged; a failed
send is read through a commit by a second session; a twenty-digit number is judged as the server's text; an
accepted update that is read back must touch one row; the auditor's planted event leaves by its key; a test's own
key onto a guarded table says ON DELETE RESTRICT. Every lock made again.

$T" > "$E/commit3-tests.out" 2>&1; x=$?; say "tests' commit exit=$x $(git -C "$R" log --oneline -1 | cut -c1-70)"
[ $x -eq 0 ] || stop "the tests' commit"
REV=$(git -C "$R" rev-parse HEAD); say "the revision judged: $REV"
git -C "$R" diff --quiet "$REV" -- db foundation || stop "the tree differs from the revision after the commit"
[ -z "$(git -C "$R" status --porcelain -- db foundation)" ] || stop "untracked or changed files under db or foundation"
pnpm -s --dir "$R" foundation:typecheck > "$E/typecheck-3.out" 2>&1; x=$?; say "typecheck exit=$x"; [ $x -eq 0 ] || stop "typecheck"
pnpm -s --dir "$R" foundation:verify --all --rev "$REV" > "$E/verify-all-3.out" 2> "$E/verify-all-3.err"; x=$?; say "verify --all --rev ${REV:0:8} exit=$x $(tail -1 "$E/verify-all-3.out" | cut -c1-120)"; [ $x -eq 0 ] || stop "verify --all"
git -C "$R" diff --quiet "$REV" -- db foundation || stop "db or foundation moved under the locks' run"
H=$(git -C "$R" rev-parse HEAD); say "HEAD at tools:test: $H; paths that differ from the revision judged: $(git -C "$R" diff --name-only "$REV" "$H" | wc -l); uncommitted under tools: $(git -C "$R" status --porcelain -- tools package.json pnpm-lock.yaml | wc -l)"
pnpm -s --dir "$R" tools:test > "$E/tools-3.out" 2>&1; x=$?; say "tools:test exit=$x $(grep -E 'Tests ' "$E/tools-3.out" | tail -1 | cut -c1-120)"; [ $x -eq 0 ] || stop "tools:test — $(grep -E '^ FAIL' "$E/tools-3.out" | cut -c1-140 | tr '\n' ';')"
say "HEAD after tools:test: $(git -C "$R" rev-parse HEAD)"
say END
