import { expect } from "vitest";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { reachOf } from "../fixtures/attempts-cells.ts";
import { OUTSIDE, ROLES } from "../fixtures/attempts-classes.ts";

// Piece 9's SPEC §9 (B1, and what the tests owe): the real chain's fifth file gives the owner of os one privilege
// outside the new side, where it held none — INSERT on the platform's realtime.messages, granted by the table's owner
// — and two policies there that name it. Every other privilege, item and policy outside stays as it was: none of the
// chain's five holds anything of its own outside, nor is named there. Read from the catalogue as the installer, three
// ways that do not share a method (fixtures/attempts-cells.ts): the server's has_*_privilege beside what PUBLIC was
// granted, the stored ACL items that name a role, and the policies that name one.

const THE_TABLE = "realtime.messages";

export function theOwnersOneReachOutside(step: Step): void {
  step(`the fifth file's one reach outside: of the chain's five, os_owner alone holds a privilege outside the new side beside what PUBLIC holds — INSERT on ${THE_TABLE}, its one ACL item outside, granted by supabase_realtime_admin without grant option — and is named by exactly two policies there, os_broadcast_send (permissive) and os_broadcast_send_only (restrictive), both INSERT; the four logins hold nothing of their own outside and no policy outside names them`, LOOK_MS, async () => {
    const reach = await reachOf(ROLES.new, OUTSIDE);
    expect(reach.besidePublic).toEqual([`os_owner table ${THE_TABLE} INSERT`]);
    expect(reach.items).toEqual([`table ${THE_TABLE} INSERT to os_owner by supabase_realtime_admin grantable=false`]);
    expect(reach.policies).toEqual([
      `os_broadcast_send on ${THE_TABLE} permissive INSERT to os_owner`,
      `os_broadcast_send_only on ${THE_TABLE} restrictive INSERT to os_owner`,
    ]);
  });
}
