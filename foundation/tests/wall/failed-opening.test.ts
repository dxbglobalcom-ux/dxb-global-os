import assert from "node:assert/strict";
import fs from "node:fs";
import { syncBuiltinESMExports } from "node:module";

// A refused opening, the box it started and what it could not take away (SPEC piece 32, decisions 3 and
// 17; the store's rule that nothing is collected after wall.still_alive). One file: under vitest it
// registers the trials, and each trial runs this same file again as its case, in a process of its own,
// as it runs cases/*.ts.
if (process.env.VITEST) {
  const { trial } = await import("./fixtures/trial.ts");
  const self = "../failed-opening.test";
  trial(self, "A A box not seen gone by the drain of a refused opening makes it wall.still_alive", "alive");
  trial(self, "A A refused opening whose box is gone keeps its first refusal unchanged", "gone");
  trial(self, "A A folder whose removal fails is left and said by wall.not_cleared, its path stays taken", "folder");
  trial(self, "A The wall's own place whose removal fails is said by wall.not_cleared, the path opens again", "place");
  trial(self, "A A folder and a place both left are named in that order", "both");
  trial(self, "A A box not seen gone outranks a folder left, and wall.still_alive names the folder", "alive-folder");
  trial(self, "A wall.still_alive over wall.not_started holds no part of a sign-in the launch said", "words");
  trial(self, "A A wall without a folder whose box is not seen gone is refused wall.still_alive", "bare");
} else {
  const { openWall } = await import("./fixtures/contract.ts");
  const { intercept, refuse } = await import("./fixtures/filesystem.ts");
  const { bounded, limit } = await import("./fixtures/limits.ts");
  const { observe } = await import("./fixtures/observe.ts");
  const { ask, cleared, close, folder, marker, owner, pass, refused, root, scratch, variant } =
    await import("./fixtures/seat.ts");

  // What each case plants and what must be read after it, word for word. `box`: the first box's scope
  // as the wall is shown it. `left`: the removals refused, so that what they were to take away stands.
  // `again`: the same path asked for once more, after the test's own hand took away what was left.
  type Case = { box: "goes" | "stays" | "never made"; left: string[]; code: string; message: string;
    again?: "folder" | "opens" };
  const cases: Record<string, Case> = {
    alive: { box: "stays", left: [], code: "still_alive", message: "wall.still_alive wall.not_tight folder",
      again: "folder" },
    gone: { box: "goes", left: [], code: "not_tight", message: "wall.not_tight folder" },
    folder: { box: "goes", left: ["folder"], code: "not_cleared",
      message: "wall.not_cleared folder wall.not_tight folder", again: "folder" },
    place: { box: "goes", left: ["place"], code: "not_cleared",
      message: "wall.not_cleared place wall.not_tight folder", again: "opens" },
    both: { box: "goes", left: ["folder", "place"], code: "not_cleared",
      message: "wall.not_cleared folder place wall.not_tight folder", again: "folder" },
    "alive-folder": { box: "stays", left: ["folder"], code: "still_alive",
      message: "wall.still_alive folder wall.not_tight folder", again: "folder" },
    words: { box: "never made", left: [], code: "still_alive",
      message: "wall.still_alive wall.not_started the launch said [redacted] and went", again: "folder" },
    bare: { box: "never made", left: [], code: "still_alive",
      message: "wall.still_alive wall.not_started the launch said [redacted] and went" },
  };
  const plan = cases[variant];
  const asked = variant === "bare" ? { ...ask, hands: [], folder: null } : ask;

  // The first box runs and ends for real; what it left in the folder reads otherwise, so the opening is
  // refused wall.not_tight folder after its box has stood. Withdrawn before a path is to open again.
  let misread = true;
  intercept(["readFile"], (path, value) => misread && path.startsWith(folder + "/") ? "planted" : value);

  // Keep reporting the first box's scope as standing after its real disappearance, as cases/disk.ts does
  // for a head. Only that one path is touched, and only once it was really seen; restored in finally.
  let unit = "";
  let seen = false;
  let kept = false;
  const { statSync: stat } = fs;
  if (plan.box !== "goes") {
    observe(launch => {
      unit ||= launch.args[launch.args.indexOf("--unit") + 1] ?? "";
      // A launch that says its own words and makes no box, as cases/clearing.ts has it: the first refusal
      // is wall.not_started, the sign-in stands in what it ends with, and the scope is shown from the start.
      if (plan.box !== "never made") return;
      launch.file = "/bin/sh";
      launch.args = [launch.file, "-c", 'printf %s "$1" >&2; exit 23', "launch",
        "the launch said " + marker + " and went"];
    });
    Reflect.set(fs, "statSync", (candidate: fs.PathLike, options?: fs.StatSyncOptions) => {
      if (!unit || !String(candidate).endsWith("/" + unit)) return stat(candidate, options);
      if (stat(candidate, { throwIfNoEntry: false })) seen = true;
      else if (seen || plan.box === "never made") {
        kept = true;
        return stat(root, options);
      }
      return stat(candidate, options);
    });
    syncBuiltinESMExports();
  }

  // A removal named in `left` is refused *before* anything is taken away, once: what it was to take
  // away still stands, and the test's own hand can take it away afterwards.
  let place = "";
  const refusals: string[] = [];
  intercept(["mkdtemp"], (_path, result) => {
    if (typeof result === "string") place ||= result;
    return result;
  });
  refuse("rm", path => {
    const name = path === folder ? "folder" : path === place ? "place" : "";
    if (!plan.left.includes(name) || refusals.includes(name)) return;
    refusals.push(name);
    return Object.assign(Error("planted removal failure"), { code: "EIO" });
  });

  const began = performance.now();
  let message = "";
  try {
    message = await bounded("refused opening " + variant, refused(plan.code, () => openWall(asked), variant));
  } finally {
    Reflect.set(fs, "statSync", stat);
    syncBuiltinESMExports();
  }
  const elapsed = performance.now() - began;

  assert.equal(message, plan.message, "the refusal does not say what happened");
  if (plan.box !== "goes") {
    assert.match(unit, new RegExp("^dxb-seat-" + owner + "-[a-z0-9]{12}-hand-1\\.scope$"), "first box: " + unit);
    assert(kept && seen === (plan.box === "stays"),
      "the first box's scope was never seen standing and then asked for after it went");
    assert(elapsed >= limit.lingering - limit.clockSlack, "premature wall.still_alive after " + elapsed + " ms");
  }
  assert.deepEqual(refusals.sort(), plan.left, "a planted removal failure never happened");

  // What a refused removal was to take away still stands; every other step was done: the folder, the
  // wall's own place, every real scope.
  assert.equal(fs.existsSync(folder), plan.left.includes("folder"), "the part's folder after a refused opening");
  assert.deepEqual(scratch(), plan.left.includes("place") ? [place.slice("/tmp/".length)] : [],
    "the wall's own place after a refused opening");
  if (plan.left.includes("folder")) fs.rmSync(folder, { recursive: true });
  if (plan.left.includes("place")) fs.rmSync(place, { recursive: true });
  cleared("refused opening " + variant);

  // Where a box may still live or the folder was left, no later wall of this process opens that path
  // again (decisions 3 and 17), also now that the folder is gone; elsewhere the path is free again.
  if (plan.again === "folder") {
    await bounded("the same path again",
      refused("folder", () => openWall(ask), "the same path after wall." + plan.code));
    cleared("the same path again");
  }
  if (plan.again === "opens") {
    misread = false;
    await close(await bounded("the same path again", openWall(ask)));
  }
  pass();
}
