// A folder held open, in which everything is done by bare name (CONTRACT-INSTALL.md, E: "No link is ever written
// through"). Whatever is put in the place of a folder on the way to it afterwards, the work stays in the folder that
// was opened.
import {
  closeSync, constants, fchmodSync, fstatSync, fsyncSync, linkSync, lstatSync, mkdirSync, openSync, readFileSync, readdirSync,
  renameSync, rmdirSync, unlinkSync, writeFileSync,
} from "node:fs";
import { entryAt, kindAt } from "./folders.mjs";

const { O_CREAT, O_DIRECTORY, O_EXCL, O_NOFOLLOW, O_RDONLY, O_WRONLY } = constants;

export class OpenFolder {
  #fd;

  /** Fails with `ENOTDIR` when a link or anything else but a folder is there. */
  constructor(path) { this.#fd = openSync(path, O_RDONLY | O_DIRECTORY | O_NOFOLLOW); }

  close() { closeSync(this.#fd); }
  sync() { fsyncSync(this.#fd); }

  /** The path of something in this folder, whatever the folder is called by now. */
  at(name) { return `/proc/self/fd/${this.#fd}/${name}`; }
  get names() { return readdirSync(`/proc/self/fd/${this.#fd}`); }
  /** What stands at a name: a file's `{ sha256, x, mode }`, else its kind, undefined for nothing. */
  entry(name) { return entryAt(this.at(name)); }
  read(name) { return readFileSync(this.at(name)); }

  /** Whether this very folder is what stands at a path. */
  isAt(path) {
    const own = fstatSync(this.#fd, { bigint: true }), there = lstatSync(path, { bigint: true, throwIfNoEntry: false });
    return there?.ino === own.ino && there.dev === own.dev;
  }

  /**
   * Makes a new file, whole, with its permission bits, and synced; when that fails there is none. `bitsFrom` gives the
   * bits from those the system gave it.
   */
  make(name, bytes, bitsFrom = (given) => given) {
    const file = openSync(this.at(name), O_WRONLY | O_CREAT | O_EXCL | O_NOFOLLOW, 0o666);
    try {
      writeFileSync(file, bytes);
      fchmodSync(file, bitsFrom(fstatSync(file).mode & 0o7777));
      fsyncSync(file);
    } catch (error) {
      this.remove(name);
      throw error;
    } finally {
      closeSync(file);
    }
  }

  makeFolder(name) { mkdirSync(this.at(name)); }
  /** Renames onto whatever file is there. */
  move(name, to, as) { renameSync(this.at(name), to.at(as)); }
  /** Gives a file a second name; fails with `EEXIST` when that name is there. */
  link(name, to, as) { linkSync(this.at(name), to.at(as)); }

  /** Takes a file away; one that is not there is no failure. */
  remove(name) { ignoring(["ENOENT"], () => unlinkSync(this.at(name))); }
  /** Takes a folder away when it is empty, and leaves anything else; fails only for one that is empty and stays. */
  removeEmpty(name) {
    try {
      ignoring(["ENOENT", "ENOTEMPTY", "EEXIST", "ENOTDIR"], () => rmdirSync(this.at(name)));
    } catch (error) {
      // Where the folder above may not be written, the system says so before it looks whether this one is empty.
      if (this.#mayBeEmpty(name)) throw error;
    }
  }

  /** Whether an empty folder stands at a name, or one that cannot be looked into. */
  #mayBeEmpty(name) {
    const path = this.at(name);
    try {
      return kindAt(path) === "folder" && readdirSync(path).length === 0;
    } catch {
      return true;
    }
  }
}

function ignoring(codes, act) {
  try {
    act();
  } catch (error) {
    if (!codes.includes(error.code)) throw error;
  }
}
