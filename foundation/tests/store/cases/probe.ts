// In a disposable child only. Interpose at Node's public filesystem calls,
// before loading the package. Real calls, real data, real return values.
// Observe completion, not just invocation, of each durability barrier.
import fs from "node:fs";
import promises from "node:fs/promises";
import { syncBuiltinESMExports } from "node:module";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { Site } from "../fixtures/disk.ts";
import type { Job } from "../fixtures/peers.ts";

const { realpathSync, readlinkSync, statSync, appendFileSync, renameSync, symlinkSync, linkSync } = fs;

function pathOf(arg: unknown) {
  try {
    if (typeof arg === "number") return readlinkSync("/proc/self/fd/" + arg);
    const path = arg instanceof URL ? fileURLToPath(arg) : String(arg);
    return join(realpathSync(dirname(path)), basename(path));
  } catch { return ""; }
}

type Call = (...args: unknown[]) => unknown;
function wrap(target: object, name: string, fn: (original: Call, self: unknown, args: unknown[]) => unknown) {
  const methods = target as Record<string, Call>;
  const original = methods[name];
  methods[name] = function (...args) { return fn(original, this, args); };
}

export async function instrument(s: Site, action: Job["action"]) {
  const events: string[] = [];
  if (!["grow", "swap", "link swap", "redirect", "trace"].includes(action)) return events;
  const handle = await promises.open(s.root, "r");
  const proto = Object.getPrototypeOf(handle);
  await handle.close();
  const leaf = join(s.source, "ok.html");
  const movie = join(s.source, "movie");

  function beforeOpen(arg: unknown) {
    if (events.length || pathOf(arg) !== leaf) return;
    if (action === "swap" || action === "link swap") {
      // The directory entry now names a hard link or a symbolic link.
      renameSync(leaf, join(s.base, "prior"));
      if (action === "swap") linkSync(s.bait, leaf);
      else symlinkSync(s.bait, leaf);
      events.push("swapped");
    }
    if (action === "redirect") {
      // An open folder still leads to the real leaf. A path reopened
      // via the old parent now leads to the outside copy.
      renameSync(s.source, join(s.base, "prior"));
      symlinkSync(s.outside, s.source);
      events.push("redirected");
    }
  }

  function afterRead(path: string, result: unknown) {
    const n = typeof result === "number" ? result : Buffer.isBuffer(result) ? result.length :
      (result as { bytesRead?: number })?.bytesRead;
    if (!n) return;
    if (action === "grow" && path === movie && !events.length) {
      appendFileSync(movie, "!");
      events.push("grew after data");
    }
    if (action === "trace" && path === movie) events.push("read " + n);
  }

  function completed(name: string, path: string, args: unknown[], value: unknown) {
    if (name.startsWith("read")) afterRead(path, value);
    if (action !== "trace") return;
    if (name === "copyFile" && path === movie) events.push("second copy");
    if (name.endsWith("sync")) {
      if (path === s.objects) events.push("directory sync");
      if (dirname(path) === s.incoming) {
        const st = statSync(path);
        events.push("sync " + st.ino + " " + st.size);
      }
    }
    if (name === "link" && dirname(pathOf(args[1])) === s.objects) {
      const st = statSync(pathOf(args[1]));
      events.push("link " + st.ino + " " + (st.mode & 0o7777));
    }
  }

  for (const name of ["open", "readFile", "copyFile", "link", "read", "readv", "fsync", "fdatasync"]) {
    const before = (args: unknown[]) => {
      if (name === "open" || name === "readFile") beforeOpen(args[0]);
      return pathOf(args[0]);
    };
    wrap(fs, name + "Sync", (call, self, args) => {
      const path = before(args);
      // readFileSync may delegate to the public readSync. Count those
      // bytes once, at the deepest call the current Node release exposes.
      const prior = events.length;
      const result = call.apply(self, args);
      if (name !== "readFile" || prior === events.length) completed(name, path, args, result);
      return result;
    });
    wrap(fs, name, (call, self, args) => {
      const path = before(args);
      const callback = args.at(-1) as Call;
      args[args.length - 1] = function (this: unknown, ...output: unknown[]) {
        if (!output[0]) completed(name, path, args, output[1]);
        return callback.apply(this, output);
      };
      return call.apply(self, args);
    });
    if (["open", "readFile", "copyFile", "link"].includes(name)) {
      wrap(promises, name, async (call, self, args) => {
        const path = before(args);
        const result = await call.apply(self, args);
        completed(name, path, args, result);
        return result;
      });
    }
  }
  for (const name of ["read", "readv", "readFile", "sync", "datasync"]) {
    wrap(proto, name, async (call, self, args) => {
      const path = pathOf((self as { fd: number }).fd);
      const result = await call.apply(self, args);
      completed(name, path, args, result);
      return result;
    });
  }
  syncBuiltinESMExports();
  return events;
}
