import { accessSync, constants, lstatSync, realpathSync, readdirSync, statfsSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import { homedir, userInfo } from "node:os";
import { dirname, resolve } from "node:path";
import { isMainThread } from "node:worker_threads";
import { HANDS, WallRefused, address, fields, text, type Ask } from "./contract.ts";

const parts = new Set<string>();
const repo = resolve(import.meta.dirname, "../../..");
const within = (path: string, root: string) => path === root || path.startsWith(root + "/");

function allowedFolder(path: string | null, needed: boolean) {
  if (!needed) return path === null;
  if (!text(path) || path !== resolve(path) || within(path, repo)) return false;
  for (const root of parts) if (within(path, root)) return false;
  const parent = dirname(path);
  for (const home of [homedir(), userInfo().homedir]) {
    if (parent === home || (within(path, home) && path.slice(home.length).includes("/."))) return false;
  }
  try {
    if (realpathSync.native(parent) !== parent || lstatSync(path, { throwIfNoEntry: false })) return false;
    const stat = statSync(parent);
    return stat.isDirectory() && stat.uid === process.getuid!() && !(stat.mode & 0o022) &&
      ![0x01021994, 0x858458f6, 0x958458f6].includes(statfsSync(parent).type >>> 0);
  } catch { return false; }
}

function regular(path: string, right: number) {
  if (!text(path) || !path.startsWith("/")) return false;
  try {
    accessSync(path, right);
    return lstatSync(path).isFile();
  } catch { return false; }
}

function installed() {
  const require = createRequire(import.meta.url);
  try {
    return createRequire(require.resolve("@anthropic-ai/claude-agent-sdk"))
      .resolve("@anthropic-ai/claude-agent-sdk-linux-x64/claude");
  } catch { throw new WallRefused("not_started"); }
}

export function check(input: Ask) {
  if (!fields(input, ["owner", "hands", "folder", "runtime", "login", "maker"], true)) throw new WallRefused("ask");
  const { owner, hands, folder, runtime, login, maker } = input;
  if (typeof owner !== "string" || !/^[a-z0-9]{1,24}$/.test(owner)) throw new WallRefused("owner");
  if (!Array.isArray(hands) || hands.length > 4 || new Set(hands).size !== hands.length ||
    ![...hands].every(h => typeof h === "string" && Object.hasOwn(HANDS, h))) throw new WallRefused("hands");
  if (!allowedFolder(folder, !!hands.length)) throw new WallRefused("folder");
  if (runtime !== null && !regular(runtime, constants.X_OK)) throw new WallRefused("runtime");
  if (!(fields(login, ["token"], true) && "token" in login && typeof login.token === "string" &&
        /^[!-~]{1,4096}$/.test(login.token)) &&
      !(fields(login, ["file"], true) && "file" in login && regular(login.file, constants.R_OK))) {
    throw new WallRefused("login");
  }
  if (!address(maker)) throw new WallRefused("maker");
  if (!isMainThread) throw new WallRefused("thread");
  if (folder) {
    let disk;
    try { disk = statfsSync(dirname(folder)); }
    catch { throw new WallRefused("disk"); }
    if (disk.bavail * disk.bsize < 150 * 1024 ** 3) throw new WallRefused("disk");
  }
  return { owner, hands: [...hands], folder, runtime: runtime ?? installed(), login: { ...login }, maker };
}

export function reserve(folder: string) {
  parts.add(folder);
  return () => parts.delete(folder);
}

// This is the last host walk. Once the seat starts even a directory name is untrusted.
export function checkInputs(folder: string | null) {
  if (!folder) return;
  const pending = [Buffer.from(folder)];
  try {
    while (pending.length) {
      const path = pending.pop()!;
      if (!lstatSync(path).isDirectory()) throw new WallRefused("folder");
      for (const name of readdirSync(path, { encoding: "buffer" })) {
        const child = Buffer.concat([path, Buffer.from("/"), name]);
        const stat = lstatSync(child);
        if (stat.isDirectory()) pending.push(child);
        else if (!stat.isFile() || stat.nlink !== 1) throw new WallRefused("folder");
      }
    }
  } catch { throw new WallRefused("folder"); }
}
