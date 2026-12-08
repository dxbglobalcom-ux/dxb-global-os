import { describe, expect, it } from "vitest";
import {
  statusOf,
  type BenchContainer,
  type InstanceRecord,
  type ListFile,
  type NetworkFacts,
  type PendingRecord,
  type Status,
  type VolumeFacts,
} from "@dxb-foundation/bench";

// Pure (SPEC §5b.3, §5b.4; piece 14's SPEC §6.2 item 3): every container, volume, network and record below is
// invented — nothing here reaches Docker or the machine's list file.

const DB = "aaaa1111aaaa";
const KONG = "bbbb2222bbbb";

/** A running container the bench made, as Docker would describe it. */
const container = (id: string, over: Partial<BenchContainer> = {}): BenchContainer => ({
  id,
  name: `supabase_service_${id}_DxB_Foundation`,
  createdAt: "2026-11-23T00:10:05.000000000Z",
  volumes: [],
  running: true,
  published: [],
  ...over,
});

const DB_VOLUME: VolumeFacts = { name: "supabase_db_DxB_Foundation", createdAt: "2026-11-23T03:10:05+03:00" };

/** The bench's own network: it carries the label and bears the bench's name. */
const THE_NETWORK: NetworkFacts = { id: "ffff6666ffff", name: "dxb_foundation_bench", createdAt: "2026-11-23T01:10:00.500000000+01:00", labelled: true };
/** A network of the bench's name that carries no label — the form the make gave its network before piece 14. */
const OLD_FORM: NetworkFacts = { id: "9999aaaa9999", name: "dxb_foundation_bench", createdAt: "2026-11-20T10:00:00.000000000+01:00", labelled: false };
/** A network that carries the bench's label under another name. */
const ANOTHER_LABELLED: NetworkFacts = { id: "8888bbbb8888", name: "supabase_network_DxB_Foundation", createdAt: "2026-11-23T01:10:01.000000000+01:00", labelled: true };

/** The record of a made instance. */
const made: InstanceRecord = {
  sysid: "7700000000000000001",
  dboid: "5",
  dbname: "postgres",
  project: "DxB_Foundation",
  dbContainer: DB,
  containers: [DB, KONG],
  volumes: ["supabase_db_DxB_Foundation"],
  madeAt: "2026-11-23T00:10:30.000Z",
};
const pending: PendingRecord = { project: "DxB_Foundation", pending: true, startedAt: "2026-11-23T00:10:00.123Z" };

const bothRunning = [container(DB), container(KONG)];
const listOf = (...instances: InstanceRecord[]): ListFile => ({ instances });

/** The detail of a foreign status; fails the case when the status is anything else. */
function whyForeign(status: Status): string {
  expect(status).toEqual({ state: "foreign", detail: expect.any(String) });
  const detail = (status as { detail: string }).detail;
  expect(detail.trim()).not.toBe("");
  return detail;
}

describe("statusOf — absent is nothing at all", () => {
  it("says absent with no container, no labelled volume, no network and an empty list", () => {
    expect(statusOf([], [], listOf(), [])).toEqual({ state: "absent" });
  });

  it("says foreign, naming it, for the bench's network that carries the label when the list holds no record — a network stands like a container does", () => {
    expect(whyForeign(statusOf([], [], listOf(), [THE_NETWORK]))).toBe("the list holds no record of network dxb_foundation_bench");
  });

  it("says foreign, naming it, for a network of the bench's name that carries no label: never absent while it stands, and never the bench's", () => {
    expect(whyForeign(statusOf([], [], listOf(), [OLD_FORM]))).toBe("the list holds no record of network dxb_foundation_bench, which carries no label");
  });
});

describe("statusOf — standing is one record that explains everything labelled, every recorded container running", () => {
  it("says standing, with the record, when the record explains each container and volume and each recorded container runs", () => {
    expect(statusOf(bothRunning, [DB_VOLUME], listOf(made), [])).toEqual({ state: "standing", record: made });
  });

  it("says standing, with the record, beside the bench's network that carries the label", () => {
    expect(statusOf(bothRunning, [DB_VOLUME], listOf(made), [THE_NETWORK])).toEqual({ state: "standing", record: made });
  });

  it("says foreign when a recorded container is stopped", () => {
    const oneStopped = [container(DB), container(KONG, { running: false })];
    whyForeign(statusOf(oneStopped, [DB_VOLUME], listOf(made), []));
  });

  it("says foreign when a recorded container is gone", () => {
    whyForeign(statusOf([container(DB)], [DB_VOLUME], listOf(made), []));
  });

  it("says foreign when a container carries the label and is not in the record", () => {
    const stranger = container("dddd4444dddd");
    whyForeign(statusOf([...bothRunning, stranger], [DB_VOLUME], listOf(made), []));
  });

  it("says foreign when the list holds more than one record — the bench makes one instance", () => {
    const another: InstanceRecord = { ...made, sysid: "7700000000000000002" };
    whyForeign(statusOf(bothRunning, [DB_VOLUME], listOf(made, another), []));
  });

  it("says foreign, naming it, when a network carries the label and is not the bench's network", () => {
    expect(whyForeign(statusOf(bothRunning, [DB_VOLUME], listOf(made), [THE_NETWORK, ANOTHER_LABELLED]))).toBe(
      "network supabase_network_DxB_Foundation carries the label and is not the bench's network dxb_foundation_bench",
    );
  });

  it("says foreign, naming it, when the bench's network carries no label — the instance's network is the bench's by its label", () => {
    expect(whyForeign(statusOf(bothRunning, [DB_VOLUME], listOf(made), [OLD_FORM]))).toBe(
      "network dxb_foundation_bench carries no label: the bench's network carries it",
    );
  });
});

describe("statusOf — a make that has not finished, and what no record explains, are foreign", () => {
  it("says foreign for a pending record — with the containers it started, and with none", () => {
    whyForeign(statusOf(bothRunning, [DB_VOLUME], { instances: [], pending }, []));
    whyForeign(statusOf([], [], { instances: [], pending }, []));
  });

  it("says, for a pending record, what carries the label: the containers, the volumes and the networks, each counted", () => {
    expect(whyForeign(statusOf(bothRunning, [DB_VOLUME], { instances: [], pending }, [THE_NETWORK]))).toBe(
      "a make started at 2026-11-23T00:10:00.123Z has not finished (containers carrying the label: 2, volumes: 1, networks: 1)",
    );
  });

  it("says foreign for containers that carry the label when the list holds no record", () => {
    whyForeign(statusOf(bothRunning, [], listOf(), []));
  });

  it("says foreign for a labelled volume when the list holds no record — a volume stands like a container does", () => {
    whyForeign(statusOf([], [DB_VOLUME], listOf(), []));
  });
});
