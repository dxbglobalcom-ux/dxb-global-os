// A file only he can read, written whole beside its place and renamed into it.
import { chmodSync, mkdirSync, renameSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";

export function privateFolder(path) {
  mkdirSync(path, { recursive: true, mode: 0o700 });
  return path;
}

export function writePrivate(path, text) {
  const beside = join(privateFolder(dirname(path)), `.${basename(path).slice(0, 40)}.${process.pid}.tmp`);
  writeFileSync(beside, text, { mode: 0o600 });
  chmodSync(beside, 0o600);
  renameSync(beside, path);
}
