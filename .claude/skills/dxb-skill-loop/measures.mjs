// What is told of one agent: its record (contract §4.6) and the list of its calls (§5.4).
import { roundTo, sum, textOf } from "./common.mjs";
import { dollarsOf, exactSum } from "./exact.mjs";
import { tokensOf } from "./prices.mjs";
import { splitRun } from "./transcripts.mjs";

const OUTSIDE = { kind: null, job: null, side: null, round: null, judge: null };
const UNCHECKED = { touchedLive: null, valid: null, why: [] };
const isoOf = (time) => (time === null ? null : new Date(time).toISOString());

/** The record of an agent, as outside a loop unless filing says what it is in one. */
export const recordOf = (agent, prices, inLoop) => build(agent, prices, inLoop).record;

function build(agent, prices, { role = OUTSIDE, markers = !splitRun(agent.finalMessage).fault, check = UNCHECKED } = {}) {
  const tokens = agent.responses.map(tokensOf);
  const total = (name) => sum(tokens.map((t) => t[name]));
  const own = prices.costOf(agent);
  const children = agent.children.map((child) => build(child, prices));
  // Children are added before anything is rounded.
  const all = {
    actions: agent.calls.length + sum(children.map((c) => c.all.actions)),
    refusals: agent.refusals + sum(children.map((c) => c.all.refusals)),
    raw: own.raw + exactSum(children.map((c) => c.all.raw)),
    cold: own.cold + exactSum(children.map((c) => c.all.cold)),
  };
  const record = {
    agentId: agent.id, transcript: agent.path, ...role,
    models: agent.models, efforts: agent.efforts,
    start: isoOf(agent.start), end: isoOf(agent.end),
    minutes: agent.start === null ? null : roundTo((agent.end - agent.start) / 60000, 2),
    responses: tokens.length,
    tokens: {
      input: total("input"), write5m: total("write5m"), write1h: total("write1h"), read: total("read"), output: total("output"),
    },
    startingLoad: tokens[0]?.prompt ?? 0,
    actions: agent.calls.length, refusals: agent.refusals, errors: agent.errors, searches: agent.searches,
    finished: agent.finished, markers: agent.finished && markers,
    dollars: dollarsOf(own.raw), coldDollars: dollarsOf(own.cold),
    children: children.map((c) => c.record),
    total: { actions: all.actions, refusals: all.refusals, dollars: dollarsOf(all.raw), coldDollars: dollarsOf(all.cold) },
    ...check,
  };
  return { record, all };
}

/** Every call with its number: a child's stand under the call that opened it, or under `?` when none did. */
function* numbered(agents, prefix = "") {
  let number = 0;
  for (const agent of agents) {
    const opened = Map.groupBy(agent.children, (child) => agent.calls.find((call) => call.id === child.openedBy));
    for (const call of agent.calls) {
      const no = `${prefix}${++number}`;
      yield { no, call };
      yield* numbered(opened.get(call) ?? [], `${no}.`);
    }
    yield* numbered(opened.get(undefined) ?? [], `${prefix}?.`);
  }
}

const charactersOf = (call) => sum((call.answer?.texts ?? []).map((text) => [...text].length));

function describe({ name, input }) {
  if (name === "Bash") return input.command ?? "";
  if (name === "Agent") return `${input.subagent_type ?? ""}: ${input.description ?? ""}`;
  if (!["Read", "Write", "Edit"].includes(name)) return JSON.stringify(input);
  const part = input.offset != null || input.limit != null ? ` [${input.offset ?? ""}+${input.limit ?? ""}]` : "";
  return `${input.file_path ?? ""}${part}`;
}

function shortened(text) {
  const letters = [...text.replace(/\r?\n/g, " ⏎ ").replaceAll("\t", " ")];
  return letters.length > 160 ? `${letters.slice(0, 160).join("")}…` : letters.join("");
}

function answerField(call) {
  if (!call.answer) return "-";
  return `${charactersOf(call)} ch${call.answer.images ? ` + ${call.answer.images} img` : ""}`;
}

export function listActions(agent) {
  const rows = [...numbered([agent])];
  const calls = rows.map(({ no, call }) =>
    [no, `t+${Math.floor((call.at - agent.start) / 1000)}s`, call.name, answerField(call), call.answer?.flag ?? "-", shortened(describe(call))]);
  const tools = [...Map.groupBy(rows, ({ call }) => call.name)].map(([name, of]) => ({
    name, calls: of.length,
    characters: sum(of.map(({ call }) => charactersOf(call))),
    images: sum(of.map(({ call }) => call.answer?.images ?? 0)),
  })).sort((a, b) => b.characters - a.characters || (a.name < b.name ? -1 : 1));
  const refusals = (of) => of.refusals + sum(of.children.map(refusals));
  return textOf([
    ...calls, [],
    ...tools.map((t) => ["TOTAL", t.name, t.calls, `${t.characters} ch`, `${t.images} img`]),
    ["ACTIONS", agent.calls.length, rows.length],
    ["REFUSALS", agent.refusals, refusals(agent)],
  ].map((fields) => fields.join("\t")));
}

/** The number on the last line of the list, a child's where it ends with one; null without calls. */
export const lastActionOf = (agent) => [...numbered([agent])].at(-1)?.no ?? null;

/** One call whole, or null when the list has no such number. */
export function wholeCall(agent, no) {
  const call = numbered([agent]).find((row) => row.no === no)?.call;
  return call ? `${JSON.stringify(call.input, null, 2)}\n---\n${(call.answer?.texts ?? []).join("\n")}\n` : null;
}
