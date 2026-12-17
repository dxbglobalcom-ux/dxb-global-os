import type { Client } from "pg";
import { expect } from "vitest";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { asTheOwner, byKeys, signedHere } from "../../shape/fixtures/the-owners-acts.ts";
import { agent, inserted } from "../../workers/fixtures/the-workers.ts";
import { THE_EIGHT, oneRowOfEach } from "../fixtures/one-row-of-each.ts";
import { ACCEPTED, THE_GUARD, actedOut, asTheOwnerTheReplicationRoleSetAside, type Act } from "../fixtures/the-guards-road.ts";
import { qualifiedLinesOf } from "../fixtures/reading-the-catalogue.ts";

// Piece 19's SPEC §5 T1.7 — always (§2 decision 4): each of the eight triggers 0014 hangs is read from the catalogue,
// whole — pg_get_triggerdef, so a `when` clause would be seen — with its enabled letter, against a list spelled here by
// hand from 0014 and 0020: AFTER, of each row, on the events and with the columns decision 6 gives each table, `enabled A`. And
// with the session's replication role set aside — a restore's setting, which the installer may say and the owner may
// not — no key is checked, and still every guarded table refuses a fixed column. Read on the eight tables decision 6
// names: os.alerts' trigger, 0015's, is T4's.

/** The eight fixed guards and the signing guard, each as pg_get_triggerdef prints it and with its enabled letter — spelled by hand from 0014 and 0020, in code-unit order. */
const EXPECTED_TRIGGERS = [
  "CREATE TRIGGER books_fixed AFTER UPDATE ON os.books FOR EACH ROW EXECUTE FUNCTION os.fn_fixed('id', 'job_type_id', 'version', 'path', 'hash', 'signed_in') enabled A",
  "CREATE TRIGGER books_signed AFTER INSERT ON os.books FOR EACH ROW EXECUTE FUNCTION os.fn_book_signed() enabled A",
  "CREATE TRIGGER channel_uses_fixed AFTER INSERT OR UPDATE ON os.channel_uses FOR EACH ROW EXECUTE FUNCTION os.fn_fixed('id', 'channel_id', 'company_id', 'serves', 'client_id', 'role', 'starts_at', 'end=ends_at') enabled A",
  "CREATE TRIGGER contact_authorities_fixed AFTER INSERT OR UPDATE ON os.contact_authorities FOR EACH ROW EXECUTE FUNCTION os.fn_fixed('id', 'contact_id', 'relationship_id', 'party_id', 'starts_at', 'end=ends_at') enabled A",
  "CREATE TRIGGER model_makers_fixed AFTER UPDATE ON os.model_makers FOR EACH ROW EXECUTE FUNCTION os.fn_fixed('id', 'slug') enabled A",
  "CREATE TRIGGER models_fixed AFTER UPDATE ON os.models FOR EACH ROW EXECUTE FUNCTION os.fn_fixed('id', 'maker_id', 'maker_ref') enabled A",
  "CREATE TRIGGER principals_fixed AFTER UPDATE ON os.principals FOR EACH ROW EXECUTE FUNCTION os.fn_fixed('id', 'kind', 'login', 'agent_id', 'contact_id') enabled A",
  "CREATE TRIGGER relationships_fixed AFTER INSERT OR UPDATE ON os.relationships FOR EACH ROW EXECUTE FUNCTION os.fn_fixed('id', 'company_id', 'party_id', 'kind', 'starts_at', 'end=ends_at') enabled A",
  "CREATE TRIGGER tools_fixed AFTER UPDATE ON os.tools FOR EACH ROW EXECUTE FUNCTION os.fn_fixed('id', 'slug') enabled A",
];

/** Every trigger a user made on the eight tables, whole, with its enabled letter. */
const THE_TRIGGERS = `
select pg_catalog.pg_get_triggerdef(t.oid) || ' enabled ' || t.tgenabled::pg_catalog.text
  from pg_catalog.pg_trigger t
 where t.tgrelid = any($1::pg_catalog.regclass[]) and not t.tgisinternal`;

/** The triggers of the eight tables, every name said with its schema. */
const theTriggersOn = (client: Client): Promise<string[]> => qualifiedLinesOf(client, THE_TRIGGERS, [THE_EIGHT.map((table) => `os.${table}`)]);

export function always(aCase: Step): void {
  aCase("T1.7 the eight fixed guards and books_signed after insert, read from the catalogue whole — every trigger not the server's own on the eight tables decision 6 names — against the list spelled from 0014 and 0020 for os.fn_fixed: books_fixed, channel_uses_fixed, contact_authorities_fixed, model_makers_fixed, models_fixed, principals_fixed, relationships_fixed, tools_fixed, each AFTER, FOR EACH ROW, on INSERT OR UPDATE where the table has an end and on UPDATE where it has none, os.fn_fixed with decision 6's columns in order, no when clause, enabled A. The instrument: in a transaction rolled back, tools_fixed said again with a when clause — the reading shows the clause and the letter O at that line alone", LOOK_MS, async () => {
    expect(await asTheOwner(theTriggersOn)).toEqual(EXPECTED_TRIGGERS);
    const withAWhen = await asTheOwner(async (owner) => {
      await owner.query("create or replace trigger tools_fixed after update on os.tools for each row when (false) execute function os.fn_fixed('id', 'slug')");
      return theTriggersOn(owner);
    });
    expect(withAWhen).toEqual(
      EXPECTED_TRIGGERS.map((line) =>
        line.startsWith("CREATE TRIGGER tools_fixed ") ? "CREATE TRIGGER tools_fixed AFTER UPDATE ON os.tools FOR EACH ROW WHEN (false) EXECUTE FUNCTION os.fn_fixed('id', 'slug') enabled O" : line,
      ),
    );
  });

  aCase("T1.7 with the session's replication role set aside — a restore's setting: the owner may not say it (42501), the installer says it and then acts as the owner — no key is checked: an agent naming a seat role and a department no row holds is taken and read back; and still each of the eight guarded tables refuses its fixed column: the id of a row of each, changed, refused 23001 by os.fn_fixed naming id of that table; every row read back as written", LOOK_MS, async () => {
    await actedOut([["the owner sets its replication role aside", "set local session_replication_role = replica", '42501 permission denied to set parameter "session_replication_role"']]);
    const S = oneRowOfEach(7, 2);
    const strayAgent = agent(S.K(30), S.slug("a30"), S.K(98), S.K(99), "active");
    const forged = { ...S.rowOf.books, id: S.K(31), version: 2, path: "offices/t7-2/books/site/v2.md", signed_in: "1" };
    const acts: Act[] = [
      ...S.acts,
      ["an agent naming a seat role and a department no row holds — no key is checked", inserted("agents", strayAgent), ACCEPTED],
      ["a book signed in a different transaction", inserted("books", forged),
        "23001 os.fn_book_signed: sign the version in this transaction"],
      ...THE_EIGHT.map((table): Act => [`os.${table}: a row's id changed`, [`update os.${table} set id = $2 where id = $1`, [S.rowOf[table].id, S.K(40)]], THE_GUARD.fixed(table, "id")]),
    ];
    await actedOut(
      acts,
      async (owner) => {
        expect(await byKeys(owner, "os.agents", [S.K(30)])).toEqual([strayAgent]);
        expect(await byKeys(owner, "os.books", [forged.id])).toEqual([]);
        for (const table of THE_EIGHT) {
          const expected = table === "books" ? await signedHere(owner, [S.rowOf.books]) : [S.rowOf[table]];
          expect(await byKeys(owner, `os.${table}`, [String(S.rowOf[table].id), S.K(40)]), table).toEqual(expected);
        }
      },
      asTheOwnerTheReplicationRoleSetAside,
    );
  });
}
