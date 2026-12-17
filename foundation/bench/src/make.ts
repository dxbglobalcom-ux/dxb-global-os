// Making the instance: SPEC §4 "makeInstance", its steps in their order — the pending record before the network since
// piece 14 (its SPEC §6.2 item 3), so that a record explains everything a make leaves.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Client } from "pg";
import { BENCH, PROJECT_LABEL_KEY, SESSION_NAME, benchDirectory, connectionString } from "./bench.ts";
import { closedToTheEnvironment } from "./closed-to-the-environment.ts";
import { benchNetworks, createBenchNetwork, labelledContainers, labelledVolumes, serverInside } from "./docker.ts";
import type { BenchContainer, BenchNetwork } from "./docker.ts";
import { readIdentity, sameIdentity, spelledOut } from "./identity.ts";
import type { Identity, Queryable } from "./identity.ts";
import { destroyInstance, statusOf } from "./instance.ts";
import { readListFile, writeListFile } from "./instances.ts";
import type { InstanceRecord } from "./instances.ts";
import { assertTheHostLock, theHostLockDescriptor } from "./lock.ts";
import type { HostLock } from "./lock.ts";
import { waitForBenchPorts } from "./ports.ts";
import { adoptedVolumes, selectRemovalTargets } from "./removal.ts";
import type { PendingRecord } from "./removal.ts";
import { assertNotToldToStop, oneLine, run, step } from "./run.ts";

export class InstanceStands extends Error {
  name = "InstanceStands";
}

export class ExposureRefused extends Error {
  name = "ExposureRefused";
}

/** A make that would stand on a volume it did not make (piece 14's SPEC §6.2 item 1): refused, what it made removed, that volume left. */
export class AdoptionRefused extends Error {
  name = "AdoptionRefused";
}

// Measured by the lead (SPEC §2): the start about 32 s.
const START_MS = 180_000;
const CONNECT_MS = 10_000;

/** The CLI is this package's own dependency; it is not on PATH. */
const SUPABASE = join(benchDirectory, "node_modules/.bin/supabase");
const CONFIG = join(benchDirectory, "supabase/config.toml");

/** `table.key` → the value as it is written, for the plain `key = value` lines of a TOML text. */
function settingsOf(toml: string): Map<string, string> {
  const settings = new Map<string, string>();
  let table = "";
  for (const line of toml.split("\n")) {
    const header = /^\s*\[\s*([^\]]+?)\s*\]/.exec(line);
    const setting = /^\s*([\w-]+)\s*=\s*(.*?)\s*(?:#.*)?$/.exec(line);
    if (header?.[1] !== undefined) table = `${header[1]}.`;
    else if (setting?.[1] !== undefined && setting[2] !== undefined) settings.set(`${table}${setting[1]}`, setting[2]);
  }
  return settings;
}

/** Pure. What a stack config says that is not the bench — its project or one of its two ports — or undefined when it is the bench's. */
export function configMismatch(tomlText: string): string | undefined {
  const written = settingsOf(tomlText);
  const theBench = {
    project_id: `"${BENCH.project}"`,
    "api.port": String(BENCH.apiPort),
    "db.port": String(BENCH.dbPort),
  };
  for (const [setting, value] of Object.entries(theBench)) {
    if (written.get(setting) !== value) return `${setting} = ${written.get(setting) ?? "nothing"}; the bench is ${value}`;
  }
  return undefined;
}

/** Step 1. The stack's config must say the bench's project and its two ports before anything starts. */
function assertTheConfigIsTheBench(): void {
  const mismatch = configMismatch(readFileSync(CONFIG, "utf8"));
  if (mismatch !== undefined) throw new Error(`${CONFIG} says ${mismatch}`);
}

/**
 * Pure (Fable B5's first refusal; piece 14's SPEC §6.2 item 5). What the bench's network, as it stands once the make
 * made it, says that is not the bench's — absent, binding published ports anywhere but the loopback address, or
 * carrying no label — or undefined when it is the bench's.
 */
export function networkMismatch(network: BenchNetwork | undefined): string | undefined {
  if (network === undefined) return `the network ${BENCH.network} is absent after it was made; it must bind ${BENCH.bind}`;
  if (network.hostBinding !== BENCH.bind) {
    return `the network ${BENCH.network} binds ${network.hostBinding ?? "every address"}; it must bind ${BENCH.bind}`;
  }
  if (!network.labelled) return `the network ${BENCH.network} carries no label ${PROJECT_LABEL_KEY}=${BENCH.project}; it must carry it`;
  return undefined;
}

/** Step 3. The bench's network, made by this make — carrying the label, binding published ports to the loopback address — and looked at again once made. */
async function makeTheLoopbackNetwork(lock: HostLock): Promise<void> {
  const id = await createBenchNetwork(lock);
  const mismatch = networkMismatch((await benchNetworks()).find((network) => network.id === id));
  if (mismatch !== undefined) throw new ExposureRefused(mismatch);
}

/** Pure. Every published port that is bound anywhere but the loopback address, each named; empty when none is. */
export function exposedBeyondLoopback(containers: readonly BenchContainer[]): string[] {
  return containers.flatMap((container) =>
    container.published
      .filter((port) => port.hostAddress !== BENCH.bind)
      .map((port) => `${container.name} ${port.containerPort} -> ${port.hostAddress || "every address"}:${port.hostPort}`),
  );
}

/** Step 5. Every published port of every container must be bound to the loopback address and nowhere else. */
function assertNothingIsExposed(containers: readonly BenchContainer[]): void {
  const exposed = exposedBeyondLoopback(containers);
  if (exposed.length > 0) throw new ExposureRefused(`published beyond ${BENCH.bind}: ${exposed.join(", ")}`);
}

/** The database container is the one that publishes the bench's database port — found by what it does, not by its name. */
function theDatabaseContainer(containers: readonly BenchContainer[]): BenchContainer {
  const publishing = containers.filter((container) => container.published.some((port) => port.hostPort === BENCH.dbPort));
  const [database] = publishing;
  if (database === undefined || publishing.length !== 1) {
    throw new Error(`${publishing.length} containers publish the database port ${BENCH.dbPort}; exactly one must`);
  }
  return database;
}

/** One TCP connection to the bench's address — nothing of it chosen by the caller's shell — closed when the work ends. */
export async function overTcp<T>(work: (client: Client) => Promise<T>): Promise<T> {
  const client = new Client(closedToTheEnvironment({ connectionString: connectionString(), connectionTimeoutMillis: CONNECT_MS, applicationName: SESSION_NAME }));
  // A connection lost while it idles shows in the next query's rejection; without a listener it would end the process.
  client.on("error", () => undefined);
  await client.connect();
  try {
    return await work(client);
  } finally {
    await client.end();
  }
}

/**
 * Pure (Fable B5's second refusal; piece 14's SPEC §6.2 item 5). The database read inside its container and the one
 * read over TCP must be one database of one cluster; otherwise two servers answer, each said whole.
 */
export function twoServersAnswer(inside: Identity, overTcp: Identity, database: BenchContainer): string | undefined {
  if (sameIdentity(inside, overTcp)) return undefined;
  return `two servers answer: ${spelledOut(inside)} inside ${database.name}; ${spelledOut(overTcp)} at ${BENCH.bind}:${BENCH.dbPort}`;
}

/**
 * Step 6. The server says who it is on both paths the bench reaches it by —
 * inside the database container, and over TCP. The two must be one database.
 */
async function identityOnBothPaths(database: BenchContainer, client: Queryable): Promise<Identity> {
  const inside = await readIdentity(serverInside(database.id));
  const identity = await readIdentity(client);
  const two = twoServersAnswer(inside, identity, database);
  if (two !== undefined) throw new Error(two);
  return identity;
}

async function coldStart(lock: HostLock): Promise<void> {
  const start = ["start", "--workdir", benchDirectory, "--network-id", BENCH.network];
  // The start makes the stack, so it is handed the host lock — killed, this process leaves the lock with it — and it is stopped with the command.
  await step("supabase start", () =>
    run(SUPABASE, start, { timeoutMs: START_MS, holdingTheLock: theHostLockDescriptor(lock), stoppedWithTheCommand: true }),
  );
}

/** A copied start must also answer the exact new identifier written on the stopped copy. */
type Start = (lock: HostLock) => Promise<string | void>;

async function startAndRecord(lock: HostLock, pending: PendingRecord, start: Start): Promise<InstanceRecord> {
  const expected = await start(lock);
  const containers = await labelledContainers();
  assertNothingIsExposed(containers);
  const database = theDatabaseContainer(containers);
  const labelled = await labelledVolumes();
  // A make adopts no volume (piece 14's SPEC §6.2 item 1): each volume a container it made mounts carries the label
  // and was made in or after the second it started — a "new" instance on an old volume stands on an old database.
  const adopted = adoptedVolumes(containers, labelled, pending);
  if (adopted.length > 0) throw new AdoptionRefused(`a make adopts no volume: ${adopted.join("; ")}`);
  // The record names what a removal by the pending record would take, and no more: what was created since
  // this make started. Anything older that carries the label is refused here — a make adopts nothing.
  const made = selectRemovalTargets(containers, pending, labelled, await benchNetworks());

  const identity = await overTcp((client) =>
    step("the identity, inside the container and over TCP", () => identityOnBothPaths(database, client)),
  );

  if (expected !== undefined && expected !== identity.sysid) throw new Error("the copy answered a different cluster identifier");

  // Step 7. Only now is it a made instance (SPEC §5b.3). Nothing waits between this and the answer, so a
  // command told to stop either fails here, and step 8 removes what it made, or had already recorded it.
  assertNotToldToStop();
  assertTheHostLock(lock);
  const record: InstanceRecord = {
    ...identity,
    project: BENCH.project,
    dbContainer: database.id,
    containers: made.containers,
    volumes: made.volumes,
    madeAt: new Date().toISOString(),
  };
  writeListFile({ instances: [record] });
  return record;
}

/** Step 8. Removes what this run made, by the same authority as any removal. Its own failure is said and never thrown. */
async function removeWhatThisRunMade(lock: HostLock, privateOutput: boolean): Promise<void> {
  try {
    await step("removing what this run made", () => destroyInstance(lock));
  } catch (failure) {
    if (privateOutput) return void process.stderr.write("[bench] could not remove the failed make\n");
    process.stderr.write(`[bench] the removal failed too, and what it left stands: ${oneLine(String(failure))}\n`);
  }
}

export function makeInstance(lock: HostLock): Promise<InstanceRecord> {
  return makeWithStart(lock);
}

/** Shared lifecycle for the two private cache commands and the public cold make. */
export async function makeWithStart(lock: HostLock, cache?: { beforePending: () => Promise<void>; start?: Start }): Promise<InstanceRecord> {
  assertTheHostLock(lock);
  assertTheConfigIsTheBench();

  // Step 2. Whatever carries the label — a container, a volume, a network — and a network of the bench's name that
  // does not carry it stand as an instance does: with no record they are foreign, and the make stops here, having
  // changed nothing. A make adopts nothing.
  const before = statusOf(await labelledContainers(), await labelledVolumes(), readListFile(), await benchNetworks());
  if (before.state === "standing") throw new InstanceStands(`the instance of cluster ${before.record.sysid} stands`);
  if (before.state === "foreign") throw new InstanceStands(before.detail);

  await waitForBenchPorts();
  await cache?.beforePending();
  assertNotToldToStop();

  // Step 4 before step 3 (piece 14's SPEC §6.2 item 3): the pending record is written before anything is made — the
  // network among it — so that whatever this make leaves, a record explains and a removal may take.
  const pending: PendingRecord = { project: BENCH.project, pending: true, startedAt: new Date().toISOString() };
  assertTheHostLock(lock);
  writeListFile({ instances: [], pending });
  try {
    await step(`the network ${BENCH.network}`, () => makeTheLoopbackNetwork(lock));
    return await startAndRecord(lock, pending, cache?.start ?? coldStart);
  } catch (firstFailure) {
    await removeWhatThisRunMade(lock, cache !== undefined);
    throw firstFailure;
  }
}
