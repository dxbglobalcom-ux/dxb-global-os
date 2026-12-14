import type { Client } from "pg";
import { expect } from "vitest";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { byKeys } from "../../shape/fixtures/the-owners-acts.ts";
import { APR, FEB, JAN, MAR, authority, channel, company, contact, inserted, party, relationship, use } from "../../shape/fixtures/the-shape.ts";
import { ACCEPTED, THE_GUARD, actedOut, changed, keysOf, type Act, type Row } from "../fixtures/the-guards-road.ts";

// Piece 19's SPEC §5 T1.3 — an end is written once and never ahead (§2 decision 8), on each of the three tables that
// have one: os.relationships, os.contact_authorities and os.channel_uses, whose triggers name `end=ends_at`. Empty → a
// moment not later than the server's clock at that statement, then never changed and never cleared; a row is not born
// with an end ahead, and may be born with an end past. An end written in the past is taken: "when it takes effect" is
// held on one side only, and the other side is stage 2's ending door's (decision 8). Each refusal is os.fn_fixed's,
// 23001, in its own words; every row is the case's own, and each table's case is the owner's acts in a transaction
// rolled back: nothing of it stays.

/** MAR (shape/fixtures/the-shape.ts), the same instant written under another offset. */
const MAR_AT_PLUS_TWO = "2026-03-01T02:00:00+02:00";

/** The tables that have an end. */
type WithAnEnd = "relationships" | "contact_authorities" | "channel_uses";

/**
 * What T1.3 writes on one table — every row under the case's keys, each with every column, its end empty but where it
 * says: the rows it stands on; three rows open from January and a row born closed, January to March, each the only
 * row of its kind, its contact or its account — so that each end is written on a row of its own, and the closed row's
 * end cleared is the guard's to refuse, not the index that holds one row open at a time; and the row born with its
 * end a year ahead, which the guard refuses.
 */
type TheEnds = { table: WithAnEnd; setUp: readonly Act[]; open: readonly [atTheClock: Row, atNow: Row, inThePast: Row]; closed: Row; bornAhead: Row };

/** The insert of `row` with its end a year after the transaction's start, said by the server's clock. */
function bornWithItsEndAYearAhead(table: WithAnEnd, row: Row): readonly [string, readonly unknown[]] {
  const columns = Object.keys(row).filter((column) => column !== "ends_at");
  const values = columns.map((column) => row[column]);
  return [`insert into os.${table} (${columns.join(", ")}, ends_at) values (${columns.map((_, at) => `$${at + 1}`).join(", ")}, pg_catalog.now() + interval '1 year')`, values];
}

function theActsOn({ table, setUp, open: [atTheClock, atNow, inThePast], closed, bornAhead }: TheEnds): Act[] {
  const itsEnd = (to: string): string => `update os.${table} set ends_at = ${to} where id = $1`;
  return [
    ...setUp,
    ["set-up: an open row from January", inserted(table, atTheClock), ACCEPTED],
    ["set-up: a second open row from January", inserted(table, atNow), ACCEPTED],
    ["set-up: a third open row from January", inserted(table, inThePast), ACCEPTED],
    ["a row born with its end a year ahead", bornWithItsEndAYearAhead(table, bornAhead), THE_GUARD.neverAhead(table)],
    ["a row born with its end past — January to March", inserted(table, closed), ACCEPTED],
    ["its end changed — to April", [itsEnd("$2"), [closed.id, APR]], THE_GUARD.writtenOnce(table)],
    ["its end cleared", [itsEnd("null"), [closed.id]], THE_GUARD.writtenOnce(table)],
    ["its end written again as it stands", changed(table, itsEnd("$2"), [closed.id, MAR], closed), ACCEPTED],
    ["its end written again, the same instant at +02:00", changed(table, itsEnd("$2"), [closed.id, MAR_AT_PLUS_TWO], closed), ACCEPTED],
    ["the first open row's end written a second ahead of the server's clock", [itsEnd("pg_catalog.clock_timestamp() + interval '1 second'"), [atTheClock.id]], THE_GUARD.neverAhead(table)],
    ["its end written a year ahead", [itsEnd("pg_catalog.now() + interval '1 year'"), [atTheClock.id]], THE_GUARD.neverAhead(table)],
    ["its end written as the server's clock reads", [itsEnd("pg_catalog.clock_timestamp()"), [atTheClock.id]], ACCEPTED],
    ["the second open row's end written as now()", [itsEnd("pg_catalog.now()"), [atNow.id]], ACCEPTED],
    ["the third open row's end written in the past — February, after its start: stage 2's ending door's to judge", changed(table, itsEnd("$2"), [inThePast.id, FEB], { ...inThePast, ends_at: FEB }), ACCEPTED],
  ];
}

/** Each row as the acts must leave it: the two ends written at the clock and at now() read by the server against its own clock, every other column whole; the row born ahead nowhere. */
async function asTheActsLeftThem(owner: Client, { table, open, closed, bornAhead }: TheEnds): Promise<void> {
  const [atTheClock, atNow, inThePast] = open;
  // Read in the order of their keys, which is the order the case gave them: 10 to 13; the row born ahead, 14, is not there.
  expect(await byKeys(owner, `os.${table}`, [atTheClock, atNow, inThePast, closed, bornAhead].map((row) => String(row.id)))).toEqual([
    { ...atTheClock, ends_at: expect.any(String) },
    { ...atNow, ends_at: expect.any(String) },
    { ...inThePast, ends_at: FEB },
    closed,
  ]);
  const ends = await owner.query(
    `select (select t.ends_at > pg_catalog.now() and t.ends_at <= pg_catalog.clock_timestamp() from os.${table} t where t.id = $1) as at_the_clock,
            (select t.ends_at = pg_catalog.now() from os.${table} t where t.id = $2) as at_now`,
    [atTheClock.id, atNow.id],
  );
  expect(ends.rows, "the first end after the transaction's start and not after the server's clock; the second its start").toEqual([{ at_the_clock: true, at_now: true }]);
}

/** The name of the case on `table`. */
const theCasesName = (table: WithAnEnd): string =>
  `T1.3 an end, on os.${table} — written once, never ahead (decision 8): a row born with its end a year ahead, refused 23001 (never ahead); a row born with its end past, January to March, accepted — its end then changed to April, refused, and cleared, refused (23001, written once) — and written again as it stands and as the same instant at +02:00, accepted; an open row's end written a second ahead of the server's clock and a year ahead, refused (never ahead), then as the server's clock reads, accepted; another's as now(), accepted; a third's in the past, February, accepted — stage 2's ending door's to judge; every row read back, the two clock ends read by the server against its own clock`;

function onEach(aCase: Step, ends: TheEnds): void {
  aCase(theCasesName(ends.table), LOOK_MS, async () => {
    await actedOut(theActsOn(ends), (owner) => asTheActsLeftThem(owner, ends));
  });
}

export function anEnd(aCase: Step): void {
  const R = keysOf(3, 1);
  onEach(aCase, {
    table: "relationships",
    setUp: [
      ["set-up: a brand", inserted("companies", company(R(1), "brand")), ACCEPTED],
      ["set-up: a store", inserted("parties", party(R(2), "organisation", "A store")), ACCEPTED],
    ],
    open: [relationship(R(10), R(1), R(2), "partner", null), relationship(R(11), R(1), R(2), "supplier", null), relationship(R(12), R(1), R(2), "provider", null)],
    closed: relationship(R(13), R(1), R(2), "expert", null, JAN, MAR),
    bornAhead: relationship(R(14), R(1), R(2), "adviser", null),
  });

  const A = keysOf(3, 2);
  onEach(aCase, {
    table: "contact_authorities",
    setUp: [
      ["set-up: a brand", inserted("companies", company(A(1), "brand")), ACCEPTED],
      ["set-up: a store", inserted("parties", party(A(2), "organisation", "A store")), ACCEPTED],
      ["set-up: the store, a partner of the brand", inserted("relationships", relationship(A(3), A(1), A(2), "partner", null)), ACCEPTED],
      ["set-up: the store's first contact", inserted("contacts", contact(A(4), A(2), "Ali", null)), ACCEPTED],
      ["set-up: its second contact", inserted("contacts", contact(A(5), A(2), "Veli", null)), ACCEPTED],
      ["set-up: its third contact", inserted("contacts", contact(A(6), A(2), "Can", null)), ACCEPTED],
      ["set-up: its fourth contact", inserted("contacts", contact(A(7), A(2), "Ece", null)), ACCEPTED],
    ],
    open: [authority(A(10), A(4), A(3), A(2)), authority(A(11), A(5), A(3), A(2)), authority(A(12), A(6), A(3), A(2))],
    closed: authority(A(13), A(7), A(3), A(2), JAN, MAR),
    bornAhead: authority(A(14), A(5), A(3), A(2)),
  });

  const U = keysOf(3, 3);
  const site = (key: string, nth: number) => inserted("channels", channel(key, "web", `site.t3-3-${nth}.example`, "site", { company: U(1) }));
  onEach(aCase, {
    table: "channel_uses",
    setUp: [
      ["set-up: a brand", inserted("companies", company(U(1), "brand")), ACCEPTED],
      ["set-up: its first site", site(U(2), 1), ACCEPTED],
      ["set-up: its second site", site(U(3), 2), ACCEPTED],
      ["set-up: its third site", site(U(4), 3), ACCEPTED],
      ["set-up: its fourth site", site(U(5), 4), ACCEPTED],
    ],
    open: [use(U(10), U(2), U(1), "own", null, "manager"), use(U(11), U(3), U(1), "own", null, "manager"), use(U(12), U(4), U(1), "own", null, "manager")],
    closed: use(U(13), U(5), U(1), "own", null, "staff", JAN, MAR),
    bornAhead: use(U(14), U(3), U(1), "own", null, "staff"),
  });
}
