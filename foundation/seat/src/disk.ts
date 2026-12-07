// What a session leaves on the disk (piece 12's SPEC §4, "The disk"): looked at before and after each session,
// by names and counts alone. No file's contents are ever written anywhere.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import type { Finding } from "./finding.ts";

/**
 * One look. `claudeJsonModified` is `~/.claude.json`'s modification time — other sessions of this machine write
 * that file too, so a change is not the trial's alone. `claudeJsonNamesIt` counts how often the file holds one
 * of the session's own names: a count, read in the runner's memory. `underClaude` are the paths under
 * `~/.claude/` that hold one of them.
 */
export type DiskLook = { claudeJsonModified: string; claudeJsonNamesIt: number; underClaude: string[] };

/** Every path under a directory, relative to it. A directory that goes away while it is walked is passed over: other sessions work there. */
function pathsUnder(directory: string, within = ""): string[] {
  let entries;
  try {
    entries = readdirSync(join(directory, within), { withFileTypes: true });
  } catch {
    return [];
  }
  return entries.flatMap((entry) => {
    const path = join(within, entry.name);
    return entry.isDirectory() ? [path, ...pathsUnder(directory, path)] : [path];
  });
}

/**
 * Looks for a session's own names in the runtime's two places of this user's home: its directory's name (SPEC
 * §4), and its id once the runtime has given it — what the runtime keeps per session is filed under the id.
 */
export function lookAtTheDisk(home: string, names: readonly string[]): DiskLook {
  const claudeJson = join(home, ".claude.json");
  let claudeJsonModified = "absent";
  let claudeJsonNamesIt = 0;
  try {
    claudeJsonModified = statSync(claudeJson).mtime.toISOString();
    const text = readFileSync(claudeJson, "utf8");
    claudeJsonNamesIt = names.reduce((count, name) => count + text.split(name).length - 1, 0);
  } catch {
    // No such file, or it went away between the two readings: it holds no name.
  }
  const underClaude = pathsUnder(join(home, ".claude")).filter((path) => names.some((name) => path.includes(name)));
  return { claudeJsonModified, claudeJsonNamesIt, underClaude: underClaude.sort() };
}

/** What stayed after every session had ended and its directory was removed: the names, or none. */
export function diskFinding(atTheEnd: readonly DiskLook[] | undefined): Finding {
  if (atTheEnd === undefined) return { name: "disk.left", value: "unclear", details: "the trial did not reach its last look" };
  const names = atTheEnd.flatMap((look) => look.underClaude);
  const named = atTheEnd.reduce((count, look) => count + look.claudeJsonNamesIt, 0);
  return { name: "disk.left", value: names.length === 0 ? "none" : names.join(","), details: `under=~/.claude/ claude_json_names_a_trial_session=${named}` };
}
