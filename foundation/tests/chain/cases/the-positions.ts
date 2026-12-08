import { describe, expect, it } from "vitest";
import { ChainRefused, applyChain } from "@dxb-foundation/chain";
import { PEOPLE, PLACES, VISITS, chainOf, type FixtureFile } from "../fixtures/chain-files.ts";
import { chainRoot } from "../fixtures/chain-on-disk.ts";
import { standingIn, standingOf, valueOf } from "../fixtures/looking.ts";
import { refusalOf } from "../fixtures/refusal.ts";
import { CASE_MS, inAThrowawayDatabase, type Throwaway } from "../fixtures/throwaway-database.ts";

// Piece 14's SPEC §6.3 item 1 (Sol A9): the ledger's positions are whole. Row 0 is the ledger's own; this runner writes
// each file's row at the next position under its lock, so the rows of kind `schema` stand at 1…n. A ledger whose
// positions are not 0…n without a gap is one this runner did not write: ledger-unknown, said when the ledger is read —
// before the comparison, before any row is tried — and nothing is written. Piece 3's §12a said a hand-made gap is
// answered ledger-moved; that held only where the next row met one in its way, and the third and fourth cases below
// have none. A duplicate position cannot stand: position is the primary key, and a ledger without it is unknown
// already (cases/bootstrap.ts).

/** The ledger's positions, ascending, as one text. */
const POSITIONS = "select pg_catalog.string_agg(position::text, ' ' order by position) from os_chain.ledger";

/** The test's own hand moves the row at `from` to `to`, where no row stands. */
const moveTheRow = (db: Throwaway, from: number, to: number) => db.client.query("update os_chain.ledger set position = $2 where position = $1", [from, to]);

type Gap = {
  what: string;
  /** The chain a first run applies, green. */
  applied: FixtureFile[];
  /** The rows moved by hand afterwards, in this order. */
  moves: [from: number, to: number][];
  /** The ledger's positions the moves leave, spelled. */
  positions: string;
  /** What the next run's chain holds beyond the files applied, each with the table its text makes. */
  pending: { file: FixtureFile; makes: string }[];
};

const GAPS: Gap[] = [
  {
    what: "positions 0 1 3 — the second file's row moved from 2 to 3 — and no file pending",
    applied: [PEOPLE, PLACES],
    moves: [[2, 3]],
    positions: "0 1 3",
    pending: [],
  },
  {
    what: "positions 0 1 3 and a third file pending, whose row the next position would meet",
    applied: [PEOPLE, PLACES],
    moves: [[2, 3]],
    positions: "0 1 3",
    pending: [{ file: VISITS, makes: "public.visits" }],
  },
  {
    // Sol's probe, on a real ledger: one file at position 8. The next row would go to 2, where nothing stands.
    what: "positions 0 8 — the one file's row moved from 1 to 8 — and a second file pending, which no row stands in the way of",
    applied: [PEOPLE],
    moves: [[1, 8]],
    positions: "0 8",
    pending: [{ file: PLACES, makes: "public.places" }],
  },
  {
    what: "positions 0 2 3 — no row at 1 — and no file pending",
    applied: [PEOPLE, PLACES],
    moves: [
      [2, 3],
      [1, 2],
    ],
    positions: "0 2 3",
    pending: [],
  },
];

export function thePositions(): void {
  describe("the ledger's positions are whole — piece 14's SPEC §6.3 item 1", { timeout: CASE_MS }, () => {
    it.each(GAPS)("$what: ledger-unknown, and nothing is written", async ({ applied, moves, positions, pending }) => {
      await inAThrowawayDatabase(async (db) => {
        const files = chainOf(...applied, ...pending.map(({ file }) => file));
        expect(await applyChain({ target: db.target, root: chainRoot(chainOf(...applied)) })).toMatchObject({ state: "applied", standing: applied.length });
        for (const [from, to] of moves) await moveTheRow(db, from, to);
        // The planting is seen: the gap stands where the case says.
        expect(await valueOf(db.client, POSITIONS)).toBe(positions);
        const before = await standingIn(db.client);

        const refusal = await refusalOf(ChainRefused, () => applyChain({ target: db.target, root: chainRoot(files) }));
        expect(refusal.reason).toBe("ledger-unknown");
        expect(await standingIn(db.client)).toEqual(before);
        expect(await valueOf(db.client, POSITIONS)).toBe(positions);
        // The pending file's table was not made: its text never reached the server.
        for (const { makes } of pending) expect(await standingOf(db.client, makes)).toEqual([]);
      });
    });
  });
}
