// What an install reads and writes in the loop's own folder (CONTRACT-INSTALL.md, C6, E3, E5, E7): the three files its
// checks were made on, and the closing.
import { existsSync, readFileSync, statSync } from "node:fs";
import { Refusal, jsonText, readJson } from "./common.mjs";
import { Trouble, objectIn, step } from "./install-trouble.mjs";
import { OpenFolder } from "./open-folder.mjs";

/** A file's bytes; null when no file is there. */
const bytesOf = (file) => (statSync(file, { throwIfNoEntry: false })?.isFile() ? readFileSync(file) : null);

export class LoopFiles {
  #loop;
  #kept = new Map();

  /** Keeps the three files as they stand, and lets the loop speak from the bytes that are kept. */
  constructor(loop) {
    this.#loop = loop;
    loop.info = JSON.parse(this.#keep("loop.json", loop.path("loop.json")));
    loop.key = JSON.parse(this.#keep("key.json", loop.path("key.json")));
    this.#keep("verdict.json", loop.roundPath("verdict.json"));
  }

  #keep(name, file) {
    const bytes = bytesOf(file);
    this.#kept.set(name, { file, bytes });
    return bytes;
  }

  /** C6. */
  refuseWithoutVerdict() {
    const { file, bytes } = this.#kept.get("verdict.json"), { round } = this.#loop;
    if (!bytes && !existsSync(file)) throw new Refusal("E_NO_OFFER", `the verdict of round ${round}: none`);
    if (!objectIn(bytes)) throw new Refusal("E_NO_OFFER", `the verdict of round ${round}: unreadable`);
  }

  /** E3 and E5: another content than the checks were made on is a failure. */
  refuseChanged() {
    for (const [name, { file, bytes }] of this.#kept) {
      if (!step(name, () => bytesOf(file)?.equals(bytes))) throw new Trouble(null, `${name}: not as it was when the install was checked`);
    }
  }
}

/** E7: closes the loop as installed by one rename, unless it is closed with this offer already. */
export function closeAsInstalled(loop, { ledgerId, offer }, now, reach) {
  const name = "loop.json", written = "loop.json.installing";
  step(name, () => {
    const folder = new OpenFolder(loop.folder), info = readJson(folder.at(name));
    if (info.closed?.offer === offer) return;
    const { mode } = folder.entry(name);
    info.closed = { at: now.toISOString(), why: "installed", ledgerId, offer };
    folder.remove(written);
    folder.make(written, jsonText(info), () => mode);
    reach("closing", name);
    folder.move(written, folder, name);
    folder.sync();
  });
}
