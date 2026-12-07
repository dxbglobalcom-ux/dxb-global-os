// The receipt (piece 12's SPEC §5): one JSON document and its plain lines — the revision the trial ran on, every
// option as set, what each session recorded, the findings, the verdict. Pure: a trial's record in, text out.
// No secret enters it: the records it is made from hold names, counts, sizes and lengths, never a value.
// Session C's reading, findings and lines are `reach.ts`'s.
import { diskFinding } from "./disk.ts";
import { STAMP_AS_OFFERED, doorFindings, extraFinding, runNamed } from "./door.ts";
import { findingLine, json, yesOrNo } from "./finding.ts";
import type { Finding } from "./finding.ts";
import { CANARY } from "./options.ts";
import { reachLines, reachSessionFindings } from "./reach.ts";
import type { BlockRecord, MessageRecord, SessionRecord } from "./session.ts";
import type { Trial } from "./the-trial.ts";
import { otherModelFinding, usageFindings } from "./usage.ts";
import type { SessionUsage, Tokens, TurnUsage } from "./usage.ts";

/** What the command knows of the run before any session: the revision, whether the tried code differed from it, the date, the versions. */
export type Stamp = { revision: string; dirty: boolean; date: string; versions: { node: string; package: string } };

export type Receipt = Stamp & {
  piece: "B85 stage 0, piece 12 — the seat's tool door and per-turn usage, tried live";
  binary: string;
  canary: { name: string; plantedIn: "the runner's starting environment"; value: "never written" };
  trial: Trial;
  findings: Finding[];
  done: boolean;
  verdict: string;
};

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);
const count = (value: unknown): number => (typeof value === "number" ? value : 0);

/** The four counts of a usage as a message or a `result` carries it; a count that is absent is none. */
const messageTokens = (usage: unknown): Tokens => {
  const held = isObject(usage) ? usage : {};
  return { input: count(held.input_tokens), output: count(held.output_tokens), cacheCreation: count(held.cache_creation_input_tokens), cacheRead: count(held.cache_read_input_tokens) };
};

/** The same four counts as a `modelUsage` entry names them. */
const modelTokens = (usage: unknown): Tokens => {
  const held = isObject(usage) ? usage : {};
  return { input: count(held.inputTokens), output: count(held.outputTokens), cacheCreation: count(held.cacheCreationInputTokens), cacheRead: count(held.cacheReadInputTokens) };
};

const blocksOf = (message: MessageRecord): BlockRecord[] => message.assistant?.content ?? message.user?.content ?? [];
const sessionNamed = (trial: Trial, name: SessionRecord["name"]): SessionRecord | undefined => trial.sessions.find((session) => session.name === name);
/** A session's first `init` as recorded: what the runtime said it offered when the session began. */
const firstInit = (session: SessionRecord): Record<string, unknown> | undefined => session.turns.flatMap((turn) => turn.messages).find((message) => message.init !== undefined)?.init;
/** An `init` field that lists names, as strings — none when it is not a list. */
const stringsOf = (value: unknown): string[] => (Array.isArray(value) ? value.map(String) : []);

/** A session's turns that ended in a `result`, as the usage's arithmetic takes them. */
function usageOf(session: SessionRecord): SessionUsage {
  const turns = session.turns.flatMap((turn): TurnUsage[] => {
    const result = turn.messages.find((message) => message.result !== undefined)?.result;
    if (result === undefined) return [];
    const messages = turn.messages.flatMap((message) => (message.assistant === undefined ? [] : [{ id: message.assistant.id, usage: messageTokens(message.assistant.usage) }]));
    const byModel = isObject(result.modelUsage) ? result.modelUsage : {};
    const modelUsage = Object.fromEntries(Object.entries(byModel).map(([model, usage]) => [model, modelTokens(usage)]));
    return [{ asked: turn.asked, messages, result: messageTokens(result.usage), modelUsage }];
  });
  return { name: session.name, turns };
}

/**
 * Whether the in-process tool was offered at once under `tools: []`: yes when the session's first `init` lists
 * it and the first call of turn 1 is that tool; no when neither holds; unclear when they disagree.
 */
function offeredAtOnce(sessions: readonly SessionRecord[]): Finding {
  const name = "door.offered_at_once";
  if (sessions.length === 0) return { name, value: "unclear", details: "no door session ran" };
  const readings = sessions.map((session) => {
    const turn1 = session.turns[0]?.messages ?? [];
    const listed = stringsOf(turn1.find((message) => message.init !== undefined)?.init?.tools).includes(STAMP_AS_OFFERED);
    const firstCall = turn1.flatMap(blocksOf).find((block) => block.type === "tool_use");
    const called = firstCall !== undefined && "name" in firstCall ? firstCall.name : "none";
    return { listed, direct: called === STAMP_AS_OFFERED, seen: `${session.name}:listed_at_init=${yesOrNo(listed)},first_call_of_turn1=${called}` };
  });
  const details = readings.map((reading) => reading.seen).join(" ");
  if (readings.every((reading) => reading.listed && reading.direct)) return { name, value: "yes", details };
  if (readings.every((reading) => !reading.listed && !reading.direct)) return { name, value: "no", details };
  return { name, value: "unclear", details };
}

/**
 * What the runtime offered each session, from its first `init`: the tools, whether the one that starts the
 * runtime's own sub-agents was among them, and the sub-agents the `init` lists although no `agents` was given.
 */
function offeredFinding(sessions: readonly SessionRecord[]): Finding {
  const inits = sessions.map((session) => ({ name: session.name, init: firstInit(session) }));
  const tools = inits.map(({ name, init }) => `${name}=${init === undefined ? "unknown" : stringsOf(init.tools).join(",") || "none"}`);
  const agentTool = inits.some(({ init }) => stringsOf(init?.tools).some((tool) => tool === "Agent" || tool === "Task"));
  const agents = [...new Set(inits.flatMap(({ init }) => stringsOf(init?.agents)))];
  return { name: "runtime.offered", details: `${tools.join(" ")} agent_tool=${yesOrNo(agentTool)} agents_listed=${agents.join(",") || "none"}` };
}

/** The turns the model asked for refused, in every session: by request, both models and the category. */
function refusalFinding(sessions: readonly SessionRecord[]): Finding {
  const refused = sessions.flatMap((session) =>
    session.turns.flatMap((turn) =>
      turn.messages.flatMap(({ refusal }) => (refusal === undefined ? [] : [`${session.name}.${turn.asked} asked=${refusal.originalModel} fallback=${refusal.fallbackModel ?? "none"} category=${refusal.category ?? "none"}`])),
    ),
  );
  return { name: "model.refused", value: String(refused.length), details: refused.length === 0 ? undefined : refused.join("; ") };
}

/** Every finding of the trial, in SPEC §5's order. What a session that did not run would have settled is `unclear`. */
export function findingsOf(trial: Trial): Finding[] {
  const doorSessions = trial.sessions.filter((session) => session.name !== "C");
  const doorCalls = [...(trial.doors.A?.calls ?? []), ...(trial.doors.B?.calls ?? [])];
  return [
    ...doorFindings("A", trial.doors.A),
    ...doorFindings("B", trial.doors.B),
    extraFinding(doorCalls),
    offeredAtOnce(doorSessions),
    offeredFinding(trial.sessions),
    ...usageFindings(doorSessions.map(usageOf)),
    otherModelFinding(trial.sessions.map(usageOf), trial.model),
    refusalFinding(trial.sessions),
    ...reachSessionFindings(trial.reach, sessionNamed(trial, "C")),
    diskFinding(trial.diskAtTheEnd),
  ];
}

const SESSIONS = ["A", "B", "C"] as const;

/** Why the trial could not be carried out — or nothing when all three sessions ran to their end. */
function whyBroken(trial: Trial): string | undefined {
  for (const name of SESSIONS) {
    const session = sessionNamed(trial, name);
    if (session === undefined) return `session ${name} did not run`;
    if (session.ended !== "to-its-end") return `session ${name}: ${session.why ?? "it did not end"}`;
  }
  return undefined;
}

/** The receipt of a trial as far as it ran. `broken` is the command's own reason, when it has one that no session knows. */
export function receiptOf(trial: Trial, stamp: Stamp, broken?: string): Receipt {
  const findings = findingsOf(trial);
  const why = broken ?? whyBroken(trial);
  const binary = trial.sessions.map((session) => firstInit(session)?.claude_code_version).find((version) => typeof version === "string") ?? "unknown";
  return {
    piece: "B85 stage 0, piece 12 — the seat's tool door and per-turn usage, tried live",
    ...stamp,
    binary,
    canary: { name: CANARY, plantedIn: "the runner's starting environment", value: "never written" },
    trial,
    findings,
    done: why === undefined,
    verdict: why === undefined ? `SEAT_TRIAL_DONE findings=${findings.length} revision=${stamp.revision} dirty=${yesOrNo(stamp.dirty)}` : `SEAT_TRIAL_BROKEN ${why}`,
  };
}

/** One session's plain lines: how it ended, its options as set, what the runtime said it offered, its turns by message types, and the disk before and after. */
function sessionLines(session: SessionRecord): string[] {
  const { name, disk } = session;
  const turns = session.turns.map((turn) => `turn ${name} ${turn.asked} messages=${turn.messages.map((message) => (message.subtype === undefined ? message.type : `${message.type}/${message.subtype}`)).join(",")}`);
  const looks = (["before", "after"] as const).flatMap((when) => {
    const look = disk[when];
    return look === undefined ? [] : [`disk ${name} ${when} claude_json_modified=${look.claudeJsonModified} claude_json_names_the_session=${look.claudeJsonNamesIt} under_claude=${json(look.underClaude)} unreadable=${look.unreadable}`];
  });
  const init = firstInit(session);
  return [
    `session ${name} ended=${session.ended} turns=${session.turns.length} directory=${session.directory} session_id=${session.sessionId ?? "not-given"}${session.why === undefined ? "" : ` why=${json(session.why)}`}`,
    ...Object.entries(session.options).map(([option, value]) => `option ${name} ${option}=${json(value)}`),
    ...(init === undefined ? [] : [`init ${name} ${Object.entries(init).map(([field, value]) => `${field}=${json(value)}`).join(" ")}`]),
    ...turns,
    ...looks,
    `disk ${name} left_in_its_directory=${json(disk.leftInItsDirectory ?? "not looked at")} directory_removed=${disk.directoryRemoved === undefined ? "not looked at" : yesOrNo(disk.directoryRemoved)}`,
  ];
}

/** The door's calls of one session, as its handlers saw them. */
function doorLines(name: "A" | "B", trial: Trial): string[] {
  const door = trial.doors[name];
  if (door === undefined) return [];
  return [
    ...door.replacements.map(({ before, step, serverSet, answer }) => `replacement ${name} before=${before} step=${step} server_set=${serverSet ?? "none"} added=${json(answer.added)} removed=${json(answer.removed)} errors=${json(answer.errors)}`),
    ...door.calls.map((call) => `call ${name} during=${call.during} server=${call.server} handler=${call.handler} run_seen=${runNamed(door, call.runSeen)} input=${json(call.input)} extra=${json(call.extra)}`),
  ];
}

/** The receipt's plain lines, the verdict last. */
export function receiptLines(receipt: Receipt): string[] {
  const { trial } = receipt;
  return [
    `seat-trial revision=${receipt.revision} dirty=${yesOrNo(receipt.dirty)} date=${receipt.date}`,
    `versions node=${receipt.versions.node} package=${receipt.versions.package} binary=${receipt.binary}`,
    `model asked=${trial.model}`,
    `canary name=${receipt.canary.name} planted_in=${json(receipt.canary.plantedIn)} value=${json(receipt.canary.value)}`,
    ...trial.sessions.flatMap((session) => [...sessionLines(session), ...(session.name === "C" ? reachLines(trial.reach, session) : doorLines(session.name, trial))]),
    "usage numbers read input/output/cache_creation/cache_read",
    ...receipt.findings.map(findingLine),
    receipt.verdict,
  ];
}
