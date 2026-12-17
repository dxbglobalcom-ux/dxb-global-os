// Piece 26b. All three commands run under the ordinary bench host lock.
// The retained source never participates in the instance's removal authority.
import { randomUUID } from "node:crypto";
import { destroyInstance, instanceStatus } from "./instance.ts";
import type { InstanceRecord } from "./instances.ts";
import { assertTheHostLock } from "./lock.ts";
import type { HostLock } from "./lock.ts";
import { makeWithStart } from "./make.ts";
import { assertNotToldToStop, step } from "./run.ts";
import { cacheFor, checkedStack, configuration, createVolume, forgetCache, publish, removeRetained, requireEmpty } from "./warm-cache.ts";
import { copyData, keepData, stoppedControl } from "./warm-data.ts";
import { capture, checkDestinations, dataVolume, requireLocalDaemon, startServices, stopCold, verifyImages, volumeNames } from "./warm-stack.ts";

async function requireAbsent(lock: HostLock): Promise<void> {
  assertTheHostLock(lock);
  if ((await instanceStatus()).state !== "absent") throw new Error("the bench is occupied");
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
      await createVolume(lock, cache.volume, generation, bytes);
      retained = bytes;
      await step("retaining the stopped database", () => keepData(lock, cache.volume, stack));
    } finally {
      await destroyInstance(lock);
    }
    await requireAbsent(lock);
    if (config !== configuration()) throw new Error("the stack configuration changed");
    publish(lock, cache, retained);
    return record;
  } catch (failure) {
    if (retained) await removeRetained(lock, cache, generation, retained);
    throw failure;
  }
}

export async function warm(lock: HostLock, trial: boolean): Promise<InstanceRecord> {
  assertTheHostLock(lock);
  const cache = cacheFor(trial);
  await requireLocalDaemon();
  const stack = await checkedStack(cache);
  if (!stack || stack.config !== configuration()) throw new Error("missing or stale cache");
  await step("checking the retained images", () => verifyImages(stack.services));
  const control = await step("checking the retained database", () => stoppedControl(lock, stack.services[0].image, cache.volume, stack.sysid));
  if (control !== stack.control) throw new Error("retained control file changed");

  // A bad source or an unrelated destination must leave a live instance alone.
  const before = await instanceStatus();
  if (before.state === "foreign") throw new Error("foreign bench resources");
  await checkDestinations(before.state === "standing" ? before.record : undefined);
  assertNotToldToStop();
  if (before.state === "standing") await destroyInstance(lock);
  return makeWithStart(lock, {
    beforePending: async () => {
      await requireLocalDaemon();
      await checkDestinations();
      if ((await checkedStack(cache))?.generation !== stack.generation || stack.config !== configuration()) throw new Error("cache changed");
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
