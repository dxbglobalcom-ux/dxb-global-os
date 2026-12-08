// The bench as Docker sees it. Every question here is asked for the bench's own
// project label or its own network's name; every change takes the one id or
// name it was handed — no name pattern, no prune, and never the CLI's `stop` —
// and is handed the host lock's open file, so that a parent killed while the
// change is in flight does not free the lock (piece 14's SPEC §6.2 item 4).
import { BENCH, PROJECT_LABEL_KEY } from "./bench.ts";
import type { Queryable } from "./identity.ts";
import { theHostLockDescriptor } from "./lock.ts";
import type { HostLock } from "./lock.ts";
import type { ContainerFacts, NetworkFacts, VolumeFacts } from "./removal.ts";
import { linesOf, run } from "./run.ts";

const ASK_MS = 30_000;
const REMOVE_MS = 60_000;

/** A question: it changes nothing, and holds nothing of the host lock. */
const ask = (args: readonly string[]): Promise<string> => run("docker", args, { timeoutMs: ASK_MS });

/**
 * A call that makes or removes. It is handed the host lock's open file — the kernel asked first that this process
 * holds the one host lock — so the lock lasts until the call ends, also when this process is killed in its middle. A
 * making call is stopped with the command, as the start is; a removal is never cut short.
 */
function change(args: readonly string[], lock: HostLock, how: "making" | "removing", timeoutMs: number): Promise<string> {
  return run("docker", args, { timeoutMs, holdingTheLock: theHostLockDescriptor(lock), stoppedWithTheCommand: how === "making" });
}

const THE_LABEL = `${PROJECT_LABEL_KEY}=${BENCH.project}`;
const CARRIES_THE_LABEL = ["--filter", `label=${THE_LABEL}`];
const HOST_BINDING_OPTION = "com.docker.network.bridge.host_binding_ipv4";

/** One port a container publishes on the host. */
export type PublishedPort = { containerPort: string; hostAddress: string; hostPort: number };

/** A container that carries the project's label: the facts removal is decided on, and how it stands now. */
export type BenchContainer = ContainerFacts & { running: boolean; published: PublishedPort[] };

/** The part of `docker inspect <container>` the bench reads. */
type InspectedContainer = {
  Id: string;
  Name: string;
  Created: string;
  State: { Running: boolean };
  Mounts: { Type: string; Name?: string }[] | null;
  NetworkSettings: { Ports: Record<string, { HostIp: string; HostPort: string }[] | null> | null };
};

function benchContainerOf(inspected: InspectedContainer): BenchContainer {
  const published = Object.entries(inspected.NetworkSettings.Ports ?? {}).flatMap(([containerPort, bindings]) =>
    (bindings ?? []).map((binding) => ({ containerPort, hostAddress: binding.HostIp, hostPort: Number(binding.HostPort) })),
  );
  // Volumes only, named or anonymous: a bind mount is a path of the host and never the bench's to remove.
  const volumes = (inspected.Mounts ?? []).flatMap((mount) =>
    mount.Type === "volume" && mount.Name !== undefined ? [mount.Name] : [],
  );
  return {
    id: inspected.Id,
    name: inspected.Name.replace(/^\//, ""),
    createdAt: inspected.Created,
    volumes,
    running: inspected.State.Running,
    published,
  };
}

/** Every container, running or not, that carries the project's label. */
export async function labelledContainers(): Promise<BenchContainer[]> {
  const ids = linesOf(await ask(["ps", "--all", "--no-trunc", ...CARRIES_THE_LABEL, "--format", "{{.ID}}"]));
  if (ids.length === 0) return [];
  const inspected = JSON.parse(await ask(["inspect", "--type", "container", ...ids])) as InspectedContainer[];
  return inspected.map(benchContainerOf);
}

/** The volumes that carry the project's label — also those no container mounts any more — each with its creation, which Docker gives to the second. */
export async function labelledVolumes(): Promise<VolumeFacts[]> {
  const names = linesOf(await ask(["volume", "ls", ...CARRIES_THE_LABEL, "--format", "{{.Name}}"]));
  if (names.length === 0) return [];
  const inspected = JSON.parse(await ask(["volume", "inspect", ...names])) as { Name: string; CreatedAt: string }[];
  return inspected.map((volume) => ({ name: volume.Name, createdAt: volume.CreatedAt }));
}

/** The names of every volume Docker holds: what a removal checks a name against before it asks. */
export async function standingVolumes(): Promise<string[]> {
  return linesOf(await ask(["volume", "ls", "--format", "{{.Name}}"]));
}

/** A network as the bench sees it: the facts a removal is decided on, the address its published ports bind, and how many containers are on it. */
export type BenchNetwork = NetworkFacts & { hostBinding: string | undefined; attached: number };

/** The part of `docker network inspect <network>` the bench reads. */
type InspectedNetwork = {
  Id: string;
  Name: string;
  Created: string;
  Labels: Record<string, string> | null;
  Options: Record<string, string> | null;
  Containers: Record<string, unknown> | null;
};

function benchNetworkOf(inspected: InspectedNetwork): BenchNetwork {
  return {
    id: inspected.Id,
    name: inspected.Name,
    createdAt: inspected.Created,
    labelled: inspected.Labels?.[PROJECT_LABEL_KEY] === BENCH.project,
    hostBinding: inspected.Options?.[HOST_BINDING_OPTION],
    attached: Object.keys(inspected.Containers ?? {}).length,
  };
}

/**
 * Every network that carries the project's label, and the one that bears the bench network's name whether it carries
 * the label or not — each once. The label is the evidence (piece 14's SPEC §6.2 item 3); the name is asked only so that
 * a network of the bench's name without the label is seen and said — never taken, never removed by its name.
 */
export async function benchNetworks(): Promise<BenchNetwork[]> {
  const labelled = linesOf(await ask(["network", "ls", "--no-trunc", ...CARRIES_THE_LABEL, "--format", "{{.ID}}"]));
  // `name=` matches a part of a name; the exact name is looked for in what it answers.
  const named = linesOf(await ask(["network", "ls", "--no-trunc", "--filter", `name=${BENCH.network}`, "--format", "{{.ID}} {{.Name}}"]))
    .map((line) => line.split(" "))
    .flatMap(([id, name]) => (id !== undefined && name === BENCH.network ? [id] : []));
  const ids = [...new Set([...labelled, ...named])];
  if (ids.length === 0) return [];
  return (JSON.parse(await ask(["network", "inspect", ...ids])) as InspectedNetwork[]).map(benchNetworkOf);
}

/**
 * Makes the bench's network: carrying the project's label — it is the bench's by that evidence, never by its name — and
 * binding every port published on it to the loopback address only. Answers the new network's id.
 */
export async function createBenchNetwork(lock: HostLock): Promise<string> {
  const args = ["network", "create", "--label", THE_LABEL, "--opt", `${HOST_BINDING_OPTION}=${BENCH.bind}`, BENCH.network];
  return (await change(args, lock, "making", ASK_MS)).trim();
}

/** Removes one network by its id. Docker refuses while any container is still on it. */
export async function removeBenchNetwork(id: string, lock: HostLock): Promise<void> {
  await change(["network", "rm", "--", id], lock, "removing", REMOVE_MS);
}

/** Removes one container, running or not, by its id. Its volumes stay: they are removed by their names. */
export async function removeContainer(id: string, lock: HostLock): Promise<void> {
  await change(["rm", "--force", "--", id], lock, "removing", REMOVE_MS);
}

/** Removes one volume by its name. Docker refuses while any container still mounts it. */
export async function removeVolume(name: string, lock: HostLock): Promise<void> {
  await change(["volume", "rm", "--", name], lock, "removing", REMOVE_MS);
}

/**
 * The server inside one container, asked through `docker exec` on the
 * container's id — the path that needs no published port. A `Queryable` for one select
 * at a time: the server answers it as JSON, so the rows keep its column names.
 */
export function serverInside(containerId: string): Queryable {
  return {
    async query(text) {
      const asJson = `select coalesce(json_agg(answer), '[]'::json) from (${text}) answer`;
      const psql = ["psql", "-U", "postgres", "-d", "postgres", "-X", "-At", "-v", "ON_ERROR_STOP=1", "-c", asJson];
      return { rows: JSON.parse(await ask(["exec", containerId, ...psql])) as Record<string, unknown>[] };
    },
  };
}
