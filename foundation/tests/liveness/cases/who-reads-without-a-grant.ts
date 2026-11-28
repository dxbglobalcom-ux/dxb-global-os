import { expect } from "vitest";
import { columnOf, granteesOnTable } from "../../chain/fixtures/looking.ts";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";

// Piece 8's SPEC §10.2.3: who reaches os.liveness though the table grants nothing to anyone — the platform's
// predefined roles and their members, read from the catalogue as the installer. The names are written here by hand
// from SPEC §10.2.3: a role the platform adds to them, or one it gives the writing role to, turns the case red.

/** The roles that are no superusers and not the owner of os, and hold one of these privileges on the table. */
const WHO_HOLDS = `
select r.rolname::text from pg_catalog.pg_roles r
 where not r.rolsuper and r.rolname <> 'os_owner' and pg_catalog.has_table_privilege(r.oid, 'os.liveness', $1)
 order by r.rolname::text collate "C"`;

/** The roles that can log in, are no superusers, and are members of this role — directly or through another, inheriting it or not. */
const THE_LOGINS_THAT_ARE_MEMBERS_OF = `
select r.rolname::text from pg_catalog.pg_roles r
 where r.rolcanlogin and not r.rolsuper and pg_catalog.pg_has_role(r.oid, $1::name, 'member')
 order by r.rolname::text collate "C"`;

export function whoReadsWithoutAGrant(aCase: Step): void {
  aCase("§10.2.3 who reads without a grant: the table grants nothing to anyone; of the roles that are no superusers and not os_owner, exactly pg_read_all_data, postgres, supabase_etl_admin and supabase_read_only_user may SELECT; exactly pg_write_all_data may INSERT, UPDATE or DELETE, and no role that can log in and is no superuser is a member of it", LOOK_MS, async () => {
    await onTheInstance(async (installer) => {
      expect(await granteesOnTable(installer, "os.liveness")).toEqual([]);
      expect(await columnOf(installer, WHO_HOLDS, ["select"])).toEqual(["pg_read_all_data", "postgres", "supabase_etl_admin", "supabase_read_only_user"]);
      expect(await columnOf(installer, WHO_HOLDS, ["insert,update,delete"])).toEqual(["pg_write_all_data"]);
      expect(await columnOf(installer, THE_LOGINS_THAT_ARE_MEMBERS_OF, ["pg_write_all_data"])).toEqual([]);
      // The instrument is seen to say yes: the same question of the reading role names its three logins.
      expect(await columnOf(installer, THE_LOGINS_THAT_ARE_MEMBERS_OF, ["pg_read_all_data"])).toEqual(["postgres", "supabase_etl_admin", "supabase_read_only_user"]);
    });
  });
}
