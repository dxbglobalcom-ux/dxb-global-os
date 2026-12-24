// One install, or one --restore, under its claim (CONTRACT-INSTALL.md, E and F): the order of the steps, and how it ends
// when one of them fails.
import { join } from "node:path";
import { Refusal, textOf } from "./common.mjs";
import { fileIn, isSameFile } from "./folders.mjs";
import { Claim } from "./install-claim.mjs";
import { FilesToWrite } from "./install-files.mjs";
import { Installing } from "./install-guard.mjs";
import { closeAsInstalled } from "./install-loop.mjs";
import { Trouble } from "./install-trouble.mjs";

/** An install or a --restore that did not end as it should. `lastLine` says which version stands live and what comes next. */
class Failure extends Refusal {
  constructor(code, detail, lastLine) {
    super(code, detail);
    this.lastLine = lastLine;
  }
}

/** What went wrong in a step that stops no other, in a list; who holds no claim any more stops at once. */
function troublesOf(act) {
  try {
    act();
    return [];
  } catch (error) {
    if (error instanceof Installing) throw error;
    return [error];
  }
}

const said = (trouble) => trouble.detail ?? trouble.message;

/** From here to the end these three do not stop the process: it ends as if none had come. */
function holdSignals() {
  for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"]) process.on(signal, () => {});
}

export class Run {
  #loop;
  #live;
  #old;
  #copy;
  #now;
  #reach;
  #claim;
  #files;
  /** How this command is called again once no claim stands. */
  #again = "--restore";

  /** `old` and `copy` are sides as `sideOf` gives them, `reach` the function of the fault points. */
  constructor({ loop, live, old, copy, now, reach }) {
    this.#loop = loop;
    this.#live = live;
    this.#old = old;
    this.#copy = copy;
    this.#now = now;
    this.#reach = reach;
    this.#claim = new Claim(live, reach);
    this.#files = new FilesToWrite({ live, claim: this.#claim, old, copy, reach });
  }

  /** E. `yes` is `{ ledgerId, offer }`, `toWrite` the `{ files, folders }` of the claim. */
  install(loopFiles, yes, toWrite) {
    this.#again = `--ledger-id ${yes.ledgerId}`;
    const facts = { at: this.#now.toISOString(), loop: this.#loop.folder, ...yes, ...toWrite };
    holdSignals();
    try {
      this.#claim.take(facts);                                                                // E1
      this.#files.stage();                                                                    // E2
      this.#claim.advance("switching");                                                       // E3
      loopFiles.refuseChanged();
      this.#live.lookFor(this.#old.files);
      this.#files.switchAll();                                                                // E4
      this.#files.sync();                                                                     // E5
      this.#live.lookFor(this.#copy.files);
      loopFiles.refuseChanged();
      this.#claim.advance("committed");                                                       // E6
      this.#finish();                                                                         // E7, E8
    } catch (error) {
      throw this.#failedInstall(error);
    }
    return textOf([...this.#wrote, "INSTALLED"]);
  }

  /** `--restore` (F): takes over the claim that was read and ends it by its phase. */
  restore(standing) {
    const { phase, folders } = standing.record;
    let since = [];
    holdSignals();
    try {
      this.#claim.takeOver(standing, this.#now.toISOString());
      if (phase === "staging") this.#claim.clear();
      if (phase === "committed") {
        // What was changed after the proof is somebody's work: it is told and left.
        since = this.#live.look().differencesFrom(this.#copy.files).map(({ how, path }) => `SINCE ${how} ${path}`);
        this.#finish();
      }
    } catch (error) {
      throw this.#failedRestore(error, phase);
    }
    if (phase === "committed") return textOf([...this.#wrote, ...since, "INSTALLED"]);
    const failure = phase === "switching" ? this.#wayBack([], folders) : null;
    if (failure) throw failure;
    return "RESTORED\n";
  }

  #finish() {
    closeAsInstalled(this.#loop, this.#claim.record, this.#now, this.#reach);
    this.#claim.clear();
  }

  get #wrote() { return this.#claim.record.files.map(({ path }) => `WROTE ${join(this.#live.path, path)}`); }

  // How it ends when something went wrong: the table of F. Each returns what is to be thrown.

  #failedInstall(error) {
    if (error instanceof Installing) return error;
    if (this.#claim.phase === "committed") return this.#failure("E_NOT_CLOSED", [error]);     // F4
    if (this.#claim.stands) troublesOf(() => this.#claim.refuseLost());
    if (this.#files.switched) return this.#wayBack([error], this.#files.made);                // F2, F3
    const troubles = this.#clearAfter(this.#files.unmakeFolders());                           // F1
    return this.#failure((error instanceof Trouble && error.code) || "E_NOT_INSTALLED", [error, ...troubles]);
  }

  /** Clears the claim unless a step before it failed: then it stays for --restore. Returns all that went wrong. */
  #clearAfter(troubles) {
    return troubles.length || !this.#claim.stands ? troubles : troublesOf(() => this.#claim.clear());
  }

  /** A --restore that did not get the claim, or could not finish or clear what it was to. The claim stays. */
  #failedRestore(error, phase) {
    if (error instanceof Installing) return error;
    if (phase === "committed") return this.#failure("E_NOT_CLOSED", [error]);
    return (phase === "switching" && this.#mixed([error])) || this.#failure("E_NOT_INSTALLED", [error]);
  }

  /** The way back, of an install that failed for `causes` and of --restore, which has none; null when that one succeeded. */
  #wayBack(causes, folders) {
    const failed = this.#files.putBack(folders), mixed = this.#mixed([...causes, ...failed]);
    if (mixed) return mixed;
    const troubles = [...causes, ...this.#clearAfter(failed)];
    return troubles.length ? this.#failure("E_NOT_INSTALLED", troubles) : null;
  }

  /** `E_LIVE_MIXED` with the state of each path that is not as the old side has it; null when the live folder is the old side's. */
  #mixed(troubles) {
    const left = [];
    const looking = troublesOf(() => {
      const look = this.#live.look();
      const stateOf = ({ how, path }) => (how === "removed" ? "missing"
        : isSameFile(look.entries.get(path), fileIn(this.#copy.files, path)) ? "copy" : "other");
      left.push(...look.differencesFrom(this.#old.files).map((difference) => `${difference.path}: ${stateOf(difference)}`));
    });
    if (!left.length && !looking.length) return null;
    return this.#failure("E_LIVE_MIXED", [...troubles, ...looking], [...left, `the old side's files are in ${this.#old.folder}`]);
  }

  #failure(code, troubles, more = []) {
    const next = this.#claim.stands ? "--restore" : this.#again;
    return new Failure(code, [...new Set([...troubles.map(said), ...more])].join("; "),
      `the live skill is ${this.#version()}; next: install --loop ${this.#loop.folder} ${next}`);
  }

  /** Which side the live folder is at this moment, whole. */
  #version() {
    try {
      const look = this.#live.look(), isAll = ({ files }) => !look.differencesFrom(files).length;
      return isAll(this.#old) ? "old" : isAll(this.#copy) ? "copy" : "mixed";
    } catch {
      return "mixed";
    }
  }
}
