import type { Client } from "pg";
import { expect } from "vitest";
import { columnOf } from "../../chain/fixtures/looking.ts";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { rolledBack } from "../../separation/fixtures/attempts-forms.ts";
import { asTheSuperuser } from "../../snapshot/fixtures/superuser.ts";
import { asTheAuditor, expectTheAuditorComesIn } from "../fixtures/the-auditor.ts";
import { auditorSet, callSaying, tailOf } from "../fixtures/the-call.ts";
import { AUDITOR } from "../fixtures/the-lists.ts";
import { COMMAND_MS, LOOK_MS, type Step, type TheRun, theBareLogin } from "../fixtures/the-module.ts";
import { asTheThrowaway } from "../fixtures/throwaway-logins.ts";
import { whatTheCallLeaves } from "./the-call.ts";

// Piece 13's SPEC §9.2: AUDITOR_SET is said after a read-back of the catalogue — the role's attributes as §7.2 has
// them, INHERIT, no connection limit and no VALID UNTIL among them, put back on every call; USAGE on the three schemas
// and SELECT on every relation of them that takes one, each granted to the auditor — and anything else is
// AUDITOR_REFUSED not-granted, exit 6, the object named in the call's log and not in its line. Then the real
// cannot-log-in, and BYPASSRLS outside the three schemas. Measured first on a throwaway instance (2026-12-08,
// evidence/13fix-L-measure.out and -2.out): what the call of today answered to each — said beside each case. Each case
// puts back what it changed, but VALID UNTIL: the platform has no spelling of "none" but 'infinity' (`valid until null`
// is 42601), so the last case leaves the role valid until 'infinity'.

/** The attributes of §7.2 item 1 and §9.2 item 1, as one line: VALID UNTIL `-` for none. */
const ITS_ATTRIBUTES = `select 'login=' || rolcanlogin || ' superuser=' || rolsuper || ' inherit=' || rolinherit || ' createdb=' || rolcreatedb
         || ' createrole=' || rolcreaterole || ' replication=' || rolreplication || ' bypassrls=' || rolbypassrls
         || ' connlimit=' || rolconnlimit || ' validuntil=' || coalesce(rolvaliduntil::text, '-')
    from pg_catalog.pg_roles where rolname = $1`;
const attributesNow = (): Promise<string[]> => onTheInstance((installer) => columnOf(installer, ITS_ATTRIBUTES, [AUDITOR]));
const AS_THE_CALL_LEAVES_THEM = "login=true superuser=false inherit=true createdb=false createrole=false replication=false bypassrls=true connlimit=-1";

/** One statement of the installer's on the auditor's role. */
const asTheInstallerOnTheRole = (sql: string): Promise<void> => onTheInstance(async (installer) => void (await installer.query(sql)));

/** A relation of os that the platform's superuser owns — the owner of os given `given` on it, or nothing — made, and dropped however `work` ends. */
async function withARelationOwnedElsewhere(given: string | undefined, work: () => Promise<void>): Promise<void> {
  await asTheSuperuser(`create table os.aud_owned_elsewhere (n integer)${given === undefined ? "" : `; grant ${given} on os.aud_owned_elsewhere to os_owner`}`);
  try {
    await work();
  } finally {
    await asTheSuperuser("drop table if exists os.aud_owned_elsewhere");
  }
}

/** The relations outside the three schemas that carry row security, `<relation> <readable by the login: true|false>` — read as the installer, for `login`. */
const SECURED_OUTSIDE = `select said from (
  select pg_catalog.format('%I.%I', n.nspname, c.relname) || ' ' ||
         (pg_catalog.has_schema_privilege($1::name, n.oid, 'USAGE')
          and (pg_catalog.has_table_privilege($1::name, c.oid, 'SELECT') or pg_catalog.has_any_column_privilege($1::name, c.oid, 'SELECT')))::text as said
    from pg_catalog.pg_class c join pg_catalog.pg_namespace n on n.oid = c.relnamespace
   where c.relrowsecurity and n.nspname <> all (array['os', 'os_clock', 'os_chain'])) s
 order by said collate "C"`;

/** Every row a session reads of `relation`, each as its JSON text, in one order — read in a transaction rolled back. */
const everyRowOf = (client: Client, relation: string): Promise<string[]> =>
  rolledBack(client, () => columnOf(client, `select said from (select pg_catalog.to_jsonb(r)::text as said from ${relation} r) s order by said collate "C"`));

export function theReadBack(aCase: Step, run: TheRun): void {
  aCase("§9.2 item 1 the attributes as the call leaves them, read back: LOGIN, not a superuser, INHERIT, none of CREATEDB, CREATEROLE, REPLICATION, BYPASSRLS, no connection limit, no VALID UNTIL", LOOK_MS, async () => {
    expect(await attributesNow()).toEqual([`${AS_THE_CALL_LEAVES_THEM} validuntil=-`]);
  });

  // Measured: the call of today answered AUDITOR_SET, exit 0, and the auditor held no SELECT on the relation.
  aCase("§9.2 item 1 a relation of os owned by the platform's superuser, the owner of os given SELECT on it without the grant option — the server grants the auditor nothing there and only warns (01007): auditor → AUDITOR_REFUSED not-granted, exit 6, nothing secret said, its log naming the relation and its line not; the file, the role's row and every ACL entry naming it as they stood; the relation dropped, auditor → AUDITOR_SET", 3 * COMMAND_MS + LOOK_MS, async () => {
    await withARelationOwnedElsewhere("select", async () => {
      const before = await whatTheCallLeaves();
      const said = await callSaying("AUDITOR_REFUSED not-granted", 6, COMMAND_MS);
      expect(said.stderr, tailOf(said)).toContain("os.aud_owned_elsewhere");
      expect(await whatTheCallLeaves()).toEqual(before);
    });
    await callSaying(auditorSet(run.sysid), 0, COMMAND_MS);
  });

  // Measured: the call of today ended 1, `Error: permission denied for table aud_probe_other (42501)`.
  aCase("§9.2 item 1 a relation of os owned by the platform's superuser, the owner of os given nothing on it — the server refuses the grant (42501): auditor → AUDITOR_REFUSED not-granted, exit 6, nothing secret said, its log naming the relation; as it stood; the relation dropped, auditor → AUDITOR_SET", 3 * COMMAND_MS + LOOK_MS, async () => {
    await withARelationOwnedElsewhere(undefined, async () => {
      const before = await whatTheCallLeaves();
      const said = await callSaying("AUDITOR_REFUSED not-granted", 6, COMMAND_MS);
      expect(said.stderr, tailOf(said)).toContain("os.aud_owned_elsewhere");
      expect(await whatTheCallLeaves()).toEqual(before);
    });
    await callSaying(auditorSet(run.sysid), 0, COMMAND_MS);
  });

  // Measured: the call of today answered AUDITOR_SET and left the role NOINHERIT.
  aCase("§9.2 item 1 a role left NOINHERIT by a hand: auditor → AUDITOR_SET; INHERIT put back, nothing else of the attributes moved", COMMAND_MS + LOOK_MS, async () => {
    await asTheInstallerOnTheRole(`alter role ${AUDITOR} noinherit`);
    try {
      expect(await attributesNow()).toEqual([`${AS_THE_CALL_LEAVES_THEM.replace("inherit=true", "inherit=false")} validuntil=-`]);
      await callSaying(auditorSet(run.sysid), 0, COMMAND_MS);
      expect(await attributesNow()).toEqual([`${AS_THE_CALL_LEAVES_THEM} validuntil=-`]);
    } finally {
      await asTheInstallerOnTheRole(`alter role ${AUDITOR} inherit`);
    }
  });

  // Measured: the call of today answered AUDITOR_REFUSED cannot-log-in and left the limit standing.
  aCase("§9.2 item 1 a role left with a connection limit of 0 by a hand — it cannot come in: auditor → AUDITOR_SET; no connection limit put back; it comes in", COMMAND_MS + LOOK_MS, async () => {
    await asTheInstallerOnTheRole(`alter role ${AUDITOR} connection limit 0`);
    try {
      await callSaying(auditorSet(run.sysid), 0, COMMAND_MS);
      expect(await attributesNow()).toEqual([`${AS_THE_CALL_LEAVES_THEM} validuntil=-`]);
      await expectTheAuditorComesIn();
    } finally {
      await asTheInstallerOnTheRole(`alter role ${AUDITOR} connection limit -1`);
    }
  });

  // Measured: a login event trigger turned the auditor away with P0001, and the call answered AUDITOR_REFUSED cannot-log-in.
  aCase("§9.2 item 1 the real cannot-log-in: a login event trigger of the platform's superuser turns the auditor alone away (P0001) — nothing the call puts back: auditor → AUDITOR_REFUSED cannot-log-in, exit 6, nothing secret said, its log naming P0001; the trigger dropped, auditor → AUDITOR_SET and it comes in", 3 * COMMAND_MS + LOOK_MS, async () => {
    await asTheSuperuser(
      `create function public.aud_turned_away() returns event_trigger language plpgsql as $f$ begin if session_user = '${AUDITOR}' then raise exception 'the auditor is turned away'; end if; end $f$; ` +
        "create event trigger aud_turned_away on login execute function public.aud_turned_away()",
    );
    try {
      const said = await callSaying("AUDITOR_REFUSED cannot-log-in", 6, COMMAND_MS);
      expect(said.stderr, tailOf(said)).toContain(`${AUDITOR} did not come in as itself (P0001)`);
    } finally {
      await asTheSuperuser("drop event trigger if exists aud_turned_away; drop function if exists public.aud_turned_away()");
    }
    await callSaying(auditorSet(run.sysid), 0, COMMAND_MS);
    await expectTheAuditorComesIn();
  });

  // Measured: seventeen relations outside carry row security, and the login with no grant may read none of them.
  aCase("§9.2 item 2 BYPASSRLS outside the three schemas: the relations outside them that carry row security, as the server says them today — sixteen of auth and realtime.messages — and of them the login with no grant at all may read none; for each it may read, the auditor reads the very rows it reads", 2 * LOOK_MS, async () => {
    const bare = theBareLogin(run);
    const secured = await onTheInstance((installer) => columnOf(installer, SECURED_OUTSIDE, [bare.name]));
    expect(secured).toEqual([
      "auth.audit_log_entries false",
      "auth.flow_state false",
      "auth.identities false",
      "auth.instances false",
      "auth.mfa_amr_claims false",
      "auth.mfa_challenges false",
      "auth.mfa_factors false",
      "auth.one_time_tokens false",
      "auth.refresh_tokens false",
      "auth.saml_providers false",
      "auth.saml_relay_states false",
      "auth.schema_migrations false",
      "auth.sessions false",
      "auth.sso_domains false",
      "auth.sso_providers false",
      "auth.users false",
      "realtime.messages false",
    ]);
    const readable = secured.filter((line) => line.endsWith(" true")).map((line) => line.slice(0, -" true".length));
    for (const relation of readable) {
      const theBares = await asTheThrowaway(bare, (client) => everyRowOf(client, relation));
      expect(await asTheAuditor((client) => everyRowOf(client, relation)), relation).toEqual(theBares);
    }
  });

  // Measured: the call of today answered AUDITOR_REFUSED cannot-log-in and left the date standing. Last of the cases:
  // what the call puts back is 'infinity', the platform's one spelling of no VALID UNTIL after one was said.
  aCase("§9.2 item 1 a role left VALID UNTIL a day past by a hand — it cannot come in: auditor → AUDITOR_SET; VALID UNTIL put back to 'infinity' (the platform refuses `valid until null`, 42601); it comes in", COMMAND_MS + LOOK_MS, async () => {
    await asTheInstallerOnTheRole(`alter role ${AUDITOR} valid until '2001-01-01'`);
    try {
      await callSaying(auditorSet(run.sysid), 0, COMMAND_MS);
      expect(await attributesNow()).toEqual([`${AS_THE_CALL_LEAVES_THEM} validuntil=infinity`]);
      await expectTheAuditorComesIn();
    } finally {
      await asTheInstallerOnTheRole(`alter role ${AUDITOR} valid until 'infinity'`);
    }
  });
}
