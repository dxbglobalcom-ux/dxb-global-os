import { expect } from "vitest";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { ACCEPTED, actedOut, byKeys, rowsOf, type Act } from "../fixtures/the-owners-acts.ts";
import { APR, FEB, JAN, MAR, channel, clientsRow, company, inserted, keysOf, party, relationship, theStore, use } from "../fixtures/the-shape.ts";

// Piece 17's SPEC §5 T1.8: the channel's uses — which company uses an account, for which of its clients or for its
// own work, as what, from when to when (§2 decision 12): one open use per channel, company and client-or-own, the
// company's own among them (`nulls not distinct`). The expected answers are written here by hand from the contract and
// settled at evidence/TRIAL-2.md; each accepted row is read back whole.

export function theUses(aCase: Step): void {
  aCase("T1.8 one payment account held by a party and used by two brands is one row of channels and two of channel_uses; a use for a client of another company refused (23503 channel_uses_client_fkey); serving a client and naming none, and the company's own naming one, refused (23514 channel_uses_client_check); a role outside the four, admin (23514 channel_uses_role_check), and a serves outside the two, partner (23514 channel_uses_serves_check), refused", LOOK_MS, async () => {
    const K = keysOf(8, 1);
    const S = theStore(K);
    const pay = channel(K(10), "web", "pay.t1-8-1.example", "payment", { party: K(7) });
    const byTheBrand = use(K(11), K(10), K(1), "own", null, "manager");
    const byAnother = use(K(12), K(10), K(6), "own", null, "reader");
    const acts: Act[] = [
      ...S.acts,
      ["set-up: another brand", inserted("companies", company(K(6), "brand")), ACCEPTED],
      ["set-up: the account's holder, a person", inserted("parties", party(K(7), "person", "A person")), ACCEPTED],
      ["one payment account held by the person", inserted("channels", pay), ACCEPTED],
      ["used by one brand", inserted("channel_uses", byTheBrand), ACCEPTED],
      ["used by another brand", inserted("channel_uses", byAnother), ACCEPTED],
      ["a use by the brand for the legal company's client", inserted("channel_uses", use(K(13), K(10), K(1), "client", K(5), "manager")), "23503 channel_uses_client_fkey"],
      ["serving a client and naming none", inserted("channel_uses", use(K(14), K(10), K(2), "client", null, "manager")), "23514 channel_uses_client_check"],
      ["the company's own, naming a client", inserted("channel_uses", use(K(15), K(10), K(2), "own", K(5), "manager")), "23514 channel_uses_client_check"],
      ["a role outside the four: admin", inserted("channel_uses", use(K(16), K(10), K(2), "own", null, "admin")), "23514 channel_uses_role_check"],
      ["a serves outside the two: partner", inserted("channel_uses", use(K(17), K(10), K(2), "partner", null, "manager")), "23514 channel_uses_serves_check"],
    ];
    await actedOut(acts, async (owner) => {
      expect(await rowsOf(owner, "os.channels", "t.platform = 'web' and t.platform_ref = $1", ["pay.t1-8-1.example"])).toEqual([pay]);
      expect(await rowsOf(owner, "os.channel_uses", "t.channel_id = $1 order by t.id", [K(10)])).toEqual([byTheBrand, byAnother]);
    });
  });

  aCase("T1.8 the company's own is one use at a time — the case that holds nulls not distinct: a second open use of the company's own refused, whatever its role (23505 channel_uses_one_open), and accepted once the first has ended — both read back", LOOK_MS, async () => {
    const K = keysOf(8, 2);
    const first = use(K(10), K(3), K(1), "own", null, "manager");
    const second = use(K(11), K(3), K(1), "own", null, "staff", APR);
    const acts: Act[] = [
      ["set-up: a brand", inserted("companies", company(K(1), "brand")), ACCEPTED],
      ["set-up: its site", inserted("channels", channel(K(3), "web", "site.t1-8-2.example", "site", { company: K(1) })), ACCEPTED],
      ["the brand's own use of its site", inserted("channel_uses", first), ACCEPTED],
      ["a second open use of the brand's own, as staff", inserted("channel_uses", use(K(11), K(3), K(1), "own", null, "staff", FEB)), "23505 channel_uses_one_open"],
      ["the first use ended", ["update os.channel_uses set ends_at = $2 where id = $1", [K(10), MAR]], ACCEPTED],
      ["the second, once the first has ended", inserted("channel_uses", second), ACCEPTED],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.channel_uses", [K(10), K(11)])).toEqual([{ ...first, ends_at: MAR }, second]);
    });
  });

  aCase("T1.8 several uses of one account in force at once: two clients of one company, each with a use of the same site, and the company's own beside them, accepted; a second open use for one of the clients refused (23505 channel_uses_one_open); every constraint asked and accepted — the three read back", LOOK_MS, async () => {
    const K = keysOf(8, 3);
    const forTheFirst = use(K(20), K(9), K(1), "client", K(4), "manager");
    const forTheSecond = use(K(21), K(9), K(1), "client", K(5), "manager");
    const itsOwn = use(K(22), K(9), K(1), "own", null, "owner");
    const acts: Act[] = [
      ["set-up: a legal company", inserted("companies", company(K(1), "legal", "EUR", "DE")), ACCEPTED],
      ["set-up: a client", inserted("parties", party(K(2), "person", "A client")), ACCEPTED],
      ["set-up: another client", inserted("parties", party(K(3), "organisation", "Another client")), ACCEPTED],
      ["set-up: the first client relationship", inserted("relationships", relationship(K(4), K(1), K(2), "client", K(4))), ACCEPTED],
      ["set-up: its clients row", inserted("clients", clientsRow(K(4), K(1), K(2))), ACCEPTED],
      ["set-up: the second client relationship", inserted("relationships", relationship(K(5), K(1), K(3), "client", K(5))), ACCEPTED],
      ["set-up: its clients row", inserted("clients", clientsRow(K(5), K(1), K(3))), ACCEPTED],
      ["set-up: the company's lead site", inserted("channels", channel(K(9), "web", "leads.t1-8-3.example", "site", { company: K(1) })), ACCEPTED],
      ["a use of the site for the first client", inserted("channel_uses", forTheFirst), ACCEPTED],
      ["a use of the site for the second client", inserted("channel_uses", forTheSecond), ACCEPTED],
      ["the company's own use beside them", inserted("channel_uses", itsOwn), ACCEPTED],
      ["a second open use for the first client", inserted("channel_uses", use(K(23), K(9), K(1), "client", K(4), "staff", FEB)), "23505 channel_uses_one_open"],
      ["every constraint asked", "set constraints all immediate", ACCEPTED],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.channel_uses", [K(20), K(21), K(22), K(23)])).toEqual([forTheFirst, forTheSecond, itsOwn]);
    });
  });

  aCase("T1.8 an end and a start: an end after its start accepted and read back; an end at its start or before it refused (23514 channel_uses_ends_check)", LOOK_MS, async () => {
    const K = keysOf(8, 4);
    const closed = use(K(10), K(3), K(1), "own", null, "manager", JAN, FEB);
    const acts: Act[] = [
      ["set-up: a brand", inserted("companies", company(K(1), "brand")), ACCEPTED],
      ["set-up: its site", inserted("channels", channel(K(3), "web", "site.t1-8-4.example", "site", { company: K(1) })), ACCEPTED],
      ["an end after its start", inserted("channel_uses", closed), ACCEPTED],
      ["an end at its start", inserted("channel_uses", use(K(11), K(3), K(1), "own", null, "manager", JAN, JAN)), "23514 channel_uses_ends_check"],
      ["an end before its start", inserted("channel_uses", use(K(12), K(3), K(1), "own", null, "manager", FEB, JAN)), "23514 channel_uses_ends_check"],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.channel_uses", [K(10), K(11), K(12)])).toEqual([closed]);
    });
  });

  aCase("T1.8 an infinite instant refused (23514 channel_uses_finite_check), and no spelling of it — infinity, +infinity, INFINITY, ' infinity ', a start of -infinity or of infinity — turns uses of one identity into uses in force for ever: none of them stands; beside one open use, one more ending at infinity is refused, and the open one alone stands", LOOK_MS, async () => {
    const K = keysOf(8, 5);
    const open = use(K(20), K(3), K(1), "own", null, "manager");
    const ofTheBrand = (n: number, starts: string, ends: string | null) => inserted("channel_uses", use(K(n), K(3), K(1), "own", null, "manager", starts, ends));
    const acts: Act[] = [
      ["set-up: a brand", inserted("companies", company(K(1), "brand")), ACCEPTED],
      ["set-up: its site", inserted("channels", channel(K(3), "web", "site.t1-8-5.example", "site", { company: K(1) })), ACCEPTED],
      ["a use ending at infinity", ofTheBrand(10, JAN, "infinity"), "23514 channel_uses_finite_check"],
      ["a second use of the same identity ending at infinity", ofTheBrand(11, FEB, "infinity"), "23514 channel_uses_finite_check"],
      ["…at +infinity", ofTheBrand(12, FEB, "+infinity"), "23514 channel_uses_finite_check"],
      ["…at INFINITY", ofTheBrand(13, FEB, "INFINITY"), "23514 channel_uses_finite_check"],
      ["…at ' infinity '", ofTheBrand(14, FEB, " infinity "), "23514 channel_uses_finite_check"],
      ["a start of -infinity", ofTheBrand(15, "-infinity", null), "23514 channel_uses_finite_check"],
      ["a start of infinity", ofTheBrand(16, "infinity", null), "23514 channel_uses_finite_check"],
    ];
    const beside: Act[] = [
      ["one open use", inserted("channel_uses", open), ACCEPTED],
      ["beside it, one more ending at infinity", ofTheBrand(21, FEB, "infinity"), "23514 channel_uses_finite_check"],
      ["beside it, one more ending at +infinity", ofTheBrand(22, MAR, "+infinity"), "23514 channel_uses_finite_check"],
    ];
    const theirs = "t.channel_id = $1 and t.company_id = $2 order by t.id";
    await actedOut(acts, async (owner) => {
      expect(await rowsOf(owner, "os.channel_uses", theirs, [K(3), K(1)])).toEqual([]);
    });
    await actedOut([...acts.slice(0, 2), ...beside], async (owner) => {
      expect(await rowsOf(owner, "os.channel_uses", theirs, [K(3), K(1)])).toEqual([open]);
    });
  });
}
