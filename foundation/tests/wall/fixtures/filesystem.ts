import fs from "node:fs";
import { syncBuiltinESMExports } from "node:module";

// Only the trial's own Node process. Present an OS observation at the same
// boundary whether the caller used a named or a default import.
export function intercept(methods: string[], change: (path: string, value: unknown) => unknown) {
  for (const method of methods) {
    for (const [object, name, style] of [[fs, method + "Sync", "sync"], [fs.promises, method, "promise"],
      [fs, method, "callback"]] as const) {
      const original = Reflect.get(object, name);
      if (typeof original !== "function") continue;
      Reflect.set(object, name, new Proxy(original, {
        apply(fn, receiver, args) {
          const path = String(args[0]);
          const finish = (result: unknown) => change(path, result);
          if (style === "callback") {
            const callback = args.pop();
            args.push((err: Error | null, result: unknown) => {
              if (err) return callback(err);
              let answer;
              try { answer = finish(result); } catch (error) { return callback(error); }
              callback(null, answer);
            });
          }
          const result = Reflect.apply(fn, receiver, args);
          if (style === "promise") return Promise.resolve(result).then(finish);
          return style === "sync" ? finish(result) : result;
        },
      }));
    }
  }
  syncBuiltinESMExports();
}

// Refuse a synchronous call before the OS is asked: what it was to change still stands.
export function refuse(method: string, why: (path: string) => Error | undefined) {
  Reflect.set(fs, method + "Sync", new Proxy(Reflect.get(fs, method + "Sync"), {
    apply(fn, receiver, args) {
      const error = why(String(args[0]));
      if (error) throw error;
      return Reflect.apply(fn, receiver, args);
    },
  }));
  syncBuiltinESMExports();
}

export function freeSpace(bytes: number) {
  let measured = false;
  intercept(["statfs"], (_path, result) => {
    measured = true;
    const stats = result as fs.StatsFs | fs.BigIntStatsFs;
    const count = Math.floor(bytes / Number(stats.bsize));
    const blocks = typeof stats.bavail === "bigint" ? BigInt(count) : count;
    return { ...stats, bavail: blocks, bfree: blocks };
  });
  return () => measured;
}
