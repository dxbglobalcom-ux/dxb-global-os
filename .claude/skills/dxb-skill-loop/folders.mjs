// A folder of a skill's files, as it is copied, sealed and compared (contract §4.4). No symbolic link is ever followed.
import { chmodSync, lstatSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { sha256, writeText } from "./common.mjs";

const isCache = (path) => /(^|\/)__pycache__\/|\.pyc$/.test(path);

/** What stands in a folder, itself included as "", by relative path: `{ sha256, x }` for a file, else its kind. */
function entriesOf(folder) {
  const found = new Map();
  const visit = (path) => {
    const file = join(folder, path), stat = lstatSync(file, { throwIfNoEntry: false });
    if (stat?.isDirectory()) {
      found.set(path, "folder");
      for (const name of readdirSync(file)) visit(path ? `${path}/${name}` : name);
    } else if (stat?.isSymbolicLink()) found.set(path, "link");
    else if (stat && !isCache(path)) {
      found.set(path, stat.isFile() ? { sha256: sha256(readFileSync(file)), x: Boolean(stat.mode & 0o100) } : "other");
    }
  };
  visit("");
  return new Map([...found].sort(([a], [b]) => (a < b ? -1 : 1)));
}

const isFile = (entry) => typeof entry === "object";
const isSameFile = (a, b) => isFile(a) && isFile(b) && a.sha256 === b.sha256 && a.x === b.x;

/** Every file of a folder by its relative path, sorted, with its content's sha256 and its executable bit. */
export const filesOf = (folder) => Object.fromEntries([...entriesOf(folder)].filter(([, entry]) => isFile(entry)));

/** The symbolic links in a folder by relative path, "" when the folder itself is one. */
export const linksIn = (folder) => [...entriesOf(folder)].filter(([, entry]) => entry === "link").map(([path]) => path);

/** What stands otherwise in a folder than its sealed `files` say, each as "changed x", "added x" or "removed x". */
export function differences(files, folder) {
  const now = entriesOf(folder);
  const standing = [...now.keys()].filter((path) => now.get(path) !== "folder");
  return [...new Set([...Object.keys(files), ...standing])].sort()
    .filter((path) => !isSameFile(files[path], now.get(path)))
    .map((path) => `${!files[path] ? "added" : !now.has(path) ? "removed" : "changed"} ${path || folder}`);
}

/** Writes over `to` what differs in `from`, and deletes nothing. Returns the paths written. */
export function copyOver(from, to) {
  const wanted = filesOf(from), standing = filesOf(to);
  const written = Object.keys(wanted).filter((path) => !isSameFile(wanted[path], standing[path]));
  for (const path of written) {
    const file = join(to, path);
    writeText(file, readFileSync(join(from, path)));
    const mode = statSync(file).mode;
    chmodSync(file, wanted[path].x ? mode | 0o111 : mode & ~0o111);
  }
  return written;
}
