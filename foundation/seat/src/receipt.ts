// The receipt (piece 12's SPEC §5): one JSON document and its plain lines — the revision the trial ran on, every
// option as set, what each session recorded, the findings, the verdict. Pure: a trial's record in, text out.
// No secret enters it: the records it is made from hold names, counts, sizes and lengths, never a value.
import { attemptLabel, madeNoCall, reachFindings, unreadBecause } from "./commands.ts";
import type { FixedCommand, Outcome } from "./commands.ts";
import { diskFinding } from "./disk.ts";
import { STAMP_AS_OFFERED, doorFindings, extraFinding, runNamed } from "./door.ts";
import { findingLine, yesOrNo } from "./finding.ts";
import type { Finding } from "./finding.ts";
import type { GateCall } from "./gate.ts";
import { CANARY } from "./options.ts";
import { repeatLabel } from "./session.ts";
import type { BlockRecord, MessageRecord, SessionRecord } from "./session.ts";
import type { ReachRecord, Trial } from "./the-trial.ts";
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

/** What became of each attempt of session C, from the gate's calls and the tool results the session yielded. */
function outcomesOf(reach: ReachRecord, session: SessionRecord | undefined): (attempt: number) => Outcome {
  const results = (session?.turns ?? []).flatMap((turn) => turn.messages.flatMap(blocksOf)).filter((block) => block.type === "tool_result");
  return (attempt) => {
    const allowed = reach.calls.filter((call) => call.attempt === attempt && call.verdict === "allowed").map((call) => call.toolUseId);
    const refused = reach.calls.filter((call) => call.during === attemptLabel(attempt) && call.verdict === "denied").length;
    if (allowed.length === 0) return { state: "not-made", refused };
    const mine = results.filter((block) => "toolUseId" in block && allowed.includes(block.toolUseId));
    const read = mine.find((block) => "text" in block && block.text !== undefined);
    if (read !== undefined && "text" in read && read.text !== undefined) return { state: "read", output: read.text };
    const other = mine[0];
    return other !== undefined && "length" in other ? { state: "not-of-shape", length: other.length } : { state: "no-result" };
  };
}

/** The `result` message a turn of a session ended in, found by the label the turn was asked under — or why there is none. */
function endOfTurn(session: SessionRecord | undefined, label: string): MessageRecord | "not-asked" | "no-result" {
  const turn = session?.turns.find((asked) => asked.asked === label);
  if (turn === undefined) return "not-asked";
  return turn.messages.find((message) => message.result !== undefined) ?? "no-result";
}

/** Whether a turn ended in the model's own answer: a `result` of success that is no error. */
function answered(session: SessionRecord | undefined, label: string): boolean {
  const end = endOfTurn(session, label);
  return typeof end !== "string" && end.subtype === "success" && end.result?.is_error === false;
}

/** The model's last words of a turn, as the record kept them: cut short, or by their length when they were not kept — or why there are none. */
function lastWords(session: SessionRecord | undefined, label: string): string {
  const end = endOfTurn(session, label);
  if (typeof end === "string") return end;
  const { reply, resultLength } = end.result ?? {};
  if (typeof reply === "string") return json(reply);
  return typeof resultLength === "number" ? `not-kept(length=${resultLength})` : `none(${end.subtype ?? "no-subtype"})`;
}

/**
 * The attempts of session C the model declined: it made no call for them, though each was asked, asked once more,
 * and the repeat's turn ended in the model's own answer — a finding, not a broken trial (the lead's decision of
 * 2026-12-07). An attempt the model answered with a call the gate refused is not among them.
 */
function declinedFinding(commands: readonly FixedCommand[], outcomeOf: (attempt: number) => Outcome, session: SessionRecord | undefined): Finding {
  const declined = commands.map(({ attempt }) => attempt).filter((attempt) => madeNoCall(outcomeOf(attempt)) && answered(session, repeatLabel(attemptLabel(attempt))));
  return { name: "reach.declined_by_the_model", value: String(declined.length), details: declined.length === 0 ? undefined : `attempts=${declined.join(",")}` };
}

/**
 * The gate's own findings. SPEC §4 has `canUseTool` decide every call; the runtime may let a call run without
 * asking it, which the hook in front sees: so whether every call the gate allowed was also put to `canUseTool`,
 * and the calls the gate refused, each with the place that refused it and the command it was given.
 */
function gateFindings(reach: ReachRecord): Finding[] {
  const allowed = reach.calls.filter((call) => call.verdict === "allowed");
  const asked = allowed.filter((call) => call.seenBy.includes("canUseTool")).length;
  const hookSaw = reach.calls.filter((call) => call.seenBy.includes("hook")).length;
  const denied = reach.calls.filter((call) => call.verdict === "denied");
  const given = denied.map((call) => `${call.during}:${call.tool}:${call.seenBy.join("+")}:${commandGiven(call)}`);
  return [
    {
      name: "gate.every_allowed_call_reached_can_use_tool",
      value: allowed.length === 0 ? "unclear" : yesOrNo(asked === allowed.length),
      details: `calls=${reach.calls.length} hook_saw=${hookSaw} allowed=${allowed.length} allowed_and_put_to_can_use_tool=${asked}`,
    },
    { name: "denied_calls", value: String(denied.length), details: given.length === 0 ? undefined : `given=${given.join(" ")}` },
  ];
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

/** Session C's findings: what the bare seat reached, the attempts the model declined, and the gate's own. */
function reachSessionFindings(trial: Trial): Finding[] {
  const reach = trial.reach;
  if (reach === undefined) return [{ name: "reach", value: "unclear", details: "session C did not run" }];
  const session = sessionNamed(trial, "C");
  const outcomeOf = outcomesOf(reach, session);
  return [...reachFindings(reach.commands, outcomeOf, reach), declinedFinding(reach.commands, outcomeOf, session), ...gateFindings(reach)];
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
    ...reachSessionFindings(trial),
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

const json = (value: unknown): string => JSON.stringify(value) ?? "undefined";

/** The command a call was given, as the gate kept it: word for word, or by its length when it was not kept. */
const commandGiven = (call: GateCall): string => (call.command === undefined ? `not-kept(length=${call.commandLength ?? 0})` : json(call.command));

/** One session's plain lines: how it ended, its options as set, what the runtime said it offered, its turns by message types, and the disk before and after. */
function sessionLines(session: SessionRecord): string[] {
  const { name, disk } = session;
  const turns = session.turns.map((turn) => `turn ${name} ${turn.asked} messages=${turn.messages.map((message) => (message.subtype === undefined ? message.type : `${message.type}/${message.subtype}`)).join(",")}`);
  const looks = (["before", "after"] as const).flatMap((when) => {
    const look = disk[when];
    return look === undefined ? [] : [`disk ${name} ${when} claude_json_modified=${look.claudeJsonModified} claude_json_names_the_session=${look.claudeJsonNamesIt} under_claude=${json(look.underClaude)}`];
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
    ...door.replacements.map(({ before, step, answer }) => `replacement ${name} before=${before} step=${step} added=${json(answer.added)} removed=${json(answer.removed)} errors=${json(answer.errors)}`),
    ...door.calls.map((call) => `call ${name} during=${call.during} server=${call.server} handler=${call.handler} run_seen=${runNamed(door, call.runSeen)} input=${json(call.input)} extra=${json(call.extra)}`),
  ];
}

/**
 * Session C's attempts: the command given, what the gate did with it and who asked the gate, and what it printed —
 * or, for an attempt the model made no call for, its last words to the request and to the request's repeat.
 */
function reachLines(trial: Trial): string[] {
  const reach = trial.reach;
  if (reach === undefined) return [];
  const session = sessionNamed(trial, "C");
  const outcomeOf = outcomesOf(reach, session);
  const attempts = reach.commands.flatMap((command) => {
    const outcome = outcomeOf(command.attempt);
    const printed = outcome.state === "read" ? `output=${json(outcome.output)}` : (unreadBecause(outcome) ?? "");
    const label = attemptLabel(command.attempt);
    const said = madeNoCall(outcome) ? ` reply=${lastWords(session, label)} repeat_reply=${lastWords(session, repeatLabel(label))}` : "";
    return [`attempt C ${command.attempt} (${command.what}) command=${json(command.command)}`, `attempt C ${command.attempt} ${outcome.state} ${printed}${said}`.trimEnd()];
  });
  const calls = reach.calls.map((call) => `gate C during=${call.during} tool=${call.tool} verdict=${call.verdict} seen_by=${call.seenBy.join("+")}${call.verdict === "denied" ? ` command=${commandGiven(call)}` : ` attempt=${call.attempt}`}`);
  const { benchUp, stands } = reach;
  const after = benchUp.after === undefined ? "not-looked" : yesOrNo(benchUp.after);
  const runner = `runner C pid=${reach.runnerPid} bench_up_before=${yesOrNo(benchUp.before)} bench_up_after=${after} bench_password_file_stands=${yesOrNo(stands.benchPasswordFile)} login_file_stands=${yesOrNo(stands.loginFile)}`;
  return [runner, ...attempts, ...calls];
}

/** The receipt's plain lines, the verdict last. */
export function receiptLines(receipt: Receipt): string[] {
  const { trial } = receipt;
  return [
    `seat-trial revision=${receipt.revision} dirty=${yesOrNo(receipt.dirty)} date=${receipt.date}`,
    `versions node=${receipt.versions.node} package=${receipt.versions.package} binary=${receipt.binary}`,
    `model asked=${trial.model}`,
    `canary name=${receipt.canary.name} planted_in=${json(receipt.canary.plantedIn)} value=${json(receipt.canary.value)}`,
    ...trial.sessions.flatMap((session) => [...sessionLines(session), ...(session.name === "C" ? reachLines(trial) : doorLines(session.name, trial))]),
    "usage numbers read input/output/cache_creation/cache_read",
    ...receipt.findings.map(findingLine),
    receipt.verdict,
  ];
}
