import assert from "node:assert/strict";
import fs from "node:fs";
import { syncBuiltinESMExports } from "node:module";

// A refused opening and the box it started (SPEC piece 32, decisions 3 and 17; the store's rule that
// nothing is collected after wall.still_alive). One file: under vitest it registers the trials, and each
// trial runs this same file again as its case, in a process of its own, as it runs cases/*.ts.
if (process.env.VITEST) {
  const { trial } = await import("./fixtures/trial.ts");
  const self = "../failed-opening.test";
  trial(self, "A A box not seen gone by the drain of a refused opening makes it wall.still_alive", "alive");
  trial(self, "A A refused opening whose box is gone keeps its first refusal unchanged", "gone");
  trial(self, "A After a failed drain and a failed removal the next removal is still done", "removal");
} else {
  const { openWall } = await import("./fixtures/contract.ts");
  const { intercept } = await import("./fixtures/filesystem.ts");
  const { bounded, limit } = await import("./fixtures/limits.ts");
  const { observe } = await import("./fixtures/observe.ts");
  const { ask, cleared, folder, owner, pass, refused, root, variant } = await import("./fixtures/seat.ts");

  // The first box runs and ends for real; what it left in the folder reads otherwise, so the opening is
  // refused wall.not_tight folder after its box has stood.
  intercept(["readFile"], (path, value) => path.startsWith(folder + "/") ? "planted" : value);

  // Keep reporting the first box's scope as standing after its real disappearance, as cases/disk.ts does
  // for a head. Only that one path is touched, and only once it was really seen; restored in finally.
  let unit = "";
  let seen = false;
  let kept = false;
  const { statSync: stat } = fs;
  if (variant !== "gone") {
    observe(launch => { unit ||= launch.args[launch.args.indexOf("--unit") + 1] ?? ""; });
    Reflect.set(fs, "statSync", (candidate: fs.PathLike, options?: fs.StatSyncOptions) => {
      if (!unit || !String(candidate).endsWith("/" + unit)) return stat(candidate, options);
      if (stat(candidate, { throwIfNoEntry: false })) seen = true;
      else if (seen) {
        kept = true;
        return stat(root, options);
      }
      return stat(candidate, options);
    });
    syncBuiltinESMExports();
  }

  // The wall's own place fails to go *after* it went (as cases/clearing.ts), so the planted failure
  // leaves nothing itself; the folder's removal comes after it.
  const temporary = new Set<string>();
  let injected = "";
  if (variant === "removal") {
    intercept(["mkdtemp"], (_path, result) => {
      if (typeof result === "string") temporary.add(result);
      return result;
    });
    intercept(["rm"], (path, value) => {
      if (injected || !temporary.has(path)) return value;
      injected = path;
      throw Object.assign(Error("planted removal failure"), { code: "EIO" });
    });
  }

  const began = performance.now();
  let message = "";
  try {
    message = await bounded("refused opening " + variant,
      refused(variant === "gone" ? "not_tight" : "still_alive", () => openWall(ask), variant));
  } finally {
    Reflect.set(fs, "statSync", stat);
    syncBuiltinESMExports();
  }
  const elapsed = performance.now() - began;

  if (variant === "gone") {
    assert.equal(message, "wall.not_tight folder", "the first refusal changed");
  } else {
    assert.match(unit, new RegExp("^dxb-seat-" + owner + "-[a-z0-9]{12}-hand-1\\.scope$"), "first box: " + unit);
    assert(seen && kept, "the first box's scope was never seen standing and then asked for after it went");
    assert.equal(message, "wall.still_alive wall.not_tight folder", "the first refusal is not named");
    assert(elapsed >= limit.lingering - limit.clockSlack, "premature wall.still_alive after " + elapsed + " ms");
  }
  if (variant === "removal") assert(injected, "the removal of the wall's own place never failed");

  // The steps after a failed one were done: the folder, the wall's own place, every real scope.
  assert(!fs.existsSync(folder), "part folder left after a refused opening");
  cleared("refused opening " + variant);

  // Where a box may still live, no later wall of this process opens that path again (decision 17).
  if (variant === "alive") {
    await bounded("the same path again", refused("folder", () => openWall(ask), "the same path after wall.still_alive"));
    cleared("the same path again");
  }
  pass();
}
