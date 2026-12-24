// The files an install writes (CONTRACT-INSTALL.md, E2, E4, F "The way back"): staged beside the live skill, switched into
// it one by one, and put back.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { sha256 } from "./common.mjs";
import { fileIn, isSameFile, kindAt } from "./folders.mjs";
import { Trouble, step } from "./install-trouble.mjs";

/** A side of the loop as an install takes it: its token, its folder and the manifest it was sealed with. */
export const sideOf = (loop, token) => ({ token, folder: loop.sideFolder(token), files: loop.key.sides[token].files });

const octal = (mode) => mode.toString(8).padStart(4, "0");

/** What a claim says of the files to write (B, E1): `files` in their order, and the `folders` they need that are not there. */
export function filesToWrite(old, copy, { entries }) {
  const files = Object.keys(copy.files).sort().filter((path) => !isSameFile(fileIn(old.files, path), copy.files[path]))
    .map((path) => ({ path, mode: fileIn(old.files, path) ? octal(entries.get(path).mode) : null }));
  const above = (path) => (dirname(path) === "." ? [] : [...above(dirname(path)), dirname(path)]);
  const folders = new Set(files.filter((file) => file.mode === null).flatMap((file) => above(file.path)));
  return { files, folders: [...folders].filter((path) => entries.get(path) !== "folder").sort() };
}

/** The bytes of a side's file, compared with its manifest as they are read. */
function sideBytes({ token, folder, files }, path) {
  const file = join(folder, path), bytes = kindAt(file) === "file" ? readFileSync(file) : null;
  if (!bytes || sha256(bytes) !== fileIn(files, path)?.sha256) throw new Trouble("E_SIDE_CHANGED", `${token}: changed ${path}`);
  return bytes;
}

/** Steps of which none stops the others: `attempt(name, act)` does one, `troubles` is what went wrong. */
function attempts() {
  const troubles = [], attempt = (name, act) => {
    try {
      step(name, act);
    } catch (error) {
      troubles.push(error);
    }
  };
  return { troubles, attempt };
}

/** The files a claim names, on their way between its folder and the live skill. File `n` is staged as `new-<n>` and `old-<n>`. */
export class FilesToWrite {
  /** How many this process has switched. */
  switched = 0;
  /** The folders it has made in the live skill, by path. */
  made = [];
  #live;
  #claim;
  #old;
  #copy;
  #reach;

  constructor({ live, claim, old, copy, reach }) {
    this.#live = live;
    this.#claim = claim;
    this.#old = old;
    this.#copy = copy;
    this.#reach = reach;
  }

  get #paths() { return this.#claim.record.files.map((file) => file.path); }
  get #numbered() { return this.#claim.record.files.map((file, i) => ({ ...file, n: i + 1 })); }

  /** E2. */
  stage() {
    for (const file of this.#numbered) {
      step(file.path, () => {
        this.#claim.stage(`new-${file.n}`, sideBytes(this.#copy, file.path), (given) => this.#bitsOfNew(file, given));
        if (file.mode !== null) this.#stageOld(file);
      });
      this.#reach(`staged-${file.n}`, file.path);
    }
  }

  #stageOld({ n, path, mode }) { this.#claim.stage(`old-${n}`, sideBytes(this.#old, path), () => parseInt(mode, 8)); }

  /** The live file's bits, or for a new file those the system gives; the three executable ones as the copy has them. */
  #bitsOfNew({ path, mode }, given) {
    const bits = mode === null ? given : parseInt(mode, 8), { x } = fileIn(this.#copy.files, path);
    if (x === (fileIn(this.#old.files, path)?.x ?? false)) return bits;
    return x ? bits | 0o111 : bits & ~0o111;
  }

  /** E4: every file checked and switched in the same open folder. */
  switchAll() {
    for (const file of this.#numbered) {
      this.#reach(`before-${file.n}`, file.path);
      step(file.path, () => this.#switch(file));
      this.#reach(`after-${file.n}`, file.path);
    }
  }

  #switch({ n, path }) {
    const staged = `new-${n}`, before = fileIn(this.#old.files, path);
    this.#claim.refuseLost();
    if (!isSameFile(this.#claim.staged(staged), fileIn(this.#copy.files, path))) {
      throw new Trouble(null, `${path}: ${staged} in the claim folder is no longer the copy's file`);
    }
    this.#live.inPlace(path, (place) => {
      const refuseOther = () => {
        const { entry } = place;
        if (entry === "link") throw new Trouble("E_SYMLINK", `${path}: a link stands in its place`);
        if (before ? !isSameFile(entry, before) : entry !== undefined) {
          throw new Trouble("E_LIVE_CHANGED", `${!before ? "added" : entry === undefined ? "removed" : "changed"} ${path}`);
        }
      };
      refuseOther();
      // Somebody may have written into a folder between its making and its opening.
      if (place.makeFolders((folder) => this.made.push(folder))) refuseOther();
      this.#claim.switchTo(staged, place.folder, place.name);
      this.switched++;
    });
  }

  /** E5: syncs the folders in which a file was switched or a folder made. */
  sync() { this.#live.syncFoldersOf([...this.#paths, ...this.made]); }

  /**
   * The way back, steps 1 to 3 without the look: what holds the copy's bytes gets the old side's again, then the
   * `folders` go that are empty. A step that fails does not stop the others; returns what went wrong.
   */
  putBack(folders) {
    const { troubles, attempt } = attempts();
    for (const file of this.#numbered.reverse()) attempt(file.path, () => this.#putBackOne(file));
    this.#removeFolders(folders, attempt);
    this.#live.syncFoldersOf([...this.#paths, ...folders], attempt);
    return troubles;
  }

  /** F1, before the clearing: the folders this process made go again that are empty. Returns what went wrong. */
  unmakeFolders() {
    const { troubles, attempt } = attempts();
    this.#removeFolders(this.made, attempt);
    this.#live.syncFoldersOf(this.made, attempt);
    return troubles;
  }

  /** Takes away the folders that are empty, the deepest first. */
  #removeFolders(folders, attempt) {
    for (const path of folders.toReversed()) attempt(path, () => this.#live.inPlace(path, (place) => place.removeEmpty()));
  }

  #putBackOne(file) {
    const { n, path, mode } = file;
    this.#reach(`back-${n}`, path);
    this.#live.inPlace(path, (place) => {
      // Anything else at that place is not what the install wrote: it is left.
      const isOurs = () => isSameFile(place.entry, fileIn(this.#copy.files, path));
      if (!isOurs()) return;
      if (mode === null) {
        place.folder.remove(place.name);
        return;
      }
      if (!isSameFile(this.#claim.staged(`old-${n}`), fileIn(this.#old.files, path))) this.#stageOld(file);
      if (isOurs()) this.#claim.switchTo(`old-${n}`, place.folder, place.name);
    });
  }
}
