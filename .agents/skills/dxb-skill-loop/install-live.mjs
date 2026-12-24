// The live skill's folder (CONTRACT-INSTALL.md, B, C4, C10, C11): where it stands, a look at it, and the way down to one
// file's place in it.
import { dirname, join, relative } from "node:path";
import { Refusal } from "./common.mjs";
import { kindAt, lookAt } from "./folders.mjs";
import { Trouble, step } from "./install-trouble.mjs";
import { OpenFolder } from "./open-folder.mjs";

/** Opens a folder; undefined when nothing is there. `name` is what a link or anything else there is refused by. */
function entered(path, name) {
  try {
    return new OpenFolder(path);
  } catch (error) {
    if (error.code === "ENOENT") return undefined;
    if (!["ENOTDIR", "ELOOP"].includes(error.code)) throw new Trouble(null, `${name}: ${error.code}`);
    if (kindAt(path) === "link") throw linkAt([name]);
    throw new Trouble("E_LIVE_CHANGED", `changed ${name}`);
  }
}

const linkAt = (names) => new Trouble("E_SYMLINK", `${names.join(", ")}: no link is followed or written through`);

export class LiveSkill {
  /** `<skills>/<skill>` as one plain path, never one read from a file. */
  constructor(skills, skill) {
    this.skills = skills;
    this.path = join(skills, skill);
  }

  /** C4. `recorded` is the path the loop was opened on. */
  refuseElsewhere(recorded) {
    if (recorded !== this.path) {
      throw new Refusal("E_LIVE_ELSEWHERE", `the loop is of ${recorded}, this call would write to ${this.path}`);
    }
    if (["", ".."].includes(this.#names[0])) {
      throw new Refusal("E_LIVE_ELSEWHERE", `${this.path} does not lie below the live skills, ${this.skills}`);
    }
  }

  /** The names from `<skills>` down to the live folder, its own last. */
  get #names() { return relative(this.skills, this.path).split("/"); }

  /** A look (B). Below a link, or anything else that is no folder, on the way down nothing is looked at. */
  look() {
    const above = this.#names.map((_, i, names) => join(this.skills, ...names.slice(0, i)));
    try {
      return lookAt(above.find((folder) => kindAt(folder) !== "folder") ?? this.path);
    } catch (error) {
      const inside = error.path && relative(this.path, error.path);
      throw new Trouble(null, `${inside && !inside.startsWith("..") ? inside : error.path ?? this.path}: ${error.code ?? error.message}`);
    }
  }

  /** A look that has to find the files of a manifest and no link: C10, then C11. */
  lookFor(files) {
    const look = this.look(), differences = look.differencesFrom(files);
    if (look.links.length) throw linkAt(look.links);
    if (differences.length) throw new Trouble("E_LIVE_CHANGED", differences.map(({ how, path }) => `${how} ${path}`).join(", "));
    return look;
  }

  /** The open folder that holds the live one. */
  openHolder() { return this.#openDown(this.#names.slice(0, -1)).folder; }

  /** Runs `act` with the `Place` of a file of the skill, every folder down to it opened anew. */
  inPlace(path, act) {
    const { folder, lacks } = this.#openDown([...this.#names, ...path.split("/").slice(0, -1)]);
    const place = new Place(folder, lacks, path);
    try {
      return act(place);
    } finally {
      place.folder.close();
    }
  }

  /** Syncs each folder in which one of these paths has its place, or had it, by an `attempt(name, act)` of its own. */
  syncFoldersOf(paths, attempt = step) {
    for (const [folder, path] of new Map(paths.map((p) => [dirname(p), p]))) {
      attempt(folder === "." ? this.path : folder, () => this.inPlace(path, (place) => place.folder.sync()));
    }
  }

  /**
   * Opens the folders from `<skills>` down, each by its bare name in the open one above it. Returns the last that is
   * there and the names below it that are not; the live folder and what is above it have to be there.
   */
  #openDown(names) {
    const nameOf = (depth) => (depth <= this.#names.length ? join(this.skills, ...names.slice(0, depth))
      : names.slice(this.#names.length, depth).join("/"));
    let folder = entered(this.skills, this.skills), depth = 0;
    while (folder && depth < names.length) {
      let next;
      try {
        next = entered(folder.at(names[depth]), nameOf(depth + 1));
      } catch (error) {
        folder.close();
        throw error;
      }
      if (!next) break;
      folder.close();
      folder = next;
      depth++;
    }
    if (!folder || depth < Math.min(names.length, this.#names.length)) {
      folder?.close();
      throw new Trouble("E_LIVE_CHANGED", `removed ${nameOf(folder ? depth + 1 : 0)}`);
    }
    return { folder, lacks: names.slice(depth) };
  }
}

/** Where one file of the skill stands or will stand: its bare `name` in `folder`, the last folder on its way that is there. */
class Place {
  #lacks;
  #path;

  constructor(folder, lacks, path) {
    this.folder = folder;
    this.name = path.split("/").at(-1);
    this.#lacks = lacks;
    this.#path = path;
  }

  /** What stands there, as `OpenFolder.entry` says it. */
  get entry() { return this.#lacks.length ? undefined : this.folder.entry(this.name); }

  /** Makes the folders the way still lacks and opens each; `made` is told the path of every one. Returns whether any was. */
  makeFolders(made) {
    const parts = this.#path.split("/").slice(0, -1), isLacking = this.#lacks.length > 0;
    while (this.#lacks.length) {
      const [name] = this.#lacks, path = parts.slice(0, parts.length - this.#lacks.length + 1).join("/");
      this.folder.makeFolder(name);
      made(path);
      const next = entered(this.folder.at(name), path);
      if (!next) throw new Trouble("E_LIVE_CHANGED", `removed ${path}`);
      this.folder.close();
      this.folder = next;
      this.#lacks = this.#lacks.slice(1);
    }
    return isLacking;
  }

  /** Takes an empty folder away that has its place here. */
  removeEmpty() { if (!this.#lacks.length) this.folder.removeEmpty(this.name); }
}
