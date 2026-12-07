import { afterAll, describe, expect, it } from "vitest";
import { PROVED_GONE_MS, removeTheInstanceAndProveItGone } from "../real-bench.ts";

// A module whose every case passes and whose afterAll ends by the helper (SPEC 13b §6.3.1). Run by itself by
// the-removal-proved.test.ts, as the judge runs a module, once while another holds the host lock — the removal is
// refused, and the judge must see the module red — and once with the lock free. Never part of the battery.

const DESTROY_MS = 60_000;

describe("a module whose every case passes", () => {
  afterAll(async () => {
    await removeTheInstanceAndProveItGone(DESTROY_MS);
  }, DESTROY_MS + PROVED_GONE_MS);

  it("its one case passes", () => {
    expect(["its", "one", "case"]).toHaveLength(3);
  });
});
