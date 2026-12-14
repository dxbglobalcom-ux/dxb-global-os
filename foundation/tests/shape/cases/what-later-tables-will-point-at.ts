import { expect } from "vitest";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { ACCEPTED, actedOut, rowsOf, stands, type Act } from "../fixtures/the-owners-acts.ts";
import { authority, channel, company, contact, inserted, keysOf, theStore, use } from "../fixtures/the-shape.ts";

// Piece 17's SPEC §5 T1.5: the three keys later tables will use — a client with its company (os.clients (company_id,
// id)), a use with its company (os.channel_uses (company_id, id)), an authority with its relationship
// (os.contact_authorities (id, relationship_id)) — each tried on an ordinary table of os the case makes for itself,
// as the owner, inside its transaction that is rolled back: PostgreSQL refuses a temporary table a key onto a
// permanent one (42P16, SPEC §3). Each case ends by showing that its table does not stand. The tables are what a later
// builder copies, so each is whole: beside the two-column key, each column that names a row elsewhere has a key of its
// own onto that row's table — a two-column key is MATCH SIMPLE, not checked at all when one of its columns is empty,
// so an empty client's company is held by the company's own key alone. Every key is named by the case, so a refusal
// is judged at it by name. A key onto a table os.fn_fixed() guards — a use's, an authority's — is said ON DELETE
// RESTRICT: piece 19's rule for every later piece (its SPEC §2 decision 7).

const BY_CLIENT = "os.t1_5_by_client";
const BY_USE = "os.t1_5_by_use";
const BY_AUTHORITY = "os.t1_5_by_authority";

/**
 * A table of a company and a client, whole, as a later table holds them: the company by its own key onto
 * os.companies (id) — `<name>_company_fkey` — and the pair by the two-column key onto os.clients (company_id, id) —
 * `<name>_fkey`. The client may be empty: the company's own.
 */
export const aClientTable = (table: string): string => {
  const name = table.replace(/^os\./, "");
  return `create table ${table} (company_id uuid not null, client_id uuid,
    constraint ${name}_company_fkey foreign key (company_id) references os.companies (id),
    constraint ${name}_fkey foreign key (company_id, client_id) references os.clients (company_id, id))`;
};

/** A company that no row of os.companies holds: the key of none. */
const NO_COMPANY = "00050000-0017-4000-8000-0000000000ff";

export function whatLaterTablesWillPointAt(aCase: Step): void {
  aCase(`T1.5 why the client's table carries a key onto os.companies (id) of its own — MATCH SIMPLE skips the two-column key when the client is empty: on a table of the case's own with the key onto os.clients (company_id, id) alone, a company that no row holds, with an empty client, is accepted and read back; the table does not stand after`, LOOK_MS, async () => {
    const acts: Act[] = [
      [`the table ${BY_CLIENT}, with the two-column key alone`, `create table ${BY_CLIENT} (company_id uuid not null, client_id uuid, constraint t1_5_by_client_fkey foreign key (company_id, client_id) references os.clients (company_id, id))`, ACCEPTED],
      ["a company that no row holds, with an empty client", [`insert into ${BY_CLIENT} (company_id, client_id) values ($1, $2)`, [NO_COMPANY, null]], ACCEPTED, 1],
    ];
    await actedOut(acts, async (owner) => {
      expect(await rowsOf(owner, BY_CLIENT, "true")).toEqual([{ company_id: NO_COMPANY, client_id: null }]);
    });
    expect(await stands(BY_CLIENT)).toBe(false);
  });

  aCase(`T1.5 a company and a client under one key onto os.clients (company_id, id), and the company under its own key onto os.companies (id), on a table of the case's own: it takes a client of that company, and an empty client — the company's own — with a company that stands; it refuses an empty client with a company no row holds (23503 t1_5_by_client_company_fkey: the two-column key alone would skip it, MATCH SIMPLE — the case before this one), and the client paired with another company and a partner relationship's key as a client (23503 t1_5_by_client_fkey); the table does not stand after`, LOOK_MS, async () => {
    const S = theStore(keysOf(5, 1));
    const row = (company_id: unknown, client_id: unknown) => [`insert into ${BY_CLIENT} (company_id, client_id) values ($1, $2)`, [company_id, client_id]] as const;
    const acts: Act[] = [
      ...S.acts,
      [`the table ${BY_CLIENT}, whole`, aClientTable(BY_CLIENT), ACCEPTED],
      ["a client of that company", row(S.legal.id, S.clientOf.id), ACCEPTED, 1],
      ["an empty client: the company's own", row(S.brand.id, null), ACCEPTED, 1],
      ["an empty client with a company no row holds", row(NO_COMPANY, null), "23503 t1_5_by_client_company_fkey"],
      ["the client paired with another company", row(S.brand.id, S.clientOf.id), "23503 t1_5_by_client_fkey"],
      ["a partner relationship's key as a client", row(S.brand.id, S.partnerOf.id), "23503 t1_5_by_client_fkey"],
    ];
    await actedOut(acts, async (owner) => {
      expect(await rowsOf(owner, BY_CLIENT, "true order by t.company_id")).toEqual([
        { company_id: S.brand.id, client_id: null },
        { company_id: S.legal.id, client_id: S.clientOf.id },
      ]);
    });
    expect(await stands(BY_CLIENT)).toBe(false);
  });

  aCase("T1.5 a company and a use under one key onto os.channel_uses (company_id, id), and the company under its own key onto os.companies (id), on a table of the case's own: it takes the use with its own company, and refuses the use paired with another company and a use no row holds (23503 t1_5_by_use_fkey); the table does not stand after", LOOK_MS, async () => {
    const K = keysOf(5, 2);
    const row = (company_id: string, use_id: string) => [`insert into ${BY_USE} (company_id, use_id) values ($1, $2)`, [company_id, use_id]] as const;
    const acts: Act[] = [
      ["set-up: a brand", inserted("companies", company(K(1), "brand")), ACCEPTED],
      ["set-up: a legal company", inserted("companies", company(K(2), "legal", "EUR", "DE")), ACCEPTED],
      ["set-up: the brand's site", inserted("channels", channel(K(3), "web", "site.t1-5-2.example", "site", { company: K(1) })), ACCEPTED],
      ["set-up: the brand's own use of it", inserted("channel_uses", use(K(4), K(3), K(1), "own", null, "owner")), ACCEPTED],
      [
        `the table ${BY_USE}, whole`,
        `create table ${BY_USE} (company_id uuid not null, use_id uuid not null,
          constraint t1_5_by_use_company_fkey foreign key (company_id) references os.companies (id),
          constraint t1_5_by_use_fkey foreign key (company_id, use_id) references os.channel_uses (company_id, id) on delete restrict)`,
        ACCEPTED,
      ],
      ["the use with its own company", row(K(1), K(4)), ACCEPTED, 1],
      ["the use paired with another company", row(K(2), K(4)), "23503 t1_5_by_use_fkey"],
      ["a use no row holds, with a company that stands", row(K(1), K(9)), "23503 t1_5_by_use_fkey"],
    ];
    await actedOut(acts, async (owner) => {
      expect(await rowsOf(owner, BY_USE, "true order by t.company_id")).toEqual([{ company_id: K(1), use_id: K(4) }]);
    });
    expect(await stands(BY_USE)).toBe(false);
  });

  aCase("T1.5 an authority and a client under one key onto os.contact_authorities (id, relationship_id), and the client under its own key onto os.clients (id), on a table of the case's own: the authority the store's contact holds for its partner relationship with the brand is refused paired with the store's client relationship with the legal company (23503 t1_5_by_authority_fkey) and paired with its own partner relationship, which is no client (23503 t1_5_by_authority_client_fkey); the authority held for that client relationship itself is taken; the table does not stand after", LOOK_MS, async () => {
    const K = keysOf(5, 3);
    const S = theStore(K);
    const row = (authority_id: string, client_id: unknown) => [`insert into ${BY_AUTHORITY} (authority_id, client_id) values ($1, $2)`, [authority_id, client_id]] as const;
    const acts: Act[] = [
      ...S.acts,
      ["set-up: the store's contact", inserted("contacts", contact(K(6), K(3), "Ali", "ali@t1-5-3.example")), ACCEPTED],
      ["set-up: its authority for the partner relationship", inserted("contact_authorities", authority(K(7), K(6), K(4), K(3))), ACCEPTED],
      ["set-up: its authority for the client relationship", inserted("contact_authorities", authority(K(8), K(6), K(5), K(3))), ACCEPTED],
      [
        `the table ${BY_AUTHORITY}, whole`,
        `create table ${BY_AUTHORITY} (authority_id uuid not null, client_id uuid not null,
          constraint t1_5_by_authority_client_fkey foreign key (client_id) references os.clients (id),
          constraint t1_5_by_authority_fkey foreign key (authority_id, client_id) references os.contact_authorities (id, relationship_id) on delete restrict)`,
        ACCEPTED,
      ],
      ["the partner relationship's authority, paired with the client relationship", row(K(7), S.clientOf.id), "23503 t1_5_by_authority_fkey"],
      ["the partner relationship's authority, paired with its own partner relationship: no client", row(K(7), S.partnerOf.id), "23503 t1_5_by_authority_client_fkey"],
      ["the client relationship's own authority", row(K(8), S.clientOf.id), ACCEPTED, 1],
    ];
    await actedOut(acts, async (owner) => {
      expect(await rowsOf(owner, BY_AUTHORITY, "true order by t.authority_id")).toEqual([{ authority_id: K(8), client_id: K(5) }]);
    });
    expect(await stands(BY_AUTHORITY)).toBe(false);
  });
}
