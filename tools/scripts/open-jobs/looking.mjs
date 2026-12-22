// What the screen shows is looked at here, again and again: the record, who is open now, and the talks, whose files are
// kept up to date meanwhile. Nothing is written into the record here.
import { statSync, watch } from "node:fs";
import { join } from "node:path";
import { openTalks } from "./live.mjs";
import { TEXT } from "./page/strings.mjs";
import { dayOf, readRecord } from "./record.mjs";
import { hideInFiles, keepTalk, keptTalks } from "./talk-file.mjs";
import { TalkShelf } from "./talks.mjs";

const QUICK_LOOK = 500; // milliseconds: the record and the open talks
const FULL_LOOK = 3000; // all session files, should the kernel's word about one be missed
const SETTLE = 200; // a talk is written in bursts

export class Looking {
  /** The record as last read: { ok, detail, jobs }. While it is broken, the jobs of the last good reading. */
  record = { ok: true, detail: null, jobs: [], mark: undefined };
  /** The open talks: session id → { pid, at, status }. */
  open = new Map();
  #from;
  #onLook;
  #shelf;
  #kept;
  #cleaned = 0; // the version of the hidden words the kept files were last brought to
  #ready = false; // the first look at all talks is over; before it no text is shown, a secret in it might not be known yet
  #closing = false;
  #looking = Promise.resolve();
  #lookingAtAll = false;
  #touched = new Set();
  #settle = null;
  #timers = [];
  #watcher = null;

  /** `from`: the places to look at, and `keepFrom`; `onLook()` is called after each look. */
  constructor(from, onLook) {
    this.#from = from;
    this.#onLook = onLook;
    const isOurs = (word) => this.record.jobs.some((j) => j.id === word);
    this.#shelf = new TalkShelf({ sessionsDir: from.sessionsDir, hiddenPath: join(from.stateDir, "hidden.json"), isOurs });
    this.#kept = keptTalks(from.talksDir);
  }

  begin() {
    this.quickLook();
    try {
      this.#watcher = watch(this.#from.sessionsDir, (_, name) => this.#onSessionFile(name));
      this.#watcher.on("error", () => this.#watcher.close()); // the full look goes on without it
    } catch (error) {
      console.error(`the sessions folder is not watched, only looked at: ${error.message}`);
    }
    this.#fullLook();
    this.#timers = [setInterval(() => this.quickLook(), QUICK_LOOK), setInterval(() => this.#fullLook(), FULL_LOOK)];
  }

  async end() {
    this.#closing = true;
    this.#timers.forEach(clearInterval);
    clearTimeout(this.#settle);
    this.#watcher?.close();
    await this.#looking;
  }

  /** Resolves when the look at the talks that is going on now is over. */
  get settled() { return this.#looking; }

  // ── What is seen ─────────────────────────────────────────────────────────────────────────────────────────────

  state() {
    const { record, open } = this;
    const kept = this.#kept;
    const { talks, progress } = this.#shelf;
    const ids = this.#ready ? new Set([...open.keys(), ...kept.keys(), ...[...talks].filter(([, t]) => t.last).map(([id]) => id)]) : [];
    const newest = (t) => t.last ?? new Date(open.get(t.id)?.at ?? 0).toISOString();
    return {
      today: dayOf(new Date()),
      record: { ok: record.ok, detail: record.detail },
      jobs: record.jobs,
      talks: [...ids].map((id) => this.summary(id)).sort((a, b) => newest(b).localeCompare(newest(a))),
      reading: this.#ready ? { done: progress.total, total: progress.total } : { ...progress },
    };
  }

  /** The talk as Claude Code's session file tells it; undefined when that is gone or was emptied. */
  talk(id) {
    const talk = this.#shelf.talks.get(id);
    return talk?.last ? talk : undefined;
  }

  summary(id) {
    const talk = this.talk(id);
    const kept = this.#kept.get(id);
    const { title = TEXT.file.untitled, began = null, last = null } = talk ?? kept ?? this.#shelf.talks.get(id) ?? {};
    return {
      id, title, began, last, live: this.open.get(id)?.status ?? null, hisLast: talk?.hisLast ?? null, answered: talk?.lastAnswer?.at ?? null,
      jobs: this.#tiedTo(id), file: kept?.path ?? null, textMark: talk?.textMark ?? String(this.#cleaned),
    };
  }

  #tiedTo(id) {
    return this.record.jobs.filter((j) => j.talks.includes(id)).map((j) => j.id);
  }

  // ── The passwords spoken of ──────────────────────────────────────────────────────────────────────────────────

  /** What he says to the screen itself teaches like his words in a talk; gives the way to hide in his texts all that is known. */
  async hidingIn(texts, spoken) {
    const { hidden } = this.#shelf;
    hidden.learn(spoken);
    await hidden.recall(texts);
    if (hidden.version !== this.#cleaned) this.#look([]);
    return (text) => hidden.hide(text);
  }

  /** Brings every kept file to what was learned since it was written, also those whose session file is gone. */
  async #cleanFiles() {
    const { hidden } = this.#shelf;
    if (this.#ready && hidden.version === this.#cleaned) return;
    await hideInFiles(this.#from.talksDir, hidden);
    this.#cleaned = hidden.version;
    this.#kept = keptTalks(this.#from.talksDir); // a name may have changed with it
  }

  // ── Looking ──────────────────────────────────────────────────────────────────────────────────────────────────

  quickLook() {
    this.#readTheRecord();
    const { liveDir, procDir, repository } = this.#from;
    this.open = openTalks({ liveDir, procDir, cwd: repository });
    this.#onLook();
  }

  #readTheRecord() {
    const { recordPath } = this.#from;
    const found = statSync(recordPath, { throwIfNoEntry: false });
    const mark = found ? `${found.ino} ${found.size} ${found.mtimeMs}` : "none";
    if (mark === this.record.mark) return;
    try {
      this.record = { ok: true, detail: null, jobs: readRecord(recordPath).jobs, mark };
    } catch (error) {
      this.record = { ...this.record, ok: false, detail: error.message, mark };
    }
    if (this.#ready) this.#keepFiles([...this.#shelf.talks.values()].filter((t) => !this.#kept.has(t.id)));
  }

  #keepFiles(talks) {
    const { talksDir, keepFrom } = this.#from;
    for (const talk of talks) {
      if (!talk.last || (dayOf(new Date(talk.last)) < keepFrom && !this.#tiedTo(talk.id).length)) continue;
      try {
        const { path } = keepTalk(talksDir, talk);
        this.#kept.set(talk.id, { id: talk.id, title: talk.title, began: talk.began, last: talk.last, path });
      } catch (error) {
        console.error(`the file of talk ${talk.id} was not written: ${error.message}`);
      }
    }
  }

  // One look at the session files at a time; what is asked for meanwhile is looked at after it.
  #look(ids) {
    this.#looking = this.#looking.then(async () => {
      if (this.#closing) return;
      const changed = await this.#shelf.look(ids);
      this.#keepFiles(changed);
      await this.#cleanFiles();
      this.#ready = true;
      this.#onLook();
    }).catch((error) => console.error(`a look at the talks failed: ${error.message}`));
    return this.#looking;
  }

  async #fullLook() {
    if (this.#lookingAtAll) return;
    this.#lookingAtAll = true;
    await this.#look();
    this.#lookingAtAll = false;
  }

  #onSessionFile(name) {
    if (!name?.endsWith(".jsonl")) return;
    this.#touched.add(name.slice(0, -".jsonl".length));
    this.#settle ??= setTimeout(() => {
      this.#settle = null;
      this.#look([...this.#touched]);
      this.#touched.clear();
    }, SETTLE);
  }
}
