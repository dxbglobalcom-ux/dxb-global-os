// What a sub-agent's transcript says (contract §3): the only module that knows its form.
import { closeSync, existsSync, openSync, readFileSync, readdirSync, readSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { Refusal } from "./common.mjs";

const PIECE = 64 * 1024;

/** The lines of a file, read in pieces: a transcript can be hundreds of megabytes and one line several. */
function* linesOf(path) {
  const file = openSync(path, "r");
  try {
    const piece = Buffer.allocUnsafe(PIECE);
    let open = [];
    for (let size; (size = readSync(file, piece, 0, PIECE, null)) > 0;) {
      let from = 0;
      for (let end; (end = piece.subarray(0, size).indexOf(10, from)) >= 0; from = end + 1) {
        open.push(piece.subarray(from, end));
        yield Buffer.concat(open).toString("utf8");
        open = [];
      }
      if (from < size) open.push(Buffer.from(piece.subarray(from, size)));
    }
    if (open.length) yield Buffer.concat(open).toString("utf8");
  } finally {
    closeSync(file);
  }
}

function parsed(line) {
  try {
    return { row: JSON.parse(line) };
  } catch {
    return null;
  }
}

/** The prompt an agent was given, read no further than its line; null when there is none. */
export function promptOf(path) {
  for (const line of linesOf(path)) {
    const row = parsed(line)?.row;
    if (row?.type !== "user") continue;
    return typeof row.message?.content === "string" ? row.message.content : null;
  }
  return null;
}

/** Every row of a transcript. Only the last line may be broken: an agent may still be writing it. */
function* rowsOf(path) {
  let number = 0, broken = 0;
  for (const line of linesOf(path)) {
    if (broken) throw new Refusal("E_TRANSCRIPT", `${path}: line ${broken} is not JSON`);
    number++;
    const row = parsed(line);
    if (row) yield row.row;
    else broken = number;
  }
}

const subfolders = (dir) =>
  existsSync(dir) ? readdirSync(dir, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name) : [];
const idOf = (path) => basename(path).replace(/^agent-|\.jsonl$/g, "");
const transcriptsIn = (folder) =>
  existsSync(folder) ? readdirSync(folder).filter((n) => /^agent-.*\.jsonl$/.test(n)).map((n) => join(folder, n)) : [];

/** Every sub-agent's transcript under Claude's projects folder. */
export function allTranscripts(projects) {
  return subfolders(projects).flatMap((project) =>
    subfolders(join(projects, project)).flatMap((session) => transcriptsIn(join(projects, project, session, "subagents"))));
}

export function findTranscript(projects, id, session) {
  const found = subfolders(projects)
    .flatMap((project) => (session ? [session] : subfolders(join(projects, project)))
      .map((name) => join(projects, project, name, "subagents", `agent-${id}.jsonl`)))
    .filter((path) => existsSync(path));
  if (found.length !== 1) {
    const way = found.length ? "; name its session with --session" : "";
    throw new Refusal("E_NO_TRANSCRIPT", `${id}: ${found.length} transcripts found, one is needed${way}`);
  }
  return found[0];
}

function metaOf(path) {
  try {
    return JSON.parse(readFileSync(path.replace(/\.jsonl$/, ".meta.json"), "utf8")) ?? {};
  } catch {
    return {};
  }
}

const childrenInFolder = new Map();
function childPathsOf(path) {
  const folder = dirname(path);
  if (!childrenInFolder.has(folder)) {
    childrenInFolder.set(folder, Map.groupBy(transcriptsIn(folder), (file) => metaOf(file).parentAgentId));
  }
  return childrenInFolder.get(folder).get(idOf(path)) ?? [];
}

/** The transcript of the agent the session itself opened, above this one. */
export function topmost(path) {
  const parent = metaOf(path).parentAgentId;
  const above = parent && join(dirname(path), `agent-${parent}.jsonl`);
  return above && existsSync(above) ? topmost(above) : path;
}

const blocksOf = (row) => (Array.isArray(row.message?.content) ? row.message.content : []);

function answerOf(block, flag) {
  const parts = Array.isArray(block.content) ? block.content : [{ type: "text", text: block.content ?? "" }];
  return {
    texts: parts.filter((p) => p.type === "text").map((p) => p.text),
    images: parts.filter((p) => p.type === "image").length,
    flag,
  };
}

/**
 * One agent as its transcript shows it, with the agents it opened, to any depth.
 * Times are milliseconds or null. A call is `{ id, name, input, at, answer }`, its answer null when none came.
 */
export function readAgent(path) {
  if (!existsSync(path)) throw new Refusal("E_NO_TRANSCRIPT", `${path}: 0 transcripts found, one is needed`);
  const responses = new Map(), calls = new Map(), texts = new Map();
  const models = new Set(), efforts = new Set();
  let start = null, end = null, refusals = 0, errors = 0, searches = 0, last = null;

  function assistantLine(row, at) {
    const { id, model, usage, stop_reason: stop } = row.message ?? {};
    const synthetic = model === "<synthetic>";
    last = { id, finished: !synthetic && stop === "end_turn" };
    for (const block of blocksOf(row)) {
      if (block.type === "text") texts.set(id, [...(texts.get(id) ?? []), block.text]);
      if (block.type === "tool_use" && !calls.has(block.id)) {
        calls.set(block.id, { id: block.id, name: block.name, input: block.input ?? {}, at, answer: null });
      }
    }
    if (synthetic) return;
    // One response stands on several lines, each with the whole usage: it counts once.
    if (!responses.has(id)) responses.set(id, { model, usage: usage ?? {} });
    models.add(model);
    for (const effort of [row.effort, row.perTurnEffort]) if (effort != null) efforts.add(effort);
  }

  function userLine(row) {
    if (typeof row.toolUseResult?.searchCount === "number") searches += row.toolUseResult.searchCount;
    const results = blocksOf(row).filter((block) => block.type === "tool_result");
    if (!results.length) return;
    const refused = row.permissionDecision?.decision === "reject" && row.permissionDecision.source === "hook";
    if (refused) refusals++;
    for (const block of results) {
      const failed = !refused && block.is_error === true;
      if (failed) errors++;
      const call = calls.get(block.tool_use_id);
      if (call) call.answer ??= answerOf(block, refused ? "HOOK" : failed ? "ERROR" : "-");
    }
  }

  for (const row of rowsOf(path)) {
    const at = Date.parse(row?.timestamp);
    if (!Number.isNaN(at)) {
      start = Math.min(start ?? at, at);
      end = Math.max(end ?? at, at);
    }
    if (row?.type === "assistant") assistantLine(row, at);
    if (row?.type === "user") userLine(row);
  }
  return {
    id: idOf(path), path, openedBy: metaOf(path).toolUseId, start, end, refusals, errors, searches,
    responses: [...responses.values()], calls: [...calls.values()], models: [...models], efforts: [...efforts],
    finished: last?.finished ?? false,
    finalMessage: (texts.get(last?.id) ?? []).join("\n"),
    children: childPathsOf(path).map(readAgent).sort(byStart),
  };
}

/** Order of start; equal starts by id, one without a time last. */
export const byStart = (a, b) => (a.start ?? Infinity) - (b.start ?? Infinity) || (a.id < b.id ? -1 : 1);

export const withDescendants = (agent) => [agent, ...agent.children.flatMap(withDescendants)];

// The markers a final message is split at (§3.11). A marker counts only alone on its line.

const RESULT = "=== RESULT ===", NOTES = "=== RUN NOTES ===";
export const REPLY = "=== REPLY ===";

const placesOf = (lines, marker) => lines.flatMap((line, i) => (line.trimEnd() === marker ? [i] : []));

/** `{ result, notes }`, or `{ fault: <the first marker that is not as it must be> }`. */
export function splitRun(message) {
  const lines = message.split("\n");
  const results = placesOf(lines, RESULT), notes = placesOf(lines, NOTES);
  if (results.length !== 1) return { fault: RESULT };
  if (notes.length === 1 && notes[0] < results[0]) return { fault: NOTES };
  const result = lines.slice(results[0] + 1, notes.find((i) => i > results[0])).join("\n").trim();
  if (!result) return { fault: RESULT };
  if (notes.length !== 1) return { fault: NOTES };
  return { result, notes: lines.slice(notes[0] + 1).join("\n").trim() };
}

/** `{ reply }` without its code fence, or `{ fault }`. */
export function splitJudge(message) {
  const lines = message.split("\n");
  const replies = placesOf(lines, REPLY);
  if (replies.length !== 1) return { fault: REPLY };
  const reply = lines.slice(replies[0] + 1).join("\n").trim();
  return { reply: reply.match(/^```(?:json)?[ \t]*\n([\s\S]*)\n```$/)?.[1].trim() ?? reply };
}
