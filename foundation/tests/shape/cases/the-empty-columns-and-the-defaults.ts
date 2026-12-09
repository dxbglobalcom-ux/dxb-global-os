import { expect } from "vitest";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { ACCEPTED, actedOut, rowsOf, type Act } from "../fixtures/the-owners-acts.ts";
import { authority, channel, clientsRow, company, contact, home, inserted, keysOf, party, relationship, theStore, use, type Row } from "../fixtures/the-shape.ts";

// Piece 17's SPEC §5 T1, the columns no other case of the directory tries: a null in each NOT NULL column of the two
// files — a key's column and a column with a default among them, for a null written is no default — and the default
// a row left without its start takes. A NOT NULL refusal is 23502 said by its column: PostgreSQL 17 names no
// constraint for it (measured 2026-12-09). Each row is otherwise whole, so the null alone can refuse it. The owner's
// acts, rolled back.

/** The act that writes `row` into os.<table> with `column` null: refused 23502 at that column. */
const withANull = (table: string, row: Row, column: string): Act => [`os.${table}.${column} null`, inserted(table, { ...row, [column]: null }), `23502 column ${table}.${column}`];

/** The acts that write `row` again and again, each time with one of `columns` null. */
const eachNull = (table: string, row: Row, columns: readonly string[]): Act[] => columns.map((column) => withANull(table, row, column));

export function theEmptyColumnsAndTheDefaults(aCase: Step): void {
  aCase("T1.1 to T1.4 and T1.6 a null refused in each NOT NULL column of 0010's tables, a default's column and a key's among them — companies id, slug, name, kind; company_legal_homes company_id, company_kind, starts_on, legal_kind; parties id, kind; relationship_kinds slug; relationships id, company_id, party_id, kind, starts_at; clients id, company_id, party_id, kind; contacts id, party_id; contact_authorities id, contact_id, relationship_id, party_id, starts_at — each 23502 at its column; nothing of them standing after", LOOK_MS, async () => {
    const K = keysOf(12, 3);
    const S = theStore(K);
    const acts: Act[] = [
      ...S.acts,
      ["set-up: the store's contact", inserted("contacts", contact(K(6), K(3), "Ali", null)), ACCEPTED],
      ["set-up: another party", inserted("parties", party(K(7), "person", "A person")), ACCEPTED],
      ...eachNull("companies", company(K(20), "brand"), ["id", "slug", "name", "kind"]),
      ...eachNull("company_legal_homes", home(K(1), "brand", "2026-01-01", K(2)), ["company_id", "company_kind", "starts_on", "legal_kind"]),
      ...eachNull("parties", party(K(21), "person", "A person"), ["id", "kind"]),
      ...eachNull("relationship_kinds", { slug: "t12-3-kind" }, ["slug"]),
      ...eachNull("relationships", relationship(K(22), K(1), K(7), "partner", null), ["id", "company_id", "party_id", "kind", "starts_at"]),
      ...eachNull("clients", clientsRow(K(5), K(2), K(3)), ["id", "company_id", "party_id", "kind"]),
      ...eachNull("contacts", contact(K(23), K(3), "Veli", null), ["id", "party_id"]),
      ...eachNull("contact_authorities", authority(K(24), K(6), K(5), K(3)), ["id", "contact_id", "relationship_id", "party_id", "starts_at"]),
    ];
    await actedOut(acts, async (owner) => {
      expect(await rowsOf(owner, "os.companies", "t.id = $1 or t.slug = $2", [K(20), `u-${K(20)}`])).toEqual([]);
      expect(await rowsOf(owner, "os.company_legal_homes", "t.company_id = $1", [K(1)])).toEqual([]);
      expect(await rowsOf(owner, "os.relationship_kinds", "t.slug = 't12-3-kind'")).toEqual([]);
      for (const table of ["parties", "relationships", "contacts", "contact_authorities"]) {
        expect(await rowsOf(owner, `os.${table}`, "t.id = any($1::pg_catalog.uuid[])", [[K(21), K(22), K(23), K(24)]]), table).toEqual([]);
      }
    });
  });

  aCase("T1.7 and T1.8 a null refused in each NOT NULL column of 0011's tables, a default's column and a key's among them — platforms slug; channel_kinds slug; channels id, platform, platform_ref, kind; channel_uses id, channel_id, company_id, serves, role, starts_at — each 23502 at its column; nothing of them standing after", LOOK_MS, async () => {
    const K = keysOf(12, 4);
    const acts: Act[] = [
      ["set-up: a brand", inserted("companies", company(K(1), "brand")), ACCEPTED],
      ["set-up: its site", inserted("channels", channel(K(2), "web", "site.t12-4.example", "site", { company: K(1) })), ACCEPTED],
      ...eachNull("platforms", { slug: "t12-4-platform" }, ["slug"]),
      ...eachNull("channel_kinds", { slug: "t12-4-kind" }, ["slug"]),
      ...eachNull("channels", channel(K(20), "web", "null.t12-4.example", "site", { company: K(1) }), ["id", "platform", "platform_ref", "kind"]),
      ...eachNull("channel_uses", use(K(21), K(2), K(1), "own", null, "owner"), ["id", "channel_id", "company_id", "serves", "role", "starts_at"]),
    ];
    await actedOut(acts, async (owner) => {
      expect(await rowsOf(owner, "os.platforms", "t.slug = 't12-4-platform'")).toEqual([]);
      expect(await rowsOf(owner, "os.channel_kinds", "t.slug = 't12-4-kind'")).toEqual([]);
      expect(await rowsOf(owner, "os.channels", "t.id = $1 or t.platform_ref = $2", [K(20), "null.t12-4.example"])).toEqual([]);
      expect(await rowsOf(owner, "os.channel_uses", "t.channel_id = $1", [K(2)])).toEqual([]);
    });
  });

  aCase("T1.4, T1.6 and T1.8 a row written without its start takes the default, now(): a relationship, an authority and a use, each written with no starts_at, are accepted, and each reads back open, with a finite start equal to its transaction's now() and within a minute of the server's clock", LOOK_MS, async () => {
    const K = keysOf(12, 5);
    const S = theStore(K);
    const acts: Act[] = [
      ...S.acts,
      ["set-up: the store's contact", inserted("contacts", contact(K(6), K(3), "Ali", null)), ACCEPTED],
      ["set-up: another party", inserted("parties", party(K(7), "person", "A person")), ACCEPTED],
      ["set-up: the brand's site", inserted("channels", channel(K(8), "web", "site.t12-5.example", "site", { company: K(1) })), ACCEPTED],
      ["a partner relationship written without starts_at", ["insert into os.relationships (id, company_id, party_id, kind) values ($1, $2, $3, 'partner')", [K(10), K(1), K(7)]], ACCEPTED, 1],
      ["an authority written without starts_at", ["insert into os.contact_authorities (id, contact_id, relationship_id, party_id) values ($1, $2, $3, $4)", [K(11), K(6), K(5), K(3)]], ACCEPTED, 1],
      ["a use written without starts_at", ["insert into os.channel_uses (id, channel_id, company_id, serves, role) values ($1, $2, $3, 'own', 'owner')", [K(12), K(8), K(1)]], ACCEPTED, 1],
    ];
    const started = (table: string, id: string) =>
      [
        `select pg_catalog.isfinite(t.starts_at) as finite, t.starts_at = pg_catalog.now() as at_its_transactions_now,
                pg_catalog.clock_timestamp() - t.starts_at between interval '0' and interval '1 minute' as near_the_clock, t.ends_at is null as open
           from os.${table} t where t.id = $1`,
        [id],
      ] as const;
    const asTheDefaultLeavesIt = [{ finite: true, at_its_transactions_now: true, near_the_clock: true, open: true }];
    await actedOut(acts, async (owner) => {
      for (const [table, id] of [["relationships", K(10)], ["contact_authorities", K(11)], ["channel_uses", K(12)]] as const) {
        const [sql, values] = started(table, id);
        expect((await owner.query(sql, [...values])).rows, table).toEqual(asTheDefaultLeavesIt);
      }
    });
  });
}
