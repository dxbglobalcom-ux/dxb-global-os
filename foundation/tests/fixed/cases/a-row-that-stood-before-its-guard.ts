import { expect } from "vitest";
import { valueOf } from "../../chain/fixtures/looking.ts";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { byKeys } from "../../shape/fixtures/the-owners-acts.ts";
import { channel, company, inserted } from "../../shape/fixtures/the-shape.ts";
import { ACCEPTED, THE_GUARD, actedOut, keysOf, type Act } from "../fixtures/the-guards-road.ts";

// Piece 19's SPEC §5 T1.9 — a row that stood before its guard (§2 decision 5: the guard judges a change, never a row
// that stood before its trigger did; §7). It takes the place of a proof over a root of the chain at an earlier file:
// making a trigger touches no row, so "the rows are kept" could not have failed. Inside a transaction of the owner's
// that is rolled back: the trigger switched off, a use written with its end a year ahead — which the guard would have
// refused — the trigger switched on again, always. The row stands as it was written; what does not change its end is
// taken, its end written again as it stands too; its end can no longer be given another value, nor cleared. After the
// rollback the trigger reads as 0014 left it, enabled A.

/** The enabled letter of channel_uses_fixed, as the catalogue holds it. */
const THE_LETTER = "select t.tgenabled::pg_catalog.text from pg_catalog.pg_trigger t where t.tgrelid = 'os.channel_uses'::pg_catalog.regclass and t.tgname = 'channel_uses_fixed'";

export function aRowThatStoodBeforeItsGuard(aCase: Step): void {
  aCase("T1.9 a row that stood before its guard — in a transaction rolled back: channel_uses_fixed switched off; a brand's own use of its site written with its end a year ahead, taken; the trigger switched on, always; the use read back as it was written, its end a year ahead; its role written as itself and its end written again as it stands, each taken — the guard judges a change, never the end that stood before it; its end given another value, a month nearer, refused 23001 (written once), and cleared, refused 23001; read back as written; after the rollback the trigger reads enabled A again", LOOK_MS, async () => {
    const K = keysOf(9, 1);
    const acts: Act[] = [
      ["set-up: a brand", inserted("companies", company(K(1), "brand")), ACCEPTED],
      ["set-up: its site", inserted("channels", channel(K(2), "web", "site.t9-1.example", "site", { company: K(1) })), ACCEPTED],
      ["the trigger switched off", "alter table os.channel_uses disable trigger channel_uses_fixed", ACCEPTED],
      [
        "the brand's own use of its site written with its end a year ahead",
        ["insert into os.channel_uses (id, channel_id, company_id, serves, client_id, role, starts_at, ends_at) values ($1, $2, $3, 'own', null, 'manager', '2026-01-01T00:00:00+00:00', pg_catalog.now() + interval '1 year')", [K(3), K(2), K(1)]],
        ACCEPTED,
        1,
      ],
      ["the trigger switched on again, always", "alter table os.channel_uses enable always trigger channel_uses_fixed", ACCEPTED],
      ["its role written as itself", ["update os.channel_uses set role = role where id = $1", [K(3)]], ACCEPTED],
      ["its end written again as it stands", ["update os.channel_uses set ends_at = ends_at where id = $1", [K(3)]], ACCEPTED],
      ["its end given another value, a month nearer", ["update os.channel_uses set ends_at = ends_at - interval '1 month' where id = $1", [K(3)]], THE_GUARD.writtenOnce("channel_uses")],
      ["its end cleared", ["update os.channel_uses set ends_at = null where id = $1", [K(3)]], THE_GUARD.writtenOnce("channel_uses")],
    ];
    await actedOut(acts, async (owner) => {
      expect(await byKeys(owner, "os.channel_uses", [K(3)])).toEqual([
        { id: K(3), channel_id: K(2), company_id: K(1), serves: "own", client_id: null, role: "manager", starts_at: "2026-01-01T00:00:00+00:00", ends_at: expect.any(String) },
      ]);
      expect(await valueOf(owner, "select t.ends_at = pg_catalog.now() + interval '1 year' from os.channel_uses t where t.id = $1", [K(3)]), "its end a year after the transaction's start").toBe(true);
      expect(await valueOf(owner, THE_LETTER), "switched on, always").toBe("A");
    });
    expect(await onTheInstance((installer) => valueOf(installer, THE_LETTER)), "after the rollback").toBe("A");
  });
}
