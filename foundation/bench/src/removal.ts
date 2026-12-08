import { BENCH, PROJECT_LABEL_KEY } from "./bench.ts";
import type { InstanceRecord } from "./instances.ts";

export type ContainerFacts = { id: string; name: string; createdAt: string; volumes: string[] };

/** A volume that carries the project's label now. Docker gives a volume's creation to the whole second. */
export type VolumeFacts = { name: string; createdAt: string };

/**
 * A network that carries the project's label, or that bears the name of the bench's network: whether it carries the
 * label, and its creation, which Docker gives to the nanosecond (piece 14's SPEC §6.2 item 3).
 */
export type NetworkFacts = { id: string; name: string; createdAt: string; labelled: boolean };

export class RemovalRefused extends Error {
  name = "RemovalRefused";
}

/** A make that died before it could write its record. */
export type PendingRecord = { project: string; pending: true; startedAt: string };

/** A moment taken to its whole second: Docker gives a volume's creation no finer. */
const wholeSecondOf = (moment: string): number => Math.floor(Date.parse(moment) / 1_000);

/** How a network is said in a refusal or a status: by its name, and that it carries no label when it does not. */
export const networkNamed = (network: NetworkFacts): string =>
  `network ${network.name}${network.labelled ? "" : ", which carries no label"}`;

/** The labelled volume a made instance's record does not explain: it neither names it nor has a found container that mounts it. */
export function volumeTheRecordDoesNotExplain(
  found: readonly ContainerFacts[],
  record: InstanceRecord,
  labelled: readonly VolumeFacts[],
): VolumeFacts | undefined {
  const mounted = found.flatMap((container) => container.volumes);
  return labelled.find((volume) => !record.volumes.includes(volume.name) && !mounted.includes(volume.name));
}

/**
 * The network that carries the label and is not the bench's network — the bench makes one network, of one name. One
 * that carries no label is never a removal's, and is said by the status, not decided on here.
 */
export function networkTheRecordDoesNotExplain(networks: readonly NetworkFacts[]): NetworkFacts | undefined {
  return networks.find((network) => network.labelled && network.name !== BENCH.network);
}

const notTheBenchsNetwork = (network: NetworkFacts): string =>
  `network ${network.name} (${network.id}) carries the label and is not the bench's network ${BENCH.network}`;

/**
 * Pure (piece 14's SPEC §6.2 item 1). The volumes a make would adopt: each volume a container it made mounts that does
 * not carry the project's label, or that carries it and was created in a second before the make started — each said
 * once, with the first container that mounts it. Empty when every mounted volume is this make's own.
 */
export function adoptedVolumes(found: readonly ContainerFacts[], labelled: readonly VolumeFacts[], pending: PendingRecord): string[] {
  const startedInSecond = wholeSecondOf(pending.startedAt);
  const said = new Set<string>();
  const adopted: string[] = [];
  for (const container of found) {
    for (const name of container.volumes) {
      if (said.has(name)) continue;
      said.add(name);
      const carrying = labelled.find((volume) => volume.name === name);
      const mounted = `volume ${name}, mounted by ${container.name},`;
      if (carrying === undefined) adopted.push(`${mounted} carries no label ${PROJECT_LABEL_KEY}=${BENCH.project}`);
      else if (!(wholeSecondOf(carrying.createdAt) >= startedInSecond)) {
        adopted.push(`${mounted} was created at ${carrying.createdAt}, before the make started at ${pending.startedAt}`);
      }
    }
  }
  return adopted;
}

/**
 * Pure. A name or a label never authorises a removal by itself. `labelled` is the volumes that carry the project's
 * label now (SPEC §5b.4), and `networks` the networks that carry it or bear the bench network's name (piece 14's SPEC
 * §6.2 item 3): they stand under the same authority as the found containers. Only what carries the label is ever a
 * target — a volume or a network that carries none never is, whatever mounts it or stands on it (items 2 and 3).
 */
export function selectRemovalTargets(
  found: readonly ContainerFacts[],
  record: InstanceRecord | PendingRecord | undefined,
  labelled: readonly VolumeFacts[],
  networks: readonly NetworkFacts[],
): { containers: string[]; volumes: string[]; networks: string[] } {
  const carryingTheLabel = labelled.map((volume) => volume.name);
  const labelledNetworks = networks.filter((network) => network.labelled);

  if (record === undefined) {
    const unexplained = [
      ...found.map((container) => container.name),
      ...carryingTheLabel.map((name) => `volume ${name}`),
      ...labelledNetworks.map((network) => `network ${network.name}`),
    ];
    if (unexplained.length > 0) {
      throw new RemovalRefused(`no record explains ${unexplained.join(", ")}: a label alone authorises nothing`);
    }
    const namedOnly = networks.find((network) => !network.labelled);
    if (namedOnly !== undefined) {
      throw new RemovalRefused(`network ${namedOnly.name} carries no label and no record explains it: a name never authorises a removal`);
    }
  } else if ("pending" in record) {
    // Moments, not texts: Docker trims the trailing zeros of a timestamp's fraction.
    const started = Date.parse(record.startedAt);
    const older = found.find((container) => !(Date.parse(container.createdAt) >= started));
    if (older !== undefined) {
      throw new RemovalRefused(
        `container ${older.name} (${older.id}) was created at ${older.createdAt}, not after the make started at ${record.startedAt}`,
      );
    }
    // Both to the whole second: a volume made in the second the make started is this make's.
    const startedInSecond = wholeSecondOf(record.startedAt);
    const olderVolume = labelled.find((volume) => !(wholeSecondOf(volume.createdAt) >= startedInSecond));
    if (olderVolume !== undefined) {
      throw new RemovalRefused(
        `volume ${olderVolume.name} was created at ${olderVolume.createdAt}, before the make started at ${record.startedAt}`,
      );
    }
    // A network's creation is given to the nanosecond: a moment, as a container's is.
    const olderNetwork = labelledNetworks.find((network) => !(Date.parse(network.createdAt) >= started));
    if (olderNetwork !== undefined) {
      throw new RemovalRefused(
        `network ${olderNetwork.name} (${olderNetwork.id}) was created at ${olderNetwork.createdAt}, not after the make started at ${record.startedAt}`,
      );
    }
    const stranger = networkTheRecordDoesNotExplain(networks);
    if (stranger !== undefined) throw new RemovalRefused(notTheBenchsNetwork(stranger));
  } else {
    const stranger = found.find((container) => !record.containers.includes(container.id));
    if (stranger !== undefined) {
      throw new RemovalRefused(`container ${stranger.name} (${stranger.id}) is not in the record of the instance`);
    }
    const unexplained = volumeTheRecordDoesNotExplain(found, record, labelled);
    if (unexplained !== undefined) {
      throw new RemovalRefused(`volume ${unexplained.name} carries the label; the record does not name it and no found container mounts it`);
    }
    const strangerNetwork = networkTheRecordDoesNotExplain(networks);
    if (strangerNetwork !== undefined) throw new RemovalRefused(notTheBenchsNetwork(strangerNetwork));
  }
  // What carries the label now, and nothing else: a name that stands only in the list file's text removes nothing, and
  // a volume or a network that carries no label is never a target — whatever mounts it, whatever stands on it.
  return {
    containers: found.map((container) => container.id),
    volumes: carryingTheLabel,
    networks: labelledNetworks.map((network) => network.id),
  };
}
