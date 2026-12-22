// Secrets in a talk: the shapes every key has, and the passwords he says or types in a sentence. What is shown on the
// screen or kept in a file goes through here first.
import { randomBytes, scryptSync, scrypt } from "node:crypto";
import { readFileSync } from "node:fs";
import { promisify } from "node:util";
import { writePrivate } from "./private-file.mjs";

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

// ── Passwords said in a sentence ─────────────────────────────────────────────────────────────────────────────────

const NAMES = /(?:[şsŞS][iıİI]fre|parola|password|passwort)|(?<![\p{L}\p{N}])pin(?![\p{N}])(?=[\p{L}'’]{0,8}(?![\p{L}\p{N}]))/giu;
const NEAR = 120;
const OUTER = /^["'`“”‘’«»()[\]{}<>*_,:;?]+|["'`“”‘’«»()[\]{}<>*_,:;?]+$/gu;

const NOT_A_PASSWORD = [
  /^\d{1,4}[./-]\d{1,2}[./-]\d{1,4}/, // a date
  /^\d{1,2}[:.]\d{2}/, // an hour
  /^v?\d+(\.\d+)+/i, // a version
  /[/\\@]|^www\.|^~/, // a path or an address
  /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i,
  /^[0-9a-f]{7,40}$/, // a commit
  /\.(md|txt|pdf|png|jpe?g|webp|gif|svg|html?|css|m?js|cjs|tsx?|jsonl?|py|sh|sql|csv|tsv|xlsx?|docx?|zip|mp[34]|mov|wav|ya?ml|toml|log|env|service)$/i,
  /^(gpt|claude|opus|sonnet|haiku|fable|gemini|sol|astra|kling|flux|codex)[-\d]/i,
  /^\d[\d.,]*[x×]\d+$/i, // a size, 3440x1440
  /^\d[\d.,]*['’]?(tl|usd|eur|euro|dolar|lira|[kmgt]b|px|fps|ms|sn|dk|saat|dakika|tane|adet)?['’]?\p{Ll}{0,5}$/iu, // an amount: 2026'da, 10.000TL
];

/** A word without what stands around it, and without the full stop or exclamation mark that may close it. */
const coreOf = (word) => word.replace(OUTER, "").replace(/[.!]+$/, "");
const couldBe = (core) => core.length >= 5 && core.length <= 64 && /\p{L}/u.test(core) && /\d/.test(core);

/** The passwords a text speaks of: words with letters and digits standing near the word for a password. */
export function spokenSecrets(text) {
  const names = [...text.matchAll(NAMES)].map((m) => [m.index, m.index + m[0].length]);
  if (!names.length) return [];
  const found = new Set();
  for (const match of text.matchAll(/\S+/g)) {
    const value = match[0].replace(OUTER, "");
    if (value.length < 6 || value.length > 64 || !couldBe(coreOf(value))) continue;
    if (/^([şs][iı]fre|parola|password|passwort|pin)/iu.test(value) && /^\p{L}+\d{1,2}[.!]?$/u.test(value)) continue;
    if (NOT_A_PASSWORD.some((shape) => shape.test(coreOf(value)))) continue;
    const start = match.index + match[0].indexOf(value);
    const end = start + value.length;
    if (names.some(([from, to]) => from - end <= NEAR && start - to <= NEAR)) found.add(value);
  }
  return [...found];
}

const COST = { N: 4096, r: 8, p: 1 };
const LENGTH = 32;
const hashLater = promisify(scrypt);
const sameCase = (core) => core.toLowerCase();

/**
 * The passwords he has spoken, over all talks. In memory they are words; on disk only a salt and salted hashes, so that
 * a value is known again in another talk after a restart, even when the talk it was said in is long gone.
 */
export class HiddenWords {
  #path;
  #salt = randomBytes(16);
  #hashes = new Set(); // on disk
  #met = new Set(); // hashes whose word was met in this run
  #tried = new Set(); // words already compared with the hashes
  #words = new Set();
  #pattern = null;
  /** Grows by one with each word learned, so that a reader knows when its texts must be hidden anew. */
  version = 0;

  constructor(path) {
    this.#path = path;
    if (!path) return;
    try {
      const kept = JSON.parse(readFileSync(path, "utf8"));
      this.#salt = Buffer.from(kept.salt, "hex");
      this.#hashes = new Set(kept.hashes);
    } catch (error) {
      if (error.code !== "ENOENT") throw new Error(`the list of hidden words cannot be read: ${error.message}`);
    }
  }

  learn(values) {
    let kept = false;
    for (const value of values) {
      const core = sameCase(coreOf(value));
      if (this.#words.has(core)) continue;
      const hash = scryptSync(core, this.#salt, LENGTH, COST).toString("hex");
      this.#know(core, hash);
      if (!this.#hashes.has(hash)) kept = Boolean(this.#hashes.add(hash));
    }
    if (kept && this.#path) writePrivate(this.#path, `${JSON.stringify({ salt: this.#salt.toString("hex"), hashes: [...this.#hashes].sort() })}\n`);
  }

  /** Looks for the words behind the kept hashes in new texts; costs nothing while every hash has met its word. */
  async recall(texts) {
    if (this.#met.size >= this.#hashes.size) return;
    const cores = new Set();
    for (const text of texts) {
      for (const [word] of text.matchAll(/\S+/g)) {
        for (const part of [word, ...word.split(/[=:,;|"'`()[\]{}<>]+/)]) {
          const core = sameCase(coreOf(part));
          if (couldBe(core) && !this.#tried.has(core) && !NOT_A_PASSWORD.some((shape) => shape.test(core))) cores.add(core);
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
    const literal = [...this.#words].sort((a, b) => b.length - a.length).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    this.#pattern = new RegExp(`(?<![\\p{L}\\p{N}])(?:${literal.join("|")})(?![\\p{L}\\p{N}])[.!]?`, "giu");
    this.version += 1;
  }

  hide(text) {
    return this.#pattern ? text.replace(this.#pattern, HIDDEN) : text;
  }
}
