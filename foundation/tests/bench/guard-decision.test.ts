import { describe, expect, expectTypeOf, it } from "vitest";
import { decide, type Identity, type RefusalReason } from "@dxb-foundation/bench";

// Invented clusters: what an instance made by the bench looks like.
const made: Identity = { sysid: "7700000000000000001", dboid: "5", dbname: "postgres" };
const madeEarlier: Identity = { sysid: "7700000000000000002", dboid: "16400", dbname: "scratch" };

describe("decide — an identity is allowed only when the list holds all three of its fields", () => {
  it("allows an identity that equals a listed one", () => {
    expect(decide({ ...made }, [made])).toEqual({ allowed: true });
  });

  it("allows it wherever it stands in the list", () => {
    expect(decide({ ...made }, [madeEarlier, made])).toEqual({ allowed: true });
  });

  it("answers not-listed against an empty list", () => {
    expect(decide(made, [])).toEqual({ allowed: false, reason: "not-listed" });
  });

  it("answers not-listed for a cluster the list does not hold", () => {
    const stranger: Identity = { sysid: "7700000000000000009", dboid: "5", dbname: "postgres" };
    expect(decide(stranger, [made, madeEarlier])).toEqual({ allowed: false, reason: "not-listed" });
  });

  it("answers not-listed for another database of a listed cluster", () => {
    const otherDatabase: Identity = { sysid: made.sysid, dboid: "16555", dbname: "throwaway" };
    expect(decide(otherDatabase, [made])).toEqual({ allowed: false, reason: "not-listed" });
  });

  it("answers not-listed when only the database's oid differs — a database dropped and made again", () => {
    expect(decide({ ...made, dboid: "16555" }, [made])).toEqual({ allowed: false, reason: "not-listed" });
  });

  it("answers not-listed when only the database's name differs", () => {
    expect(decide({ ...made, dbname: "postgres2" }, [made])).toEqual({ allowed: false, reason: "not-listed" });
  });

  it("does not assemble a match from two listed identities", () => {
    const mixed: Identity = { sysid: made.sysid, dboid: madeEarlier.dboid, dbname: madeEarlier.dbname };
    expect(decide(mixed, [made, madeEarlier])).toEqual({ allowed: false, reason: "not-listed" });
  });
});

// Said to the compiler, not at run time: `pnpm foundation:typecheck` is where these fail.
describe("decide — the list is the only authority: a refusal is not-listed or unreadable, and nothing else", () => {
  it("RefusalReason is exactly not-listed or unreadable", () => {
    expectTypeOf<RefusalReason>().toEqualTypeOf<"not-listed" | "unreadable">();
  });

  it("decide answers allowed or not-listed — unreadable is said before decide is asked", () => {
    expectTypeOf(decide).returns.toEqualTypeOf<{ allowed: true } | { allowed: false; reason: "not-listed" }>();
  });
});
