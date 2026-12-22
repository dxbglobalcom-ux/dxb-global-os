// His Desktop, seen from the screen: what lies on its top level, opened the way the Desktop opens it, put in the trash
// and brought back. Nothing is ever deleted here, and no name of his goes into a log: only the page is told.
import { execFile } from "node:child_process";
import { readdirSync, readFileSync, statSync, watch } from "node:fs";
import { extname, join } from "node:path";
import { promisify } from "node:util";
import { LANGUAGE } from "./page/strings.mjs";

const LOOK = 3000; // milliseconds between two looks, should the kernel's word be missed
const SETTLE = 200; // a film that is being copied here speaks up many times a second
const TAKES = 20_000; // the longest a small program may take; none of them waits for him
const LAUNCHER = ".desktop";
const LAUNCHER_LIMIT = 256 * 1024;

const KINDS = {
  page: ["html", "htm", "xhtml", "mhtml"],
  film: ["mp4", "mkv", "mov", "webm", "avi", "m4v", "mpg"],
  picture: ["png", "jpg", "jpeg", "webp", "gif", "svg", "heic", "avif", "tif", "tiff", "bmp"],
  sound: ["mp3", "wav", "m4a", "ogg", "flac", "opus", "aac"],
  document: ["pdf", "md", "txt", "doc", "docx", "odt", "rtf", "xls", "xlsx", "ods", "csv", "ppt", "pptx", "odp", "epub"],
};
const kindOf = (ending) => Object.keys(KINDS).find((kind) => KINDS[kind].includes(ending.slice(1).toLowerCase())) ?? "other";

// What he opens lives outside the server's own service, or a restart of the server would close it; and the journal is
// told neither its name nor what it says.
const OUTSIDE = ["--user", "--wait", "--quiet", "--collect", "--description=dxb-open-jobs",
  "-p", "KillMode=process", "-p", "StandardOutput=null", "-p", "StandardError=null", "--"];

const runProgram = async (program, args) => (await promisify(execFile)(program, args, { timeout: TAKES, encoding: "utf8" })).stdout;

/** The name and the comment a launcher gives itself, in his language when it has them; null when it starts no program. */
function launcherOf(path, { mode, size }) {
  // One he may not execute his Desktop does not start either: a file from elsewhere cannot dress up as a program.
  if (!(mode & 0o100) || size > LAUNCHER_LIMIT) return null;
  const own = readFileSync(path, "utf8").split(/^\[/m).find((part) => part.startsWith("Desktop Entry]")) ?? "";
  const say = (key) => own.match(new RegExp(`^${key}[ \\t]*=[ \\t]*(.+)$`, "m"))?.[1].trim();
  const inHis = (key) => say(`${key}\\[${LANGUAGE}\\]`) ?? say(key) ?? "";
  return say("Type") === "Application" && inHis("Name") ? { title: inHis("Name"), note: inHis("Comment") } : null;
}

function itemOf(folder, name) {
  const path = join(folder, name);
  const found = statSync(path, { throwIfNoEntry: false });
  if (!found) return { name, title: name, note: "", kind: "other", size: null, at: new Date(0).toISOString() }; // a link to nothing
  const at = found.mtime.toISOString();
  if (found.isDirectory()) return { name, title: name, note: "", kind: "folder", size: null, at };
  const launcher = name.endsWith(LAUNCHER) && found.isFile() ? launcherOf(path, found) : null;
  if (launcher) return { name, ...launcher, kind: "program", size: null, at };
  const ending = extname(name);
  const kind = kindOf(ending);
  return { name, title: kind === "other" ? name : name.slice(0, -ending.length), note: "", kind, size: found.size, at };
}

export class Desktop {
  /** What the last look saw. */
  seen = null;
  #folder;
  #run;
  #trashed = new Map(); // name → { title, before: the addresses in the trash that came from the same place earlier }
  #timer = null;
  #settle = null;
  #watcher = null;

  constructor({ folder, run = runProgram }) {
    this.#folder = folder;
    this.#run = run;
  }

  /** What lies there now, the newest first, and what was put in the trash from here; null when the folder cannot be read. */
  look() {
    let names;
    try {
      names = readdirSync(this.#folder).filter((n) => !n.startsWith(".") && !n.endsWith("~"));
    } catch {
      this.seen = null;
      return null;
    }
    const items = names.flatMap((name) => {
      try {
        return [itemOf(this.#folder, name)];
      } catch {
        return []; // gone meanwhile, or not his to read
      }
    });
    this.seen = {
      items: items.sort((a, b) => b.at.localeCompare(a.at) || a.name.localeCompare(b.name)),
      trashed: [...this.#trashed].map(([name, { title }]) => ({ name, title })),
    };
    return this.seen;
  }

  /** Looks whenever something there may have changed, and calls `onLook` after it, until `end`. */
  begin(onLook) {
    const look = () => {
      this.#settle = null;
      this.look();
      onLook();
    };
    look();
    this.#timer = setInterval(look, LOOK);
    try {
      this.#watcher = watch(this.#folder, () => { this.#settle ??= setTimeout(look, SETTLE); });
      this.#watcher.on("error", () => this.#watcher.close());
    } catch {
      // Not there, or not to be watched: the timer goes on.
    }
  }

  end() {
    clearInterval(this.#timer);
    clearTimeout(this.#settle);
    this.#watcher?.close();
  }

  // Each act gives true when it is done, false when it did not work, and null when there is no such thing here.

  async open(name) {
    const item = this.#here(name);
    if (!item) return null;
    return this.#works("systemd-run", [...OUTSIDE, "gio", item.kind === "program" ? "launch" : "open", this.#pathOf(name)]);
  }

  /** `at`: the time on the thing he saw; another one that took its name meanwhile is not thrown away in its place. */
  async trash(name, at) {
    const item = this.#here(name);
    if (!item) return null;
    if (at !== undefined && at !== item.at) return "changed";
    const before = await this.#inTrash(name);
    if (!before || !(await this.#works("gio", ["trash", this.#pathOf(name)]))) return false;
    this.#trashed.set(name, { title: item.title, before });
    this.look();
    return true;
  }

  async restore(name) {
    const gone = this.#trashed.get(name);
    if (!gone) return null;
    const address = (await this.#inTrash(name))?.find((a) => !gone.before.includes(a));
    if (!address || !(await this.#works("gio", ["trash", "--restore", address]))) return false;
    this.#trashed.delete(name);
    this.look();
    return true;
  }

  #pathOf(name) {
    return join(this.#folder, name);
  }

  /** The thing of that name in the listing of this moment. */
  #here(name) {
    return this.look()?.items.find((item) => item.name === name);
  }

  /** The addresses in the trash of all that once lay here under this name; null when the trash cannot be read. */
  async #inTrash(name) {
    try {
      const rows = (await this.#run("gio", ["trash", "--list"])).split("\n").map((row) => row.split("\t"));
      return rows.filter(([, ...from]) => from.join("\t") === this.#pathOf(name)).map(([address]) => address);
    } catch {
      return null;
    }
  }

  async #works(program, args) {
    try {
      await this.#run(program, args);
      return true;
    } catch (error) {
      console.error(`${program} did not do what was asked on the Desktop: ${error.code ?? "it failed"}`); // its message would hold the name
      return false;
    }
  }
}
