import { expect } from "vitest";
import { columnOf, valueOf } from "../../chain/fixtures/looking.ts";
import { LOGIN as INSTALLER, onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";

// Piece 9's SPEC §5 T1.2, read through §9: nothing is borrowed. What the owner of os holds outside the foundation's
// own schemas (os, os_clock) is computed over the catalogue as it stands — every ACL and every policy of the database,
// the old system's among them — and never from a count of the old system's things. It is read twice: from the ACLs
// themselves, which say the privilege, the grant option and the grantor; and from pg_shdepend, the server's own record
// of everything that rests on a role.

/** The foundation's own schemas, which os_owner owns (piece 10 added os_clock): what it holds in them is its own. */
const THE_FOUNDATIONS_SCHEMAS = "(pg_catalog.to_regnamespace('os'), pg_catalog.to_regnamespace('os_clock'))";

// Every ACL entry whose grantee is os_owner on a thing outside the foundation's own schemas. A sequence is a relation.
// A default ACL is another role's: what os_owner holds on what it will itself make is its own, as an owner's entry is,
// and no grant to it.
const NAMED_IN_AN_ACL_OUTSIDE_OS = `
with listed (kind, thing, acl) as (
  select 'relation', c.oid::pg_catalog.regclass::text, c.relacl
    from pg_catalog.pg_class c where c.relnamespace not in ${THE_FOUNDATIONS_SCHEMAS}
  union all
  select 'column', c.oid::pg_catalog.regclass::text || '.' || a.attname::text, a.attacl
    from pg_catalog.pg_attribute a join pg_catalog.pg_class c on c.oid = a.attrelid where c.relnamespace not in ${THE_FOUNDATIONS_SCHEMAS}
  union all
  select 'routine', p.oid::pg_catalog.regprocedure::text, p.proacl
    from pg_catalog.pg_proc p where p.pronamespace not in ${THE_FOUNDATIONS_SCHEMAS}
  union all
  select 'schema', n.nspname::text, n.nspacl from pg_catalog.pg_namespace n where n.oid not in ${THE_FOUNDATIONS_SCHEMAS}
  union all
  select 'type', t.oid::pg_catalog.regtype::text, t.typacl
    from pg_catalog.pg_type t where t.typnamespace not in ${THE_FOUNDATIONS_SCHEMAS}
  union all
  select 'default ACL', 'of ' || d.defaclrole::pg_catalog.regrole::text || ' for the kind ' || d.defaclobjtype::text || ' in '
         || case d.defaclnamespace when 0 then 'every schema' else d.defaclnamespace::pg_catalog.regnamespace::text end, d.defaclacl
    from pg_catalog.pg_default_acl d where d.defaclrole <> pg_catalog.to_regrole('os_owner')
)
select named.said from (
  select l.kind || ' ' || l.thing || ': ' || a.privilege_type || case when a.is_grantable then ' with grant option' else '' end
         || ' by ' || pg_catalog.pg_get_userbyid(a.grantor)::text as said
    from listed l, pg_catalog.aclexplode(l.acl) a where a.grantee = pg_catalog.to_regrole('os_owner')) named
 order by named.said collate "C"`;

const THE_POLICIES_THAT_NAME_IT_OUTSIDE_OS = `
select named.said from (
  select p.polname::text || ' on ' || p.polrelid::pg_catalog.regclass::text as said
    from pg_catalog.pg_policy p join pg_catalog.pg_class c on c.oid = p.polrelid
   where pg_catalog.to_regrole('os_owner') = any (p.polroles) and c.relnamespace not in ${THE_FOUNDATIONS_SCHEMAS}) named
 order by named.said collate "C"`;

const THE_ROLES_IT_IS_A_MEMBER_OF = "select m.roleid::pg_catalog.regrole::text from pg_catalog.pg_auth_members m where m.member = pg_catalog.to_regrole($1) order by 1";

const USES_REALTIME = "select pg_catalog.has_schema_privilege($1::name, 'realtime', 'usage')";

// pg_shdepend holds one row for each thing of a database that rests on a role: what it owns (o), every ACL and
// default ACL that names it beside the owner's own entry (a), every policy that is for it (r). The shared things — a
// database, a tablespace — are the rows of database 0. What is in os and os_clock, the two schemas themselves, and the
// role's own default privileges — which are of no schema — are left out: the rest is what it has outside them.
const RESTS_ON_IT_OUTSIDE_OS = `
select resting.said from (
  select case d.deptype when 'o' then 'owns ' when 'a' then 'is named in the ACL of ' when 'r' then 'is the role of ' else d.deptype::text || ' ' end
         || pg_catalog.pg_describe_object(d.classid, d.objid, d.objsubid) as said
    from pg_catalog.pg_shdepend d, pg_catalog.pg_identify_object(d.classid, d.objid, d.objsubid) as thing
   where d.refclassid = 'pg_catalog.pg_authid'::pg_catalog.regclass and d.refobjid = pg_catalog.to_regrole('os_owner')
     and d.dbid in (0, (select b.oid from pg_catalog.pg_database b where b.datname = pg_catalog.current_database()))
     and (thing.schema is null or thing.schema not in ('os', 'os_clock')) and not (thing.type = 'schema' and thing.name in ('os', 'os_clock'))
     and not (d.deptype = 'o' and d.classid = 'pg_catalog.pg_default_acl'::pg_catalog.regclass)) resting
 order by resting.said collate "C"`;

export function doorTheOwnerOutsideOs(aCase: Step): void {
  aCase("T1.2 outside the foundation's own schemas (os, os_clock) the owner holds exactly one privilege granted to it by name: of every ACL of a relation, a column, a routine, a schema and a type outside them, and of every default ACL of another role, one entry names os_owner — INSERT on realtime.messages, without grant option, granted by supabase_realtime_admin", 2 * LOOK_MS, async () => {
    expect(await onTheInstance((installer) => columnOf(installer, NAMED_IN_AN_ACL_OUTSIDE_OS))).toEqual(["relation realtime.messages: INSERT by supabase_realtime_admin"]);
  });

  aCase("T1.2 outside the foundation's own schemas (os, os_clock) exactly two policies name os_owner: os_broadcast_send and os_broadcast_send_only, both on realtime.messages", LOOK_MS, async () => {
    expect(await onTheInstance((installer) => columnOf(installer, THE_POLICIES_THAT_NAME_IT_OUTSIDE_OS))).toEqual([
      "os_broadcast_send on realtime.messages",
      "os_broadcast_send_only on realtime.messages",
    ]);
  });

  aCase("T1.2 os_owner is a member of no role and holds no USAGE on the schema realtime — the installer, asked the same way, is a member of some, and anon holds that USAGE", LOOK_MS, async () => {
    await onTheInstance(async (installer) => {
      expect(await columnOf(installer, THE_ROLES_IT_IS_A_MEMBER_OF, ["os_owner"])).toEqual([]);
      expect(await valueOf(installer, USES_REALTIME, ["os_owner"])).toBe(false);
      // The instrument is seen to say yes, to each of the two questions.
      expect(await columnOf(installer, THE_ROLES_IT_IS_A_MEMBER_OF, [INSTALLER])).not.toEqual([]);
      expect(await valueOf(installer, USES_REALTIME, ["anon"])).toBe(true);
    });
  });

  aCase("T1.2 the server's own record agrees: of everything in the database that rests on os_owner, outside the foundation's own schemas (os, os_clock) there is the ACL of realtime.messages and the two policies that are for it — and nothing it owns", LOOK_MS, async () => {
    expect(await onTheInstance((installer) => columnOf(installer, RESTS_ON_IT_OUTSIDE_OS))).toEqual([
      "is named in the ACL of table realtime.messages",
      "is the role of policy os_broadcast_send on table realtime.messages",
      "is the role of policy os_broadcast_send_only on table realtime.messages",
    ]);
  });
}
