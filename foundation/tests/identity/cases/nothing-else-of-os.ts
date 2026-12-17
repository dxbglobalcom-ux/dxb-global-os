import { expect } from "vitest";
import { columnOf } from "../../chain/fixtures/looking.ts";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { theOwnerSays } from "../../principals/fixtures/the-principals.ts";
import { asked, hintOf, hisSession, say, spelled, type Request, type Token } from "../fixtures/the-platform.ts";
import { writeProbes } from "../fixtures/the-decision.ts";

// Piece 16's SPEC §5 T1.5, extended by pieces 23 and 25: the API advertises exactly fn_is_ceo,
// memory_decide, ruling_write and screen_decide to him. Three other doors from the ninth file's chain
// refuse him at the function (each called with its own arguments, so the name was found: without them the API
// does not find the function at all, which is no refusal of his); every relation of os the API could serve — every
// ordinary table, read from the catalogue and none by name, and every view — is refused at itself; and the profiles
// public and graphql_public are not served (SPEC §2 decision 2), nor is the GraphQL endpoint that rests on the second.
// The instrument of the relations is seen to go red inside the case: the owner grants SELECT on the first table to
// authenticated, the sweep names exactly that one as served, and the owner takes it back.

/** Three doors outside his four, each with the arguments its own file names. */
const THE_OTHER_DOORS: readonly (readonly [string, Record<string, unknown>])[] = [
  ["fn_actor", {}],
  ["liveness_beat", {}],
  ["broadcast", { topic: "os:identity", event: "look", payload: {} }],
];

/** Every relation of os the data API could serve, from the catalogue: `<name>|<the server's word for its kind>`, in byte order. */
const THE_RELATIONS = `
select r.line from (
  select c.relname || '|' || case c.relkind when 'r' then 'table' when 'p' then 'table' when 'v' then 'view'
                                             when 'm' then 'materialized view' else 'foreign table' end as line
    from pg_catalog.pg_class c join pg_catalog.pg_namespace n on n.oid = c.relnamespace
   where n.nspname = 'os' and c.relkind in ('r', 'p', 'v', 'm', 'f')
) r order by r.line collate "C"`;

const theRelations = async (): Promise<{ name: string; kind: string }[]> =>
  (await onTheInstance((installer) => columnOf(installer, THE_RELATIONS))).map((line) => {
    const [name = "", kind = ""] = line.split("|");
    return { name, kind };
  });

/** Each relation as him, `GET /rest/v1/<name>`: `<name> <the answer spelled>`. */
const eachAsHim = async (his: Token, relations: readonly { name: string }[]): Promise<string[]> =>
  Promise.all(relations.map(async ({ name }) => `${name} ${await say({ method: "GET", path: `/rest/v1/${name}?select=*`, bearer: his })}`));

const refusedAtItself = ({ name, kind }: { name: string; kind: string }): string => `${name} 403 42501 permission denied for ${kind} ${name}`;

export function nothingElseOfOs(aCase: Step): void {
  aCase("T1.5 he is refused at three other doors of os, each called with its own arguments — rpc/fn_actor, rpc/liveness_beat, rpc/broadcast: 403 42501 permission denied for function <its name>; called without its arguments, rpc/broadcast is not found at all (404 PGRST202): the name was found where it was refused", LOOK_MS, async () => {
    const his = await hisSession();
    const calls: Request[] = THE_OTHER_DOORS.map(([door, body]) => ({ method: "POST", path: `/rest/v1/rpc/${door}`, bearer: his, body }));
    const answers = await Promise.all(calls.map(say));
    expect(answers).toEqual(THE_OTHER_DOORS.map(([door]) => `403 42501 permission denied for function ${door}`));
    expect(await say({ method: "POST", path: "/rest/v1/rpc/broadcast", bearer: his, body: {} })).toBe(
      "404 PGRST202 Could not find the function os.broadcast without parameters in the schema cache",
    );
  });

  aCase("T1.5 he is refused at every relation of os the API could serve — every ordinary table, read from the catalogue and none by name (the count said in the message), and every view: 403 42501 permission denied for table|view <its name>; red when the owner grants SELECT on the first table to authenticated — exactly that one is served, 200 — and refused again once the owner takes it back", LOOK_MS, async () => {
    const his = await hisSession();
    const relations = await theRelations();
    const tables = relations.filter(({ kind }) => kind === "table");
    const said = `the ${relations.length} relations of os: ${relations.map(({ name, kind }) => `${name} (${kind})`).join(", ")}`;
    expect(tables.length, said).toBeGreaterThan(0);
    expect(await eachAsHim(his, relations), said).toEqual(relations.map(refusedAtItself));
    const [first] = tables;
    if (first === undefined) return;
    const grant = `grant select on table os.${first.name} to authenticated`;
    let planted = false;
    try {
      await theOwnerSays(grant);
      planted = true;
      const withTheGrant = await eachAsHim(his, relations);
      expect(withTheGrant.filter((line) => !relations.map(refusedAtItself).includes(line)).map((line) => line.replace(/\(rows: \d+\)$/, "(rows)")), `with ${grant}`).toEqual([`${first.name} 200 (rows)`]);
    } finally {
      if (planted) await theOwnerSays(`revoke select on table os.${first.name} from authenticated`);
    }
    expect(await eachAsHim(his, relations), `${said}, the grant taken back`).toEqual(relations.map(refusedAtItself));
  });

  aCase("T1.5 the profiles public and graphql_public are not served — asked to read by Accept-Profile and to call fn_is_ceo, memory_decide, ruling_write and screen_decide by Content-Profile, each 406 PGRST106 Invalid schema: <the profile>, the API's hint naming os alone — nor is the GraphQL endpoint (406, graphql_public); the API's own description, asked by him, lists exactly /, /rpc/fn_is_ceo, /rpc/memory_decide, /rpc/ruling_write and /rpc/screen_decide", LOOK_MS, async () => {
    const his = await hisSession();
    const asks: Request[] = ["public", "graphql_public"].flatMap((profile): Request[] => [
      { method: "GET", path: "/rest/v1/principals?select=*", bearer: his, headers: { "Accept-Profile": profile } },
      { method: "POST", path: "/rest/v1/rpc/fn_is_ceo", bearer: his, body: {}, headers: { "Content-Profile": profile } },
      ...writeProbes.map(probe => probe({ bearer: his, headers: { "Content-Profile": profile } })),
    ]);
    asks.push({ method: "POST", path: "/graphql/v1", bearer: his, body: { query: "{ __typename }" } });
    const answers = await Promise.all(asks.map(asked));
    expect(answers.map(spelled)).toEqual([
      "406 PGRST106 Invalid schema: public",
      "406 PGRST106 Invalid schema: public",
      "406 PGRST106 Invalid schema: public",
      "406 PGRST106 Invalid schema: public",
      "406 PGRST106 Invalid schema: public",
      "406 PGRST106 Invalid schema: graphql_public",
      "406 PGRST106 Invalid schema: graphql_public",
      "406 PGRST106 Invalid schema: graphql_public",
      "406 PGRST106 Invalid schema: graphql_public",
      "406 PGRST106 Invalid schema: graphql_public",
      "406 PGRST106 Invalid schema: graphql_public",
    ]);
    expect(answers.map(hintOf)).toEqual(answers.map(() => "Only the following schemas are exposed: os"));
    const description = await asked({ method: "GET", path: "/rest/v1/", bearer: his });
    expect(description.status).toBe(200);
    expect(Object.keys((description.body as { paths?: Record<string, unknown> }).paths ?? {}).sort()).toEqual(["/", "/rpc/fn_is_ceo", "/rpc/memory_decide", "/rpc/ruling_write", "/rpc/screen_decide"]);
    // Two overloads would share one HTTP path. Count each signature the signed-in role can execute.
    const doors = await onTheInstance(async (installer) => {
      await installer.query("set search_path = ''");
      return columnOf(installer, `select p.oid::pg_catalog.regprocedure::text
        from pg_catalog.pg_proc p
        where p.pronamespace = 'os'::pg_catalog.regnamespace
          and pg_catalog.has_function_privilege('authenticated', p.oid, 'EXECUTE')`);
    });
    expect(doors.sort()).toEqual(["os.fn_is_ceo()", "os.memory_decide(uuid,boolean,text)", "os.ruling_write(text,integer,text,text,boolean,boolean,text[],text[])", "os.screen_decide(uuid,boolean,text)"]);
  });
}
