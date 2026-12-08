// The instance as it stands, and its removal. Making one is `make.ts`.
import { BENCH } from "./bench.ts";
import {
  benchNetworks,
  labelledContainers,
  labelledVolumes,
  removeBenchNetwork,
  removeContainer,
  removeVolume,
  serverInside,
  standingVolumes,
} from "./docker.ts";
import type { BenchContainer } from "./docker.ts";
import { readIdentity, sameIdentity, spelledOut } from "./identity.ts";
import type { Identity } from "./identity.ts";
import { readListFile, writeListFile } from "./instances.ts";
import type { InstanceRecord, ListFile } from "./instances.ts";
import { assertTheHostLock } from "./lock.ts";
import type { HostLock } from "./lock.ts";
import {
  RemovalRefused,
  networkNamed,
  networkTheRecordDoesNotExplain,
  selectRemovalTargets,
  volumeTheRecordDoesNotExplain,
} from "./removal.ts";
import type { NetworkFacts, VolumeFacts } from "./removal.ts";
import { step } from "./run.ts";

export type Status =
  | { state: "absent" }
  | { state: "standing"; record: InstanceRecord }
  // something carries the project label, or bears the bench network's name, that the list does not explain
  | { state: "foreign"; detail: string };

const named = (container: BenchContainer): string => `${container.name} (${container.id.slice(0, 12)})`;
const volumeNamed = (volume: VolumeFacts): string => `volume ${volume.name}`;

/** The bench makes one instance. A list that holds more is said here, and nothing is decided on it. */
const moreRecordsThanOne = (list: ListFile): string | undefined =>
  list.instances.length > 1 ? `the list holds ${list.instances.length} records; the bench makes one instance` : undefined;

/**
 * Pure: what the labelled containers, the labelled volumes, the list file and the networks say together (SPEC §5b.3,
 * §5b.4; piece 14's SPEC §6.2 item 3). Standing is one record that explains every container, every volume and every
 * network, each of its containers running; absent is no container, no volume, no network — of the bench's label or
 * of its network's name — and an empty list; everything between is foreign.
 */
export function statusOf(
  containers: readonly BenchContainer[],
  labelled: readonly VolumeFacts[],
  list: ListFile,
  networks: readonly NetworkFacts[],
): Status {
  const foreign = (detail: string): Status => ({ state: "foreign", detail });
  const tooMany = moreRecordsThanOne(list);
  if (tooMany !== undefined) return foreign(tooMany);
  if (list.pending !== undefined) {
    const networksCarrying = networks.filter((network) => network.labelled).length;
    const carrying = `containers carrying the label: ${containers.length}, volumes: ${labelled.length}, networks: ${networksCarrying}`;
    return foreign(`a make started at ${list.pending.startedAt} has not finished (${carrying})`);
  }
  const [record] = list.instances;
  if (record === undefined) {
    if (containers.length === 0 && labelled.length === 0 && networks.length === 0) return { state: "absent" };
    const standing = [...containers.map(named), ...labelled.map(volumeNamed), ...networks.map(networkNamed)];
    return foreign(`the list holds no record of ${standing.join(", ")}`);
  }
  const stranger = containers.find((container) => !record.containers.includes(container.id));
  if (stranger !== undefined) return foreign(`${named(stranger)} carries the label and is not in the record`);
  const unexplained = volumeTheRecordDoesNotExplain(containers, record, labelled);
  if (unexplained !== undefined) return foreign(`${volumeNamed(unexplained)} carries the label and is not in the record`);
  const strangerNetwork = networkTheRecordDoesNotExplain(networks);
  if (strangerNetwork !== undefined) {
    return foreign(`network ${strangerNetwork.name} carries the label and is not the bench's network ${BENCH.network}`);
  }
  const namedOnly = networks.find((network) => !network.labelled);
  if (namedOnly !== undefined) return foreign(`network ${namedOnly.name} carries no label: the bench's network carries it`);
  const running = containers.filter((container) => container.running).length;
  if (running < record.containers.length) {
    return foreign(`of the ${record.containers.length} recorded containers, ${running} are running`);
  }
  return { state: "standing", record };
}

export async function instanceStatus(): Promise<Status> {
  return statusOf(await labelledContainers(), await labelledVolumes(), readListFile(), await benchNetworks());
}

/**
 * Pure (Fable B5's third refusal; piece 14's SPEC §6.2 item 5). The server inside the recorded database container must
 * answer the recorded identity; otherwise the removal is refused, both said whole.
 */
export function recordedDatabaseMismatch(answered: Identity, record: InstanceRecord, database: BenchContainer): string | undefined {
  if (sameIdentity(answered, record)) return undefined;
  return `the database container ${named(database)} answers ${spelledOut(answered)}; the record says ${spelledOut(record)}`;
}

/**
 * While the recorded database container runs, the server inside it — asked by
 * `docker exec` on its id — must be the recorded database (SPEC §5b.5). Anything
 * else, an identity that cannot be read included, refuses the removal.
 */
async function assertTheRecordedDatabase(containers: readonly BenchContainer[], record: InstanceRecord): Promise<void> {
  const database = containers.find((container) => container.id === record.dbContainer);
  if (database === undefined || !database.running) return;
  let answered: Identity;
  try {
    answered = await readIdentity(serverInside(database.id));
  } catch (cause) {
    throw new RemovalRefused(`the database container ${named(database)} runs and does not say who it is: ${String(cause)}`);
  }
  const mismatch = recordedDatabaseMismatch(answered, record, database);
  if (mismatch !== undefined) throw new RemovalRefused(mismatch);
}

/**
 * Removes the instance the list explains — a made one by its record, an
 * unfinished make by its pending record — and nothing the list does not explain.
 * Containers go by id, volumes by the names `selectRemovalTargets` answered,
 * the bench's network by its id once nothing is on it, and last the record —
 * only after it has looked again and found nothing that carries the label
 * (SPEC §5b.4; piece 14's SPEC §6.2 item 3). Each removal is handed the host
 * lock, which is asked of the kernel again before it starts (docker.ts).
 */
export async function destroyInstance(lock: HostLock): Promise<"destroyed" | "absent"> {
  assertTheHostLock(lock);
  const containers = await labelledContainers();
  const labelled = await labelledVolumes();
  const networks = await benchNetworks();
  const list = readListFile();
  const tooMany = moreRecordsThanOne(list);
  if (tooMany !== undefined) throw new RemovalRefused(tooMany);
  const [record] = list.instances;
  const explainedBy = record ?? list.pending;
  // Nothing stands and nothing is recorded: nothing is removed — no network either, by its name or any other way.
  if (containers.length === 0 && labelled.length === 0 && networks.length === 0 && explainedBy === undefined) return "absent";

  const targets = selectRemovalTargets(containers, explainedBy, labelled, networks);
  if (record !== undefined) await assertTheRecordedDatabase(containers, record);

  await step(`removing containers (${targets.containers.length})`, async () => {
    for (const id of targets.containers) await removeContainer(id, lock);
  });
  const standing = await standingVolumes();
  const volumes = targets.volumes.filter((name) => standing.includes(name));
  await step(`removing volumes (${volumes.length})`, async () => {
    for (const name of volumes) await removeVolume(name, lock);
  });
  // A network goes once nothing is on it — asked again, now that the containers are gone. One that still holds a container stays, and the look below says so.
  const unattached = (await benchNetworks()).filter((network) => targets.networks.includes(network.id) && network.attached === 0);
  await step(`removing networks (${unattached.length})`, async () => {
    for (const network of unattached) await removeBenchNetwork(network.id, lock);
  });

  // Looked at again, not concluded from the calls above: while anything carries the label the record stays, and with it the authority to remove.
  const left = [
    ...(await labelledContainers()).map(named),
    ...(await labelledVolumes()).map(volumeNamed),
    ...(await benchNetworks()).filter((network) => network.labelled).map(networkNamed),
  ];
  if (left.length > 0) throw new Error(`the removal left ${left.join(", ")} carrying the label; the list is kept as it was`);
  assertTheHostLock(lock);
  writeListFile({ instances: [] });
  return "destroyed";
}
