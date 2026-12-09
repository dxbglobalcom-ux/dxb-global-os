#!/bin/bash
# Piece 18, the lead's verdict in one chain: the tests with every lock made again and the new lock, committed alone;
# the moved locks seen red at that commit (the two chain files absent); the chain's proof on the tree; the code's
# commit; the typecheck, every lock at that revision, the battery, tools:test. It stops at the first step that is
# not green, with that step's exit — but for the one case of tools:test that is red before this piece and is not
# its files' (the motion studio's film test, B43's), which it names.
set -u
echo 100 > /proc/self/oom_score_adj 2>/dev/null
R="/home/dxb/DxB Global OS"; P=".planning/quick/20261117-temel/stage-1/piece-18"; E="$R/$P/evidence"
say() { echo "$(date +%H:%M:%S) $*" | tee -a "$E/verdict.log"; }
stop() { say "STOP: $*"; exit 1; }
: > "$E/verdict.log"
T="Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01B1e4GhktgE5ckBRMprMcw9"
F12="db/schema/0012-who-works.sql"; F13="db/schema/0013-the-menu-and-the-register.sql"
cmp -s "$R/$F12" "$E/0012-who-works.contract.sql" && cmp -s "$R/$F13" "$E/0013-the-menu-and-the-register.contract.sql" || stop "a chain file is not the contract's bytes"
[ -z "$(git -C "$R" status --porcelain -- db foundation | grep -v ' foundation/tests/\| foundation/locks/inventory.json$\| db/schema/0012-who-works.sql$\| db/schema/0013-the-menu-and-the-register.sql$')" ] || stop "something outside the tests, the inventory and the two files differs"
[ "$(pnpm -s --dir "$R" foundation:instance status | tail -1)" = "INSTANCE_ABSENT" ] || stop "an instance stands"
git -C "$R" add -A -- foundation/tests foundation/locks/inventory.json; say "tests staged exit=$?"
for n in 1 2 3 4 5 6 7 8 9 10 11 13 15 16 17; do
  pnpm -s --dir "$R" foundation:lock piece-$n > "$E/lock-piece-$n.out" 2>&1; x=$?; say "lock piece-$n exit=$x $(tail -1 "$E/lock-piece-$n.out" | cut -c1-120)"
  [ $x -eq 0 ] || stop "lock piece-$n"
done
pnpm -s --dir "$R" foundation:lock piece-18 foundation/tests/workers > "$E/lock-piece-18.out" 2>&1; x=$?; say "lock piece-18 exit=$x $(tail -1 "$E/lock-piece-18.out" | cut -c1-120)"
[ $x -eq 0 ] || stop "lock piece-18"
git -C "$R" add -- foundation/locks
GRAPHIFY_SKIP_HOOK=1 git -C "$R" commit -q -m "test(temel stage 1, piece 18): who works, the menu and the register as cases, and what the twelfth and thirteenth file move — before the files

foundation/tests/workers (lock piece-18): the departments, the tools and their reach, the seat roles and their
wall, the grants and the one pair no grant row may hold, the agents, the keys a part and a job will point at, a
principal that stands for one agent and no session answered its row, the job types, a book's signed versions and
what a version needs, the model register, nobody but the owner, and what stays open held as it is; and the
chain's first change over rows that stand — the chain as it stood at file 11 with its rows, the two files
delivered over it, and its two red twins. In the locked directories: the real chain's texts and counts written
by hand for thirteen schema files, the principals' rows with their new key, the fixture chains' texts, the
auditor's lists and planted rows, piece 17's own case given its upper file. Each lock made again. The two chain
files are not in this commit.

$T" -- foundation/tests foundation/locks > "$E/commit-tests.out" 2>&1; x=$?; say "tests' commit exit=$x $(git -C "$R" log --oneline -1 | cut -c1-70)"
[ $x -eq 0 ] || stop "the tests' commit"
TC=$(git -C "$R" rev-parse --short HEAD)
for p in piece-18 piece-15 piece-6; do
  pnpm -s --dir "$R" foundation:verify $p --rev HEAD > "$E/verify-red-$p.out" 2> "$E/verify-red-$p.err"; say "red check $p at $TC exit=$? $(tail -1 "$E/verify-red-$p.out" | cut -c1-90)"
  grep -q '^LOCK_RED' "$E/verify-red-$p.out" || stop "$p is not red at the tests' commit"
done
pnpm -s --dir "$R" foundation:bench --only proof > "$E/proof.out" 2> "$E/proof.err"; say "proof exit=$? $(tail -1 "$E/proof.out" | cut -c1-160)"
grep -q '^BENCH_PROOF_GREEN' "$E/proof.out" || stop "proof not green"
cmp -s "$R/$F12" "$E/0012-who-works.contract.sql" && cmp -s "$R/$F13" "$E/0013-the-menu-and-the-register.contract.sql" || stop "a chain file is not the contract's bytes"
git -C "$R" add -- "$F12" "$F13"
GRAPHIFY_SKIP_HOOK=1 git -C "$R" commit -q -m "feat(temel stage 1, piece 18): the shape — who works, what work is offered, and with what

0012: the holding's departments, the tools with their reach, the seat roles with their wall, the tools a seat
role is given — no row pairing an unwalled seat role with a tool whose reach is the machine — and the agents,
each in one seat with a home department and a status; os.principals gains the agent a principal of kind agent
stands for, and the rule 0008 left closed is rewritten to admit one. 0013: the job-type menu with the seat role
that owns each type, a job type's book as signed versions and the tools a version needs, the model register as
makers and their models. No seeded row, no vocabulary, no door and no grant: every reader is a later piece's.
Byte for byte the contract's files.

$T" -- "$F12" "$F13" > "$E/commit-code.out" 2>&1; x=$?; say "code's commit exit=$x $(git -C "$R" log --oneline -1 | cut -c1-70)"
[ $x -eq 0 ] || stop "the code's commit"
git -C "$R" diff --quiet HEAD -- db foundation || stop "the tree differs from HEAD after the commits"
[ -z "$(git -C "$R" status --porcelain -- db foundation)" ] || stop "untracked files under db or foundation"
pnpm -s --dir "$R" foundation:typecheck > "$E/typecheck.out" 2>&1; x=$?; say "typecheck exit=$x"; [ $x -eq 0 ] || stop "typecheck"
pnpm -s --dir "$R" foundation:verify --all --rev HEAD > "$E/verify-all.out" 2> "$E/verify-all.err"; x=$?; say "verify --all exit=$x $(tail -1 "$E/verify-all.out" | cut -c1-120)"; [ $x -eq 0 ] || stop "verify --all"
pnpm -s --dir "$R" foundation:test > "$E/battery.out" 2>&1; x=$?; say "battery exit=$x $(grep -E 'Tests ' "$E/battery.out" | tail -1 | cut -c1-120)"; [ $x -eq 0 ] || stop "the battery"
pnpm -s --dir "$R" tools:test > "$E/tools.out" 2>&1; x=$?; say "tools:test exit=$x $(grep -E 'Tests ' "$E/tools.out" | tail -1 | cut -c1-120)"
if [ $x -ne 0 ]; then
  FAILS="$(grep -E '^ FAIL' "$E/tools.out" | cut -c1-160)"
  OTHER="$(echo "$FAILS" | grep -v 'motion-graphics-film.host.test.ts')"
  [ -z "$OTHER" ] && [ -n "$FAILS" ] || stop "tools:test — $(echo "$FAILS" | tr '\n' ';')"
  say "tools:test: red only in the motion studio's film test (B43's, older than this piece): $(echo "$FAILS" | tr '\n' ';')"
fi
say END
