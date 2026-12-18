// The rows piece 17's cases write into its SPEC §4's tables, as statements, and the keys and instants they are written
// under — by hand from the contract, nothing read from the code. A row is written with every column it gives, and an
// accepted row read back whole equals it, with the one default the table adds named by the case. A case writes under
// keys of its own (`keysOf`): no two cases meet on a key, a slug or an account's name, and none is the seeded row's.
import { ACCEPTED, type Act, type Statement } from "./the-owners-acts.ts";

/** The holding's own row (SPEC §2 decision 2): the one row the chain seeds in these tables. */
export const THE_HOLDING = "00000000-0000-4000-8000-000000000101";

const digits = (n: number, width: number): string => String(n).padStart(width, "0");

/** The keys of the case `nth` of T1.`item`: keysOf(4, 5)(2) is 00040005-0017-4000-8000-000000000002. */
export const keysOf =
  (item: number, nth: number) =>
  (n: number): string =>
    `${digits(item, 4)}${digits(nth, 4)}-0017-4000-8000-${digits(n, 12)}`;

/** Instants, written in the form to_jsonb reads them back in UTC — so a row read back whole equals the row written. */
export const JAN = "2026-01-01T00:00:00+00:00";
export const FEB = "2026-02-01T00:00:00+00:00";
export const MAR = "2026-03-01T00:00:00+00:00";
export const APR = "2026-04-01T00:00:00+00:00";

/** A row of a table of os, every column a case gives. */
export type Row = Readonly<Record<string, unknown>>;

/** Each table's key (SPEC §4's files): the columns an accepted row is read back by. */
const KEY_OF: Readonly<Record<string, readonly string[]>> = {
  companies: ["id"],
  company_legal_homes: ["company_id", "starts_on"],
  parties: ["id"],
  relationship_kinds: ["slug"],
  relationships: ["id"],
  clients: ["id"],
  contacts: ["id"],
  contact_authorities: ["id"],
  platforms: ["slug"],
  channel_kinds: ["slug"],
  channels: ["id"],
  channel_uses: ["id"],
};

/** The two constants a table adds to a row that leaves them out (SPEC §4's files): a clients row's kind, a home's legal_kind. */
const ADDED_BY_THE_TABLE: Readonly<Record<string, Row>> = {
  clients: { kind: "client" },
  company_legal_homes: { legal_kind: "legal" },
};

/**
 * The insert of `row` into os.<table>: its columns in the order written, each value a parameter — and the row it must
 * leave, read back by the table's key when the insert is taken: the row as written, with the constant the table adds
 * where the row leaves its column out.
 */
export const inserted = (table: string, row: Row): Statement => {
  const columns = Object.keys(row);
  const sql = `insert into os.${table} (${columns.join(", ")}) values (${columns.map((_, at) => `$${at + 1}`).join(", ")})`;
  const key = KEY_OF[table];
  if (key === undefined) throw new Error(`no key is written here for os.${table}`);
  return [sql, Object.values(row), { relation: `os.${table}`, key: Object.fromEntries(key.map((column) => [column, row[column]])), row: { ...ADDED_BY_THE_TABLE[table], ...row } }];
};

/** A company: a slug of the key's own, so none meets another case's. */
export const company = (id: string, kind: string, currency: string | null = null, jurisdiction: string | null = null): Row => ({
  id,
  slug: `u-${id}`,
  name: "A unit of the holding",
  kind,
  currency,
  jurisdiction,
});

export const party = (id: string, kind: string, name: string | null = "A party", erased_at: string | null = null): Row => ({ id, kind, name, erased_at });

export const relationship = (id: string, company_id: string, party_id: string, kind: string, client_id: string | null, starts_at = JAN, ends_at: string | null = null): Row => ({
  id,
  company_id,
  party_id,
  kind,
  client_id,
  starts_at,
  ends_at,
});

/** A clients row as a door writes it: its kind left to the table, which reads it back `client`. */
export const clientsRow = (id: string, company_id: string, party_id: string): Row => ({ id, company_id, party_id });

export const contact = (id: string, party_id: string, name: string | null, email: string | null, erased_at: string | null = null): Row => ({ id, party_id, name, email, erased_at, route_generation: 0 });

export const authority = (id: string, contact_id: string, relationship_id: string, party_id: string, starts_at = JAN, ends_at: string | null = null): Row => ({
  id,
  contact_id,
  relationship_id,
  party_id,
  starts_at,
  ends_at,
});

/** An account, held by a company of the holding or by a party. */
export const channel = (id: string, platform: string, platform_ref: string, kind: string, holder: { company: string } | { party: string }, country: string | null = null): Row => ({
  id,
  platform,
  platform_ref,
  route_generation: 0,
  kind,
  country,
  holder_company_id: "company" in holder ? holder.company : null,
  holder_party_id: "party" in holder ? holder.party : null,
});

export const use = (id: string, channel_id: string, company_id: string, serves: string, client_id: string | null, role: string, starts_at = JAN, ends_at: string | null = null): Row => ({
  id,
  channel_id,
  company_id,
  serves,
  client_id,
  role,
  starts_at,
  ends_at,
});

/** A legal home, its legal_kind left to the table, which reads it back `legal`. */
export const home = (company_id: string, company_kind: string, starts_on: string, legal_company_id: string | null): Row => ({ company_id, company_kind, starts_on, legal_company_id });

/** How many rows of each table a removal by key must take: what the case's commit left standing, as it says it. */
export type Standing = { clients: number; relationships: number; parties: number; companies: number };

/**
 * The acts that remove, by key, what a case that commits wrote: a clients row before its relationship, a relationship
 * before its party and its company — in one transaction, so that a client pair leaves together. Each act must take
 * exactly the rows the case says stand under these keys — none where a refused commit left nothing — so a removal is
 * also a reading of what stood. No row is looked for but by these keys.
 */
export const removalOf = (keys: readonly string[], standing: Standing): Act[] => [
  ["removed by key: clients rows", ["delete from os.clients where id = any($1::pg_catalog.uuid[])", [keys]], ACCEPTED, standing.clients],
  ["removed by key: relationships", ["delete from os.relationships where id = any($1::pg_catalog.uuid[])", [keys]], ACCEPTED, standing.relationships],
  ["removed by key: parties", ["delete from os.parties where id = any($1::pg_catalog.uuid[])", [keys]], ACCEPTED, standing.parties],
  ["removed by key: companies", ["delete from os.companies where id = any($1::pg_catalog.uuid[])", [keys]], ACCEPTED, standing.companies],
];

/**
 * The contract's store (T1.4): one organisation that is a partner of one company — a brand — and a client of another —
 * a legal company — with the clients row of that client relationship; under the case's keys 1 to 5, the client
 * relationship's key being its clients row's. The rows, and the acts that write them, each to be accepted.
 */
export function theStore(K: (n: number) => string) {
  const brand = company(K(1), "brand");
  const legal = company(K(2), "legal", "EUR", "DE");
  const store = party(K(3), "organisation", "A store");
  const partnerOf = relationship(K(4), K(1), K(3), "partner", null);
  const clientOf = relationship(K(5), K(2), K(3), "client", K(5));
  const ofTheClient = clientsRow(K(5), K(2), K(3));
  const acts: Act[] = [
    ["set-up: a brand", inserted("companies", brand), ACCEPTED],
    ["set-up: a legal company", inserted("companies", legal), ACCEPTED],
    ["set-up: the store", inserted("parties", store), ACCEPTED],
    ["set-up: the store, a partner of the brand", inserted("relationships", partnerOf), ACCEPTED],
    ["set-up: the store, a client of the legal company", inserted("relationships", clientOf), ACCEPTED],
    ["set-up: the clients row of that client relationship", inserted("clients", ofTheClient), ACCEPTED],
  ];
  return { brand, legal, store, partnerOf, clientOf, ofTheClient, acts };
}
