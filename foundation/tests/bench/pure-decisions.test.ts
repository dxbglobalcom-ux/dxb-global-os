import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, describe, expect, it } from "vitest";
import {
  BENCH,
  ExposureRefused,
  InstanceStands,
  RemovalRefused,
  acquireHostLock,
  adoptedVolumes,
  answerOf,
  assertFoundationTarget,
  configMismatch,
  exposedBeyondLoopback,
  networkMismatch,
  recordedDatabaseMismatch,
  twoServersAnswer,
  type BenchContainer,
  type BenchNetwork,
  type Identity,
  type InstanceRecord,
  type PendingRecord,
  type Queryable,
  type RefusalReason,
  type VolumeFacts,
} from "@dxb-foundation/bench";
import { refusalOf } from "./fixtures/refusal-of.ts";

// The decisions SPEC §5b.8 exports so that a test can pin them: what is exposed,
// whether a config is the bench's, and what the command answers to a failure.
// Pure — every container below is invented, and nothing here reaches Docker.

const directory = mkdtempSync(join(tmpdir(), "dxb-foundation-decisions-"));
afterAll(() => rmSync(directory, { recursive: true, force: true }));

// ---- exposedBeyondLoopback

type Published = BenchContainer["published"][number];

const publishing = (name: string, ...published: Published[]): BenchContainer => ({
  id: `${name}-id`,
  name,
  createdAt: "2026-11-23T00:10:05.000000000Z",
  volumes: [],
  running: true,
  published,
});

const DB_ON_LOOPBACK = publishing("supabase_db_DxB_Foundation", { containerPort: "5432/tcp", hostAddress: "127.0.0.1", hostPort: 54522 });
const kongOn = (hostAddress: string): BenchContainer =>
  publishing("supabase_kong_DxB_Foundation", { containerPort: "8000/tcp", hostAddress, hostPort: 54521 });

describe("exposedBeyondLoopback — every published port bound anywhere but 127.0.0.1, each named", () => {
  it("answers nothing when every published port is on 127.0.0.1, and when nothing is published", () => {
    expect(exposedBeyondLoopback([DB_ON_LOOPBACK, kongOn("127.0.0.1")])).toEqual([]);
    expect(exposedBeyondLoopback([publishing("supabase_rest_DxB_Foundation")])).toEqual([]);
    expect(exposedBeyondLoopback([])).toEqual([]);
  });

  it.each([
    ["every IPv4 address", "0.0.0.0"],
    ["every IPv6 address", "::"],
    ["an empty address, which is every address", ""],
    ["the LAN address", "192.168.1.20"],
  ])("names a port published on %s — the container and the host port, and not its loopback neighbour", (_what, hostAddress) => {
    const exposed = exposedBeyondLoopback([DB_ON_LOOPBACK, kongOn(hostAddress)]);
    expect(exposed).toHaveLength(1);
    expect(exposed[0]).toContain("supabase_kong_DxB_Foundation");
    expect(exposed[0]).toContain("54521");
    expect(exposed[0]).not.toContain("54522");
  });

  it("names each one: a port bound on 127.0.0.1 and also on the LAN, and another container's on every address", () => {
    const twice = publishing(
      "supabase_db_DxB_Foundation",
      { containerPort: "5432/tcp", hostAddress: "127.0.0.1", hostPort: 54522 },
      { containerPort: "5432/tcp", hostAddress: "192.168.1.20", hostPort: 54522 },
    );
    const exposed = exposedBeyondLoopback([twice, kongOn("0.0.0.0")]);
    expect(exposed).toHaveLength(2);
    expect(exposed.filter((entry) => entry.includes("supabase_db_DxB_Foundation"))).toHaveLength(1);
    expect(exposed.filter((entry) => entry.includes("supabase_kong_DxB_Foundation"))).toHaveLength(1);
  });
});

// ---- configMismatch

const committed = readFileSync(fileURLToPath(new URL("../../bench/supabase/config.toml", import.meta.url)), "utf8");

/** The committed config with one whole line replaced; fails the case when that line is not there exactly once. */
function withLine(line: string, replacement: string): string {
  const lines = committed.split("\n");
  expect(lines.filter((written) => written === line)).toHaveLength(1);
  return lines.map((written) => (written === line ? replacement : written)).join("\n");
}

describe("configMismatch — the stack's config must say the bench's project and its two ports", () => {
  it("answers undefined for the committed foundation/bench/supabase/config.toml", () => {
    expect(configMismatch(committed)).toBeUndefined();
  });

  it.each([
    ["another project", 'project_id = "DxB_Foundation"', 'project_id = "Some_Other_Stack"', /project/i],
    ["another API port", "port = 54521", "port = 54599", /api/i],
    ["another database port", "port = 54522", "port = 54598", /\bdb\b|database/i],
  ])("names %s", (_what, line, replacement, named) => {
    const mismatch = configMismatch(withLine(line, replacement));
    expect(mismatch).toEqual(expect.any(String));
    expect(mismatch).toMatch(named);
  });
});

// ---- the bench's own address

/** Every setting a TOML text writes — not one in a comment — as `<section>.<key>` with its value as written. */
function settingsWritten(toml: string): Map<string, string> {
  const settings = new Map<string, string>();
  let section = "";
  for (const line of toml.split("\n")) {
    const header = /^\[([^\]]+)\]\s*$/.exec(line);
    if (header !== null) section = header[1] ?? "";
    const setting = /^([A-Za-z0-9_]+)\s*=\s*(.*?)\s*$/.exec(line);
    if (setting !== null) settings.set(section === "" ? (setting[1] ?? "") : `${section}.${setting[1] ?? ""}`, setting[2] ?? "");
  }
  return settings;
}

/** The port settings of a config — `port`, and every `<name>_port` — that are not a number from 54500 to 54599: `<setting> = <value>`. */
const portsBeyondTheBenchs = (toml: string): string[] =>
  [...settingsWritten(toml)]
    .filter(([setting]) => /(^|\.)([a-z0-9_]+_)?port$/.test(setting))
    .filter(([, value]) => !/^\d+$/.test(value) || Number(value) < 54_500 || Number(value) > 54_599)
    .map(([setting, value]) => `${setting} = ${value}`);

describe("the bench's own address — what it is called, its two ports and the one address it binds; every port of its config its own, and no seed", () => {
  it("BENCH names the project DxB_Foundation, the API on 54521, the database on 54522, its network, and 127.0.0.1 as the only address it binds", () => {
    expect(BENCH).toEqual({ project: "DxB_Foundation", apiPort: 54521, dbPort: 54522, network: "dxb_foundation_bench", bind: "127.0.0.1" });
  });

  it("the committed config sets every port — port and each *_port, the shadow database's among them — from 54500 to 54599, and seeds nothing", () => {
    const written = settingsWritten(committed);
    expect([written.get("api.port"), written.get("db.port"), written.get("db.shadow_port")]).toEqual(["54521", "54522", "54520"]);
    expect(portsBeyondTheBenchs(committed)).toEqual([]);
    expect(written.get("db.seed.enabled")).toBe("false");
  });
});

// ---- answerOf: each row of SPEC §4's table for a call that did not end well

/** A real LockRefused: the second acquireHostLock on a path this process already holds. */
function aLockRefusal(): unknown {
  const path = join(directory, "held.lock");
  const first = acquireHostLock({ path });
  try {
    acquireHostLock({ path });
  } catch (refusal) {
    return refusal;
  } finally {
    first.release();
  }
  throw new Error("the second acquireHostLock on a held path was not refused");
}

// A connection that answers every text with one row of this identity: enough for the guard to read it.
const answering = (sysid: string): Queryable => ({
  query: async () => ({ rows: [{ system_identifier: sysid, oid: "5", datname: "postgres" }] }),
});
const NO_LIST = join(directory, "never-written.json");

describe("answerOf — the line and the exit code of a call that did not end well", () => {
  it("answers LOCK_REFUSED and 2 for a LockRefused", () => {
    expect(answerOf(aLockRefusal())).toEqual({ line: "LOCK_REFUSED", exit: 2 });
  });

  it("answers INSTANCE_STANDS and 3 for an InstanceStands", () => {
    expect(answerOf(new InstanceStands("the instance of cluster 7700000000000000001 stands"))).toEqual({
      line: "INSTANCE_STANDS",
      exit: 3,
    });
  });

  it.each<[RefusalReason, Queryable]>([
    ["not-listed", answering("7700000000000000009")],
    ["unreadable", { query: async () => Promise.reject(new Error("connection lost")) }],
  ])("answers TARGET_REFUSED reason=%s and 4 for the guard's refusal", async (reason, conn) => {
    const refusal = await refusalOf(assertFoundationTarget(conn, { statePath: NO_LIST }));
    expect(answerOf(refusal)).toEqual({ line: `TARGET_REFUSED reason=${reason}`, exit: 4 });
  });

  it("answers REMOVAL_REFUSED with the reason and 4 for a RemovalRefused", () => {
    const refusal = new RemovalRefused("container supabase_rest_DxB_Foundation is not in the record");
    expect(answerOf(refusal)).toEqual({
      line: "REMOVAL_REFUSED container supabase_rest_DxB_Foundation is not in the record",
      exit: 4,
    });
  });

  it("keeps the answer on one line — it is the last line the command prints", () => {
    const answer = answerOf(new RemovalRefused("the database container answers\ncluster 1;\n the record says cluster 2"));
    expect(answer.exit).toBe(4);
    expect(answer.line).toMatch(/^REMOVAL_REFUSED the database container answers\s/);
    expect(answer.line).toContain("the record says cluster 2");
    expect(answer.line).not.toContain("\n");
  });

  it.each<[string, unknown, string]>([
    ["an Error", new Error("docker ps ended with 1: cannot connect"), "docker ps ended with 1: cannot connect"],
    ["an ExposureRefused — no row of the table is its own", new ExposureRefused("published beyond 127.0.0.1"), "published beyond 127.0.0.1"],
    ["a thrown text", "the start\nwas stopped", "was stopped"],
  ])("answers the error itself and 1 for anything else: %s", (_what, failure, said) => {
    const answer = answerOf(failure);
    expect(answer.exit).toBe(1);
    expect(answer.line).toContain(said);
    expect(answer.line).not.toContain("\n");
  });
});

// ---- the three refusals no case reached (piece 14's SPEC §6.2 item 5; Fable B5): each guard's decision, planted

/** The network the make made, as Docker describes it — the bench's own unless a case says otherwise. */
const madeNetwork = (over: Partial<BenchNetwork> = {}): BenchNetwork => ({
  id: "ffff6666ffff",
  name: "dxb_foundation_bench",
  createdAt: "2026-11-23T01:10:00.500000000+01:00",
  labelled: true,
  hostBinding: "127.0.0.1",
  attached: 0,
  ...over,
});

describe("networkMismatch — the network the make made must carry the label and bind every published port to 127.0.0.1", () => {
  it("answers undefined for the bench's own: the label, and 127.0.0.1", () => {
    expect(networkMismatch(madeNetwork())).toBeUndefined();
  });

  it.each<[string, string | undefined, string]>([
    ["every IPv4 address", "0.0.0.0", "the network dxb_foundation_bench binds 0.0.0.0; it must bind 127.0.0.1"],
    ["the LAN address", "192.168.1.20", "the network dxb_foundation_bench binds 192.168.1.20; it must bind 127.0.0.1"],
    ["no address at all — Docker's default, which is every address", undefined, "the network dxb_foundation_bench binds every address; it must bind 127.0.0.1"],
  ])("refuses a network that binds %s, in these words", (_what, hostBinding, said) => {
    expect(networkMismatch(madeNetwork({ hostBinding }))).toBe(said);
  });

  it("refuses a network that is absent after it was made", () => {
    expect(networkMismatch(undefined)).toBe("the network dxb_foundation_bench is absent after it was made; it must bind 127.0.0.1");
  });

  it("refuses a network that carries no label, and says the binding first when it also binds another address", () => {
    expect(networkMismatch(madeNetwork({ labelled: false }))).toBe(
      "the network dxb_foundation_bench carries no label com.supabase.cli.project=DxB_Foundation; it must carry it",
    );
    expect(networkMismatch(madeNetwork({ labelled: false, hostBinding: "0.0.0.0" }))).toBe(
      "the network dxb_foundation_bench binds 0.0.0.0; it must bind 127.0.0.1",
    );
  });
});

const identity = (sysid: string, dboid = "5", dbname = "postgres"): Identity => ({ sysid, dboid, dbname });
const THE_ONE = identity("7700000000000000001");
/** The bench's database container as Docker would describe it: its name, and an id of which a refusal says the first twelve characters. */
const DATABASE: BenchContainer = { ...DB_ON_LOOPBACK, id: "aaaa1111aaaa2222bbbb3333" };

describe("twoServersAnswer — the database read inside its container and the one read over TCP must be one", () => {
  it("answers undefined when both paths answer the same database of the same cluster", () => {
    expect(twoServersAnswer(THE_ONE, identity("7700000000000000001"), DATABASE)).toBeUndefined();
  });

  it.each<[string, Identity, string]>([
    [
      "another cluster",
      identity("7700000000000000002"),
      "two servers answer: cluster 7700000000000000001, database 5 postgres inside supabase_db_DxB_Foundation; cluster 7700000000000000002, database 5 postgres at 127.0.0.1:54522",
    ],
    [
      "another database of the same cluster",
      identity("7700000000000000001", "16384"),
      "two servers answer: cluster 7700000000000000001, database 5 postgres inside supabase_db_DxB_Foundation; cluster 7700000000000000001, database 16384 postgres at 127.0.0.1:54522",
    ],
    [
      "a database of the same oid by another name",
      identity("7700000000000000001", "5", "template1"),
      "two servers answer: cluster 7700000000000000001, database 5 postgres inside supabase_db_DxB_Foundation; cluster 7700000000000000001, database 5 template1 at 127.0.0.1:54522",
    ],
  ])("refuses, saying both whole, when TCP answers %s", (_what, overTcp, said) => {
    expect(twoServersAnswer(THE_ONE, overTcp, DATABASE)).toBe(said);
  });
});

describe("recordedDatabaseMismatch — the server in the recorded database container must answer the record's identity", () => {
  const recorded: InstanceRecord = {
    ...THE_ONE,
    project: "DxB_Foundation",
    dbContainer: DATABASE.id,
    containers: [DATABASE.id],
    volumes: ["supabase_db_DxB_Foundation"],
    madeAt: "2026-11-23T00:10:30.000Z",
  };

  it("answers undefined when it answers the recorded identity", () => {
    expect(recordedDatabaseMismatch(identity("7700000000000000001"), recorded, DATABASE)).toBeUndefined();
  });

  it.each<[string, Identity, string]>([
    [
      "another cluster",
      identity("7700000000000000002"),
      "the database container supabase_db_DxB_Foundation (aaaa1111aaaa) answers cluster 7700000000000000002, database 5 postgres; the record says cluster 7700000000000000001, database 5 postgres",
    ],
    [
      "another database of the recorded cluster",
      identity("7700000000000000001", "16384"),
      "the database container supabase_db_DxB_Foundation (aaaa1111aaaa) answers cluster 7700000000000000001, database 16384 postgres; the record says cluster 7700000000000000001, database 5 postgres",
    ],
  ])("refuses, saying both whole, when it answers %s", (_what, answered, said) => {
    expect(recordedDatabaseMismatch(answered, recorded, DATABASE)).toBe(said);
  });
});

// ---- adoptedVolumes: a make adopts no volume (piece 14's SPEC §6.2 item 1; Fable B8, Sol A4)

const MAKE_STARTED: PendingRecord = { project: "DxB_Foundation", pending: true, startedAt: "2026-11-23T00:10:00.123Z" };
/** A container the make made, mounting these volumes. */
const mounting = (name: string, ...volumes: string[]): BenchContainer => ({ ...publishing(name), volumes });
/** A volume that carries the bench's label, as Docker describes it: to the whole second, in the host's offset. */
const carrying = (name: string, createdAt: string): VolumeFacts => ({ name, createdAt });

describe("adoptedVolumes — every volume a container the make made mounts carries the label and was made in or after the second the make started", () => {
  it("answers nothing when each mounted volume carries the label and was made since — one in the start's own second among them — and a container that mounts nothing adds nothing", () => {
    const made = [
      mounting("supabase_db_DxB_Foundation", "supabase_db_DxB_Foundation"),
      mounting("supabase_kong_DxB_Foundation"),
      // 03:10:00+03:00 is 00:10:00Z: before 00:10:00.123Z as a moment, the start's own second.
      mounting("supabase_edge_runtime_DxB_Foundation", "supabase_edge_runtime_DxB_Foundation"),
    ];
    const labelled = [
      carrying("supabase_db_DxB_Foundation", "2026-11-23T03:10:05+03:00"),
      carrying("supabase_edge_runtime_DxB_Foundation", "2026-11-23T03:10:00+03:00"),
    ];
    expect(adoptedVolumes(made, labelled, MAKE_STARTED)).toEqual([]);
  });

  it("names a mounted volume that carries no label — one that stood before the make, which the start only mounted", () => {
    const made = [mounting("supabase_db_DxB_Foundation", "supabase_db_DxB_Foundation"), mounting("supabase_kong_DxB_Foundation")];
    expect(adoptedVolumes(made, [], MAKE_STARTED)).toEqual([
      "volume supabase_db_DxB_Foundation, mounted by supabase_db_DxB_Foundation, carries no label com.supabase.cli.project=DxB_Foundation",
    ]);
  });

  it("names a mounted volume that carries the label and was made in a second before the make started", () => {
    // 03:09:59+03:00 is 00:09:59Z, one second early — and as a text it sorts after the start.
    const made = [mounting("supabase_db_DxB_Foundation", "supabase_db_DxB_Foundation")];
    expect(adoptedVolumes(made, [carrying("supabase_db_DxB_Foundation", "2026-11-23T03:09:59+03:00")], MAKE_STARTED)).toEqual([
      "volume supabase_db_DxB_Foundation, mounted by supabase_db_DxB_Foundation, was created at 2026-11-23T03:09:59+03:00, before the make started at 2026-11-23T00:10:00.123Z",
    ]);
  });

  it("names each volume once, by the first container that mounts it, and every one that is not this make's", () => {
    const made = [
      mounting("supabase_db_DxB_Foundation", "an_anonymous_volume_0f0f", "supabase_db_DxB_Foundation"),
      mounting("supabase_rest_DxB_Foundation", "an_anonymous_volume_0f0f"),
    ];
    expect(adoptedVolumes(made, [carrying("supabase_db_DxB_Foundation", "2026-11-23T03:10:05+03:00")], MAKE_STARTED)).toEqual([
      "volume an_anonymous_volume_0f0f, mounted by supabase_db_DxB_Foundation, carries no label com.supabase.cli.project=DxB_Foundation",
    ]);
  });

  it("judges what is mounted only: a labelled volume no container mounts is the removal's to judge, not the make's", () => {
    const made = [mounting("supabase_kong_DxB_Foundation")];
    expect(adoptedVolumes(made, [carrying("supabase_db_DxB_Foundation", "2026-11-23T03:09:59+03:00")], MAKE_STARTED)).toEqual([]);
  });
});
