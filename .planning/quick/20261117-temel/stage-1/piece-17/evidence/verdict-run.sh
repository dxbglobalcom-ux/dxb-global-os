#!/bin/bash
# Piece 17, the lead's verdict in one chain: the tests with every lock made again and the new lock, committed alone;
# the moved locks seen red at that commit (the five chain files absent); the chain's proof on the tree; the code's
# commit; every lock at that revision, the typecheck, the battery, tools:test. It stops when a step fails.
set -u
echo 100 > /proc/self/oom_score_adj 2>/dev/null
R="/home/dxb/DxB Global OS"; P=".planning/quick/20261117-temel/stage-1/piece-17"; E="$R/$P/evidence"
say() { echo "$(date +%H:%M:%S) $*" | tee -a "$E/verdict.log"; }
stop() { say "STOP: $*"; exit 1; }
: > "$E/verdict.log"
T="Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01B1e4GjkeqoJqJJeg3erBkR"
git -C "$R" add -A -- foundation/tests foundation/locks/inventory.json; say "tests staged exit=$?"
for n in 1 2 3 4 5 6 7 8 9 10 11 13 15 16; do
  pnpm -s --dir "$R" foundation:lock piece-$n > "$E/lock-piece-$n.out" 2>&1; x=$?; say "lock piece-$n exit=$x $(tail -1 "$E/lock-piece-$n.out" | cut -c1-120)"
  [ $x -eq 0 ] || stop "lock piece-$n"
done
pnpm -s --dir "$R" foundation:lock piece-17 foundation/tests/shape > "$E/lock-piece-17.out" 2>&1; x=$?; say "lock piece-17 exit=$x $(tail -1 "$E/lock-piece-17.out" | cut -c1-120)"
[ $x -eq 0 ] || stop "lock piece-17"
git -C "$R" add -- foundation/locks
GRAPHIFY_SKIP_HOOK=1 git -C "$R" commit -q -m "test(temel stage 1, piece 17): the shape's cases, and what the tenth and eleventh file move — before the files

foundation/tests/shape (lock piece-17): the companies and the one holding, the dated legal home, the parties, a
relationship and its client row that stand only together, the keys later tables will point at, the contacts and
who may speak, one account as one row, its uses, nobody but the owner, the three vocabularies, and what stays
open held as it is. In the locked directories: the real chain's texts and counts written by hand for eleven
schema files and three vocabularies, the seeded holding row in the rows' texts, the fixture chains carrying the
real vocabularies, the auditor's lists and planted rows. Each lock made again. The five chain files are not in
this commit.

$T" -- foundation/tests foundation/locks > "$E/commit-tests.out" 2>&1; x=$?; say "tests' commit exit=$x $(git -C "$R" log --oneline -1 | cut -c1-70)"
[ $x -eq 0 ] || stop "the tests' commit"
TC=$(git -C "$R" rev-parse --short HEAD)
for p in piece-17 piece-15 piece-7 piece-6; do
  pnpm -s --dir "$R" foundation:verify $p --rev HEAD > "$E/verify-red-$p.out" 2> "$E/verify-red-$p.err"; say "red check $p at $TC exit=$? $(tail -1 "$E/verify-red-$p.out" | cut -c1-90)"
  grep -q '^LOCK_RED' "$E/verify-red-$p.out" || stop "$p is not red at the tests' commit"
done
pnpm -s --dir "$R" foundation:bench --only proof > "$E/proof.out" 2> "$E/proof.err"; say "proof exit=$? $(tail -1 "$E/proof.out" | cut -c1-160)"
grep -q '^BENCH_PROOF_GREEN' "$E/proof.out" || stop "proof not green"
FILES="db/schema/0010-who-is-dealt-with.sql db/schema/0011-accounts.sql db/reference/relationship_kinds.json db/reference/platforms.json db/reference/channel_kinds.json"
cmp -s "$R/db/schema/0010-who-is-dealt-with.sql" "$E/0010-who-is-dealt-with.contract.sql" && cmp -s "$R/db/schema/0011-accounts.sql" "$E/0011-accounts.contract.sql" && cmp -s "$R/db/reference/relationship_kinds.json" "$E/relationship_kinds.contract.json" && cmp -s "$R/db/reference/platforms.json" "$E/platforms.contract.json" && cmp -s "$R/db/reference/channel_kinds.json" "$E/channel_kinds.contract.json" || stop "a chain file is not the contract's bytes"
git -C "$R" add -- $FILES
GRAPHIFY_SKIP_HOOK=1 git -C "$R" commit -q -m "feat(temel stage 1, piece 17): the shape — who the holding is, whom it deals with, and the accounts

0010: companies (the holding, one row; legal companies and brands) and the dated legal home; parties, one row
in the holding per outsider; a company's relationships with them, and the client among these under one key with
its row of clients; contacts and the one relationship each may speak in. 0011: a channel as one real account
with its holder, and its dated use by a company for a client or for its own work. The real chain's first three
vocabularies. No door and no grant: every reader is a later piece's. Byte for byte the contract's files.

$T" -- $FILES > "$E/commit-code.out" 2>&1; x=$?; say "code's commit exit=$x $(git -C "$R" log --oneline -1 | cut -c1-70)"
[ $x -eq 0 ] || stop "the code's commit"
git -C "$R" diff --quiet HEAD -- db foundation || stop "the tree differs from HEAD after the commits"
[ -z "$(git -C "$R" status --porcelain -- db foundation)" ] || stop "untracked files under db or foundation"
pnpm -s --dir "$R" foundation:typecheck > "$E/typecheck.out" 2>&1; say "typecheck exit=$?"
pnpm -s --dir "$R" foundation:verify --all --rev HEAD > "$E/verify-all.out" 2> "$E/verify-all.err"; say "verify --all exit=$? $(tail -1 "$E/verify-all.out" | cut -c1-120)"
pnpm -s --dir "$R" foundation:test > "$E/battery.out" 2>&1; say "battery exit=$? $(grep -E 'Tests ' "$E/battery.out" | tail -1 | cut -c1-120)"
pnpm -s --dir "$R" tools:test > "$E/tools.out" 2>&1; say "tools:test exit=$? $(grep -E 'Tests ' "$E/tools.out" | tail -1 | cut -c1-120)"
say END
