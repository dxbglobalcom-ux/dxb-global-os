// A folder of a skill's files, as it is copied, sealed and compared (contract §4.4). No symbolic link is ever followed.
import { chmodSync, constants, lstatSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { sha256, writeText } from "./common.mjs";

const isCache = (path) => /(^|\/)__pycache__\/|\.pyc$/.test(path);

function kindOf(stat) {
  if (!stat) return undefined;
  return stat.isFile() ? "file" : stat.isDirectory() ? "folder" : stat.isSymbolicLink() ? "link" : "other";
}
const statAt = (path) => lstatSync(path, { throwIfNoEntry: false });

/** What is at a path, no link followed: "file", "folder", "link", "other", or undefined for nothing. */
export const kindAt = (path) => kindOf(statAt(path));

/** What replaces a file just before it is opened is not followed when it is a link, and not waited for when it is a pipe. */
const STRICTLY = { flag: constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK };

/** The same, but of a file, the only kind that is opened, `{ sha256, x, mode }`. */
export function entryAt(path) {
  const stat = statAt(path), kind = kindOf(stat);
  if (kind !== "file") return kind;
  return { sha256: sha256(readFileSync(path, STRICTLY)), x: Boolean(stat.mode & 0o100), mode: stat.mode & 0o7777 };
}

/** What stands in a folder, itself included as "", by relative path. */
function entriesOf(folder) {
  const found = new Map();
  const visit = (path) => {
    const at = join(folder, path), kind = kindAt(at);
    if (kind === undefined || (isCache(path) && kind !== "folder" && kind !== "link")) return;
    found.set(path, kind === "file" ? entryAt(at) : kind);
    if (kind === "folder") for (const name of readdirSync(at)) visit(path ? `${path}/${name}` : name);
  };
  visit("");
  return new Map([...found].sort(([a], [b]) => (a < b ? -1 : 1)));
}

const isFile = (entry) => typeof entry === "object";
export const isSameFile = (a, b) => isFile(a) && isFile(b) && a.sha256 === b.sha256 && a.x === b.x;
/** What sealed files hold at a path, undefined for nothing: `constructor` is a name like any other, so only an own key counts. */
export const fileIn = (files, path) => (Object.hasOwn(files, path) ? files[path] : undefined);

/**
 * One look at a folder: the `entries` that stand in it, the `links` among them, and `differencesFrom(files)`, what stands
 * otherwise than sealed files say, each `{ how, path }` with "changed", "added" or "removed". The folder itself is named
 * by its own path.
 */
export function lookAt(folder) {
  const entries = entriesOf(folder);
  const standing = [...entries.keys()].filter((path) => entries.get(path) !== "folder");
  return {
    entries,
    links: standing.filter((path) => entries.get(path) === "link").map((path) => path || folder),
    differencesFrom: (files) => [...new Set([...Object.keys(files), ...standing])].sort()
      .filter((path) => !isSameFile(fileIn(files, path), entries.get(path)))
      .map((path) => ({ how: !fileIn(files, path) ? "added" : !entries.has(path) ? "removed" : "changed", path: path || folder })),
  };
}

/** Every file of a folder by its relative path, sorted, with its content's sha256 and its executable bit. */
export const filesOf = (folder) => Object.fromEntries([...entriesOf(folder)].filter(([, entry]) => isFile(entry))
  .map(([path, { sha256: sum, x }]) => [path, { sha256: sum, x }]));

/** The symbolic links in a folder by relative path, "" when the folder itself is one. */
export const linksIn = (folder) => [...entriesOf(folder)].filter(([, entry]) => entry === "link").map(([path]) => path);

/** What stands otherwise in a folder than its sealed `files` say, each as "changed x", "added x" or "removed x". */
export const differences = (files, folder) => lookAt(folder).differencesFrom(files).map(({ how, path }) => `${how} ${path}`);

/** Writes over `to` what differs in `from`, and deletes nothing. Returns the paths written. */
export function copyOver(from, to) {
  const wanted = filesOf(from), standing = filesOf(to);
  const written = Object.keys(wanted).filter((path) => !isSameFile(wanted[path], fileIn(standing, path)));
  for (const path of written) {
    const file = join(to, path);
    writeText(file, readFileSync(join(from, path)));
    const mode = statSync(file).mode;
    chmodSync(file, wanted[path].x ? mode | 0o111 : mode & ~0o111);
  }
  return written;
}
