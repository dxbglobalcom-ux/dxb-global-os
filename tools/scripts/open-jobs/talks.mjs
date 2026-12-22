// Claude Code's session files, read as talks: his turns and the engineer's visible answers, word for word, secrets hidden.
// The files are large, so each is read once from the start and then only from where the last reading stopped.
import { createHash } from "node:crypto";
import { open, readdir, stat } from "node:fs/promises";
import { basename, join } from "node:path";
import { HiddenWords, maskSecrets } from "./secrets.mjs";
import { spokenSecrets } from "./spoken.mjs";
import { wordsWithin } from "./record.mjs";
import { TEXT } from "./page/strings.mjs";

export { maskSecrets, spokenSecrets };

const CHUNK = 4 * 1024 * 1024;
const NEW_LINE = 10;
// Most of a file is tool results and copies of requests: such a row is passed over without parsing it. Inside a text
// these marks stand with escaped quotes, so no talk is lost by it.
const NEVER_SHOWN = ['"type":"api-request', '"type":"tool_result"'].map((mark) => Buffer.from(mark));
const TITLE_ROWS = { "ai-title": "aiTitle", "agent-name": "agentName", "custom-title": "customTitle" };
const MACHINE_TEXT = /^(<command-name>|<local-command-|\[Request interrupted)/;
const HOOK_TEXT = /^Stop hook feedback/;
const TAIL = 256; // bytes before the reading's place that must still be the same: else the file was rewritten, not grown

const textOf = (content) => (typeof content === "string" ? content
  : content.filter((b) => b.type === "text").map((b) => b.text).join("\n"));
const picturesOf = (content) => (typeof content === "string" ? 0 : content.filter((b) => b.type === "image").length);
const holdsResult = (content) => Array.isArray(content) && content.some((b) => b.type === "tool_result");
const cleaned = (text) => text.replace(/<system-reminder>[\s\S]*?<\/system-reminder>/g, "").trim();

/** What tells a row from all others, also after the file was read anew. */
const markOfRow = (row) => String(row.uuid ?? row.timestamp);

/** The last sentence of a text, whole; a very short one brings the sentence before it. */
function lastSentence(text) {
  const sentences = text.trim().split(/(?<=[.!?…])\s+|\n+/).filter((s) => s.trim());
  const last = sentences.pop() ?? "";
  return (last.length < 25 && sentences.length ? `${sentences.pop()} ${last}` : last).trim();
}

export class Talk {
  bytesRead = 0;
  helper = false;
  #path;
  #hidden;
  #inode = null;
  #offset = 0;
  #tail = Buffer.alloc(0); // the last bytes read
  #unfinished = []; // the pieces of a line whose end is not written yet
  #seen = new Set();
  #titles = {};
  #entries = []; // as written, with its `row`, and the engineer's `follows`: this answer goes on from the one before it
  #spoken = []; // passwords said in what was just read, not yet learned
  #answerGoesOn = false; // only hook feedback stands between the last answer and now
  #answerMessage = null;
  #shown = null; // what the getters give, made anew when something is read or a hidden word is learned
  #shownVersion = -1;

  constructor(path, { hidden = new HiddenWords() } = {}) {
    this.#path = path;
    this.#hidden = hidden;
    this.id = basename(path, ".jsonl");
  }

  get title() { return this.#show().title; }
  get entries() { return this.#show().entries; }
  get lastAnswer() { return this.#show().lastAnswer; }
  get hisLast() { return this.#show().hisLast; }
  get began() { return this.#entries[0]?.at ?? null; }
  get last() { return this.#entries.at(-1)?.at ?? null; }

  /** Which row each entry was made of. While a talk only grows, the earlier ones stay as they are. */
  get rows() { return this.#entries.map((e) => e.row); }
  /** Another value whenever a text that is shown changed. */
  get textMark() { return this.#show().textMark; }

  /** All that is shown of the talk; another object after a change. */
  get shown() { return this.#show(); }

  /** Reads what was written since the last call; true when something shown changed. */
  async catchUp() {
    let file;
    try {
      file = await open(this.#path);
    } catch (error) {
      if (error.code === "ENOENT") return false;
      throw error;
    }
    try {
      const { size, ino } = await file.stat();
      const anew = this.#inode !== null && (ino !== this.#inode || size < this.#offset || !(await this.#stillThere(file)));
      const before = anew ? JSON.stringify(this.shown) : null;
      if (anew) this.#forget();
      this.#inode = ino;
      const count = this.#entries.length;
      const titles = JSON.stringify(this.#titles);
      await this.#readFrom(file, size);
      if (this.#entries.length === count && JSON.stringify(this.#titles) === titles && !anew) return false;
      this.#shown = null;
      const fresh = this.#entries.slice(count);
      this.#hidden.learn(this.#spoken.splice(0));
      await this.#hidden.recall([...fresh.map((e) => e.text), ...Object.values(this.#titles)]);
      return !anew || before !== JSON.stringify(this.shown);
    } finally {
      await file.close();
    }
  }

  #forget() {
    this.#offset = 0;
    this.#tail = Buffer.alloc(0);
    this.#unfinished = [];
    this.#seen.clear();
    this.#titles = {};
    this.#entries = [];
    this.#answerGoesOn = false;
    this.#answerMessage = null;
    this.#shown = null;
  }

  /** Whether the file still holds what was read last; one rewritten in place may be as long as before, or longer. */
  async #stillThere(file) {
    const now = Buffer.alloc(this.#tail.length);
    await file.read(now, 0, now.length, this.#offset - now.length);
    return now.equals(this.#tail);
  }

  async #readFrom(file, size) {
    while (this.#offset < size) {
      const buffer = Buffer.allocUnsafe(Math.min(CHUNK, size - this.#offset));
      const { bytesRead } = await file.read(buffer, 0, buffer.length, this.#offset);
      if (!bytesRead) break;
      this.#offset += bytesRead;
      this.bytesRead += bytesRead;
      const piece = buffer.subarray(0, bytesRead);
      this.#tail = Buffer.concat([this.#tail, piece.subarray(-TAIL)]).subarray(-TAIL);
      let from = 0;
      for (let end = piece.indexOf(NEW_LINE); end !== -1; end = piece.indexOf(NEW_LINE, from)) {
        const line = piece.subarray(from, end);
        this.#take(this.#unfinished.length ? Buffer.concat([...this.#unfinished, line]) : line);
        this.#unfinished = [];
        from = end + 1;
      }
      if (from < bytesRead) this.#unfinished.push(Buffer.from(piece.subarray(from)));
    }
  }

  #take(line) {
    if (NEVER_SHOWN.some((mark) => line.includes(mark))) return;
    let row;
    try {
      row = JSON.parse(line.toString("utf8"));
    } catch {
      return;
    }
    if (!row || typeof row !== "object") return;
    try {
      this.#takeRow(row);
    } catch {
      // A row of a shape we do not know costs itself alone.
    }
  }

  #takeRow(row) {
    if (row.uuid) {
      if (this.#seen.has(row.uuid)) return;
      this.#seen.add(row.uuid);
    }
    if (typeof row.entrypoint === "string") this.helper = row.entrypoint.startsWith("sdk-");
    const title = row[TITLE_ROWS[row.type]];
    if (typeof title === "string") this.#titles[row.type] = title;
    if (TITLE_ROWS[row.type] || Number.isNaN(Date.parse(row.timestamp))) return;
    if (row.isMeta && row.type !== "user") return;
    if (row.isSidechain || row.isCompactSummary || row.isApiErrorMessage) return;
    if (row.type === "assistant") this.#takeAnswer(row);
    else if (row.type === "user") this.#takeTurn(row);
    else if (row.type === "attachment" && row.attachment?.type === "queued_command" && row.attachment.commandMode === "prompt") {
      this.#takeWords(row.attachment.prompt, row, row.attachment.origin?.kind === "human");
    }
  }

  #takeTurn(row) {
    const content = row.message?.content;
    if (content === undefined || holdsResult(content)) return;
    if (row.isMeta) {
      // A hook's feedback sends the answer back to be completed; another session's message (origin) opens a new one.
      if (HOOK_TEXT.test(textOf(content))) this.#answerGoesOn = this.#answerMessage !== null;
      else if (row.origin) this.#answerGoesOn = false;
      return;
    }
    const his = row.origin ? row.origin.kind === "human" : ["typed", "queued"].includes(row.promptSource);
    this.#takeWords(content, row, his);
  }

  #takeWords(content, row, his) {
    const words = cleaned(textOf(content ?? ""));
    if (MACHINE_TEXT.test(words)) return;
    this.#answerGoesOn = false;
    this.#answerMessage = null;
    const text = [words, ...Array(picturesOf(content ?? "")).fill(TEXT.file.picture)].filter(Boolean).join("\n");
    if (!his || !text) return;
    const opening = !this.#entries.some((e) => e.who !== "engineer") && text.slice(0, 300).includes("Skill(");
    this.#spoken.push(...spokenSecrets(text, { onlyGiven: opening }));
    this.#entries.push({ who: opening ? "opening" : "ceo", at: row.timestamp, text: maskSecrets(text), row: markOfRow(row) });
  }

  #takeAnswer(row) {
    if (!Array.isArray(row.message?.content)) return;
    const answer = ["end_turn", "stop_sequence"].includes(row.message.stop_reason);
    for (const block of row.message.content) {
      const text = block.type === "text" ? cleaned(block.text) : "";
      if (!text) continue;
      const entry = { who: "engineer", at: row.timestamp, part: answer ? "answer" : "note", text: maskSecrets(text), row: markOfRow(row) };
      this.#spoken.push(...spokenSecrets(text, { onlyGiven: true }));
      if (answer) {
        const sameMessage = this.#answerMessage !== null && this.#answerMessage === (row.message.id ?? null);
        entry.follows = this.#answerGoesOn || sameMessage;
        this.#answerMessage = row.message.id ?? "unnamed";
      }
      this.#answerGoesOn = false;
      if (!answer) this.#answerMessage = null;
      this.#entries.push(entry);
    }
  }

  #show() {
    if (this.#shown && this.#shownVersion === this.#hidden.version) return this.#shown;
    const hide = (text) => this.#hidden.hide(text);
    const all = this.#entries.map((e) => ({ ...e, text: hide(e.text) }));
    const his = all.findLast((e) => e.who === "ceo");
    const firstWords = all.find((e) => e.who === "ceo")?.text.replace(/\s+/g, " ") ?? "";
    const entries = all.map(({ follows, row, ...entry }) => entry);
    this.#shown = {
      title: hide(maskSecrets(this.#titles["custom-title"] || this.#titles["agent-name"] || this.#titles["ai-title"] || ""))
        || wordsWithin(firstWords, 60) || TEXT.file.untitled,
      entries,
      textMark: createHash("sha256").update(JSON.stringify(entries)).digest("hex").slice(0, 16),
      lastAnswer: lastAnswerOf(all),
      hisLast: his ? { at: his.at, text: lastSentence(his.text) } : null,
    };
    this.#shownVersion = this.#hidden.version;
    return this.#shown;
  }
}

function lastAnswerOf(entries) {
  const end = entries.findLastIndex((e) => e.part === "answer");
  if (end === -1) return null;
  let start = end;
  while (entries[start].follows) start = entries.findLastIndex((e, i) => i < start && e.part === "answer");
  const texts = entries.slice(start, end + 1).filter((e) => e.part === "answer").map((e) => e.text);
  return { at: entries[end].at, text: texts.join("\n\n") };
}

const SESSION_FILE = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}\.jsonl$/;

/** All talks of the project. */
export class TalkShelf {
  /** How far the present look is, so that the screen can say it is still reading. */
  progress = { done: 0, total: 0 };
  /** The passwords spoken of in all talks. */
  hidden;
  #folder;
  #all = new Map(); // helpers' talks too
  #marks = new Map(); // id → size, inode and change time at the last look

  constructor({ sessionsDir, hiddenPath, isOurs }) {
    this.#folder = sessionsDir;
    this.hidden = new HiddenWords(hiddenPath, { isOurs });
  }

  get talks() {
    return new Map([...this.#all].filter(([, talk]) => !talk.helper));
  }

  /** Catches up every session file, or only the named ones; gives the talks whose shown text changed. */
  async look(ids) {
    const names = ids?.map((id) => `${id}.jsonl`) ?? await readdir(this.#folder).catch(() => []);
    const files = names.filter((n) => SESSION_FILE.test(n));
    const changed = new Set();
    const version = this.hidden.version;
    const before = new Map([...this.#all].map(([id, talk]) => [id, talk.shown]));
    this.progress = { done: 0, total: files.length };
    for (const name of files) {
      const id = basename(name, ".jsonl");
      const path = join(this.#folder, name);
      const found = await stat(path).catch(() => null);
      const mark = found && `${found.size} ${found.ino} ${found.mtimeMs}`;
      if (found && this.#marks.get(id) !== mark) {
        if (!this.#all.has(id)) this.#all.set(id, new Talk(path, { hidden: this.hidden }));
        this.#marks.set(id, mark);
        if (await this.#all.get(id).catchUp()) changed.add(id);
      }
      this.progress.done += 1;
    }
    if (this.hidden.version !== version) {
      for (const [id, was] of before) {
        if (JSON.stringify(was) !== JSON.stringify(this.#all.get(id).shown)) changed.add(id);
      }
    }
    return [...changed].map((id) => this.#all.get(id)).filter((talk) => !talk.helper);
  }
}
