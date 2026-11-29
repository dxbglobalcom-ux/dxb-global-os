import { expect } from "vitest";
import { columnOf, valueOf } from "../../chain/fixtures/looking.ts";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { THE_FOUR } from "../../roles/fixtures/catalogue.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { THE_BROADCAST, functionsOfOs } from "../fixtures/the-door.ts";

// Piece 9's SPEC §5 T1.1, read through §9: what the chain's fifth file and os.broadcast leave standing, read from the
// catalogue by the installer. Every expected line is written here by hand from §9's contract, in the catalogue's own
// spelling; none is read from the files.

const A_ROLE_STANDS = "select pg_catalog.to_regrole($1) is not null";
const A_SCHEMA_STANDS = "select pg_catalog.to_regnamespace($1) is not null";

// One line where the view stands, none where it does not: an absent view cannot answer "nobody".
const THE_VIEW = `
select c.oid::pg_catalog.regclass::text || ' kind=' || c.relkind::text || ' owner ' || pg_catalog.pg_get_userbyid(c.relowner)::text
       || ' columns ' || (select pg_catalog.string_agg(a.attname::text, ', ' order by a.attnum) from pg_catalog.pg_attribute a where a.attrelid = c.oid and a.attnum > 0 and not a.attisdropped)
       || ' options ' || coalesce(pg_catalog.array_to_string(c.reloptions, ' | '), 'none')
       || ' · its ACL names its owner=' || (select pg_catalog.bool_or(a.grantee = c.relowner) from pg_catalog.aclexplode(coalesce(c.relacl, pg_catalog.acldefault('r', c.relowner))) a)::text
       || ' and beside it ' || coalesce((select pg_catalog.string_agg(distinct case when a.grantee = 0 then 'PUBLIC' else pg_catalog.pg_get_userbyid(a.grantee)::text end, ', ')
                                          from pg_catalog.aclexplode(coalesce(c.relacl, pg_catalog.acldefault('r', c.relowner))) a where a.grantee <> c.relowner), 'nobody')
  from pg_catalog.pg_class c where c.oid = pg_catalog.to_regclass('os.realtime_messages')`;

/** Every privilege a relation knows (PostgreSQL 17). */
const KNOWN_OF_A_RELATION = "'{select,insert,update,delete,truncate,references,trigger,maintain}'";

// The view by its name as a text: where it does not stand the server refuses the question, and answers no "nothing".
const HELD_ON_THE_VIEW = `
select asked.r || ': ' || coalesce((select pg_catalog.string_agg(known.privilege, ', ' order by known.privilege)
                                      from unnest(${KNOWN_OF_A_RELATION}::text[]) as known(privilege)
                                     where pg_catalog.has_table_privilege(asked.r::name, 'os.realtime_messages', known.privilege)), 'nothing')
  from unnest($1::text[]) with ordinality as asked(r, at) order by asked.at`;

/** The platform's three client roles. */
const THE_CLIENT_ROLES = ["anon", "authenticated", "service_role"];

const THE_BEATS_SETTINGS = "select coalesce(pg_catalog.array_to_string(p.proconfig, ' | '), 'none') from pg_catalog.pg_proc p where p.oid = pg_catalog.to_regprocedure('os.liveness_beat()')";

const THE_POLICIES_OF_THE_MESSAGES = `
select p.policyname::text || ' ' || p.permissive || ' ' || p.cmd || ' to ' || pg_catalog.array_to_string(p.roles, ', ')
       || ' using ' || coalesce(p.qual, '-') || ' with check ' || coalesce(p.with_check, '-')
  from pg_catalog.pg_policies p where p.schemaname = 'realtime' and p.tablename = 'messages' order by p.policyname collate "C"`;

// The one check both send policies carry, as the catalogue spells the file's words: `like` is the operator ~~, every
// text is cast, a bare boolean column stands as itself, and the cast of a column is said (id)::text.
const THE_ROW_OS_BROADCAST_WRITES =
  "((topic ~~ 'os:_%'::text) AND (extension = 'broadcast'::text) AND private AND (event <> ''::text) AND (jsonb_typeof(payload) = 'object'::text) AND ((payload ->> 'id'::text) = (id)::text))";

export function doorFinalState(aCase: Step): void {
  aCase("T1.1 no role os_broadcaster and no schema os_broadcast stand: nothing is borrowed, so nothing holds a borrowed reach apart — os_owner and os, asked the same way, stand", LOOK_MS, async () => {
    await onTheInstance(async (installer) => {
      expect([await valueOf(installer, A_ROLE_STANDS, ["os_broadcaster"]), await valueOf(installer, A_SCHEMA_STANDS, ["os_broadcast"])]).toEqual([false, false]);
      // The instrument is seen to say yes.
      expect([await valueOf(installer, A_ROLE_STANDS, ["os_owner"]), await valueOf(installer, A_SCHEMA_STANDS, ["os"])]).toEqual([true, true]);
    });
  });

  aCase("T1.1 os.realtime_messages is a view owned by os_owner, its six columns id, payload, event, topic, private, extension in that order, no option set — it is not security_invoker — and its ACL names nobody beside its owner", LOOK_MS, async () => {
    expect(await onTheInstance((installer) => columnOf(installer, THE_VIEW))).toEqual([
      "os.realtime_messages kind=v owner os_owner columns id, payload, event, topic, private, extension options none · its ACL names its owner=true and beside it nobody",
    ]);
  });

  aCase("T1.1 nobody but its owner holds a privilege on the view: PUBLIC, the four logins, anon, authenticated and service_role hold none of SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER and MAINTAIN — os_owner, asked the same way, holds each", LOOK_MS, async () => {
    const asked = ["os_owner", "public", ...THE_FOUR, ...THE_CLIENT_ROLES];
    expect(await onTheInstance((installer) => columnOf(installer, HELD_ON_THE_VIEW, [asked]))).toEqual([
      // The instrument is seen to say yes.
      "os_owner: delete, insert, maintain, references, select, trigger, truncate, update",
      "public: nothing",
      "os_engine: nothing",
      "os_executor: nothing",
      "os_intake: nothing",
      "os_reader: nothing",
      "anon: nothing",
      "authenticated: nothing",
      "service_role: nothing",
    ]);
  });

  aCase("T1.1 os.broadcast(topic text, event text, payload jsonb) is os_owner's, a definer, its one setting search_path=pg_catalog, pg_temp, EXECUTE held by its owner alone and not by PUBLIC; os.liveness_beat() has the same setting — the house form of every door", LOOK_MS, async () => {
    expect(await functionsOfOs(`${THE_BROADCAST} `)).toEqual([
      `${THE_BROADCAST} (topic text, event text, payload jsonb) owner os_owner definer=true settings=search_path=pg_catalog, pg_temp acl: os_owner EXECUTE by os_owner`,
    ]);
    expect(await onTheInstance((installer) => columnOf(installer, THE_BEATS_SETTINGS))).toEqual(["search_path=pg_catalog, pg_temp"]);
  });

  aCase("T1.1 realtime.messages has exactly four policies: the old system's dxb_ceo_broadcast_read as its migration wrote it; os_broadcast_read — SELECT, to authenticated, a broadcast whose realtime.topic() is like 'os:_%'; os_broadcast_send — permissive, INSERT, to os_owner, a private broadcast whose topic is like 'os:_%', its event named, its payload an object that carries the row's id; os_broadcast_send_only — RESTRICTIVE, INSERT, to os_owner, the same check", LOOK_MS, async () => {
    expect(await onTheInstance((installer) => columnOf(installer, THE_POLICIES_OF_THE_MESSAGES))).toEqual([
      "dxb_ceo_broadcast_read PERMISSIVE SELECT to authenticated using ((realtime.topic() ~~ 'dxb:%'::text) AND (extension = 'broadcast'::text)) with check -",
      "os_broadcast_read PERMISSIVE SELECT to authenticated using ((realtime.topic() ~~ 'os:_%'::text) AND (extension = 'broadcast'::text)) with check -",
      `os_broadcast_send PERMISSIVE INSERT to os_owner using - with check ${THE_ROW_OS_BROADCAST_WRITES}`,
      `os_broadcast_send_only RESTRICTIVE INSERT to os_owner using - with check ${THE_ROW_OS_BROADCAST_WRITES}`,
    ]);
  });
}
