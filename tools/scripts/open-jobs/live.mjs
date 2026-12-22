// Which talks are open now: Claude Code's own small file for each running process, believed only when that very process runs.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const STATUS = { busy: "working", idle: "waiting", waiting: "waiting" };

/** The start time of a process as the kernel tells it, or null. The name before it may itself hold spaces and brackets. */
function startOf(procDir, pid) {
  try {
    const stat = readFileSync(join(procDir, String(pid), "stat"), "utf8");
    return stat.slice(stat.lastIndexOf(")") + 2).split(" ")[19] ?? null;
  } catch {
    return null;
  }
}

function readJson(path) {
  try {
    return JSON.parse(readFileSync(path, "utf8"));
  } catch {
    return null; // half-written, or gone meanwhile: the next look sees it
  }
}

export function openTalks({ liveDir, procDir = "/proc", cwd }) {
  let names;
  try {
    names = readdirSync(liveDir).filter((n) => /^\d+\.json$/.test(n));
  } catch {
    return new Map();
  }
  const open = new Map();
  for (const name of names) {
    const s = readJson(join(liveDir, name));
    if (!s?.sessionId || s.cwd !== cwd || String(s.entrypoint).startsWith("sdk-")) continue;
    if (startOf(procDir, s.pid) !== String(s.procStart)) continue;
    const at = Number(s.updatedAt) || 0;
    if (open.get(s.sessionId)?.at > at) continue;
    open.set(s.sessionId, { pid: s.pid, at, status: STATUS[s.status] ?? "open" });
  }
  return open;
}
