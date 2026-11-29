import { expect } from "vitest";
import { valueOf } from "../../chain/fixtures/looking.ts";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { answersTo, refusedAtTheSchema } from "../../separation/fixtures/attempts-forms.ts";
import { asTheRole, sendingByThePlatform, theMessages } from "../fixtures/the-bridge.ts";

// Piece 9's SPEC §5 T1.7: why there is a bridge at all (§3.3, §4.1) — the owner of os reaches nothing in realtime, and
// the fifth file leaves that so. The attempts are the installer's session set to os_owner, in a transaction rolled back.

const WRITING_THERE = [
  "insert into realtime.messages (topic, extension, private, event, payload) values ('os:t1-owner', 'broadcast', true, 'look', '{}')",
  sendingByThePlatform("os:t1-owner", "look", "{}"),
];

/** What the catalogue says of the two ways there: USAGE on realtime, and a membership in a client role that holds it. */
const THE_OWNERS_WAYS_THERE = `
select 'usage on realtime=' || pg_catalog.has_schema_privilege('os_owner', 'realtime', 'usage')::text || ' · a member of '
       || coalesce(pg_catalog.string_agg(client, ', ' order by client) filter (where pg_catalog.pg_has_role('os_owner'::name, client::name, 'member')), 'none')
  from unnest('{anon,authenticated,service_role}'::text[]) as asked(client)`;

/** The same question of a role that does hold it: the instrument is seen to say yes. */
const ANON_USES_REALTIME = "select pg_catalog.has_schema_privilege('anon', 'realtime', 'usage')";

export function bridgeTheOwnerCannotWrite(aCase: Step): void {
  aCase("T1.7 os_owner cannot write realtime.messages nor call realtime.send: each is 42501 at the schema realtime; by the catalogue it holds no USAGE there and is a member of none of anon, authenticated and service_role; no row was written", LOOK_MS, async () => {
    const before = await theMessages();
    expect(await asTheRole("os_owner", (owner) => answersTo(owner, WRITING_THERE))).toEqual(WRITING_THERE.map(() => refusedAtTheSchema("realtime")));
    await onTheInstance(async (installer) => {
      expect(await valueOf(installer, ANON_USES_REALTIME)).toBe(true);
      expect(await valueOf(installer, THE_OWNERS_WAYS_THERE)).toBe("usage on realtime=false · a member of none");
    });
    expect(await theMessages()).toEqual(before);
  });
}
