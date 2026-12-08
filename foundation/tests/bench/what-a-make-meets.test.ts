import { afterAll, describe, expect } from "vitest";
import { readInstances } from "@dxb-foundation/bench";
import {
  PROVED_GONE_MS,
  benchContainers,
  benchNetwork,
  benchVolumes,
  command,
  expectNothingStands,
  networksCarryingTheLabel,
  plantTheBenchsNetwork,
  plantTheDatabaseVolumeWithoutALabel,
  removeTheInstanceAndProveItGone,
  removeThePlantedDatabaseVolume,
  removeThePlantedNetwork,
  tail,
  theRestOfTheHostStandsAsBefore,
  volumesCarryingTheLabel,
} from "./fixtures/real-bench.ts";
import { orderedSteps } from "./fixtures/ordered-steps.ts";

// Piece 14's SPEC §6.2 items 1 and 3, on the real bench: what stands where the bench's own would stand and is not the
// bench's by its label and a record — a volume of the stack's database name, a network of the bench's name with the
// label or without it — is never adopted by a make, never removed by a removal, and each is said. One sequence, like
// instance.test.ts, and never run beside it — both stand on the one bench.

// Measured by the lead: a make takes about a minute, a destroy about a quarter of one.
const MAKE_MS = 180_000;
const DESTROY_MS = 60_000;
const LOOK_MS = 30_000;

const step = orderedSteps();
/** The network a step planted, by its id, until the step takes it away again. */
let planted: string | undefined;

describe("what a make meets — a volume and a network where the bench's would stand, not the bench's by evidence: never adopted, never removed", () => {
  afterAll(async () => {
    // Whatever happened above. A planted network goes first — while it stands, the bench's own removal rightly refuses
    // it — by its id; then the bench's own removal, proved gone (SPEC 13b §6.3); then the planted volume, which no
    // container mounts any more, by its name and only while it carries no label.
    try {
      if (planted !== undefined) await removeThePlantedNetwork(planted);
    } finally {
      try {
        await removeTheInstanceAndProveItGone(DESTROY_MS);
      } finally {
        await removeThePlantedDatabaseVolume();
      }
    }
  }, DESTROY_MS + PROVED_GONE_MS + LOOK_MS);

  step("it begins with nothing standing", DESTROY_MS + LOOK_MS, async () => {
    const down = await command("down", DESTROY_MS);
    expect(down.code, tail(down.output)).toBe(0);
    await expectNothingStands();
  });

  step("item 1 — a volume of the stack's database name that carries no label stands before the make: up starts the stack, finds that volume mounted and is refused — exit 1, its line naming the volume — what it made is removed, and the volume is left as it stood", MAKE_MS + LOOK_MS * 2, async () => {
    await plantTheDatabaseVolumeWithoutALabel();
    const up = await command("up", MAKE_MS);
    expect(up.lastLine, tail(up.output)).toBe(
      "AdoptionRefused: a make adopts no volume: volume supabase_db_DxB_Foundation, mounted by supabase_db_DxB_Foundation, carries no label com.supabase.cli.project=DxB_Foundation",
    );
    expect(up.code).toBe(1);
    expect(await benchContainers()).toEqual([]);
    expect(await networksCarryingTheLabel()).toEqual([]);
    expect(await volumesCarryingTheLabel()).toEqual([]);
    // Found by its name alone: the planted volume, standing.
    expect(await benchVolumes()).toEqual(["supabase_db_DxB_Foundation"]);
    expect(readInstances()).toEqual([]);
    // Status judges what carries the label; the planted volume carries none.
    expect(await command("status", LOOK_MS)).toMatchObject({ code: 0, lastLine: "INSTANCE_ABSENT" });
    expect(await removeThePlantedDatabaseVolume()).toBe(true);
    await expectNothingStands();
  });

  step("item 3 — the bench's network made beforehand, carrying the label, and no record: status INSTANCE_FOREIGN 5 naming it, up INSTANCE_STANDS 3 with nothing made, down REMOVAL_REFUSED 4 — with no record no network is removed — and the network stands as it was", LOOK_MS * 4, async () => {
    planted = await plantTheBenchsNetwork(true);
    const status = await command("status", LOOK_MS);
    expect(status.lastLine, tail(status.output)).toBe("INSTANCE_FOREIGN the list holds no record of network dxb_foundation_bench");
    expect(status.code).toBe(5);
    const up = await command("up", LOOK_MS);
    expect(up.lastLine, tail(up.output)).toBe("INSTANCE_STANDS");
    expect(up.code).toBe(3);
    const down = await command("down", LOOK_MS);
    expect(down.lastLine, tail(down.output)).toBe("REMOVAL_REFUSED no record explains network dxb_foundation_bench: a label alone authorises nothing");
    expect(down.code).toBe(4);
    expect(await benchNetwork()).toEqual(["dxb_foundation_bench 127.0.0.1 DxB_Foundation"]);
    expect(await benchContainers()).toEqual([]);
    await removeThePlantedNetwork(planted);
    planted = undefined;
    await expectNothingStands();
  });

  step("item 3 — a network of the bench's name that carries no label, the form the make gave its network before: status INSTANCE_FOREIGN 5 naming it, up INSTANCE_STANDS 3, down REMOVAL_REFUSED 4 — never adopted, never removed by its name", LOOK_MS * 4, async () => {
    planted = await plantTheBenchsNetwork(false);
    const status = await command("status", LOOK_MS);
    expect(status.lastLine, tail(status.output)).toBe("INSTANCE_FOREIGN the list holds no record of network dxb_foundation_bench, which carries no label");
    expect(status.code).toBe(5);
    const up = await command("up", LOOK_MS);
    expect(up.lastLine, tail(up.output)).toBe("INSTANCE_STANDS");
    expect(up.code).toBe(3);
    const down = await command("down", LOOK_MS);
    expect(down.lastLine, tail(down.output)).toBe(
      "REMOVAL_REFUSED network dxb_foundation_bench carries no label and no record explains it: a name never authorises a removal",
    );
    expect(down.code).toBe(4);
    expect(await benchNetwork()).toEqual(["dxb_foundation_bench 127.0.0.1"]);
    expect(await benchContainers()).toEqual([]);
    await removeThePlantedNetwork(planted);
    planted = undefined;
    await expectNothingStands();
  });

  theRestOfTheHostStandsAsBefore();
});
