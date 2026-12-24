// The claim as the one process holds it that may touch the live skill (CONTRACT-INSTALL.md, E1, E8, `--restore`): how it is
// taken or taken over, its numbered records, the staged files in it, and how it is cleared.
import { randomBytes } from "node:crypto";
import { basename } from "node:path";
import { jsonText } from "./common.mjs";
import { Installing, claimOn, claimPath, installing, recordName, thisProcess } from "./install-guard.mjs";
import { step } from "./install-trouble.mjs";
import { OpenFolder } from "./open-folder.mjs";

/** `<name>.<8 hex digits>`, drawn at random. */
const besideName = (name) => `${name}.${randomBytes(4).toString("hex")}`;
const isStaged = (name) => /^(?:new|old)-[1-9]\d*$/.test(name);
/** Does what may fail without harm: it is of a folder that is no claim and stops nothing (G5, G6). */
const tryTo = (act) => { try { act(); } catch { /* Nothing hangs on it. */ } };

/** What the system refuses in the claim is said of the claim folder. */
export class Claim {
  /** Whether it stands and is this process's. */
  stands = false;
  record = null;
  #live;
  #reach;
  #holder;
  #folder;
  #number = 0;
  /** The names in the folder that are this process's to take away. */
  #own = new Set();

  constructor(live, reach) {
    this.#live = live;
    this.#reach = reach;
    this.path = claimPath(live.path);
  }

  get phase() { return this.record?.phase; }

  /** E1: the claim comes into being in one act, the rename of a folder that is prepared beside it. */
  take(facts) {
    const record = { phase: "staging", at: facts.at, loop: facts.loop, offer: facts.offer, ledgerId: facts.ledgerId,
      process: thisProcess(), files: facts.files, folders: facts.folders };
    this.#prepared(record, 1, (folder, beside) => {
      this.#reach("claim", this.path);
      try {
        this.#holder.move(beside, this.#holder, basename(this.path));
      } catch (error) {
        throw ["ENOTEMPTY", "EEXIST", "ENOTDIR"].includes(error.code) ? this.#lost() : error;
      }
      this.#hold(folder, record, 1);
    });
    step(this.path, () => this.#holder.sync());
    this.#reach("claimed", this.path);
  }

  /** Takes over a claim that was cut off, by the next record in the very folder that was read. */
  takeOver({ folder, record: last, number }, at) {
    const record = { ...last, at, process: thisProcess() };
    this.#prepared(record, number + 1, (prepared) => {
      this.#reach("claim", this.path);
      this.#link(prepared, recordName(number + 1), folder, record, number + 1);
    });
    step(this.path, () => {
      for (const name of folder.names) this.#own.add(name);
      folder.sync();
    });
    this.#reach("claimed", this.path);
  }

  /** The next record, durable before this returns: what the phase allows begins after it. */
  advance(phase) {
    step(this.path, () => {
      this.refuseLost();
      const record = { ...this.record, phase }, number = this.#number + 1, draft = besideName(recordName(number));
      this.#folder.make(draft, jsonText(record));
      this.#own.add(draft);
      try {
        this.#link(this.#folder, draft, this.#folder, record, number);
      } finally {
        this.#folder.remove(draft);
      }
      this.#folder.sync();
    });
  }

  /** Refuses when the folder is no longer `<claim>` or the next number is taken: then the claim is another's. */
  refuseLost() {
    const isOurs = step(this.path, () => this.#folder.isAt(this.#holder.at(basename(this.path))) &&
      this.#folder.entry(recordName(this.#number + 1)) === undefined);
    if (!isOurs) throw this.#lost();
  }

  // The staged files.

  /** Makes a file in the claim folder, in place of an own one of that name. */
  stage(name, bytes, bitsFrom) {
    if (this.#own.has(name)) this.#folder.remove(name);
    this.#folder.make(name, bytes, bitsFrom);
    this.#own.add(name);
  }
  /** What stands there under a staged name. */
  staged(name) { return this.#folder.entry(name); }
  /** Renames a staged file onto its place in an open folder of the live skill. */
  switchTo(name, folder, as) { this.#folder.move(name, folder, as); }

  /** E8. After the rename no claim stands any more, and what cannot be taken away or synced then is no failure. */
  clear() {
    this.#reach("clearing", this.path);
    const beside = besideName(basename(this.path));
    step(this.path, () => {
      this.refuseLost();
      for (const name of [...this.#own].filter(isStaged)) this.#folder.remove(name);
      this.#holder.move(basename(this.path), this.#holder, beside);
    });
    this.stands = false;
    tryTo(() => this.#holder.sync());
    this.#takeAway(beside, this.#folder, [...this.#own]);
    tryTo(() => this.#holder.sync());
  }

  /** Runs `act` with a folder beside the claim that holds the record; takes it away again unless `act` made it the claim. */
  #prepared(record, number, act) {
    this.#holder = this.#live.openHolder();
    const beside = besideName(basename(this.path));
    let folder, isMade = false;
    try {
      step(this.path, () => {
        this.#holder.makeFolder(beside);
        isMade = true;
        folder = new OpenFolder(this.#holder.at(beside));
        folder.make(recordName(number), jsonText(record));
        folder.sync();
        act(folder, beside);
      });
    } finally {
      if (isMade && !(folder && folder === this.#folder)) this.#takeAway(beside, folder, [recordName(number)]);
    }
  }

  /** Gives a prepared record its number in the claim folder by `link(2)`: of two that want it one gets it. */
  #link(from, name, folder, record, number) {
    const isStanding = () => folder.isAt(this.#holder.at(basename(this.path)));
    try {
      from.link(name, folder, recordName(number));
    } catch (error) {
      throw error.code === "EEXIST" || !isStanding() ? this.#lost() : error;
    }
    if (!isStanding()) {
      folder.remove(recordName(number));
      throw this.#lost();
    }
    this.#hold(folder, record, number);
  }

  #hold(folder, record, number) {
    Object.assign(this, { stands: true, record });
    this.#folder = folder;
    this.#number = number;
    this.#own.add(recordName(number));
  }

  #lost() {
    this.stands = false;
    const claim = claimOn(this.#live.path);
    return claim ? installing(claim) : new Installing(`${this.path}: gone; another install or --restore held it meanwhile`);
  }

  /** Takes away a folder beside the claim with these names in it, as far as the system lets it. */
  #takeAway(beside, folder, names) {
    for (const name of names) tryTo(() => folder.remove(name));
    tryTo(() => this.#holder.removeEmpty(beside));
  }
}
