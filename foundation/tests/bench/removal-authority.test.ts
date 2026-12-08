import { describe, expect, it } from "vitest";
import {
  RemovalRefused,
  selectRemovalTargets,
  type ContainerFacts,
  type InstanceRecord,
  type NetworkFacts,
  type PendingRecord,
  type VolumeFacts,
} from "@dxb-foundation/bench";

// Every container, volume and network below is invented, handed as facts to a pure function —
// nothing here reaches Docker.

const DB = "aaaa1111aaaa";
const KONG = "bbbb2222bbbb";
const AUTH = "cccc3333cccc";

/** A container the bench made, as Docker would describe it. */
const benchContainer = (id: string, over: Partial<ContainerFacts> = {}): ContainerFacts => ({
  id,
  name: `supabase_service_${id}_DxB_Foundation`,
  createdAt: "2026-11-23T00:10:05.000000000Z",
  volumes: [],
  ...over,
});

const record: InstanceRecord = {
  sysid: "7700000000000000001",
  dboid: "5",
  dbname: "postgres",
  project: "DxB_Foundation",
  dbContainer: DB,
  containers: [DB, KONG, AUTH],
  volumes: ["supabase_db_DxB_Foundation"],
  madeAt: "2026-11-23T00:10:30.000Z",
};

const pending: PendingRecord = { project: "DxB_Foundation", pending: true, startedAt: "2026-11-23T00:10:00.123Z" };

/** A volume that carries the bench's label now, as Docker describes it: created to the whole second, in the host's offset. */
const labelledVolume = (name: string, createdAt = "2026-11-23T03:10:05+03:00"): VolumeFacts => ({ name, createdAt });
const DB_VOLUME = labelledVolume("supabase_db_DxB_Foundation");
const EDGE_VOLUME = labelledVolume("supabase_edge_runtime_DxB_Foundation");

// Networks as Docker describes them: their creation to the nanosecond, in the host's offset (piece 14's SPEC §6.2 item 3).
/** The bench's own network: the label, the bench's name, made 0.4 s after the pending make started (01:10:00.5+01:00 is 00:10:00.5Z). */
const THE_NETWORK: NetworkFacts = { id: "ffff6666ffff", name: "dxb_foundation_bench", createdAt: "2026-11-23T01:10:00.500000000+01:00", labelled: true };
/** A network of the bench's name that carries no label — the form the make gave its network before piece 14. */
const OLD_FORM: NetworkFacts = { id: "9999aaaa9999", name: "dxb_foundation_bench", createdAt: "2026-11-20T10:00:00.000000000+01:00", labelled: false };
/** A network that carries the bench's label under another name. */
const ANOTHER_LABELLED: NetworkFacts = { id: "8888bbbb8888", name: "supabase_network_DxB_Foundation", createdAt: "2026-11-23T01:10:01.000000000+01:00", labelled: true };

const sorted = (names: readonly string[]): string[] => [...new Set(names)].sort();

/** The message of the RemovalRefused a call ends in; fails the case when it ends any other way. */
function whyRefused(call: () => unknown): string {
  let refusal: unknown;
  try {
    call();
  } catch (error) {
    refusal = error;
  }
  expect(refusal).toBeInstanceOf(RemovalRefused);
  return (refusal as RemovalRefused).message;
}

describe("removal authority — with the record of a made instance", () => {
  // Piece 14's SPEC §6.2 item 2 rewrote this case: the anonymous volume DB mounts carries no label, and is no target.
  it("answers the found containers' ids, the volumes that carry the label and the bench's network — not a volume a found container mounts that carries no label", () => {
    const found = [
      benchContainer(DB, { volumes: ["supabase_db_DxB_Foundation", "an_anonymous_volume_0f0f"] }),
      benchContainer(KONG),
      // The record does not name this volume; a found container mounts it and it carries the label, and that is enough.
      benchContainer(AUTH, { volumes: ["supabase_edge_runtime_DxB_Foundation"] }),
    ];
    const targets = selectRemovalTargets(found, record, [DB_VOLUME, EDGE_VOLUME], [THE_NETWORK]);
    expect(sorted(targets.containers)).toEqual([DB, KONG, AUTH].sort());
    expect(targets.containers).toHaveLength(3);
    expect(sorted(targets.volumes)).toEqual(["supabase_db_DxB_Foundation", "supabase_edge_runtime_DxB_Foundation"]);
    expect(targets.networks).toEqual(["ffff6666ffff"]);
  });

  it("answers only the ids that were found — not the recorded ones that are already gone", () => {
    const targets = selectRemovalTargets([benchContainer(KONG)], record, [DB_VOLUME], []);
    expect(targets.containers).toEqual([KONG]);
    expect(sorted(targets.volumes)).toEqual(["supabase_db_DxB_Foundation"]);
  });

  it("with nothing found, answers no container and the recorded volume that still carries the label", () => {
    const targets = selectRemovalTargets([], record, [DB_VOLUME], []);
    expect(targets.containers).toEqual([]);
    expect(sorted(targets.volumes)).toEqual(["supabase_db_DxB_Foundation"]);
  });

  it("a name that stands only in the record's text removes nothing — with nothing found, and beside a found container", () => {
    expect(selectRemovalTargets([], record, [], [])).toEqual({ containers: [], volumes: [], networks: [] });
    expect(selectRemovalTargets([benchContainer(KONG)], record, [], [])).toEqual({ containers: [KONG], volumes: [], networks: [] });
  });

  // Piece 14's SPEC §6.2 item 2 rewrote this case: before it, a volume a found container mounted was removed though it carried no label.
  it("a volume that carries no label is never a target, whatever mounts it — an anonymous one, and one the record names and the database container mounts", () => {
    const anonymous = [benchContainer(DB, { volumes: ["an_anonymous_volume_0f0f"] })];
    expect(selectRemovalTargets(anonymous, record, [], [])).toEqual({ containers: [DB], volumes: [], networks: [] });
    // The record names supabase_db_DxB_Foundation and DB mounts it, but nothing carries the label: a name and a mount are no evidence.
    const named = [benchContainer(DB, { volumes: ["supabase_db_DxB_Foundation"] })];
    expect(selectRemovalTargets(named, record, [], [])).toEqual({ containers: [DB], volumes: [], networks: [] });
  });

  it("refuses a labelled volume that the record does not name and no found container mounts", () => {
    const found = [benchContainer(DB, { volumes: ["supabase_db_DxB_Foundation"] }), benchContainer(KONG)];
    expect(() => selectRemovalTargets(found, record, [DB_VOLUME, EDGE_VOLUME], [])).toThrow(RemovalRefused);
    expect(() => selectRemovalTargets([], record, [EDGE_VOLUME], [])).toThrow(RemovalRefused);
  });

  it("refuses when a found container's id is not in the record, and names the stranger", () => {
    const stranger = benchContainer("dddd4444dddd", { name: "supabase_rest_DxB_Foundation" });
    const message = whyRefused(() => selectRemovalTargets([benchContainer(DB), stranger, benchContainer(KONG)], record, [], []));
    expect(message.includes("dddd4444dddd") || message.includes("supabase_rest_DxB_Foundation")).toBe(true);
  });

  it("a label and a name of the bench do not make a stranger removable", () => {
    const lookalike = benchContainer("eeee5555eeee", { name: "supabase_db_DxB_Foundation" });
    expect(() => selectRemovalTargets([lookalike], record, [DB_VOLUME], [])).toThrow(RemovalRefused);
  });

  it("a network that carries no label is never a target, and refuses nothing — the old form, beside the instance's containers and volume", () => {
    const found = [benchContainer(DB, { volumes: ["supabase_db_DxB_Foundation"] })];
    expect(selectRemovalTargets(found, record, [DB_VOLUME], [OLD_FORM])).toEqual({
      containers: [DB],
      volumes: ["supabase_db_DxB_Foundation"],
      networks: [],
    });
  });

  it("refuses a network that carries the label and is not the bench's network, and names it", () => {
    const message = whyRefused(() => selectRemovalTargets([benchContainer(DB)], record, [], [THE_NETWORK, ANOTHER_LABELLED]));
    expect(message).toBe("network supabase_network_DxB_Foundation (8888bbbb8888) carries the label and is not the bench's network dxb_foundation_bench");
  });
});

describe("removal authority — with a pending record, a make that died before it wrote its record", () => {
  it("answers the containers created at or after the make started, and the labelled volume and the bench's network made since", () => {
    const found = [
      benchContainer(DB, { createdAt: "2026-11-23T00:10:00.123Z", volumes: ["supabase_db_DxB_Foundation"] }),
      benchContainer(KONG, { createdAt: "2026-11-23T00:10:07.5Z" }),
    ];
    const targets = selectRemovalTargets(found, pending, [DB_VOLUME], [THE_NETWORK]);
    expect(sorted(targets.containers)).toEqual([DB, KONG].sort());
    expect(sorted(targets.volumes)).toEqual(["supabase_db_DxB_Foundation"]);
    expect(targets.networks).toEqual(["ffff6666ffff"]);
  });

  it("a volume a container of the make mounts that carries no label is no target — the volume stood before, and the make only mounted it", () => {
    // Sol's probe (piece 14's SPEC §6.2 item 2): today it came back as a target.
    const found = [benchContainer(DB, { createdAt: "2026-11-23T00:10:05.000000000Z", volumes: ["supabase_db_DxB_Foundation"] })];
    expect(selectRemovalTargets(found, pending, [], [])).toEqual({ containers: [DB], volumes: [], networks: [] });
  });

  it("takes a labelled volume created in the second the make started — a volume's creation is known to the second", () => {
    // 03:10:00+03:00 is 00:10:00Z: before 00:10:00.123Z as a moment, the same second as it.
    const sameSecond = labelledVolume("supabase_edge_runtime_DxB_Foundation", "2026-11-23T03:10:00+03:00");
    const targets = selectRemovalTargets([], pending, [sameSecond, labelledVolume("supabase_db_DxB_Foundation")], []);
    expect(targets.containers).toEqual([]);
    expect(sorted(targets.volumes)).toEqual(["supabase_db_DxB_Foundation", "supabase_edge_runtime_DxB_Foundation"]);
  });

  it("refuses a labelled volume created in a second before the make started — an earlier attempt's, not this make's", () => {
    // 03:09:59+03:00 is 00:09:59Z, one second early — and as a text it sorts after the start.
    const older = labelledVolume("supabase_db_DxB_Foundation", "2026-11-23T03:09:59+03:00");
    expect(() => selectRemovalTargets([], pending, [older], [])).toThrow(RemovalRefused);
    const found = [benchContainer(DB, { createdAt: "2026-11-23T00:10:05.000000000Z" })];
    expect(() => selectRemovalTargets(found, pending, [EDGE_VOLUME, older], [])).toThrow(RemovalRefused);
  });

  it("refuses when one container was created before the make started", () => {
    const found = [
      benchContainer(DB, { createdAt: "2026-11-23T00:10:05.000000000Z" }),
      benchContainer(KONG, { createdAt: "2026-11-22T23:59:59.000000000Z" }),
    ];
    expect(() => selectRemovalTargets(found, pending, [], [])).toThrow(RemovalRefused);
  });

  it("compares the two as moments, not as texts: 00:10:00.1Z is before a make started at 00:10:00.123Z", () => {
    // Docker trims a timestamp's trailing zeros, so the earlier moment sorts later as a string.
    const found = [benchContainer(DB, { createdAt: "2026-11-23T00:10:00.1Z" })];
    expect(() => selectRemovalTargets(found, pending, [], [])).toThrow(RemovalRefused);
  });

  it("refuses the bench's network created before the make started, as a moment — 01:10:00.1+01:00 is before 00:10:00.123Z — and names it", () => {
    const earlier: NetworkFacts = { ...THE_NETWORK, createdAt: "2026-11-23T01:10:00.100000000+01:00" };
    expect(whyRefused(() => selectRemovalTargets([], pending, [], [earlier]))).toBe(
      "network dxb_foundation_bench (ffff6666ffff) was created at 2026-11-23T01:10:00.100000000+01:00, not after the make started at 2026-11-23T00:10:00.123Z",
    );
  });

  it("a network of the bench's name that carries no label is no target, and refuses nothing", () => {
    expect(selectRemovalTargets([], pending, [], [OLD_FORM])).toEqual({ containers: [], volumes: [], networks: [] });
  });

  it("refuses a network that carries the label and is not the bench's network, and names it", () => {
    expect(whyRefused(() => selectRemovalTargets([], pending, [], [ANOTHER_LABELLED]))).toBe(
      "network supabase_network_DxB_Foundation (8888bbbb8888) carries the label and is not the bench's network dxb_foundation_bench",
    );
  });

  it("with nothing found, no labelled volume and no network, answers nothing to remove", () => {
    expect(selectRemovalTargets([], pending, [], [])).toEqual({ containers: [], volumes: [], networks: [] });
  });
});

describe("removal authority — with no record", () => {
  it("refuses when containers were found: the label alone authorises nothing", () => {
    expect(() => selectRemovalTargets([benchContainer(DB), benchContainer(KONG)], undefined, [], [])).toThrow(RemovalRefused);
  });

  it("refuses any labelled volume, though no container was found: the label alone authorises nothing", () => {
    expect(() => selectRemovalTargets([], undefined, [DB_VOLUME], [])).toThrow(RemovalRefused);
  });

  it("refuses the bench's network though it carries the label — with no record, no network is removed — and names it", () => {
    expect(whyRefused(() => selectRemovalTargets([], undefined, [], [THE_NETWORK]))).toBe(
      "no record explains network dxb_foundation_bench: a label alone authorises nothing",
    );
  });

  it("refuses a network of the bench's name that carries no label, and names it: a name never authorises a removal", () => {
    expect(whyRefused(() => selectRemovalTargets([], undefined, [], [OLD_FORM]))).toBe(
      "network dxb_foundation_bench carries no label and no record explains it: a name never authorises a removal",
    );
  });

  it("answers nothing to remove when no container was found and no volume or network carries the label or the bench's name", () => {
    expect(selectRemovalTargets([], undefined, [], [])).toEqual({ containers: [], volumes: [], networks: [] });
  });
});
