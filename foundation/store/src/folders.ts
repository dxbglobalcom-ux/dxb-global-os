import { constants as fs, type BigIntStats } from "node:fs";
import { chmod, mkdir, open, type FileHandle } from "node:fs/promises";
import { Fault, hasCode, scoped, type Scope } from "./faults.ts";

// Linux O_PATH is absent from Node's constants. It pins even a socket,
// device or link for fstat without opening a device or waiting on a pipe.
const pathOnly = 0o10000000;
export const pin = pathOnly | fs.O_NOFOLLOW | fs.O_NONBLOCK;
export const read = fs.O_RDONLY | fs.O_NONBLOCK;

// Only the kernel's reference to our own live descriptor is traversed.
// Never resolve it to a pathname and then open that pathname.
export function held(file: FileHandle) {
  return `/proc/self/fd/${file.fd}`;
}

type Problem = "bad_root" | "bad_place";

export function components(path: string, problem: Problem) {
  if (typeof path !== "string" || !path.startsWith("/") || path.includes("\0") ||
      Buffer.from(path).toString() !== path) throw new Fault(problem);
  const parts = path.split("/").filter(name => name && name !== ".");
  // Do not normalise away a component that might have been a link.
  if (parts.includes("..")) throw new Fault(problem);
  return parts;
}

function identity(info: BigIntStats) {
  return `${info.dev}:${info.ino}`;
}

function checkOwner(info: BigIntStats, problem: Problem, privateMode: boolean) {
  if (info.uid !== BigInt(process.geteuid!()) || (privateMode && (info.mode & 0o7777n) !== 0o700n)) {
    throw new Fault(problem);
  }
}

export async function folder(scope: Scope, path: string, problem: Problem, flags = pin) {
  try {
    return scope.hold(await open(path, flags | fs.O_DIRECTORY | fs.O_NOFOLLOW));
  } catch (error) {
    if (hasCode(error, "ENOTDIR", "ELOOP", "ENOENT", "EACCES", "ENAMETOOLONG")) {
      throw new Fault(problem, error);
    }
    throw error;
  }
}

// Only directories created by this call may have their mode set. A
// restrictive umask can take away even owner access before the first open.
export async function created(scope: Scope, path: string, problem: Problem) {
  const dir = await folder(scope, path, problem);
  await chmod(held(dir), 0o700);
  return dir;
}

async function walk(scope: Scope, parts: string[], problem: Problem) {
  let current = await folder(scope, "/", problem);
  const chain = new Set<string>();
  for (const name of parts) {
    chain.add(identity(await current.stat({ bigint: true })));
    current = await folder(scope, held(current) + "/" + name, problem);
  }
  const stat = await current.stat({ bigint: true });
  return { current, chain, stat, id: identity(stat) };
}

type Root = Awaited<ReturnType<typeof walk>>;
export type Folders = { root: Root; objects: FileHandle; incoming: FileHandle };

export async function outside(scope: Scope, root: Root, parts: string[], kind: "room" | "parent") {
  const other = await walk(scope, parts, "bad_place");
  checkOwner(other.stat, "bad_place", kind === "parent");
  if (other.id === root.id || other.chain.has(root.id) || (kind === "room" && root.chain.has(other.id))) {
    throw new Fault("bad_place");
  }
  return other.current;
}

export async function handIn(scope: Scope, room: FileHandle, place: string) {
  let current = room;
  for (const name of place.split("/")) {
    current = await folder(scope, held(current) + "/" + name, "bad_place");
  }
  return current;
}

// A concurrent opener can find a directory between mkdir and sync.
// Both make the names durable before relying on them.
export async function withStore<T>(
  path: string, expectedId: string | undefined, run: (folders: Folders, scope: Scope) => Promise<T>,
) {
  return scoped(async scope => {
    const root = await walk(scope, components(path, "bad_root"), "bad_root");
    if (expectedId !== undefined && root.id !== expectedId) throw new Fault("bad_root");
    checkOwner(root.stat, "bad_root", true);
    const base = await folder(scope, held(root.current) + "/.", "bad_root", read);
    async function child(name: string) {
      const path = held(base) + "/" + name;
      let made = false;
      try {
        await mkdir(path, 0o700);
        made = true;
      } catch (error) {
        if (!hasCode(error, "EEXIST")) throw error;
      }
      const pinned = made ? await created(scope, path, "bad_root") : await folder(scope, path, "bad_root");
      const dir = await folder(scope, held(pinned) + "/.", "bad_root", read);
      checkOwner(await dir.stat({ bigint: true }), "bad_root", true);
      return dir;
    }
    const objects = await child("objects");
    const incoming = await child("incoming");
    await base.sync();
    return run({ root, objects, incoming }, scope);
  });
}
