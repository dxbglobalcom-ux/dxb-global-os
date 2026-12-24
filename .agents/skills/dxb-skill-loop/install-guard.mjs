// Which claim stands on a live skill and whether its process is at work (CONTRACT-INSTALL.md, B, E1), and the guard that
// refuses every step meanwhile (C2, R3, R4). It only reads.
import { basename, dirname, join } from "node:path";
import { Refusal, isObject, objectIn, readText } from "./common.mjs";
import { kindAt } from "./folders.mjs";
import { OpenFolder } from "./open-folder.mjs";

/** The claim is another's: whoever meets this has no claim and touches nothing more. */
export class Installing extends Refusal {
  constructor(detail) { super("E_INSTALLING", detail); }
}

export const claimPath = (live) => join(dirname(live), `.skill-loop-install-${basename(live)}`);
export const recordName = (number) => `claim-${number}.json`;
const numberOf = (name) => Number(name.match(/^claim-([1-9]\d*)\.json$/)?.[1] ?? 0);

// Who is at work.

const bootId = () => readText("/proc/sys/kernel/random/boot_id").trim();

/** The state and the start of a process, or null when there is none; throws whatever else the system answers. */
function processAt(pid) {
  let stat;
  try {
    stat = readText(`/proc/${pid}/stat`);
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw error;
  }
  // The second field, the command's name in brackets, may itself hold spaces and brackets.
  const fields = stat.slice(stat.lastIndexOf(")") + 2).split(" ");
  return { state: fields[0], started: fields[22 - 3] };
}

/** What a record says of the process that writes it. */
export const thisProcess = () => ({ pid: process.pid, started: processAt(process.pid).started, boot: bootId() });

/** Whether the process of a record still lives (B): it is cut off only when that is seen. */
function isAtWork({ pid, started, boot }) {
  try {
    const now = boot === bootId() ? processAt(pid) : null;
    return now !== null && now.started === started && !["Z", "X"].includes(now.state);
  } catch {
    return true;
  }
}

// What stands.

const PHASES = ["staging", "switching", "committed"];
const isText = (value) => typeof value === "string";
/** A path that stays below the folder it is taken from. */
const isPathBelow = (path) => isText(path) && path.split("/").every((name) => !["", ".", ".."].includes(name));

/** Whether a record has every field of E1. */
const isRecord = (record) => record !== null && PHASES.includes(record.phase) &&
  [record.at, record.loop, record.offer, record.ledgerId].every(isText) &&
  isObject(record.process) && Number.isInteger(record.process.pid) && [record.process.started, record.process.boot].every(isText) &&
  Array.isArray(record.files) && record.files.every((file) => isObject(file) && isPathBelow(file.path) &&
    (file.mode === null || (isText(file.mode) && /^[0-7]{4}$/.test(file.mode)))) &&
  Array.isArray(record.folders) && record.folders.every(isPathBelow);

/** The highest record in a claim folder with its number, `record` null when it cannot be read as one. */
function lastRecord(folder, names) {
  const number = Math.max(0, ...names.map(numberOf)), name = recordName(number);
  let record = null;
  try {
    if (kindAt(folder.at(name)) === "file") record = objectIn(folder.read(name));
  } catch { /* It stays unreadable. */ }
  return { number, record: isRecord(record) ? record : null };
}

/**
 * The claim that stands on a live skill, or null: `{ path, record, folder, number }`, the highest record with its number
 * and the open folder it was read in. `record` is null when nobody can read the claim.
 */
export function claimOn(live) {
  const path = claimPath(live);
  try {
    const kind = kindAt(path);
    if (kind === undefined) return null;
    if (kind === "folder") {
      const folder = new OpenFolder(path), { names } = folder, last = lastRecord(folder, names);
      // One that went while it was read is none: what stands there now is looked at.
      if (!folder.isAt(path)) return claimOn(live);
      return names.length ? { path, folder, ...last } : null;
    }
  } catch (error) {
    if (error.code === "ENOENT") return claimOn(live);
    if (error.code === "ENOTDIR") return null;
  }
  return { path, record: null };
}

/** The refusal that names a claim. */
export function installing({ path, record }) {
  if (!record) return new Installing(`${path}: a claim that is unreadable; no command ends it, the session does, as when-install-stops.md says`);
  const { phase, loop, process: { pid } } = record;
  return new Installing(`${path}: ${phase}, of the loop ${loop}, pid ${pid} ${isAtWork(record.process) ? "at work" : "cut off"}; ` +
    `the way out is install --loop ${loop} --restore`);
}

/** The guard (C2): refuses while a claim stands on this live skill; with `loop`, only one of that loop or an unreadable one. */
export function refuseInstalling(live, loop) {
  const claim = claimOn(live);
  if (claim && (loop === undefined || !claim.record || claim.record.loop === loop)) throw installing(claim);
}

/** What `--restore` may take over: a claim that is readable, of this loop and cut off (R3, R4). */
export function claimToRestore(live, loop) {
  const claim = claimOn(live);
  if (!claim) throw new Refusal("E_NO_CLAIM", `${claimPath(live)}: no install of this skill stands unfinished`);
  if (claim.record?.loop !== loop || isAtWork(claim.record.process)) throw installing(claim);
  return claim;
}
