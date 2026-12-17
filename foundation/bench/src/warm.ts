// Piece 26b. All three commands run under the ordinary bench host lock.
// The retained source never participates in the instance's removal authority.
import { randomUUID } from "node:crypto";
import { destroyInstance, instanceStatus } from "./instance.ts";
import type { InstanceRecord } from "./instances.ts";
import { assertTheHostLock } from "./lock.ts";
import type { HostLock } from "./lock.ts";
import { makeWithStart } from "./make.ts";
import { assertNotToldToStop, step } from "./run.ts";
import { cacheFor, checkedStack, configuration, createVolume, forgetCache, publish, requireEmpty, writePending } from "./warm-cache.ts";
import { copyData, keepData, stoppedControl } from "./warm-data.ts";
import { WarmRefusal } from "./warm-refusal.ts";
import { capture, checkDestinations, dataVolume, requireLocalDaemon, startServices, stopCold, verifyImages, volumeNames } from "./warm-stack.ts";

async function requireAbsent(lock: HostLock): Promise<void> {
  assertTheHostLock(lock);
  if ((await instanceStatus()).state !== "absent") throw new WarmRefusal("instance-present");
}

export async function golden(lock: HostLock, trial: boolean): Promise<InstanceRecord> {
  const cache = cacheFor(trial);
  await requireLocalDaemon();
  await requireAbsent(lock);
  await requireEmpty(cache);
  await checkDestinations();
  const config = configuration();
  const generation = randomUUID();
  const record = await makeWithStart(lock, {
    beforePending: async () => {
      await requireLocalDaemon();
      await requireEmpty(cache);
      await checkDestinations();
    },
  });
  let retained: Buffer | undefined;
  try {
    try {
      const services = await step("capturing the five local services", () => capture(record));
      await step("stopping the cold stack", () => stopCold(lock, record));
      const sysid = record.sysid;
      const control = await step("checking the stopped database", () => stoppedControl(lock, services[0].image, dataVolume, sysid));
      const stack = { generation, config, sysid, control, services };
      const bytes = Buffer.from(JSON.stringify(stack) + "\n");
      await requireEmpty(cache);
      writePending(lock, cache, bytes);
      // If the daemon's answer never arrives, keep pending for a later forget.
      await createVolume(lock, cache.volume, generation, bytes);
      retained = bytes;
      await step("retaining the stopped database", () => keepData(lock, cache.volume, stack));
    } finally {
      await destroyInstance(lock);
    }
    await requireAbsent(lock);
    if (config !== configuration()) throw new WarmRefusal("stale-config");
    await publish(lock, cache, retained);
    return record;
  } catch (failure) {
    if (retained) await forgetCache(lock, cache, retained);
    throw failure;
  }
}

export async function warm(lock: HostLock, trial: boolean): Promise<InstanceRecord> {
  assertTheHostLock(lock);
  const cache = cacheFor(trial);
  await requireLocalDaemon();
  const stack = await checkedStack(cache);
  if (stack.config !== configuration()) throw new WarmRefusal("stale-config");
  await step("checking the retained images", () => verifyImages(stack.services));
  const control = await step("checking the retained database", () => stoppedControl(lock, stack.services[0].image, cache.volume, stack.sysid));
  if (control !== stack.control) throw new WarmRefusal("stale-cache");

  // As for fresh, removal checks the record and identity. A pending make or
  // stopped service can be removable even when status says "foreign".
  assertNotToldToStop();
  await destroyInstance(lock);
  await checkDestinations();
  return makeWithStart(lock, {
    beforePending: async () => {
      await requireLocalDaemon();
      await checkDestinations();
      if ((await checkedStack(cache)).generation !== stack.generation) throw new WarmRefusal("stale-cache");
      if (stack.config !== configuration()) throw new WarmRefusal("stale-config");
    },
    start: async () => {
      const generation = randomUUID();
      for (const volume of volumeNames) await createVolume(lock, volume, generation);
      const sysid = await step("giving the copy its own identity", () => copyData(lock, cache.volume, stack));
      await startServices(lock, stack.services);
      return sysid;
    },
  });
}

export async function forget(lock: HostLock, trial: boolean): Promise<void> {
  await requireLocalDaemon();
  await requireAbsent(lock);
  assertNotToldToStop();
  await forgetCache(lock, cacheFor(trial));
}
