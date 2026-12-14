import { expect } from "vitest";
import { ACCEPTED, THE_GUARD, actedOut, type Act } from "../../fixed/fixtures/the-guards-road.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { byKeys, rowsOf, stands } from "../fixtures/the-owners-acts.ts";
import { APR, FEB, JAN, MAR, authority, channel, clientsRow, company, contact, inserted, keysOf, party, relationship, theStore, use } from "../fixtures/the-shape.ts";

// Piece 17's SPEC §5 T1.11, the rows' identity and ends (§2 decisions 8 and 12): what piece 17 held OPEN until piece
// 19's one mechanism, turned by piece 19 (its SPEC §5, "The turned cases"): os.fn_fixed(), hung on os.channel_uses and
// os.contact_authorities by db/schema/0014-what-stands-fixed.sql, holds a use's client and an authority's contact fixed
// once written, and an end written once, never ahead. Each refusal is said with its SQLSTATE and the guard's own words
// — the guard, the column, the table (piece 19 §2 decision 22) — through the guards' road (fixed/fixtures). What stays
// stage 2's ending door's — one identity's rows that overlap in time — is held beside it as it is, named for it. Each
// is the owner's act in a transaction rolled back: nothing of it stays. The table a case makes is keyed onto
// os.channel_uses ON DELETE RESTRICT, as every key onto a guarded table is from piece 19 on (its SPEC §2 decision 7).

const BY_USE = "os.t1_11_by_use";

export function heldSincePiece19(aCase: Step): void {
  aCase(`T1.11 held since piece 19 (a use's client never changes, §2 decision 12): a use's client changed after it is written — a legal company with two clients and a site; the use for the first client, and a record on a table of the case's own that stored the use's company and key under the key onto os.channel_uses (company_id, id); the use's client_id changed to the second client: refused, 23001, os.fn_fixed naming client_id of os.channel_uses; every constraint asked and accepted — the use it names still reads the first client; the table does not stand after`, LOOK_MS, async () => {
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
          constraint t1_11_by_use_fkey foreign key (company_id, use_id) references os.channel_uses (company_id, id) on delete restrict)`,
        ACCEPTED,
      ],
      ["set-up: a record of the use, by its company and key", [`insert into ${BY_USE} (company_id, use_id) values ($1, $2)`, [K(1), K(7)]], ACCEPTED, 1],
      ["the use's client changed to the second client", ["update os.channel_uses set client_id = $2 where id = $1", [K(7), K(5)]], THE_GUARD.fixed("channel_uses", "client_id")],
      ["every constraint asked", "set constraints all immediate", ACCEPTED],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.channel_uses", [K(7)])).toEqual([theUse]);
      const theRecord = `select r.company_id, r.use_id, u.client_id from ${BY_USE} r join os.channel_uses u on u.company_id = r.company_id and u.id = r.use_id`;
      expect((await owner.query(theRecord)).rows).toEqual([{ company_id: K(1), use_id: K(7), client_id: K(4) }]);
    });
    expect(await stands(BY_USE)).toBe(false);
  });

  aCase("T1.11 held since piece 19 (an authority's contact — the one who speaks — never changes): an authority's contact changed after it is written — the store's two contacts; the first one's authority for the store's client relationship; its contact_id changed to the second contact: refused, 23001, os.fn_fixed naming contact_id of os.contact_authorities; every constraint asked and accepted — read back with the first", LOOK_MS, async () => {
    const K = keysOf(11, 9);
    const S = theStore(K);
    const theAuthority = authority(K(8), K(6), K(5), K(3));
    const acts: Act[] = [
      ...S.acts,
      ["set-up: the store's first contact", inserted("contacts", contact(K(6), K(3), "Ali", "ali@t1-11-9.example")), ACCEPTED],
      ["set-up: its second contact", inserted("contacts", contact(K(7), K(3), "Veli", "veli@t1-11-9.example")), ACCEPTED],
      ["set-up: the first contact's authority for the client relationship", inserted("contact_authorities", theAuthority), ACCEPTED],
      ["the authority's contact changed to the second", ["update os.contact_authorities set contact_id = $2 where id = $1", [K(8), K(7)]], THE_GUARD.fixed("contact_authorities", "contact_id")],
      ["every constraint asked", "set constraints all immediate", ACCEPTED],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.contact_authorities", [K(8)])).toEqual([theAuthority]);
    });
  });

  aCase("T1.11 held since piece 19 (an end is written once, when it takes effect — never ahead, §2 decision 8), and what stays stage 2's ending door's (one identity's rows do not overlap): the brand's own use of its site from January given an end a year after now: refused, 23001, os.fn_fixed naming the end ends_at of os.channel_uses, never ahead — the use stays open, and a second open use of the same identity beside it is refused at channel_uses_one_open (23505): two uses of one identity in force now can no longer be written; stage 2's half, held as it is: the first use's end written as now reads — accepted — and the second, from February, then accepted: two rows of one identity whose times overlap from February until now, read back", LOOK_MS, async () => {
    const K = keysOf(11, 10);
    const fromJanuary = use(K(10), K(3), K(1), "own", null, "manager", JAN);
    const fromFebruary = use(K(11), K(3), K(1), "own", null, "staff", FEB);
    const acts: Act[] = [
      ["set-up: a brand", inserted("companies", company(K(1), "brand")), ACCEPTED],
      ["set-up: its site", inserted("channels", channel(K(3), "web", "site.t1-11-10.example", "site", { company: K(1) })), ACCEPTED],
      ["the brand's own use of its site, from January", inserted("channel_uses", fromJanuary), ACCEPTED],
      ["its end written a year after now", ["update os.channel_uses set ends_at = pg_catalog.now() + interval '1 year' where id = $1", [K(10)]], THE_GUARD.neverAhead("channel_uses")],
      ["a second open use of the same identity, from February, beside the first still open", inserted("channel_uses", fromFebruary), "23505 channel_uses_one_open"],
      ["stage 2's: the first use's end written as now reads", ["update os.channel_uses set ends_at = pg_catalog.now() where id = $1", [K(10)]], ACCEPTED],
      ["stage 2's: the second use, from February, opened after it", inserted("channel_uses", fromFebruary), ACCEPTED],
    ];
    await actedOut(acts, async (owner) => {
      const ofTheIdentity = "t.channel_id = $1 and t.company_id = $2 and t.client_id is null order by t.id";
      const rows = await rowsOf(owner, "os.channel_uses", ofTheIdentity, [K(3), K(1)]);
      expect(rows.map((row) => row.id)).toEqual([K(10), K(11)]);
      expect(rows[1]).toEqual(fromFebruary);
      const overlap = "select u.ends_at = pg_catalog.now() as ended_now, f.starts_at < u.ends_at as overlapping from os.channel_uses u, os.channel_uses f where u.id = $1 and f.id = $2";
      expect((await owner.query(overlap, [K(10), K(11)])).rows).toEqual([{ ended_now: true, overlapping: true }]);
    });
  });

  aCase("T1.11 held since piece 19 (an end is set once): a written end changed, and cleared — the brand's own use of its site from January to March, its end moved to April: refused, 23001, os.fn_fixed naming the end ends_at of os.channel_uses, written once; then cleared: refused the same; an authority ended in March, its end cleared: refused, 23001, the end ends_at of os.contact_authorities written once — the use and the authority each read back ended in March", LOOK_MS, async () => {
    const K = keysOf(11, 11);
    const S = theStore(K);
    const closedUse = use(K(10), K(8), K(1), "own", null, "manager", JAN, MAR);
    const endedAuthority = authority(K(11), K(6), K(5), K(3), JAN, MAR);
    const acts: Act[] = [
      ...S.acts,
      ["set-up: the store's contact", inserted("contacts", contact(K(6), K(3), "Ali", null)), ACCEPTED],
      ["set-up: the brand's site", inserted("channels", channel(K(8), "web", "site.t1-11-11.example", "site", { company: K(1) })), ACCEPTED],
      ["the brand's own use of its site, January to March", inserted("channel_uses", closedUse), ACCEPTED],
      ["its end moved to April", ["update os.channel_uses set ends_at = $2 where id = $1", [K(10), APR]], THE_GUARD.writtenOnce("channel_uses")],
      ["its end cleared", ["update os.channel_uses set ends_at = null where id = $1", [K(10)]], THE_GUARD.writtenOnce("channel_uses")],
      ["the contact's authority for the client relationship, January to March", inserted("contact_authorities", endedAuthority), ACCEPTED],
      ["its end cleared", ["update os.contact_authorities set ends_at = null where id = $1", [K(11)]], THE_GUARD.writtenOnce("contact_authorities")],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.channel_uses", [K(10)])).toEqual([closedUse]);
      expect(await byKeys(owner, "os.contact_authorities", [K(11)])).toEqual([endedAuthority]);
    });
  });
}
