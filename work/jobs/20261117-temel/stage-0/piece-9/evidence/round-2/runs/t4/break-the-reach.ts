// The pinned case's reading (reachOn) on a standing instance, as it stands and inside a transaction rolled back in
// which os_owner is granted SELECT on realtime.messages: the case's three expectations, held by node:assert.
import { deepStrictEqual } from "node:assert";
import { onTheInstance } from "/home/dxb/DxB Global OS/foundation/tests/chain/fixtures/throwaway-database.ts";
import { reachOn, type Reach } from "/home/dxb/DxB Global OS/foundation/tests/separation/fixtures/attempts-cells.ts";
import { OUTSIDE, ROLES } from "/home/dxb/DxB Global OS/foundation/tests/separation/fixtures/attempts-classes.ts";
import { rolledBack } from "/home/dxb/DxB Global OS/foundation/tests/separation/fixtures/attempts-forms.ts";

const THE_TABLE = "realtime.messages";
const EXPECTED: Reach = {
  besidePublic: [`os_owner table ${THE_TABLE} INSERT`],
  items: [`table ${THE_TABLE} INSERT to os_owner by supabase_realtime_admin grantable=false`],
  policies: [`os_broadcast_send on ${THE_TABLE} permissive INSERT to os_owner`, `os_broadcast_send_only on ${THE_TABLE} restrictive INSERT to os_owner`],
};

function judged(label: string, reach: Reach): void {
  console.log(`--- ${label}\n${JSON.stringify(reach, null, 2)}`);
  try {
    deepStrictEqual(reach, EXPECTED);
    console.log(`${label}: GREEN`);
  } catch (error) {
    console.log(`${label}: RED\n${(error as Error).message}`);
  }
}

await onTheInstance(async (installer) => {
  const reading = (): Promise<Reach> => reachOn(installer, ROLES.new, OUTSIDE);
  const emptyPath = "select pg_catalog.set_config('search_path', '', true)";
  judged("as it stands", await rolledBack(installer, async () => (await installer.query(emptyPath), reading())));
  judged(
    "broken: grant select on realtime.messages to os_owner, in a transaction rolled back",
    await rolledBack(installer, async () => {
      await installer.query("grant select on table realtime.messages to os_owner");
      await installer.query(emptyPath);
      return reading();
    }),
  );
  judged("after the rollback", await rolledBack(installer, async () => (await installer.query(emptyPath), reading())));
});
