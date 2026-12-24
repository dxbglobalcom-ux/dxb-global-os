// One loop's folder (contract §2, §4.2-4.5): its facts, its sides, its jobs, its briefs, and whether they still stand
// as they were fixed.
import { randomInt } from "node:crypto";
import { chmodSync, existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, statSync } from "node:fs";
import { join } from "node:path";
import { Refusal, readJson, readText, sha256, writeJson, writeText } from "./common.mjs";
import { JOBS } from "./rules.mjs";

const jobPage = (job) => `jobs/${job}/job.md`;
const criteriaPage = (job) => `jobs/${job}/criteria.md`;
const briefPage = (token, job) => `briefs/${token}-${JOBS.indexOf(job) + 1}.md`;

const BEFORE = "Read the brief at ", AFTER = " with the Read tool and do exactly what it says, from its first line to its last.";
/** What the session gives an agent; a run is known by it. */
export const promptFor = (briefFile) => `${BEFORE}${briefFile}${AFTER}`;

/** The loop folder and job of the run brief a prompt names, or null. */
export function runBriefIn(prompt) {
  if (!prompt?.startsWith(BEFORE) || !prompt.includes(AFTER)) return null;
  const parts = prompt.slice(BEFORE.length, prompt.indexOf(AFTER)).match(/^(.+)\/briefs\/[a-z][a-z0-9]{7}-([12])\.md$/);
  return parts && { loop: parts[1], job: JOBS[parts[2] - 1] };
}

// Folders of a skill's files.

/** Every file of a folder by its relative path, sorted, with its content's sha256 and its executable bit. */
export function filesOf(folder) {
  const found = {};
  const walk = (inside) => {
    for (const name of readdirSync(join(folder, inside)).sort()) {
      const path = inside ? `${inside}/${name}` : name;
      const stat = statSync(join(folder, path));
      if (stat.isDirectory()) {
        if (name !== "__pycache__") walk(path);
      } else if (!name.endsWith(".pyc")) {
        found[path] = { sha256: sha256(readFileSync(join(folder, path))), x: Boolean(stat.mode & 0o100) };
      }
    }
  };
  if (existsSync(folder)) walk("");
  return found;
}

const isSameFile = (a, b) => a?.sha256 === b?.sha256 && a?.x === b?.x;

/** What stands otherwise in `now` than in `before`, each as "changed x", "added x" or "removed x". */
export function differences(before, now) {
  return [...new Set([...Object.keys(before), ...Object.keys(now)])].sort()
    .filter((path) => !isSameFile(before[path], now[path]))
    .map((path) => `${!before[path] ? "added" : !now[path] ? "removed" : "changed"} ${path}`);
}

/** Writes over `to` what differs in `from`, and deletes nothing. Returns the paths written. */
export function copyOver(from, to) {
  const wanted = filesOf(from), standing = filesOf(to);
  const written = Object.keys(wanted).filter((path) => !isSameFile(wanted[path], standing[path]));
  for (const path of written) {
    const file = join(to, path);
    writeText(file, readFileSync(join(from, path)));
    const mode = statSync(file).mode;
    chmodSync(file, wanted[path].x ? mode | 0o111 : mode & ~0o111);
  }
  return written;
}

// The criteria page.

/** The criteria of a page, `[{ id, weight }]`; refuses a page that is not of the form (§4.2). */
function parseCriteria(file, page) {
  const refuse = (cause) => { throw new Refusal("E_CRITERIA", `${page}: ${cause}`); };
  if (!existsSync(file)) refuse("the page is missing");
  const text = readText(file), criteria = [];
  if (text.includes("{{")) refuse("a {{ is left to fill in");
  for (const line of text.split("\n").filter((l) => l.startsWith("## "))) {
    const [, id, number] = line.match(/^## ([a-z][a-z0-9-]*) · weight (\d+(?:\.\d+)?)$/) ?? [];
    if (id && Number(number) > 0) {
      if (criteria.some((c) => c.id === id)) refuse(`the criterion ${id} stands twice`);
      criteria.push({ id, weight: Number(number) });
    } else if (/\bweight\b/.test(line)) refuse(`not of the form "## <id> · weight <n>": ${line}`);
  }
  if (!criteria.length) refuse("no criterion");
  return criteria;
}

export class Loop {
  constructor(folder) {
    this.folder = folder;
    this.info = readJson(this.path("loop.json"));
    this.key = readJson(this.path("key.json"));
  }

  static open(folder) {
    if (!existsSync(join(folder, "loop.json"))) throw new Refusal("E_NO_LOOP", `${folder} has no loop.json`);
    return new Loop(realpathSync(folder));
  }

  /** A new loop with the live skill as its old side. */
  static create(folder, { skill, live, commit, runner, now, criteriaTemplate }) {
    if (existsSync(folder)) throw new Refusal("E_EXISTS", `${folder} is there already; a snapshot is never overwritten`);
    mkdirSync(folder, { recursive: true });
    const path = realpathSync(folder), token = drawToken();
    copyOver(live, join(path, "sides", token));
    for (const job of JOBS) writeText(join(path, criteriaPage(job)), criteriaTemplate);
    writeJson(join(path, "key.json"), {
      sides: { [token]: { side: "old", round: 0, sealedAt: now.toISOString(), files: filesOf(join(path, "sides", token)) } },
      jobs: null, pairs: {},
    });
    writeJson(join(path, "loop.json"), { skill, live, commit, createdAt: now.toISOString(), runner, round: 0, closed: null });
    return new Loop(path);
  }

  path(...parts) { return join(this.folder, ...parts); }
  roundPath(file) { return this.path("rounds", String(this.round), file); }
  sideFolder(token) { return this.path("sides", token); }
  saveKey() { writeJson(this.path("key.json"), this.key); }
  close(now, why) {
    this.info.closed = { at: now.toISOString(), ...why };
    writeJson(this.path("loop.json"), this.info);
  }

  get round() { return this.info.round; }
  get tokens() { return Object.keys(this.key.sides); }
  tokenOfRound(round) { return this.tokens.find((token) => this.key.sides[token].round === round); }
  get oldToken() { return this.tokenOfRound(0); }
  /** The current round's copy. */
  get copyToken() { return this.tokenOfRound(this.round); }
  isSealed(token) { return this.key.sides[token].files !== null; }

  /** The words that tell a judge or a reader which side is which. */
  leaksIn(text) { return [...this.tokens, this.folder].filter((word) => text.includes(word)); }

  jobText(job) { return readText(this.path(jobPage(job))).trim(); }
  criteriaText(job) { return readText(this.path(criteriaPage(job))).trim(); }
  criteria(job) { return parseCriteria(this.path(criteriaPage(job)), criteriaPage(job)); }
  briefFile(token, job) { return this.path(briefPage(token, job)); }

  refuseClosed() {
    if (this.info.closed) throw new Refusal("E_CLOSED", `closed at ${this.info.closed.at}: ${this.info.closed.why}`);
  }
  refuseNoRound() {
    if (this.round === 0) throw new Refusal("E_NO_ROUND", "no round is open yet; `round` opens the first");
  }

  /** The next round, with a copy of the round before as its unsealed new side. Returns the copy's folder. */
  openRound() {
    const from = this.copyToken, token = drawToken();
    copyOver(this.sideFolder(from), this.sideFolder(token));
    this.info.round++;
    mkdirSync(this.path("rounds", String(this.round)), { recursive: true });
    this.key.sides[token] = { side: "new", round: this.round, sealedAt: null, files: null };
    this.saveKey();
    writeJson(this.path("loop.json"), this.info);
    return this.sideFolder(token);
  }

  /** The sha256 of both jobs' texts, as the first brief fixes them; refuses a missing one. */
  readJobs() {
    return Object.fromEntries(JOBS.map((job) => {
      const file = this.path(jobPage(job));
      if (!existsSync(file) || !readText(file).trim()) throw new Refusal("E_NO_JOB", `${jobPage(job)} is missing or empty`);
      return [job, sha256(readFileSync(file))];
    }));
  }

  refuseChangedJobs() {
    if (!this.key.jobs) return;
    const changed = JOBS.map(jobPage).filter((page, i) => this.#sha(page) !== this.key.jobs[JOBS[i]]);
    if (changed.length) throw new Refusal("E_JOB_CHANGED", `${changed.join(", ")}: not the text the runs were given`);
  }

  get lock() { return existsSync(this.path("lock.json")) ? readJson(this.path("lock.json")) : null; }

  writeLock(now) {
    for (const job of JOBS) this.criteria(job);
    const pages = JOBS.map(criteriaPage);
    writeJson(this.path("lock.json"), { at: now.toISOString(), files: Object.fromEntries(pages.map((page) => [page, this.#sha(page)])) });
  }

  refuseChangedLock() {
    const { lock } = this;
    const changed = JOBS.map(criteriaPage).filter((page) => this.#sha(page) !== lock?.files[page]);
    if (changed.length) throw new Refusal("E_LOCK_CHANGED", `${changed.join(", ")}: ${lock ? "not as locked" : "never locked"}`);
  }

  #sha(page) { return existsSync(this.path(page)) ? sha256(readFileSync(this.path(page))) : null; }

  /** Refuses when a sealed side is not what was sealed. */
  refuseChangedSides(tokens = this.tokens.filter((token) => this.isSealed(token))) {
    const changed = tokens.map((token) => [token, differences(this.key.sides[token].files, filesOf(this.sideFolder(token)))])
      .filter(([, files]) => files.length);
    if (changed.length) throw new Refusal("E_SIDE_CHANGED", changed.map(([token, files]) => `${token}: ${files.join(", ")}`).join("; "));
  }

  refuseUnchangedCopy() {
    const before = filesOf(this.sideFolder(this.tokenOfRound(this.round - 1)));
    if (!differences(before, filesOf(this.sideFolder(this.copyToken))).length) {
      throw new Refusal("E_NO_CHANGE", `${this.sideFolder(this.copyToken)} is still the copy as it was made`);
    }
  }

  /** Installed, a path of the loop would point at a folder that goes away. */
  refuseLeakInCopy() {
    const folder = this.sideFolder(this.copyToken);
    const leaks = Object.keys(filesOf(folder)).map((path) => [path, this.leaksIn(readFileSync(join(folder, path)))])
      .filter(([, words]) => words.length);
    if (leaks.length) throw new Refusal("E_LEAK", leaks.map(([path, words]) => `${path}: ${words.join(", ")}`).join("; "));
  }

  sealCopy(now) {
    Object.assign(this.key.sides[this.copyToken], { sealedAt: now.toISOString(), files: filesOf(this.sideFolder(this.copyToken)) });
  }

  /** Writes the briefs that are not there yet: the old side's from the template, the copy's from the old side's. */
  writeBriefs(template) {
    for (const job of JOBS) {
      const old = this.briefFile(this.oldToken, job);
      const values = { JOB: this.jobText(job), SKILL: this.sideFolder(this.oldToken) };
      if (!existsSync(old)) writeText(old, template.replace(/\{\{(JOB|SKILL)\}\}/g, (_, name) => values[name]));
      const copy = this.briefFile(this.copyToken, job);
      if (!existsSync(copy)) writeText(copy, this.#briefOfCopy(job));
    }
  }

  #briefOfCopy(job) { return readText(this.briefFile(this.oldToken, job)).replaceAll(this.oldToken, this.copyToken); }

  /** The two sides' briefs may differ in the folder's name and in nothing else. */
  refuseDifferingBriefs() {
    const differing = JOBS.filter((job) => {
      const file = this.briefFile(this.copyToken, job);
      return existsSync(file) && readText(file) !== this.#briefOfCopy(job);
    });
    if (differing.length) {
      throw new Refusal("E_BRIEF_DIFFERS", `${differing.map((job) => briefPage(this.copyToken, job)).join(", ")}: not the old side's brief but for the token`);
    }
  }
}

/** A folder name that says nothing of the side it holds. */
function drawToken() {
  const letters = "abcdefghijklmnopqrstuvwxyz", signs = `${letters}0123456789`;
  const token = letters[randomInt(26)] + Array.from({ length: 7 }, () => signs[randomInt(36)]).join("");
  return /old|new/.test(token) ? drawToken() : token;
}
