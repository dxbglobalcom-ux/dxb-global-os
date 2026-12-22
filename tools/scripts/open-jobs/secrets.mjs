// Secrets in a talk: the shapes every key has, and the passwords spoken of in a sentence (spoken.mjs). What is shown on the
// screen or kept in a file goes through here first.
import { createHmac, randomBytes, scryptSync, scrypt } from "node:crypto";
import { readFileSync } from "node:fs";
import { promisify } from "node:util";
import { writePrivate } from "./private-file.mjs";
import { coreOf, looksLikeOne, patternOf, spokenSecrets } from "./spoken.mjs";

export const HIDDEN = "[gizli]";

const SHAPES = [
  /-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?(?:-----END [A-Z ]*PRIVATE KEY-----|$)/g,
  /\bsk-[A-Za-z0-9_-]{16,}/g,
  /\bgh[a-z]_[A-Za-z0-9]{16,}/g,
  /\bgithub_pat_[A-Za-z0-9_]{16,}/g,
  /\bglpat-[A-Za-z0-9_-]{12,}/g,
  /\bhf_[A-Za-z0-9]{16,}/g,
  /\bAKIA[A-Z0-9]{12,}/g,
  /\bAIza[A-Za-z0-9_-]{20,}/g,
  /\bxox[a-z]-[A-Za-z0-9-]{8,}/g,
  /\b[sr]k_live_[A-Za-z0-9]{8,}/g,
  /\btskey-[A-Za-z0-9-]{8,}/g,
  /\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]*/g,
];
const AFTER_A_NAME = [
  /(\bBearer\s+)[A-Za-z0-9._~+/=-]{12,}/gi,
  /(:\/\/[^\s/:@]{1,200}:)[^\s/@]{1,200}(?=@)/g,
  /((?:password|passwd|secret|token|api_?key)["']?\s?[=:]\s?["']?)(?!\[gizli\])[^\s"'`]{8,}/gi,
];

/** The text with everything that has the shape of a key or stands behind a secret's name taken out. */
export function maskSecrets(text) {
  const shaped = SHAPES.reduce((t, shape) => t.replace(shape, HIDDEN), text);
  return AFTER_A_NAME.reduce((t, shape) => t.replace(shape, `$1${HIDDEN}`), shaped);
}

/** A text that is to be written down, without the keys and passwords that show in it by themselves. `isOurs(word)`: never hidden. */
export function hideSpoken(text, isOurs = () => false) {
  const cores = spokenSecrets(text).map(coreOf).filter((core) => !isOurs(core));
  return maskSecrets(cores.length ? text.replace(patternOf(cores), HIDDEN) : text);
}

// ── Passwords remembered over all talks ──────────────────────────────────────────────────────────────────────────

const COST = { N: 4096, r: 8, p: 1 };
const LENGTH = 32;
const hashLater = promisify(scrypt);
const sameCase = (core) => core.toLowerCase();

/**
 * The passwords spoken of, over all talks. In memory they are words; on disk only a salt and salted hashes, so that
 * a value is known again in another talk after a restart, even when the talk it was said in is long gone.
 */
export class HiddenWords {
  #path;
  #salt = randomBytes(16);
  #hashes = new Set(); // on disk
  #prints = new Set(); // on disk: one byte of another hash, for the words that `looksLikeOne` would pass over
  #isOurs;
  #met = new Set(); // hashes whose word was met in this run
  #tried = new Set(); // words already compared with the hashes
  #words = new Set();
  #pattern = null;
  /** Grows by one with each word learned, so that a reader knows when its texts must be hidden anew. */
  version = 0;

  /** `isOurs(word)`: a word that is never learned, such as the id of a job. */
  constructor(path, { isOurs = () => false } = {}) {
    this.#path = path;
    this.#isOurs = isOurs;
    if (!path) return;
    try {
      const kept = JSON.parse(readFileSync(path, "utf8"));
      this.#salt = Buffer.from(kept.salt, "hex");
      this.#hashes = new Set(kept.hashes);
      this.#prints = new Set(kept.prints);
    } catch (error) {
      if (error.code !== "ENOENT") throw new Error(`the list of hidden words cannot be read: ${error.message}`);
    }
  }

  learn(values) {
    let kept = false;
    for (const value of values) {
      const core = sameCase(coreOf(value));
      if (this.#words.has(core) || this.#isOurs(core)) continue;
      const hash = scryptSync(core, this.#salt, LENGTH, COST).toString("hex");
      this.#know(core, hash);
      if (this.#hashes.has(hash)) continue;
      this.#hashes.add(hash);
      if (!looksLikeOne(core)) this.#prints.add(this.#printOf(core));
      kept = true;
    }
    if (!kept || !this.#path) return;
    const lists = { hashes: [...this.#hashes].sort(), prints: [...this.#prints].sort() };
    writePrivate(this.#path, `${JSON.stringify({ salt: this.#salt.toString("hex"), ...lists })}\n`);
  }

  // Comparing a word costs some ten milliseconds, on purpose; this tells of nearly every ordinary word that it need not be.
  #printOf(core) {
    return createHmac("sha256", this.#salt).update(core).digest("hex").slice(0, 2);
  }

  /** Looks for the words behind the kept hashes in new texts; costs nothing while every hash has met its word. */
  async recall(texts) {
    if (this.#met.size >= this.#hashes.size) return;
    const cores = new Set();
    for (const text of texts) {
      for (const [word] of text.matchAll(/\S+/g)) {
        for (const part of [word, ...word.split(/[=:,;|"'’`()[\]{}<>]+/)]) {
          const core = sameCase(coreOf(part));
          if (core.length < 4 || core.length > 64 || this.#tried.has(core) || this.#words.has(core)) continue;
          if (looksLikeOne(core) || (this.#prints.size && this.#prints.has(this.#printOf(core)))) cores.add(core);
        }
      }
    }
    await Promise.all([...cores].map(async (core) => {
      this.#tried.add(core);
      const hash = (await hashLater(core, this.#salt, LENGTH, COST)).toString("hex");
      if (this.#hashes.has(hash)) this.#know(core, hash);
    }));
  }

  #know(core, hash) {
    if (this.#words.has(core)) return;
    this.#words.add(core);
    this.#met.add(hash);
    this.#pattern = patternOf(this.#words);
    this.version += 1;
  }

  hide(text) {
    return this.#pattern ? text.replace(this.#pattern, HIDDEN) : text;
  }
}
