// The cache is a pair. Only a volume with the generation and exact file digest
// can authorise using a definition or removing the retained data.
import { createHash, randomUUID } from "node:crypto";
import { closeSync, constants, fstatSync, linkSync, lstatSync, mkdirSync, openSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { userInfo } from "node:os";
import { join } from "node:path";
import { BENCH, benchDirectory, PROJECT_LABEL_KEY, stateDirectory } from "./bench.ts";
import { removeVolume, standingVolumes } from "./docker.ts";
import type { HostLock } from "./lock.ts";
import { assertTheHostLock, theHostLockDescriptor } from "./lock.ts";
import { assertNotToldToStop, run } from "./run.ts";
import type { Service } from "./warm-stack.ts";

export type Stack = {
  generation: string;
  config: string;
  sysid: string;
  control: string;
  services: Service[];
};

export function cacheFor(trial: boolean) {
  const directory = join(stateDirectory, trial ? "warm-trial" : "warm");
  return { directory, file: join(directory, "stack.json"), volume: trial ? "dxb_warm_trial_db" : "dxb_warm_day_db" };
}
type Cache = ReturnType<typeof cacheFor>;
const uid = userInfo().uid;
const digest = (bytes: Buffer) => createHash("sha256").update(bytes).digest("hex");
const generationKey = "dxb.warm.generation";
const digestKey = "dxb.warm.sha256";

export function configuration(): string {
  return ["supabase/config.toml", "node_modules/supabase/package.json"].map(file => digest(readFileSync(join(benchDirectory, file)))).join("/");
}

function privateDirectory(cache: Cache, create = false): boolean {
  if (create && !lstatSync(cache.directory, { throwIfNoEntry: false })) mkdirSync(cache.directory, { mode: 0o700 });
  const dir = lstatSync(cache.directory, { throwIfNoEntry: false });
  if (!dir) return false;
  if (!dir.isDirectory() || dir.uid !== uid || (dir.mode & 0o7777) !== 0o700) throw new Error("unsafe cache directory");
  return true;
}

function read(cache: Cache): Buffer | undefined {
  if (!privateDirectory(cache) || !lstatSync(cache.file, { throwIfNoEntry: false })) return;
  const fd = openSync(cache.file, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK);
  try {
    const file = fstatSync(fd);
    if (!file.isFile() || file.nlink !== 1 || file.uid !== uid || (file.mode & 0o7777) !== 0o600 || file.size > 4_194_304) {
      throw new Error("unsafe stack definition");
    }
    return readFileSync(fd);
  } finally {
    closeSync(fd);
  }
}

export function publish(lock: HostLock, cache: Cache, bytes: Buffer): void {
  assertTheHostLock(lock);
  assertNotToldToStop();
  privateDirectory(cache, true);
  const temporary = join(cache.directory, randomUUID());
  const fd = openSync(temporary, "wx", 0o600);
  try {
    writeFileSync(fd, bytes);
    // link is atomic and unlike rename cannot overwrite an existing stack.
    linkSync(temporary, cache.file);
  } finally {
    closeSync(fd);
    unlinkSync(temporary);
  }
}

type Volume = { Name: string; Driver: string; Labels: Record<string, string> | null; Options: object | null };

async function checkVolume(name: string, labels: Record<string, string>): Promise<void> {
  const [volume] = JSON.parse(await run("docker", ["volume", "inspect", "--", name], { timeoutMs: 30_000 })) as Volume[];
  if (volume.Name !== name || volume.Driver !== "local" || Object.keys(volume.Options ?? {}).length ||
      Object.keys(volume.Labels ?? {}).length !== Object.keys(labels).length ||
      Object.entries(labels).some(([key, value]) => volume.Labels?.[key] !== value)) {
    throw new Error("volume ownership mismatch");
  }
}

export async function createVolume(lock: HostLock, name: string, generation: string, bytes?: Buffer): Promise<void> {
  const labels: Record<string, string> = bytes ? { [generationKey]: generation, [digestKey]: digest(bytes) }
    : { [generationKey]: generation, [PROJECT_LABEL_KEY]: BENCH.project };
  if ((await standingVolumes()).includes(name)) throw new Error("volume already present");
  const flags = Object.entries(labels).flatMap(([key, value]) => ["--label", `${key}=${value}`]);
  // Docker's create can return a pre-existing volume. Check our fresh nonce
  // before ever opening the destination for writing.
  await run("docker", ["volume", "create", ...flags, "--", name], { timeoutMs: 30_000, holdingTheLock: theHostLockDescriptor(lock), stoppedWithTheCommand: true });
  await checkVolume(name, labels);
}

export async function requireEmpty(cache: Cache): Promise<void> {
  if (read(cache) || (await standingVolumes()).includes(cache.volume)) throw new Error("cache already present");
}

export async function checkedStack(cache: Cache): Promise<Stack | undefined> {
  const bytes = read(cache);
  if (!bytes) {
    await requireEmpty(cache);
    return;
  }
  const stack = JSON.parse(bytes.toString("utf8")) as Stack;
  if (!/^[a-f0-9-]{36}$/.test(stack.generation)) throw new Error("invalid cache generation");
  await checkVolume(cache.volume, { [generationKey]: stack.generation, [digestKey]: digest(bytes) });
  return stack;
}

export async function removeRetained(lock: HostLock, cache: Cache, generation: string, bytes: Buffer): Promise<void> {
  await checkVolume(cache.volume, { [generationKey]: generation, [digestKey]: digest(bytes) });
  await removeVolume(cache.volume, lock);
  if ((await standingVolumes()).includes(cache.volume)) throw new Error("retained volume remains");
}

export async function forgetCache(lock: HostLock, cache: Cache): Promise<void> {
  const bytes = read(cache);
  const stack = await checkedStack(cache);
  if (!stack || !bytes) return;
  await removeRetained(lock, cache, stack.generation, bytes);
  assertTheHostLock(lock);
  if (!read(cache)?.equals(bytes)) throw new Error("cache changed during removal");
  unlinkSync(cache.file);
  await requireEmpty(cache);
}
