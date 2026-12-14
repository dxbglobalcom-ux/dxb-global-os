#!/bin/bash
# Piece 19, the lead's verdict in one chain (the form of piece 18's): the tests with every lock made again and the new
# lock, committed alone; the new and two moved locks seen red at that commit (the seven chain files absent); the
# chain's proof on the tree; the code's commit, byte for byte the contract's; the typecheck, every lock at that
# revision, the battery, tools:test. It stops at the first step that is not green, with that step's exit.
set -u
echo 100 > /proc/self/oom_score_adj 2>/dev/null
R="/home/dxb/DxB Global OS"; P="work/jobs/20261117-temel/stage-1/piece-19"; E="$R/$P/evidence"
say() { echo "$(date +%H:%M:%S) $*" | tee -a "$E/verdict.log"; }
stop() { say "STOP: $*"; exit 1; }
: > "$E/verdict.log"
T="Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01B1e4Ggtr7wosKMeDy8h4mx"
FILES=("db/schema/0014-what-stands-fixed.sql" "db/schema/0015-what-the-system-tells.sql" "db/functions/fn_fixed.sql" "db/functions/fn_keep.sql" "db/functions/fn_look.sql" "db/functions/fn_event.sql" "db/reference/event_types.json")
CONTRACT=("0014-what-stands-fixed.contract.sql" "0015-what-the-system-tells.contract.sql" "fn_fixed.contract.sql" "fn_keep.contract.sql" "fn_look.contract.sql" "fn_event.contract.sql" "event_types.contract.json")
bytes() { for i in 0 1 2 3 4 5 6; do cmp -s "$R/${FILES[$i]}" "$E/${CONTRACT[$i]}" || return 1; done; }
bytes || stop "a chain file is not the contract's bytes"
OTHER="$(git -C "$R" status --porcelain -- db foundation | grep -v ' foundation/tests/\| foundation/locks/inventory.json$')"
for f in "${FILES[@]}"; do OTHER="$(echo "$OTHER" | grep -v " $f\$")"; done
[ -z "$OTHER" ] || stop "something outside the tests, the inventory and the seven files differs: $OTHER"
[ "$(pnpm -s --dir "$R" foundation:instance status | tail -1)" = "INSTANCE_ABSENT" ] || stop "an instance stands"
pnpm -s --dir "$R" exec vitest run tools/tests/hooks/session-start-fits.test.ts tools/tests/hooks/opening-budget.test.ts > "$E/opening.out" 2>&1 || stop "the two opening cases"
git -C "$R" add -A -- foundation/tests foundation/locks/inventory.json; say "tests staged exit=$?"
for n in 1 2 3 4 5 6 7 8 9 10 11 13 15 16 17 18; do
  pnpm -s --dir "$R" foundation:lock piece-$n > "$E/lock-piece-$n.out" 2>&1; x=$?; say "lock piece-$n exit=$x $(tail -1 "$E/lock-piece-$n.out" | cut -c1-120)"
  [ $x -eq 0 ] || stop "lock piece-$n"
done
pnpm -s --dir "$R" foundation:lock piece-19 foundation/tests/fixed foundation/tests/tells > "$E/lock-piece-19.out" 2>&1; x=$?; say "lock piece-19 exit=$x $(tail -1 "$E/lock-piece-19.out" | cut -c1-120)"
[ $x -eq 0 ] || stop "lock piece-19"
git -C "$R" add -- foundation/locks
GRAPHIFY_SKIP_HOOK=1 git -C "$R" commit -q -m "test(temel stage 1, piece 19): what stands fixed and what the system tells as cases, and what the fourteenth and fifteenth file move — before the files

foundation/tests/fixed and foundation/tests/tells (lock piece-19): every fixed column of the eight guarded tables
refused by the one guard and what it leaves alone; an end written once and never ahead; a row something names
neither removed and written again nor moved aside, the six keys read RESTRICT; the constraint that speaks first;
the guard hung wrongly; the triggers read whole and always on; a row that stood before its guard; the log kept
against the owner's UPDATE, DELETE, MERGE and TRUNCATE; the vocabulary and a word an event names; an event's
rules; the one writer and its look, a send that fails, a burst, delivery; nobody but the owner; one writer, one
sender. The nine cases held open until this piece now hold the refusal. In the locked directories: the real
chain's texts and counts written by hand for fifteen schema files, eight functions and four vocabularies, the
fixture chains' texts, the rows' texts with the log's sequence, the auditor's lists, writes and planted rows.
Each lock made again. The seven chain files are not in this commit.

$T" -- foundation/tests foundation/locks > "$E/commit-tests.out" 2>&1; x=$?; say "tests' commit exit=$x $(git -C "$R" log --oneline -1 | cut -c1-70)"
[ $x -eq 0 ] || stop "the tests' commit"
TC=$(git -C "$R" rev-parse HEAD)
for p in piece-19 piece-17 piece-6; do
  pnpm -s --dir "$R" foundation:verify $p --rev "$TC" > "$E/verify-red-$p.out" 2> "$E/verify-red-$p.err"; say "red check $p at ${TC:0:8} exit=$? $(tail -1 "$E/verify-red-$p.out" | cut -c1-90)"
  grep -q '^LOCK_RED' "$E/verify-red-$p.out" || stop "$p is not red at the tests' commit"
done
pnpm -s --dir "$R" foundation:bench --only proof > "$E/proof.out" 2> "$E/proof.err"; say "proof exit=$? $(tail -1 "$E/proof.out" | cut -c1-160)"
grep -q '^BENCH_PROOF_GREEN' "$E/proof.out" || stop "proof not green"
bytes || stop "a chain file is not the contract's bytes"
git -C "$R" add -- "${FILES[@]}"
GRAPHIFY_SKIP_HOOK=1 git -C "$R" commit -q -m "feat(temel stage 1, piece 19): what stands fixed, the events, the alerts and the one writer

0014: one guard, os.fn_fixed, hung always on eight standing tables — the columns a later record names are written
once, an end is written once and never ahead — and the six keys onto them said ON DELETE RESTRICT. 0015: the
vocabulary of event words, the events and the alerts, kept against everyone, the owner and TRUNCATE included, by
os.fn_keep. os.fn_event is the one writer every door calls: the event of a state change in the door's own
transaction, then a look on the job's topic through os.fn_look, with no content; a send that fails never undoes
the door's work and is said on the event. Byte for byte the contract's files.

$T" -- "${FILES[@]}" > "$E/commit-code.out" 2>&1; x=$?; say "code's commit exit=$x $(git -C "$R" log --oneline -1 | cut -c1-70)"
[ $x -eq 0 ] || stop "the code's commit"
REV=$(git -C "$R" rev-parse HEAD); say "the revision judged: $REV"
git -C "$R" diff --quiet "$REV" -- db foundation || stop "the tree differs from the revision after the commits"
[ -z "$(git -C "$R" status --porcelain -- db foundation)" ] || stop "untracked files under db or foundation"
pnpm -s --dir "$R" foundation:typecheck > "$E/typecheck.out" 2>&1; x=$?; say "typecheck exit=$x"; [ $x -eq 0 ] || stop "typecheck"
pnpm -s --dir "$R" foundation:verify --all --rev "$REV" > "$E/verify-all.out" 2> "$E/verify-all.err"; x=$?; say "verify --all --rev ${REV:0:8} exit=$x $(tail -1 "$E/verify-all.out" | cut -c1-120)"; [ $x -eq 0 ] || stop "verify --all"
pnpm -s --dir "$R" foundation:test > "$E/battery.out" 2>&1; x=$?; say "battery exit=$x $(grep -E 'Tests ' "$E/battery.out" | tail -1 | cut -c1-120)"; [ $x -eq 0 ] || stop "the battery"
git -C "$R" diff --quiet "$REV" -- db foundation || stop "db or foundation moved under the battery"
say "HEAD at tools:test: $(git -C "$R" rev-parse HEAD)"
pnpm -s --dir "$R" tools:test > "$E/tools.out" 2>&1; x=$?; say "tools:test exit=$x $(grep -E 'Tests ' "$E/tools.out" | tail -1 | cut -c1-120)"; [ $x -eq 0 ] || stop "tools:test — $(grep -E '^ FAIL' "$E/tools.out" | cut -c1-140 | tr '\n' ';')"
say END
