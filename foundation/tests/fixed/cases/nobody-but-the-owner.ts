import type { Client } from "pg";
import { expect } from "vitest";
import { columnOf, valueOf } from "../../chain/fixtures/looking.ts";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { asItself } from "../../liveness/fixtures/the-callers.ts";
import { THE_FOUR } from "../../roles/fixtures/catalogue.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { answersTo, refusedAtTheSchema } from "../../separation/fixtures/attempts-forms.ts";
import { asTheOwner } from "../../shape/fixtures/the-owners-acts.ts";
import { byCodeUnit } from "../fixtures/reading-the-catalogue.ts";

// Piece 19's SPEC §5 T1.10 — nobody but the owner: os.fn_fixed() is granted to no one, and PUBLIC holds no EXECUTE
// (§1: no function of this piece is granted to anyone; the-chain.md §3: a file that names no grant leaves the function
// to its owner alone). Read from the catalogue: its owner and every entry of its ACL, through aclexplode; who may
// execute it, as the server counts it, of every role of the cluster that can log in; PUBLIC; and a call in a real
// session of each of the four logins. The instrument: a grant made in a transaction rolled back is seen by each reading.

const THE_GUARD = "os.fn_fixed()";

/** Its owner, and each entry of its ACL with its grantor and grant option: `owner <role>`, `<grantee> <privilege> by <grantor>[ with grant option]`. */
const ITS_ACL = `
select held.line from (
  select 'owner ' || pg_catalog.pg_get_userbyid(p.proowner)::pg_catalog.text as line from pg_catalog.pg_proc p where p.oid = $1::pg_catalog.regprocedure
  union all
  select case when a.grantee = 0 then 'PUBLIC' else pg_catalog.pg_get_userbyid(a.grantee)::pg_catalog.text end || ' ' || a.privilege_type || ' by '
         || pg_catalog.pg_get_userbyid(a.grantor)::pg_catalog.text || case when a.is_grantable then ' with grant option' else '' end
    from pg_catalog.pg_proc p cross join lateral pg_catalog.aclexplode(coalesce(p.proacl, pg_catalog.acldefault('f', p.proowner))) a
   where p.oid = $1::pg_catalog.regprocedure
) held`;

/** Every role of the cluster that can log in, and os_owner, that may execute it as the server counts it — membership and superuser counted. */
const WHO_MAY_CALL = `
select r.rolname::pg_catalog.text from pg_catalog.pg_roles r
 where (r.rolcanlogin or r.rolname = 'os_owner') and pg_catalog.has_function_privilege(r.oid, $1::pg_catalog.regprocedure, 'execute')`;

type Reading = { acl: string[]; mayCall: string[]; publicMayCall: unknown };

const readingOn = async (client: Client): Promise<Reading> => ({
  acl: byCodeUnit(await columnOf(client, ITS_ACL, [THE_GUARD])),
  mayCall: byCodeUnit(await columnOf(client, WHO_MAY_CALL, [THE_GUARD])),
  publicMayCall: await valueOf(client, "select pg_catalog.has_function_privilege('public', $1::pg_catalog.regprocedure, 'execute')", [THE_GUARD]),
});

export function nobodyButTheOwner(aCase: Step): void {
  aCase("T1.10 nobody but the owner — os.fn_fixed() is granted to no one: owned by os_owner, its ACL holds the owner's own EXECUTE alone (os_owner EXECUTE by os_owner, no grant option), nothing for PUBLIC; of every role of the cluster that can log in, and os_owner, the server says exactly the superusers the catalogue marks and os_owner may call it; PUBLIC may not; in a real session of each of the four logins a call is refused, 42501 — at the function for os_engine, os_executor and os_intake, at the schema for os_reader. The instrument: os_engine granted EXECUTE in a transaction rolled back — the ACL shows it, and the server says os_engine may call it", LOOK_MS, async () => {
    const { read, superusers } = await onTheInstance(async (installer) => ({
      read: await readingOn(installer),
      superusers: await columnOf(installer, "select r.rolname::pg_catalog.text from pg_catalog.pg_roles r where r.rolsuper and r.rolcanlogin"),
    }));
    expect(read).toEqual({ acl: ["os_owner EXECUTE by os_owner", "owner os_owner"], mayCall: byCodeUnit([...superusers, "os_owner"]), publicMayCall: false });
    for (const login of THE_FOUR) {
      const answers = await asItself(login, (client) => answersTo(client, [`select ${THE_GUARD}`]));
      expect(answers, login).toEqual([login === "os_reader" ? refusedAtTheSchema("os") : "42501 permission denied for function fn_fixed"]);
    }
    const granted = await asTheOwner(async (owner) => {
      await owner.query(`grant execute on function ${THE_GUARD} to os_engine`);
      return readingOn(owner);
    });
    expect(granted).toEqual({ acl: ["os_engine EXECUTE by os_owner", "os_owner EXECUTE by os_owner", "owner os_owner"], mayCall: byCodeUnit([...superusers, "os_engine", "os_owner"]), publicMayCall: false });
    expect(await onTheInstance(readingOn), "after the rollback").toEqual(read);
  });
}
