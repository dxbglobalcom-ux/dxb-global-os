import { expect } from "vitest";
import { columnOf } from "../../chain/fixtures/looking.ts";
import { LOGIN as INSTALLER, onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { THE_BRIDGE, functionsOf, theBridgesSchema } from "../fixtures/the-bridge.ts";

// Piece 9's SPEC §5 T1.1: what the chain's fifth file leaves standing, read from the catalogue by the installer. Every
// expected line is written here by hand from SPEC §1 and §4, in the catalogue's own spelling; none is read from the file.

/** The server's own superuser on the bench: the grantor of the admin option a role's maker is given (measured, SPEC §3.11). */
const THE_SUPERUSER = "supabase_admin";

const THE_ROLE = `
select r.rolname::text || ' super=' || r.rolsuper::text || ' inherit=' || r.rolinherit::text || ' createrole=' || r.rolcreaterole::text
       || ' createdb=' || r.rolcreatedb::text || ' login=' || r.rolcanlogin::text || ' replication=' || r.rolreplication::text
       || ' bypassrls=' || r.rolbypassrls::text || ' connlimit=' || r.rolconnlimit::text || ' validuntil=' || coalesce(r.rolvaliduntil::text, 'never')
       || ' password=' || case when a.rolpassword is null then 'none' else 'set' end
       || ' settings=' || (select count(*) from pg_catalog.pg_db_role_setting s where s.setrole = r.oid)::text
  from pg_catalog.pg_roles r join pg_catalog.pg_authid a on a.oid = r.oid where r.rolname = 'os_broadcaster'`;

/** Every membership row that names the role, on either side. */
const ITS_MEMBERSHIPS = `
select named.said from (
  select m.roleid::pg_catalog.regrole::text || ' has the member ' || m.member::pg_catalog.regrole::text || ' admin=' || m.admin_option::text
         || ' inherit=' || m.inherit_option::text || ' set=' || m.set_option::text || ' by ' || m.grantor::pg_catalog.regrole::text as said
    from pg_catalog.pg_auth_members m
   where pg_catalog.to_regrole('os_broadcaster') in (m.roleid, m.member)) named
 order by named.said collate "C"`;

/** Everything a schema holds that is not a function: relations, and the types that are not a relation's or an array's. */
const BESIDE_ITS_FUNCTIONS = `
select 'relation ' || c.relname::text from pg_catalog.pg_class c where c.relnamespace = pg_catalog.to_regnamespace($1)
union all
select 'type ' || t.typname::text from pg_catalog.pg_type t where t.typnamespace = pg_catalog.to_regnamespace($1) and t.typrelid = 0 and t.typelem = 0
 order by 1`;

// pg_shdepend holds one row for each thing of a database that rests on a role: what it owns (o), every ACL and
// default ACL that names it beside the owner's own entry (a), every policy that is for it (r). The shared things —
// a database, a tablespace — are the rows of database 0.
const EVERYTHING_THAT_RESTS_ON_THE_ROLE = `
select resting.said from (
  select case d.deptype when 'o' then 'owns ' when 'a' then 'is named in the ACL of ' when 'r' then 'is the role of ' else d.deptype::text || ' ' end
         || pg_catalog.pg_describe_object(d.classid, d.objid, d.objsubid) as said
    from pg_catalog.pg_shdepend d
   where d.refclassid = 'pg_catalog.pg_authid'::pg_catalog.regclass and d.refobjid = pg_catalog.to_regrole('os_broadcaster')
     and d.dbid in (0, (select b.oid from pg_catalog.pg_database b where b.datname = pg_catalog.current_database()))) resting
 order by resting.said collate "C"`;

const THE_POLICIES_OF_THE_MESSAGES = `
select p.policyname::text || ' ' || p.permissive || ' ' || p.cmd || ' to ' || pg_catalog.array_to_string(p.roles, ', ')
       || ' using ' || coalesce(p.qual, '-') || ' with check ' || coalesce(p.with_check, '-')
  from pg_catalog.pg_policies p where p.schemaname = 'realtime' and p.tablename = 'messages' order by p.policyname collate "C"`;

export function bridgeFinalState(aCase: Step): void {
  aCase("T1.1 the role os_broadcaster: no superuser, no inherit, no createrole, no createdb, no login, no replication, no bypassrls, no password and no setting; exactly three membership rows name it — it is a member of anon, inheriting and with no set; the installer is its one member, with set and no inherit, and holds the admin option a role's maker is given", LOOK_MS, async () => {
    await onTheInstance(async (installer) => {
      expect(await columnOf(installer, THE_ROLE)).toEqual([
        "os_broadcaster super=false inherit=false createrole=false createdb=false login=false replication=false bypassrls=false connlimit=-1 validuntil=never password=none settings=0",
      ]);
      expect(await columnOf(installer, ITS_MEMBERSHIPS)).toEqual([
        `anon has the member os_broadcaster admin=false inherit=true set=false by ${INSTALLER}`,
        `os_broadcaster has the member ${INSTALLER} admin=false inherit=false set=true by ${INSTALLER}`,
        `os_broadcaster has the member ${INSTALLER} admin=true inherit=false set=false by ${THE_SUPERUSER}`,
      ]);
    });
  });

  aCase("T1.1 the schema os_broadcast is os_owner's, USAGE and CREATE held by its owner alone, and holds one thing: the function os_broadcast.send(topic text, event text, payload jsonb) — owned by os_broadcaster, a definer, its search_path empty, EXECUTE held by its owner and by os_owner and not by PUBLIC", LOOK_MS, async () => {
    await onTheInstance(async (installer) => {
      expect(await theBridgesSchema(installer)).toEqual(["os_broadcast owner os_owner acl: os_owner CREATE by os_owner, os_owner USAGE by os_owner"]);
      expect(await functionsOf(installer, "os_broadcast")).toEqual([
        `${THE_BRIDGE} (topic text, event text, payload jsonb) owner os_broadcaster definer=true settings=search_path="" acl: os_broadcaster EXECUTE by os_broadcaster, os_owner EXECUTE by os_broadcaster`,
      ]);
      expect(await columnOf(installer, BESIDE_ITS_FUNCTIONS, ["os_broadcast"])).toEqual([]);
    });
  });

  aCase("T1.1 nothing else in the database rests on os_broadcaster: it owns the bridge and nothing more, the policy os_broadcast_send is for it, and no ACL and no default ACL names it", LOOK_MS, async () => {
    expect(await onTheInstance((installer) => columnOf(installer, EVERYTHING_THAT_RESTS_ON_THE_ROLE))).toEqual([
      "is the role of policy os_broadcast_send on table realtime.messages",
      `owns function ${THE_BRIDGE}`,
    ]);
  });

  aCase("T1.1 realtime.messages has exactly three policies: the old system's dxb_ceo_broadcast_read as its migration wrote it; os_broadcast_read — SELECT, to authenticated, a broadcast whose realtime.topic() is like 'os:_%'; os_broadcast_send — INSERT, to os_broadcaster, a private broadcast whose topic is like 'os:_%'", LOOK_MS, async () => {
    expect(await onTheInstance((installer) => columnOf(installer, THE_POLICIES_OF_THE_MESSAGES))).toEqual([
      "dxb_ceo_broadcast_read PERMISSIVE SELECT to authenticated using ((realtime.topic() ~~ 'dxb:%'::text) AND (extension = 'broadcast'::text)) with check -",
      "os_broadcast_read PERMISSIVE SELECT to authenticated using ((realtime.topic() ~~ 'os:_%'::text) AND (extension = 'broadcast'::text)) with check -",
      "os_broadcast_send PERMISSIVE INSERT to os_broadcaster using - with check ((topic ~~ 'os:_%'::text) AND (extension = 'broadcast'::text) AND private)",
    ]);
  });
}
