import { expect } from "vitest";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { ACCEPTED, actedOut, byKeys, rowsOf, stands, type Act } from "../fixtures/the-owners-acts.ts";
import { APR, FEB, JAN, MAR, authority, channel, clientsRow, company, contact, inserted, keysOf, party, relationship, theStore, use } from "../fixtures/the-shape.ts";

// Piece 17's SPEC §5 T1.11, the rows' identity and ends (§2 decisions 8 and 12): what the database does not hold yet,
// held as it is — each case named OPEN until piece 19's one mechanism, the piece that brings "enforced for everyone,
// the owner included", which also holds named columns fixed and an end set once: a use's channel, company, serves
// and client, an authority's contact, and the end of each. An end written ahead also opens an overlap, which is
// stage 2's ending door's. Each is the owner's act in a transaction rolled back: nothing of it stays. When piece 19
// lands, each case is turned, by its contract, into the refusal it then owes.

const BY_USE = "os.t1_11_by_use";

export function whatStaysOpenUntilPiece19(aCase: Step): void {
  aCase(`T1.11 OPEN until piece 19's one mechanism (a use's client never changes, §2 decision 12): a use's client changed after it is written — a legal company with two clients and a site; the use for the first client, and a record on a table of the case's own that stored the use's company and key under the key onto os.channel_uses (company_id, id); the use's client_id changed to the second client: accepted, every constraint asked and accepted, the record still under its key — and the use it names now reads the second client; the table does not stand after`, LOOK_MS, async () => {
    const K = keysOf(11, 8);
    const theUse = use(K(7), K(6), K(1), "client", K(4), "manager");
    const acts: Act[] = [
      ["set-up: a legal company", inserted("companies", company(K(1), "legal", "EUR", "DE")), ACCEPTED],
      ["set-up: a client", inserted("parties", party(K(2), "person", "A client")), ACCEPTED],
      ["set-up: another client", inserted("parties", party(K(3), "organisation", "Another client")), ACCEPTED],
      ["set-up: the first client relationship", inserted("relationships", relationship(K(4), K(1), K(2), "client", K(4))), ACCEPTED],
      ["set-up: its clients row", inserted("clients", clientsRow(K(4), K(1), K(2))), ACCEPTED],
      ["set-up: the second client relationship", inserted("relationships", relationship(K(5), K(1), K(3), "client", K(5))), ACCEPTED],
      ["set-up: its clients row", inserted("clients", clientsRow(K(5), K(1), K(3))), ACCEPTED],
      ["set-up: the company's site", inserted("channels", channel(K(6), "web", "site.t1-11-8.example", "site", { company: K(1) })), ACCEPTED],
      ["set-up: the use of the site for the first client", inserted("channel_uses", theUse), ACCEPTED],
      [
        `set-up: the table ${BY_USE}`,
        `create table ${BY_USE} (company_id uuid not null, use_id uuid not null,
          constraint t1_11_by_use_company_fkey foreign key (company_id) references os.companies (id),
          constraint t1_11_by_use_fkey foreign key (company_id, use_id) references os.channel_uses (company_id, id))`,
        ACCEPTED,
      ],
      ["set-up: a record of the use, by its company and key", [`insert into ${BY_USE} (company_id, use_id) values ($1, $2)`, [K(1), K(7)]], ACCEPTED, 1],
      ["the use's client changed to the second client", ["update os.channel_uses set client_id = $2 where id = $1", [K(7), K(5)]], ACCEPTED],
      ["every constraint asked", "set constraints all immediate", ACCEPTED],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.channel_uses", [K(7)])).toEqual([{ ...theUse, client_id: K(5) }]);
      const theRecord = `select r.company_id, r.use_id, u.client_id from ${BY_USE} r join os.channel_uses u on u.company_id = r.company_id and u.id = r.use_id`;
      expect((await owner.query(theRecord)).rows).toEqual([{ company_id: K(1), use_id: K(7), client_id: K(5) }]);
    });
    expect(await stands(BY_USE)).toBe(false);
  });

  aCase("T1.11 OPEN until piece 19's one mechanism (an authority's contact — the one who speaks — never changes): an authority's contact changed after it is written — the store's two contacts; the first one's authority for the store's client relationship; its contact_id changed to the second contact: accepted, every constraint asked and accepted, read back with the second", LOOK_MS, async () => {
    const K = keysOf(11, 9);
    const S = theStore(K);
    const theAuthority = authority(K(8), K(6), K(5), K(3));
    const acts: Act[] = [
      ...S.acts,
      ["set-up: the store's first contact", inserted("contacts", contact(K(6), K(3), "Ali", "ali@t1-11-9.example")), ACCEPTED],
      ["set-up: its second contact", inserted("contacts", contact(K(7), K(3), "Veli", "veli@t1-11-9.example")), ACCEPTED],
      ["set-up: the first contact's authority for the client relationship", inserted("contact_authorities", theAuthority), ACCEPTED],
      ["the authority's contact changed to the second", ["update os.contact_authorities set contact_id = $2 where id = $1", [K(8), K(7)]], ACCEPTED],
      ["every constraint asked", "set constraints all immediate", ACCEPTED],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.contact_authorities", [K(8)])).toEqual([{ ...theAuthority, contact_id: K(7) }]);
    });
  });

  aCase("T1.11 OPEN until piece 19's one mechanism (an end is written once, when it takes effect — never ahead, §2 decision 8) and stage 2's ending door (one identity's rows do not overlap): an end written a year ahead — the brand's own use of its site from January given an end a year after now: accepted; that use is then in force now, and a second open use of the same identity is accepted beside it — two uses of one identity in force now, read back", LOOK_MS, async () => {
    const K = keysOf(11, 10);
    const fromJanuary = use(K(10), K(3), K(1), "own", null, "manager", JAN);
    const fromFebruary = use(K(11), K(3), K(1), "own", null, "staff", FEB);
    const acts: Act[] = [
      ["set-up: a brand", inserted("companies", company(K(1), "brand")), ACCEPTED],
      ["set-up: its site", inserted("channels", channel(K(3), "web", "site.t1-11-10.example", "site", { company: K(1) })), ACCEPTED],
      ["the brand's own use of its site, from January", inserted("channel_uses", fromJanuary), ACCEPTED],
      ["its end written a year after now", ["update os.channel_uses set ends_at = pg_catalog.now() + interval '1 year' where id = $1", [K(10)]], ACCEPTED],
      ["a second open use of the same identity, from February", inserted("channel_uses", fromFebruary), ACCEPTED],
    ];
    await actedOut(acts, async (owner) => {
      const inForceNow = "t.channel_id = $1 and t.company_id = $2 and t.client_id is null and t.starts_at <= pg_catalog.now() and (t.ends_at is null or pg_catalog.now() < t.ends_at) order by t.id";
      const now = await rowsOf(owner, "os.channel_uses", inForceNow, [K(3), K(1)]);
      expect(now.map((row) => row.id)).toEqual([K(10), K(11)]);
      expect(now[1]).toEqual(fromFebruary);
      expect((await owner.query("select u.ends_at = pg_catalog.now() + interval '1 year' as a_year_ahead from os.channel_uses u where u.id = $1", [K(10)])).rows).toEqual([{ a_year_ahead: true }]);
    });
  });

  aCase("T1.11 OPEN until piece 19's one mechanism (an end is set once): a written end changed, and cleared again — the brand's own use of its site from January to March, its end moved to April, accepted, then cleared, accepted; an authority ended in March, its end cleared, accepted — the use and the authority each read back open again", LOOK_MS, async () => {
    const K = keysOf(11, 11);
    const S = theStore(K);
    const closedUse = use(K(10), K(8), K(1), "own", null, "manager", JAN, MAR);
    const endedAuthority = authority(K(11), K(6), K(5), K(3), JAN, MAR);
    const acts: Act[] = [
      ...S.acts,
      ["set-up: the store's contact", inserted("contacts", contact(K(6), K(3), "Ali", null)), ACCEPTED],
      ["set-up: the brand's site", inserted("channels", channel(K(8), "web", "site.t1-11-11.example", "site", { company: K(1) })), ACCEPTED],
      ["the brand's own use of its site, January to March", inserted("channel_uses", closedUse), ACCEPTED],
      ["its end moved to April", ["update os.channel_uses set ends_at = $2 where id = $1", [K(10), APR]], ACCEPTED],
      ["its end cleared", ["update os.channel_uses set ends_at = null where id = $1", [K(10)]], ACCEPTED],
      ["the contact's authority for the client relationship, January to March", inserted("contact_authorities", endedAuthority), ACCEPTED],
      ["its end cleared", ["update os.contact_authorities set ends_at = null where id = $1", [K(11)]], ACCEPTED],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.channel_uses", [K(10)])).toEqual([{ ...closedUse, ends_at: null }]);
      expect(await byKeys(owner, "os.contact_authorities", [K(11)])).toEqual([{ ...endedAuthority, ends_at: null }]);
    });
  });
}
