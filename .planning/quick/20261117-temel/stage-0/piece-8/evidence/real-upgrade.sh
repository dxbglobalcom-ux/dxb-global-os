#!/usr/bin/env bash
# B85 stage 0 piece 8, SPEC §6.4 and §7: the real chain's upgrade with the three real texts checked. Run by the lead.
#   real-upgrade.sh                 — from HEAD's foundation/tests/upgrade/real/from.txt
#   real-upgrade.sh <commit>        — from that commit instead (§7: the old `from`, shown once more)
# When foundation/tests/upgrade/real/rows.sql stands it is given to the chain at `from`, as the bench's superuser.
set -u
R="/home/dxb/DxB Global OS"; T="$R/foundation/tests"
S="$(mktemp -d /tmp/claude-1000/8-upgrade-XXXXXX)"
chain() { node "$R/foundation/chain/src/cli.ts" "$@" 2>/dev/null; }
bench() { node "$R/foundation/bench/src/cli.ts" "$@" 2>/dev/null | tail -1 | sed 's/sysid=[0-9]*/sysid=<n>/'; }
FROM="${1:-$(git -C "$R" show HEAD:foundation/tests/upgrade/real/from.txt)}"
echo "== HEAD $(git -C "$R" rev-parse HEAD); from $FROM"
node --input-type=module -e 'const { chainAt } = await import(process.argv[1]); const [r, v, into] = process.argv.slice(2); console.log("chainAt", JSON.stringify(chainAt(r, v, into)));' "$R/foundation/chain/src/index.ts" "$R" "$FROM" "$S/from"
echo "== instance fresh: $(bench fresh)"
chain inventory > "$S/fresh.inventory.txt"; echo "inventory lines=$(wc -l < "$S/fresh.inventory.txt")"
echo "== chain up --root <from>"; chain up --root "$S/from" | tail -1
if [ -f "$T/upgrade/real/rows.sql" ] && [ "$#" -eq 0 ]; then
  echo "== the rows of real/rows.sql, given by the bench's superuser"
  docker exec -i supabase_db_DxB_Foundation psql -U supabase_admin -d postgres -v ON_ERROR_STOP=1 -q -f - < "$T/upgrade/real/rows.sql"; echo "psql exit $?"
fi
chain rows > "$S/before.rows.txt"; echo "== rows before the upgrade: $(($(wc -l < "$S/before.rows.txt") - 1))"; cat "$S/before.rows.txt"
echo "== chain up — the delivery command"; chain up | tail -1
echo "== snapshot --check real"; chain snapshot --check "$T/snapshot/expected/real.snapshot.txt" | tail -1
echo "== rows --kept"; chain rows --kept "$S/before.rows.txt" | tail -1
echo "== rows after"; chain rows
echo "== outside --check real"; chain outside --before "$S/fresh.inventory.txt" --check "$T/outside/expected/real.outside.txt" | tail -1
echo "== separation --check real"; chain separation --check "$T/separation/expected/real.separation.txt" | tail -1
echo "== down: $(bench down)"; echo "== $(bench status)"
