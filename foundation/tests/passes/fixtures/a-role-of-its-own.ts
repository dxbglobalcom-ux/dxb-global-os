// A role of a case's own, on the instance — roles are the cluster's, so it is made before the case's throwaway database
// and dropped after it, by the name it was made under: a fresh random one. The installer makes it, and so holds it with
// ADMIN alone (no SET, no INHERIT: measured, piece 14 evidence/14fix-N-measured.out M0); `settable` gives the installer
// SET on it as well, never INHERIT — so the installer may act as it and holds nothing of what it is granted.
import { randomBytes } from "node:crypto";
import { expect } from "vitest";
import { valueOf } from "../../chain/fixtures/looking.ts";
import { LOGIN, onTheInstance } from "../../chain/fixtures/throwaway-database.ts";

export async function withARoleOfItsOwn<T>(settable: boolean, work: (role: string) => Promise<T>): Promise<T> {
  // Hex digits after a word: a name that needs no quoting and meets no other.
  const role = `passes_${randomBytes(6).toString("hex")}`;
  await onTheInstance((instance) => instance.query(`create role ${role} nologin`));
  try {
    if (settable) await onTheInstance((instance) => instance.query(`grant ${role} to ${LOGIN} with set true, inherit false`));
    return await work(role);
  } finally {
    await onTheInstance((instance) => instance.query(`drop role if exists ${role}`));
    expect(await onTheInstance((instance) => valueOf(instance, "select count(*)::int from pg_catalog.pg_roles where rolname = $1", [role]))).toBe(0);
  }
}
