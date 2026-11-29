#!/usr/bin/env bash
# B85 stage 0 piece 8, SPEC §6.4 and §7: the real chain's upgrade with the three real texts checked. Run by the lead.
#   real-upgrade.sh                 — from HEAD's foundation/tests/upgrade/real/from.txt
#   real-upgrade.sh <commit>        — from that commit instead (§7: the old `from`, shown once more); no rows given
# When foundation/tests/upgrade/real/rows.sql stands it is given to the chain at `from`, as the bench's superuser,
# and the rows text read after it must hold a row observed `answers`, one `failed` and one never observed.
# It stops at the first step that fails (exit 1) and removes the instance on every path (SPEC §10.3, Sol B4).
set -u -o pipefail
R="/home/dxb/DxB Global OS"; T="$R/foundation/tests"
S="$(mktemp -d /tmp/claude-1000/8-upgrade-XXXXXX)"
chain() { node "$R/foundation/chain/src/cli.ts" "$@" 2>"$S/last.err"; }
bench() { node "$R/foundation/bench/src/cli.ts" "$@" 2>/dev/null | tail -1 | sed 's/sysid=[0-9]*/sysid=<n>/'; }
down() { echo "== down: $(bench down)"; echo "== $(bench status)"; }
trap down EXIT
# One step: its name, the last line its command must say (a prefix), then the command. Its whole answer is kept.
step() {
  local name="$1" want="$2"; shift 2
  echo "== $name"
  "$@" > "$S/last.out"; local code=$?
  local said; said="$(tail -1 "$S/last.out")"
  echo "$said"
  case "$said" in "$want"*) ;; *) echo "FAILED: wanted '$want…' (exit $code)"; tail -5 "$S/last.err"; exit 1 ;; esac
}
FROM="${1:-$(git -C "$R" show HEAD:foundation/tests/upgrade/real/from.txt)}"
echo "== HEAD $(git -C "$R" rev-parse HEAD); from $FROM"
git -C "$R" merge-base --is-ancestor "$FROM" HEAD || { echo "FAILED: from is not an ancestor of HEAD"; exit 1; }
node --input-type=module -e 'const { chainAt } = await import(process.argv[1]); const [r, v, into] = process.argv.slice(2); console.log("chainAt", JSON.stringify(chainAt(r, v, into)));' "$R/foundation/chain/src/index.ts" "$R" "$FROM" "$S/from" || exit 1
up="$(bench fresh)"; echo "== instance fresh: $up"; case "$up" in INSTANCE_UP*) ;; *) echo "FAILED: no instance"; exit 1 ;; esac
chain inventory > "$S/fresh.inventory.txt" || { echo "FAILED: inventory"; exit 1; }
echo "inventory lines=$(wc -l < "$S/fresh.inventory.txt")"
step "chain up --root <from>" "CHAIN_GREEN " chain up --root "$S/from"
if [ -f "$T/upgrade/real/rows.sql" ] && [ "$#" -eq 0 ]; then
  echo "== the rows of real/rows.sql, given by the bench's superuser"
  docker exec -i supabase_db_DxB_Foundation psql -U supabase_admin -d postgres -v ON_ERROR_STOP=1 -q -f - < "$T/upgrade/real/rows.sql" || { echo "FAILED: the rows were refused"; exit 1; }
  chain rows > "$S/before.rows.txt" || { echo "FAILED: rows"; exit 1; }
  for word in '"observed": "answers"' '"observed": "failed"' '"observed": null'; do
    grep -q -- "$word" "$S/before.rows.txt" || { echo "FAILED: the rows given hold no row with $word"; exit 1; }
  done
  echo "the rows given hold a row answering, a row failed and a row never observed"
else
  chain rows > "$S/before.rows.txt" || { echo "FAILED: rows"; exit 1; }
fi
echo "== rows before the upgrade: $(($(wc -l < "$S/before.rows.txt") - 1))"; cat "$S/before.rows.txt"
step "chain up — the delivery command" "CHAIN_GREEN " chain up
step "snapshot --check real" "SNAPSHOT_EQUAL " chain snapshot --check "$T/snapshot/expected/real.snapshot.txt"
step "rows --kept" "ROWS_KEPT " chain rows --kept "$S/before.rows.txt"
echo "== rows after"; chain rows || { echo "FAILED: rows"; exit 1; }
step "outside --check real" "OUTSIDE_EQUAL " chain outside --before "$S/fresh.inventory.txt" --check "$T/outside/expected/real.outside.txt"
step "separation --check real" "SEPARATION_EQUAL " chain separation --check "$T/separation/expected/real.separation.txt"
echo "== REAL_UPGRADE_GREEN"
