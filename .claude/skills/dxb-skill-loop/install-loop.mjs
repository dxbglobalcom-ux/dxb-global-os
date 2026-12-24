// What an install reads and writes in the loop's own folder (CONTRACT-INSTALL.md, C6, E3, E5, E7): the three files its
// checks were made on, and the closing.
import { Refusal, bytesOf, jsonText, objectIn, readJson } from "./common.mjs";
import { Trouble, step } from "./install-trouble.mjs";
import { OpenFolder } from "./open-folder.mjs";

export class LoopFiles {
  #loop;
  #kept = new Map();

  /** Keeps the two files the loop was opened from; the verdict is not looked at before C6. */
  constructor(loop) {
    this.#loop = loop;
    for (const [name, bytes] of loop.opened) this.#kept.set(name, { file: loop.path(name), bytes });
  }

  /** C6, and keeps the verdict as it was read. */
  refuseWithoutVerdict() {
    const name = "verdict.json", file = this.#loop.roundPath(name);
    const refuse = (cause) => { throw new Refusal("E_NO_OFFER", `the verdict of round ${this.#loop.round}: ${cause}`); };
    let bytes = null;
    try {
      bytes = bytesOf(file);
    } catch { /* What the system does not let it read is unreadable too. */ }
    if (bytes === undefined) refuse("none");
    if (!objectIn(bytes)) refuse("unreadable");
    this.#kept.set(name, { file, bytes });
  }

  /** E3 and E5: another content than the checks were made on is a failure. */
  refuseChanged() {
    for (const [name, { file, bytes }] of this.#kept) {
      if (!step(name, () => bytesOf(file)?.equals(bytes))) throw new Trouble(null, `${name}: not as it was when the install was checked`);
    }
  }
}

/** E7: closes the loop as installed by one rename, unless it is closed with this offer already; durable in either case. */
export function closeAsInstalled(loop, { ledgerId, offer }, now, reach) {
  const name = "loop.json", written = "loop.json.installing";
  step(name, () => {
    const folder = new OpenFolder(loop.folder), info = readJson(folder.at(name));
    if (info.closed?.offer !== offer) {
      const { mode } = folder.entry(name);
      info.closed = { at: now.toISOString(), why: "installed", ledgerId, offer };
      folder.remove(written);
      folder.make(written, jsonText(info), () => mode);
      reach("closing", name);
      folder.move(written, folder, name);
    }
    folder.sync();
  });
}
