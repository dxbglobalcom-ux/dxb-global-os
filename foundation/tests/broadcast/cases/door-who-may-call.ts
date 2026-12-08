import { randomUUID } from "node:crypto";
import type { Client } from "pg";
import { expect } from "vitest";
import { columnOf } from "../../chain/fixtures/looking.ts";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { asItself } from "../../liveness/fixtures/the-callers.ts";
import { THE_FOUR } from "../../roles/fixtures/catalogue.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { refusedAtTheSchema } from "../../separation/fixtures/attempts-forms.ts";
import { BROADCAST, THE_BROADCAST, VIEW, aPrivateBroadcast, aRightRow, answersOnTheirOwn, asTheRole, expectNothingWritten, sending, writtenOn } from "../fixtures/the-door.ts";

// Piece 9's SPEC §5 T1.3, read through §9: the owner of os may call os.broadcast and nobody else may, and nobody else
// reaches the view it writes through. A login's attempt is its own session over TCP — session_user is the login; the
// platform's three client roles are the installer's session set to each. Every attempt is a statement of its own, in
// no transaction: what a wall that failed let through would stay, to be counted.

const TOPIC = "os:t1-who-may-call";

/** A send that would land if its caller were let in: the caller's name is in the payload. */
const aSendBy = (caller: string): string => sending(BROADCAST, TOPIC, "look", `{"by":"${caller}"}`);

/** A row the two send policies take — its payload carries its id — with its speaker's name beside the id. */
function aRowBy(speaker: string): string {
  const itsId = randomUUID();
  return aRightRow(itsId, TOPIC, { payload: `'{"by":"${speaker}","id":"${itsId}"}'` });
}

/** The four statements on the view, each of which would do its work if its speaker were let in. */
const onTheViewBy = (speaker: string): string[] => [
  aRowBy(speaker),
  `select pg_catalog.count(*) from ${VIEW}`,
  `update ${VIEW} set event = 'changed'`,
  `delete from ${VIEW}`,
];

// The server's refusals, word for word. A role that holds USAGE on os meets the thing's own ACL; one that does not is
// stopped at the schema, before the thing is looked at. Since piece 16 authenticated holds USAGE on os (its SPEC §2
// decision 1) and nothing on the door or the view: it meets their own refusals.
const AT_THE_FUNCTION = "42501 permission denied for function broadcast";
const AT_THE_VIEW = "42501 permission denied for view realtime_messages";
const AT_THE_SCHEMA = refusedAtTheSchema("os");

/** The seven that are not the owner, each with the wall it meets at os.broadcast and at the view — written by hand. */
const THE_SEVEN: readonly (readonly [who: string, atTheFunction: string, atTheView: string])[] = [
  ["os_engine", AT_THE_FUNCTION, AT_THE_VIEW],
  ["os_executor", AT_THE_FUNCTION, AT_THE_VIEW],
  ["os_intake", AT_THE_FUNCTION, AT_THE_VIEW],
  ["os_reader", AT_THE_SCHEMA, AT_THE_SCHEMA],
  ["anon", AT_THE_SCHEMA, AT_THE_SCHEMA],
  ["authenticated", AT_THE_FUNCTION, AT_THE_VIEW],
  ["service_role", AT_THE_SCHEMA, AT_THE_SCHEMA],
];

/** `work` as one of the seven: a login on a session of its own, a client role on the installer's session set to it. */
function inTheSessionOf<T>(who: string, work: (client: Client) => Promise<T>): Promise<T> {
  const login = THE_FOUR.find((one) => one === who);
  return login === undefined ? asTheRole(who, work) : asItself(login, work);
}

/** Each statement's answer, said by `who` as a statement of its own. */
const answersOf = (who: string, statements: readonly string[]): Promise<string[]> => inTheSessionOf(who, (client) => answersOnTheirOwn(client, statements));

/** What the catalogue says each of these holds on os.broadcast, as `<role> execute=<t|f>`. `public` is PUBLIC. */
const EXECUTE_ON_THE_BROADCAST = `
select asked.r || ' execute=' || pg_catalog.has_function_privilege(asked.r::name, '${THE_BROADCAST}', 'execute')::text
  from unnest($1::text[]) with ordinality as asked(r, at) order by asked.at`;

export function doorWhoMayCall(aCase: Step): void {
  aCase("T1.3 the owner of os may call os.broadcast: as os_owner it lands one row — a private broadcast on its topic, the payload with the row's id", LOOK_MS, async () => {
    const written = await writtenOn(TOPIC, () => asTheRole("os_owner", (owner) => owner.query(aSendBy("os_owner"))));
    expect(written).toEqual([aPrivateBroadcast(TOPIC, "look", { by: "os_owner", id: written[0]?.id })]);
  });

  aCase("T1.3 nobody else may call os.broadcast: each of the four logins on a session of its own, and anon, authenticated and service_role each on the installer's session set to it, is 42501 — at the function for the three logins and authenticated, which reach os, at the schema for the others; by the catalogue none of them, nor PUBLIC, holds EXECUTE on it, and os_owner does; no row was written", LOOK_MS, async () => {
    await expectNothingWritten([TOPIC], async () => {
      for (const [who, atTheFunction] of THE_SEVEN) expect(await answersOf(who, [aSendBy(who)]), who).toEqual([atTheFunction]);
    });
    const asked = ["os_owner", "public", ...THE_SEVEN.map(([who]) => who)];
    expect(await onTheInstance((installer) => columnOf(installer, EXECUTE_ON_THE_BROADCAST, [asked]))).toEqual([
      // The instrument is seen to say yes.
      "os_owner execute=true",
      "public execute=false",
      "os_engine execute=false",
      "os_executor execute=false",
      "os_intake execute=false",
      "os_reader execute=false",
      "anon execute=false",
      "authenticated execute=false",
      "service_role execute=false",
    ]);
  });

  aCase("T1.3 the same seven are refused INSERT, SELECT, UPDATE and DELETE on the view os.realtime_messages: each is 42501 — at the view for the three logins and authenticated, which reach os, at the schema for the others; no row was written, and every row that stood stands as it stood", LOOK_MS, async () => {
    await expectNothingWritten([TOPIC], async () => {
      for (const [who, , atTheView] of THE_SEVEN) expect(await answersOf(who, onTheViewBy(who)), who).toEqual([atTheView, atTheView, atTheView, atTheView]);
    });
  });
}
