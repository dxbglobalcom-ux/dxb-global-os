// What a session leaves on the disk (piece 12's SPEC §4, "The disk"): looked at before and after each session,
// by names and counts alone. No file's contents are ever written anywhere.
import { readFileSync, readdirSync, statSync } from "node:fs";
import type { Dirent } from "node:fs";
import { join } from "node:path";
import { codeOf } from "./finding.ts";
import type { Finding } from "./finding.ts";

/**
 * One look. `claudeJsonModified` is `~/.claude.json`'s modification time — other sessions of this machine write
 * that file too, so a change is not the trial's alone — or `absent`, or `unread` when the file could not be looked
 * at. `claudeJsonNamesIt` counts how often the file holds one of the session's own names: a count, read in the
 * runner's memory — or `unread` when the file stands and could not be read. `underClaude` are the paths under
 * `~/.claude/` that hold one of them; `unreadable` counts the directories there that stand and could not be
 * listed — what they hold was not looked at.
 */
export type DiskLook = { claudeJsonModified: string; claudeJsonNamesIt: number | "unread"; underClaude: string[]; unreadable: number };

/** What a walk found: every path under a directory, relative to it, and how many directories in it could not be listed. */
type Walked = { paths: string[]; unreadable: number };

/** A path that does not stand: no such entry, or a step on its way that is no directory. Any other failure is a path that stands and could not be read. */
const notStanding = (error: unknown): boolean => {
  const code = codeOf(error);
  return code === "ENOENT" || code === "ENOTDIR";
};

/**
 * Walks a directory. A directory that goes away while it is walked is passed over — other sessions work there —
 * but one that stands and cannot be listed is counted, never taken for empty.
 */
function walk(directory: string, within = ""): Walked {
  let entries: Dirent[];
  try {
    entries = readdirSync(join(directory, within), { withFileTypes: true });
  } catch (error) {
    return { paths: [], unreadable: notStanding(error) ? 0 : 1 };
  }
  const below = entries.map((entry): Walked => {
    const path = join(within, entry.name);
    if (!entry.isDirectory()) return { paths: [path], unreadable: 0 };
    const inside = walk(directory, path);
    return { paths: [path, ...inside.paths], unreadable: inside.unreadable };
  });
  return { paths: below.flatMap((walked) => walked.paths), unreadable: below.reduce((count, walked) => count + walked.unreadable, 0) };
}

/**
 * Looks for a session's own names in the runtime's two places of this user's home: its directory's name (SPEC
 * §4), and its id once the runtime has given it — what the runtime keeps per session is filed under the id.
 */
export function lookAtTheDisk(home: string, names: readonly string[]): DiskLook {
  const claudeJson = lookAtClaudeJson(join(home, ".claude.json"), names);
  const walked = walk(join(home, ".claude"));
  const underClaude = walked.paths.filter((path) => names.some((name) => path.includes(name)));
  return { ...claudeJson, underClaude: underClaude.sort(), unreadable: walked.unreadable };
}

/**
 * `~/.claude.json`, by the walk's rule: a file that does not stand holds no name; one that stands and could not be
 * read — its mode, a directory in its place, the disk — is `unread`, never taken for one that holds none. A file
 * gone between its time and its reading does not stand at the reading: it is answered as a file absent from the start.
 */
function lookAtClaudeJson(path: string, names: readonly string[]): Pick<DiskLook, "claudeJsonModified" | "claudeJsonNamesIt"> {
  let modified: string;
  try {
    modified = statSync(path).mtime.toISOString();
  } catch (error) {
    return notStanding(error) ? { claudeJsonModified: "absent", claudeJsonNamesIt: 0 } : { claudeJsonModified: "unread", claudeJsonNamesIt: "unread" };
  }
  let text: string;
  try {
    text = readFileSync(path, "utf8");
  } catch (error) {
    return notStanding(error) ? { claudeJsonModified: "absent", claudeJsonNamesIt: 0 } : { claudeJsonModified: modified, claudeJsonNamesIt: "unread" };
  }
  return { claudeJsonModified: modified, claudeJsonNamesIt: names.reduce((count, name) => count + text.split(name).length - 1, 0) };
}

/**
 * What stayed after every session had ended and its directory was removed: the names, or none — with the most
 * directories any of the last looks could not list (each look walks the same tree, so they are not added up), and
 * how often `~/.claude.json` named a session: a number when every look read it; `unread` when one could not and
 * the others found none; `<n>+unread` when they found n.
 */
export function diskFinding(atTheEnd: readonly DiskLook[] | undefined): Finding {
  if (atTheEnd === undefined) return { name: "disk.left", value: "unclear", details: "the trial did not reach its last look" };
  const names = atTheEnd.flatMap((look) => look.underClaude);
  const counts = atTheEnd.map((look) => look.claudeJsonNamesIt);
  const named = counts.reduce<number>((count, it) => count + (it === "unread" ? 0 : it), 0);
  const claudeJson = !counts.includes("unread") ? String(named) : named === 0 ? "unread" : `${named}+unread`;
  const unreadable = Math.max(0, ...atTheEnd.map((look) => look.unreadable));
  return { name: "disk.left", value: names.length === 0 ? "none" : names.join(","), details: `under=~/.claude/ unreadable=${unreadable} claude_json_names_a_trial_session=${claudeJson}` };
}
