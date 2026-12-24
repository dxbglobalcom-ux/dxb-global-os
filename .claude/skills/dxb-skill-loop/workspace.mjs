// One loop's folder (contract §2, §4.2-4.5): its facts, its sides, its jobs, its briefs, and whether they still stand
// as they were fixed.
import { randomInt } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, realpathSync } from "node:fs";
import { join } from "node:path";
import { Refusal, bytesOf, objectIn, readJson, readText, sha256, writeJson, writeText } from "./common.mjs";
import { copyOver, differences, fileIn, filesOf, linksIn } from "./folders.mjs";
import { JOBS, JUDGES_OF } from "./rules.mjs";

const jobPage = (job) => `jobs/${job}/job.md`;
const criteriaPage = (job) => `jobs/${job}/criteria.md`;
const briefPage = (token, job) => `briefs/${token}-${JOBS.indexOf(job) + 1}.md`;

const BEFORE = "Read the brief at ", AFTER = " with the Read tool and do exactly what it says, from its first line to its last.";
/** What the session gives an agent; a run is known by it. */
export const promptFor = (briefFile) => `${BEFORE}${briefFile}${AFTER}`;

/** The loop folder and job of the brief a prompt names, a run's or a judge's, or null. */
export function briefIn(prompt) {
  if (!prompt?.startsWith(BEFORE) || !prompt.includes(AFTER)) return null;
  const file = prompt.slice(BEFORE.length, prompt.indexOf(AFTER));
  const [, ofRun, number] = file.match(/^(.+)\/briefs\/[a-z][a-z0-9]{7}-([12])\.md$/) ?? [];
  if (ofRun) return { loop: ofRun, job: JOBS[number - 1] };
  const [, ofJudge, judge] = file.match(/^(.+)\/judges\/\d+\/(\d)\/brief\.md$/) ?? [];
  return ofJudge ? { loop: ofJudge, job: JOBS.find((job) => JUDGES_OF[job].includes(Number(judge))) } : null;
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
  /** The bytes `info` and `key` were read from, by the file's name. */
  opened = new Map();

  constructor(folder) {
    this.folder = folder;
    this.info = this.#read("loop.json");
    this.key = this.#read("key.json");
  }

  /** The JSON object one of these two holds; a loop that cannot be read is none (§5.1). */
  #read(name) {
    try {
      this.opened.set(name, bytesOf(this.path(name)));
    } catch { /* What the system does not let it read is unreadable too. */ }
    const value = objectIn(this.opened.get(name));
    if (!value) throw new Refusal("E_NO_LOOP", `${this.path(name)}: unreadable, it has to hold a JSON object`);
    return value;
  }

  static open(folder) {
    if (!existsSync(join(folder, "loop.json"))) throw new Refusal("E_NO_LOOP", `${folder} has no loop.json`);
    return new Loop(realpathSync(folder));
  }

  /** A new loop with the live skill as its old side. The folder must not be there yet. */
  static create(folder, { skill, live, commit, runner, cap, now, criteriaTemplate }) {
    mkdirSync(folder, { recursive: true });
    const path = realpathSync(folder), token = drawToken();
    copyOver(live, join(path, "sides", token));
    for (const job of JOBS) writeText(join(path, criteriaPage(job)), criteriaTemplate);
    writeJson(join(path, "key.json"), {
      sides: { [token]: { side: "old", round: 0, sealedAt: now.toISOString(), files: filesOf(join(path, "sides", token)) } },
      jobs: null, pairs: {}, judges: {},
    });
    writeJson(join(path, "loop.json"), { skill, live, commit, createdAt: now.toISOString(), runner, round: 0, cap, closed: null });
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
  /** Refuses when one of the `[name, text]` pairs holds such a word. */
  refuseLeaks(texts) {
    const leaks = texts.map(([name, text]) => [name, this.leaksIn(text)]).filter(([, words]) => words.length);
    if (leaks.length) throw new Refusal("E_LEAK", leaks.map(([name, words]) => `${name}: ${words.join(", ")}`).join("; "));
  }

  jobText(job) { return readText(this.path(jobPage(job))).trim(); }
  criteriaText(job) { return readText(this.path(criteriaPage(job))).trim(); }
  criteria(job) { return parseCriteria(this.path(criteriaPage(job)), criteriaPage(job)); }
  briefFile(token, job) { return this.path(briefPage(token, job)); }
  judgeFile(round, judge, name = "brief.md") { return this.path("judges", String(round), String(judge), name); }

  /** The old side of every round: the old runs of the first pairs drawn, `[{ id, job, sha256 }]`, the last of its result. */
  get fixedOldRuns() {
    return Object.values(Object.values(this.key.pairs)[0] ?? {})
      .map((pair) => ({ id: pair.old, job: pair.job, sha256: pair.oldResult }));
  }

  refuseClosed() {
    if (this.info.closed) throw new Refusal("E_CLOSED", `closed at ${this.info.closed.at}: ${this.info.closed.why}`);
  }
  refuseNoRound() {
    if (this.round === 0) throw new Refusal("E_NO_ROUND", "no round is open yet; `round` opens the first");
  }
  refuseNoVerdict() {
    if (!existsSync(this.roundPath("verdict.json"))) throw new Refusal("E_NO_VERDICT", `round ${this.round} has no verdict yet`);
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

  /** The sha256 of both jobs' texts as the first brief fixes them; refuses a text that is no longer or not yet fit. */
  checkedJobs() {
    if (this.key.jobs) {
      this.refuseChangedJobs();
      return this.key.jobs;
    }
    for (const page of JOBS.map(jobPage)) {
      if (!existsSync(this.path(page)) || !readText(this.path(page)).trim()) throw new Refusal("E_NO_JOB", `${page} is missing or empty`);
    }
    this.#refuseLeakingPages(JOBS.map(jobPage));
    return Object.fromEntries(JOBS.map((job) => [job, this.#sha(jobPage(job))]));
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
    this.#refuseLeakingPages(pages);
    writeJson(this.path("lock.json"), { at: now.toISOString(), files: Object.fromEntries(pages.map((page) => [page, this.#sha(page)])) });
  }

  refuseChangedLock() {
    const { lock } = this;
    const changed = JOBS.map(criteriaPage).filter((page) => this.#sha(page) !== lock?.files[page]);
    if (changed.length) throw new Refusal("E_LOCK_CHANGED", `${changed.join(", ")}: ${lock ? "not as locked" : "never locked"}`);
  }

  /** Once a run has started such a page could not be corrected any more, and `pairs` would refuse its packets. */
  #refuseLeakingPages(pages) { this.refuseLeaks(pages.map((page) => [page, readText(this.path(page))])); }

  #sha(page) { return existsSync(this.path(page)) ? sha256(readFileSync(this.path(page))) : null; }

  /** Refuses when a sealed side is not what was sealed. */
  refuseChangedSides(tokens = this.tokens.filter((token) => this.isSealed(token))) {
    const changed = tokens.map((token) => [token, differences(this.key.sides[token].files, this.sideFolder(token))])
      .filter(([, files]) => files.length);
    if (changed.length) throw new Refusal("E_SIDE_CHANGED", changed.map(([token, files]) => `${token}: ${files.join(", ")}`).join("; "));
  }

  /** Refuses a copy that cannot be measured as the folder that will stand after an install. */
  refuseUnfitCopy() {
    const folder = this.sideFolder(this.copyToken), links = linksIn(folder);
    if (links.length) throw new Refusal("E_SYMLINK", `${links.map((path) => path || folder).join(", ")}: a copy holds files, no links`);
    if (!differences(filesOf(this.sideFolder(this.tokenOfRound(this.round - 1))), folder).length) {
      throw new Refusal("E_NO_CHANGE", `${folder} is still the copy as it was made`);
    }
    const files = filesOf(folder), lacks = Object.keys(this.key.sides[this.oldToken].files).filter((path) => !fileIn(files, path));
    if (lacks.length) {
      throw new Refusal("E_COPY_LACKS", `${lacks.join(", ")}: an install deletes nothing, so the live skill would keep it unmeasured`);
    }
    // Installed, a path of the loop would point at a folder that goes away.
    this.refuseLeaks(Object.keys(files).map((path) => [path, readFileSync(join(folder, path))]));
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
