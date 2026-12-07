import { afterAll, describe, expect, it } from "vitest";
import { readInstances } from "@dxb-foundation/bench";
import { PROVED_GONE_MS, command, removeTheInstanceAndProveItGone, tail, valueOf, withConnection } from "./fixtures/real-bench.ts";
import { PLANTINGS } from "./fixtures/the-callers-shell.ts";

// SPEC 13b §6.2.4, "a case with a planted variable", on the make: by the real command, `fresh`, whose make opens one
// connection of the bench's own after the start — the identity over TCP (make.ts, `overTcp`). A variable that reaches
// it ends the make, which removes what it made and says the driver's failure — but one: PGREPLICATION=database makes
// it a walsender, and a walsender answers the make's two identity questions, which carry no parameter (`postgres`
// holds REPLICATION; measured 2026-12-07, PostgreSQL 17.6). That one is seen in the new instance's own count of the
// I/O its walsenders did (`pg_stat_io`): none on an instance made with nothing planted, 190 after a make with
// PGREPLICATION=database (measured the same day) — and no other part of a make opens a walsender. So each case asks
// INSTANCE_UP and a server no walsender has served. Each `fresh` takes away what the case before it left, so a case
// stands on no other. What each planting does to a session nobody guards is seen first in
// planted-on-the-logins.test.ts, which meets `logins`' connections with the same four.

const MAKE_MS = 180_000;
const DESTROY_MS = 60_000;
const LOOK_MS = 30_000;

/** What every walsender of the instance read, hit, wrote and extended, as its server counts it since it was made. */
const WALSENDER_IO =
  "select coalesce(sum(coalesce(reads, 0) + coalesce(hits, 0) + coalesce(writes, 0) + coalesce(extends, 0)), 0)::bigint::text from pg_catalog.pg_stat_io where backend_type = 'walsender'";

describe("piece 13b — the caller's shell planted on `fresh`: the make's connection closed to it, by the real command (SPEC 13b §6.2.4)", () => {
  afterAll(async () => {
    // Whatever happened above, the module leaves no instance standing — proved gone (SPEC 13b §6.3).
    await removeTheInstanceAndProveItGone(DESTROY_MS);
  }, DESTROY_MS + PROVED_GONE_MS);

  for (const [said, planted] of PLANTINGS) {
    it(`fresh with ${said} planted → INSTANCE_UP, exit 0 — the make's connection after the start — the instance listed, status saying it stands, and its server served by no walsender`, { timeout: MAKE_MS + DESTROY_MS + 2 * LOOK_MS }, async () => {
      const fresh = await command("fresh", MAKE_MS + DESTROY_MS - 5_000, undefined, { ...planted });
      expect(fresh.lastLine, tail(fresh.output)).toMatch(/^INSTANCE_UP sysid=\d+ db=127\.0\.0\.1:54522 seconds=\d+(\.\d+)?$/);
      expect(fresh.code).toBe(0);
      const sysid = /sysid=(\d+)/.exec(fresh.lastLine)?.[1] ?? "";
      expect(readInstances().map((record) => record.sysid)).toEqual([sysid]);
      expect(await command("status", LOOK_MS)).toMatchObject({ code: 0, lastLine: `INSTANCE_STANDING sysid=${sysid}` });
      expect(await withConnection("postgres", (client) => valueOf(client, WALSENDER_IO)), "the I/O of walsenders on the new instance").toBe("0");
    });
  }
});
