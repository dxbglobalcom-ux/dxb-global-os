// Which agents stand on the machine and who opened whom (contract §3). One agent may have several files: a session that
// is continued elsewhere takes its agents' transcripts along as copies.
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { Refusal } from "./common.mjs";
import { promptOf, readTranscript } from "./transcripts.mjs";

const subfolders = (dir) =>
  existsSync(dir) ? readdirSync(dir, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name) : [];
const idOf = (path) => basename(path).replace(/^agent-|\.jsonl$/g, "");
const sessionOf = (path) => basename(dirname(dirname(path)));
const transcriptsIn = (folder) =>
  existsSync(folder) ? readdirSync(folder).filter((n) => /^agent-.*\.jsonl$/.test(n)).map((n) => join(folder, n)) : [];

/** What stands beside a transcript, or null when that says nothing. */
function metaBeside(path) {
  try {
    const meta = JSON.parse(readFileSync(path.replace(/\.jsonl$/, ".meta.json"), "utf8"));
    return meta && typeof meta === "object" ? meta : null;
  } catch {
    return null;
  }
}

/** The file with the most bytes; of equal ones the first by path. */
const longestOf = (paths) => paths.map((path) => ({ path, size: statSync(path).size }))
  .reduce((best, copy) => (copy.size > best.size ? copy : best)).path;

/** Order of start; equal starts by id, one without a time last. */
export const byStart = (a, b) => (a.start ?? Infinity) - (b.start ?? Infinity) || (a.id < b.id ? -1 : 1);

export const withDescendants = (agent) => [agent, ...agent.children.flatMap(withDescendants)];

/** Every sub-agent under Claude's projects folder, found by the names of the files and the small metas beside them. */
export class Agents {
  #copies;
  #childIds;

  /** `transcript` adds the folder of a file named by its path, which may stand outside `projects`. */
  constructor(projects, transcript) {
    const paths = subfolders(projects).flatMap((project) => subfolders(join(projects, project))
      .flatMap((session) => transcriptsIn(join(projects, project, session, "subagents"))));
    if (transcript) paths.push(...transcriptsIn(dirname(transcript)));
    this.#copies = Map.groupBy([...new Set(paths)].sort(), idOf);
  }

  /** The transcript of an agent, or its copy in one session. */
  find(id, session) {
    const copies = (this.#copies.get(id) ?? []).filter((path) => session === undefined || sessionOf(path) === session);
    if (!copies.length) throw new Refusal("E_NO_TRANSCRIPT", `${id}: no transcript found${session ? ` in session ${session}` : ""}`);
    return longestOf(copies);
  }

  /** The agents the sessions themselves opened, each by its transcript. */
  get topmost() {
    return [...this.#copies.keys()].map((id) => this.find(id)).filter((path) => !this.#metaOf(path).parentAgentId);
  }

  /** The prompt of an agent and of each one above it. */
  *promptsUpFrom(path) {
    yield promptOf(path);
    const parent = this.#metaOf(path).parentAgentId;
    if (this.#copies.has(parent)) yield* this.promptsUpFrom(this.find(parent));
  }

  /** An agent as its transcript shows it, with its `id`, the call that opened it and its `children`, to any depth. */
  read(path) {
    const id = idOf(path);
    this.#childIds ??= Map.groupBy(this.#copies.keys(), (child) => this.#metaOf(this.find(child)).parentAgentId);
    const children = (this.#childIds.get(id) ?? []).map((child) => this.read(this.find(child))).sort(byStart);
    return { id, openedBy: this.#metaOf(path).toolUseId, ...readTranscript(path), children };
  }

  /** The meta beside this file; when that one says nothing, the first copy's that does. */
  #metaOf(path) {
    for (const copy of [path, ...(this.#copies.get(idOf(path)) ?? [])]) {
      const meta = metaBeside(copy);
      if (meta) return meta;
    }
    return {};
  }
}
