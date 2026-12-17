// A retained volume is usable only with its published definition. A pending
// definition gives forget the same ownership evidence during preparation.
import { createHash, randomUUID } from "node:crypto";
import {
  closeSync, constants, fstatSync, fsyncSync, lstatSync, mkdirSync, openSync, readFileSync, renameSync, unlinkSync, writeFileSync,
} from "node:fs";
import { userInfo } from "node:os";
import { join } from "node:path";
import { BENCH, benchDirectory, PROJECT_LABEL_KEY, stateDirectory } from "./bench.ts";
import { removeVolume, standingVolumes } from "./docker.ts";
import type { HostLock } from "./lock.ts";
import { assertTheHostLock, theHostLockDescriptor } from "./lock.ts";
import { assertNotToldToStop, run } from "./run.ts";
import { WarmRefusal } from "./warm-refusal.ts";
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
  return {
    directory, file: join(directory, "stack.json"), pending: join(directory, "pending.json"),
    volume: trial ? "dxb_warm_trial_db" : "dxb_warm_day_db",
  };
}
type Cache = ReturnType<typeof cacheFor>;
const uid = userInfo().uid;
const maxManifestBytes = 4_194_304;
const digest = (bytes: Buffer) => createHash("sha256").update(bytes).digest("hex");
const generationKey = "dxb.warm.generation";
const digestKey = "dxb.warm.sha256";

export function configuration(): string {
  // Earlier captures did not verify the cold host settings. They can still be forgotten.
  try {
    const files = ["supabase/config.toml", "node_modules/supabase/package.json"];
    return "host-v2/" + files.map(file => digest(readFileSync(join(benchDirectory, file)))).join("/");
  } catch {
    throw new WarmRefusal("stale-config");
  }
}

function syncDirectory(directory: string): void {
  const fd = openSync(directory, constants.O_RDONLY | constants.O_DIRECTORY | constants.O_NOFOLLOW);
  try {
    fsyncSync(fd);
  } finally {
    closeSync(fd);
  }
}

function privateDirectory(cache: Cache, create = false): boolean {
  if (create && !lstatSync(cache.directory, { throwIfNoEntry: false })) {
    mkdirSync(cache.directory, { mode: 0o700 });
    syncDirectory(stateDirectory);
  }
  const dir = lstatSync(cache.directory, { throwIfNoEntry: false });
  if (!dir) return false;
  if (!dir.isDirectory() || dir.uid !== uid || (dir.mode & 0o7777) !== 0o700) throw new WarmRefusal("invalid-cache");
  return true;
}

function read(cache: Cache): { path: string; bytes: Buffer } | undefined {
  if (!privateDirectory(cache)) return;
  const paths = [cache.file, cache.pending].filter(path => lstatSync(path, { throwIfNoEntry: false }));
  if (!paths.length) return;
  if (paths.length !== 1) throw new WarmRefusal("invalid-cache");
  const [path] = paths;
  if (!lstatSync(path).isFile()) throw new WarmRefusal("invalid-cache");
  const fd = openSync(path, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK);
  try {
    const file = fstatSync(fd);
    if (!file.isFile() || file.nlink !== 1 || file.uid !== uid || (file.mode & 0o7777) !== 0o600 || file.size > maxManifestBytes) {
      throw new WarmRefusal("invalid-cache");
    }
    return { path, bytes: readFileSync(fd) };
  } finally {
    closeSync(fd);
  }
}

function parse(bytes: Buffer): Stack {
  let stack: Stack;
  try {
    stack = JSON.parse(bytes.toString("utf8"));
  } catch {
    throw new WarmRefusal("invalid-cache");
  }
  // With the volume already gone, forget still needs a private, intact bench record.
  if (!stack || typeof stack.generation !== "string" || !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(stack.generation) ||
      typeof stack.config !== "string" || !/^(?:host-v2\/)?[a-f0-9]{64}\/[a-f0-9]{64}$/.test(stack.config) ||
      typeof stack.sysid !== "string" || !/^[1-9]\d*$/.test(stack.sysid) ||
      typeof stack.control !== "string" || Buffer.from(stack.control, "base64").length !== 8192 ||
      !Array.isArray(stack.services) || stack.services.length !== 5 || !bytes.equals(Buffer.from(JSON.stringify(stack) + "\n"))) {
    throw new WarmRefusal("invalid-cache");
  }
  return stack;
}

// Write and sync the exact label input before Docker can act. Preparing beside
// pending.json keeps an interrupted write from becoming a partial record.
export function writePending(lock: HostLock, cache: Cache, bytes: Buffer): void {
  assertTheHostLock(lock);
  assertNotToldToStop();
  if (bytes.length > maxManifestBytes) throw new WarmRefusal("invalid-cache");
  parse(bytes);
  privateDirectory(cache, true);
  const temporary = join(cache.directory, randomUUID());
  const fd = openSync(temporary, "wx", 0o600);
  try {
    writeFileSync(fd, bytes);
    fsyncSync(fd);
    if (read(cache)) throw new WarmRefusal("cache-exists");
    renameSync(temporary, cache.pending);
  } catch (error) {
    unlinkSync(temporary);
    throw error;
  } finally {
    closeSync(fd);
  }
  syncDirectory(cache.directory);
}

export async function publish(lock: HostLock, cache: Cache, bytes: Buffer): Promise<void> {
  const { generation } = parse(bytes);
  await checkVolume(cache.volume, { [generationKey]: generation, [digestKey]: digest(bytes) });
  assertTheHostLock(lock);
  assertNotToldToStop();
  const current = read(cache);
  if (current?.path !== cache.pending || !current.bytes.equals(bytes)) throw new WarmRefusal("invalid-cache");
  renameSync(cache.pending, cache.file);
  syncDirectory(cache.directory);
}

type Volume = { Name: string; Driver: string; Labels: Record<string, string> | null; Options: object | null };

async function checkVolume(name: string, labels: Record<string, string>): Promise<void> {
  const [volume] = JSON.parse(await run("docker", ["volume", "inspect", "--", name], { timeoutMs: 30_000 })) as Volume[];
  if (volume.Name !== name || volume.Driver !== "local" || Object.keys(volume.Options ?? {}).length ||
      Object.keys(volume.Labels ?? {}).length !== Object.keys(labels).length ||
      Object.entries(labels).some(([key, value]) => volume.Labels?.[key] !== value)) {
    throw new WarmRefusal(digestKey in labels ? "invalid-cache" : "destination-exists");
  }
}

export async function createVolume(lock: HostLock, name: string, generation: string, bytes?: Buffer): Promise<void> {
  const labels: Record<string, string> = bytes ? { [generationKey]: generation, [digestKey]: digest(bytes) }
    : { [generationKey]: generation, [PROJECT_LABEL_KEY]: BENCH.project };
  if ((await standingVolumes()).includes(name)) throw new WarmRefusal(bytes ? "cache-exists" : "destination-exists");
  const flags = Object.entries(labels).flatMap(([key, value]) => ["--label", `${key}=${value}`]);
  // Docker's create can return a pre-existing volume. Check our fresh nonce
  // before ever opening the destination for writing.
  await run("docker", ["volume", "create", ...flags, "--", name], { timeoutMs: 30_000, holdingTheLock: theHostLockDescriptor(lock), stoppedWithTheCommand: true });
  await checkVolume(name, labels);
}

export async function requireEmpty(cache: Cache): Promise<void> {
  if (read(cache) || (await standingVolumes()).includes(cache.volume)) throw new WarmRefusal("cache-exists");
}

export async function checkedStack(cache: Cache): Promise<Stack> {
  const current = read(cache);
  const retained = (await standingVolumes()).includes(cache.volume);
  if (!current && !retained) throw new WarmRefusal("missing-cache");
  if (!retained || current?.path !== cache.file) throw new WarmRefusal("invalid-cache");
  const stack = parse(current.bytes);
  await checkVolume(cache.volume, { [generationKey]: stack.generation, [digestKey]: digest(current.bytes) });
  return stack;
}

export async function forgetCache(lock: HostLock, cache: Cache, expected?: Buffer): Promise<void> {
  assertTheHostLock(lock);
  const current = read(cache);
  const retained = (await standingVolumes()).includes(cache.volume);
  if (!current && !retained && !expected) return;
  if (!current || (expected && !current.bytes.equals(expected))) throw new WarmRefusal("invalid-cache");
  const { generation } = parse(current.bytes);
  if (retained) {
    await checkVolume(cache.volume, { [generationKey]: generation, [digestKey]: digest(current.bytes) });
    await removeVolume(cache.volume, lock);
    if ((await standingVolumes()).includes(cache.volume)) throw new WarmRefusal("cache-exists");
  }
  // Remove the evidence last. A retry can finish after either interruption.
  assertTheHostLock(lock);
  const remaining = read(cache);
  if (remaining?.path !== current.path || !remaining.bytes.equals(current.bytes)) throw new WarmRefusal("invalid-cache");
  unlinkSync(current.path);
  syncDirectory(cache.directory);
  await requireEmpty(cache);
}
