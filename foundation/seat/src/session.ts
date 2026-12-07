// One live session of the trial, carried out turn by turn (piece 12's SPEC §4): the requests are given as a
// stream, the next one only after the turn's `result`; every message the session yields is recorded — by what
// the receipt may hold, never whole. A text is kept by its length; a tool result is kept as printed only when
// the session's own judge says it is of a known shape; the model's last words of a turn are kept only while
// nothing it was handed could carry a value.
import { query } from "@anthropic-ai/claude-agent-sdk";
import type { Options, Query, SDKMessage, SDKPermissionDenial, SDKUserMessage } from "@anthropic-ai/claude-agent-sdk";
import { asSet } from "./options.ts";
import type { DiskLook } from "./disk.ts";

/**
 * A block of a message as the receipt holds it. A call's input is kept whole while the model holds only known
 * shapes (`Holding`), by its length after. A tool result says whether its call may have run — false only for a
 * call session C's gate refused — and holds its text only when the judge kept it.
 */
export type BlockRecord =
  | { type: "text"; length: number }
  | { type: "tool_use"; id: string; name: string; input?: unknown; inputLength?: number }
  | { type: "tool_result"; toolUseId: string; isError: boolean; mayHaveRun: boolean; length: number; text?: string }
  | { type: string };

/**
 * Whether everything the model was handed is of a known shape — false from the first result of a call that may
 * have run and was not kept as printed. While it is false the model may hold what such a result printed, so what
 * the model writes is kept by its length alone: its last words of a turn, its calls' input (in its own message and
 * among a `result`'s refused calls), a command the gate refused. One per session, shared by the session and its gate.
 */
export type Holding = { onlyKnownShapes: boolean };

/** A call the runtime refused within a turn (a `result`'s `permission_denials`): the tool, the call's id, its input as `inputKept` holds it. */
type DenialRecord = { tool: string; toolUseId: string; input?: unknown; inputLength?: number };

/**
 * A message as the receipt holds it: its type, and by type what SPEC §4 says is recorded. An `init` the same as
 * the session's one before it is said by `initUnchanged` alone.
 */
export type MessageRecord = {
  type: string;
  subtype?: string;
  init?: Record<string, unknown>;
  initUnchanged?: true;
  assistant?: { id: string; model: string; stopReason: unknown; usage: unknown; error?: unknown; content: BlockRecord[] };
  user?: { content: BlockRecord[] };
  result?: Record<string, unknown>;
  refusal?: Refusal;
};

/** The model asked for refused a turn: the runtime's own notice, by its models and its category. `fallbackModel` is set when the runtime retried on another model. */
export type Refusal = { originalModel: string; fallbackModel?: string; category: string | null; explanation: string | null };

/** One turn: what was asked, under which name, and every message up to and with its `result`. */
export type TurnRecord = { asked: string; prompt: string; messages: MessageRecord[] };

/**
 * A session's record, written as the session goes — so that a session cut short still leaves what it yielded.
 * `sessionId` is the id the runtime gave the session, from its first message.
 */
export type SessionRecord = {
  name: "A" | "B" | "C";
  directory: string;
  sessionId?: string;
  options: Record<string, unknown>;
  disk: { before?: DiskLook; after?: DiskLook; leftInItsDirectory?: string[]; directoryRemoved?: boolean };
  turns: TurnRecord[];
  afterTheLastTurn: MessageRecord[];
  ended: "not-yet" | "to-its-end" | "broken";
  why?: string;
};

/** One request to the model. `before` is done once, when the request is first reached (session A replaces its server there). */
export type Request = { label: string; prompt: string; before?: (session: Query) => Promise<void> };

/** The label a request's one repeat is asked and recorded under, in the session's turns. */
export const repeatLabel = (label: string): string => `${label}-repeat`;

/**
 * What a request the model answered with no call at all, even after its one repeat, does to its session. It breaks
 * it (SPEC §5) in sessions A and B, where the door's call is the thing tried. It is left as not made, and the
 * session goes on to its end, in session C, where the model declining a command is itself a finding (the lead's
 * decision of 2026-12-07).
 */
export type NeverCalled = "breaks-the-session" | "is-left-not-made";

/** Says what to ask next, or nothing when the session is over. It is asked once at the start and once after every `result`. */
export type Conduct = (session: Query) => Promise<Request | undefined>;

/**
 * What the receipt may hold of a tool result: whether its call may have run, and its text as printed — nothing
 * when only its length may be kept.
 */
export type ResultJudge = (toolUseId: string, text: string) => { mayHaveRun: boolean; text?: string };

/** Why a session could not be carried out (SPEC §5): the trial ends `SEAT_TRIAL_BROKEN` with this sentence. */
export class SessionBroken extends Error {}

const SHORT = 300;
const isObject = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);
const textOf = (content: unknown): string => {
  if (typeof content === "string") return content;
  if (!Array.isArray(content)) return "";
  return content.map((block: unknown) => (isObject(block) && typeof block.text === "string" ? block.text : "")).join("");
};

/**
 * A call's input as the receipt holds it — whole while the model holds only known shapes, by its length after —
 * wherever the runtime gives it: the model's own `tool_use` block, or a `result`'s refused calls.
 */
const inputKept = (input: unknown, holding: Holding): { input: unknown } | { inputLength: number } =>
  holding.onlyKnownShapes ? { input } : { inputLength: (JSON.stringify(input) ?? "").length };

const denialRecord = ({ tool_name, tool_use_id, tool_input }: SDKPermissionDenial, holding: Holding): DenialRecord => ({ tool: tool_name, toolUseId: tool_use_id, ...inputKept(tool_input, holding) });

function blockRecord(block: unknown, judge: ResultJudge, holding: Holding): BlockRecord {
  if (!isObject(block) || typeof block.type !== "string") return { type: "unknown" };
  if (block.type === "text") return { type: "text", length: textOf([block]).length };
  if (block.type === "tool_use") return { type: "tool_use", id: String(block.id), name: String(block.name), ...inputKept(block.input, holding) };
  if (block.type !== "tool_result") return { type: block.type };
  const text = textOf(block.content).trim();
  const toolUseId = String(block.tool_use_id);
  return { type: "tool_result", toolUseId, isError: block.is_error === true, length: text.length, ...judge(toolUseId, text) };
}

const blockRecords = (content: unknown, judge: ResultJudge, holding: Holding): BlockRecord[] =>
  typeof content === "string"
    ? [{ type: "text", length: content.length }]
    : Array.isArray(content)
      ? content.map((block: unknown) => blockRecord(block, judge, holding))
      : [];

/** Whether a message handed the model the result of a call that may have run and was not kept as printed: what it held is not known. */
const handedAnUnknownResult = (record: MessageRecord): boolean =>
  (record.user?.content ?? []).some((block) => block.type === "tool_result" && "mayHaveRun" in block && block.mayHaveRun && block.text === undefined);

/**
 * A message by the fields the receipt holds; any field not named here stays out. The model's text blocks are
 * kept by their length; its last words of a turn (the `result`'s text), cut short, and its calls' input only
 * while the model holds only known shapes. A `result`'s refused calls are kept by the tool, the call's id and
 * that input as `inputKept` holds it: the runtime repeats there what the model wrote.
 */
export function messageRecord(message: SDKMessage, judge: ResultJudge, holding: Holding): MessageRecord {
  const subtype = "subtype" in message && typeof message.subtype === "string" ? message.subtype : undefined;
  if (message.type === "assistant") {
    const { id, model, stop_reason, usage, content } = message.message;
    return { type: message.type, assistant: { id, model, stopReason: stop_reason, usage, error: message.error, content: blockRecords(content, judge, holding) } };
  }
  if (message.type === "user") return { type: message.type, user: { content: blockRecords(message.message.content, judge, holding) } };
  if (message.type === "system" && (message.subtype === "model_refusal_fallback" || message.subtype === "model_refusal_no_fallback")) {
    const fallbackModel = message.subtype === "model_refusal_fallback" ? message.fallback_model : undefined;
    const explanation = message.api_refusal_explanation?.slice(0, SHORT) ?? null;
    return { type: message.type, subtype, refusal: { originalModel: message.original_model, fallbackModel, category: message.api_refusal_category ?? null, explanation } };
  }
  if (message.type === "system" && message.subtype === "init") {
    const { agents, apiKeySource, claude_code_version, mcp_servers, model, permissionMode, tools } = message;
    const offered = { agents, tools, skills: message.skills, plugins: message.plugins.map((plugin) => plugin.name), slashCommands: message.slash_commands.length };
    return { type: message.type, subtype, init: { apiKeySource, claude_code_version, mcp_servers, model, permissionMode, ...offered } };
  }
  if (message.type !== "result") return { type: message.type, subtype };
  const { duration_api_ms, duration_ms, is_error, modelUsage, num_turns, permission_denials, stop_reason, total_cost_usd, usage } = message;
  // The model's last words of the turn, cut short, say why a request was not made. They are kept only while
  // everything the session handed the model was a known shape — the fixed commands' counts and the door's one
  // word — so that no value it could have read is repeated here.
  const said =
    message.subtype === "success"
      ? { resultLength: message.result.length, ...(holding.onlyKnownShapes ? { reply: message.result.slice(0, SHORT) } : {}) }
      : { errors: message.errors.map((error) => error.slice(0, SHORT)) };
  const denied = permission_denials.map((denial) => denialRecord(denial, holding));
  return { type: message.type, subtype, result: { is_error, stop_reason, num_turns, duration_ms, duration_api_ms, total_cost_usd, usage, modelUsage, permission_denials: denied, ...said } };
}

/**
 * Why a `result` says its turn failed — or nothing. A missing login is named as such. The text of a failed
 * `success` result can be the model's own, so it is quoted only while the model holds only known shapes.
 */
function failureOf(message: SDKMessage, holding: Holding): string | undefined {
  if (message.type !== "result") return undefined;
  if (message.subtype !== "success") return `the runtime failed: ${message.subtype} ${(message.errors[0] ?? "").slice(0, SHORT)}`.trim();
  if (!message.is_error) return undefined;
  const said = holding.onlyKnownShapes ? message.result.slice(0, SHORT) : `a text of ${message.result.length} characters`;
  return /log ?in|logged in|authenticat|credential/i.test(message.result) ? `no login: ${said}` : `the runtime failed: ${said}`;
}

/**
 * Why a session must end at once because the model asked for refused a turn — or nothing. The trial ends the
 * session on the runtime's notice, so that no other model goes on with it; whether the fallback model had
 * already answered within that turn is in the raw record, where every assistant message names its model.
 */
export function refusalOf(message: SDKMessage): string | undefined {
  if (message.type !== "system" || (message.subtype !== "model_refusal_fallback" && message.subtype !== "model_refusal_no_fallback")) return undefined;
  const category = `category=${message.api_refusal_category ?? "none"}`;
  if (message.subtype === "model_refusal_no_fallback") return `the model asked for (${message.original_model}) refused the turn, ${category}`;
  return `the model asked for (${message.original_model}) refused the turn, ${category}; the runtime retried it on ${message.fallback_model}, and the trial ended the session on the runtime's notice`;
}

/** The requests as the runtime takes them: a stream the runner speaks into, one message at a time, until it ends it. */
function voice(): { heard: AsyncIterable<SDKUserMessage>; say: (text: string) => void; end: () => void } {
  const waiting: SDKUserMessage[] = [];
  let ended = false;
  let wake: (() => void) | undefined;
  const stir = (): void => {
    wake?.();
    wake = undefined;
  };
  async function* heard(): AsyncGenerator<SDKUserMessage, void> {
    for (;;) {
      const next = waiting.shift();
      if (next !== undefined) yield next;
      else if (ended) return;
      else await new Promise<void>((resolve) => (wake = resolve));
    }
  }
  return {
    heard: heard(),
    say: (text) => {
      waiting.push({ type: "user", message: { role: "user", content: text }, parent_tool_use_id: null });
      stir();
    },
    end: () => {
      ended = true;
      stir();
    },
  };
}

/**
 * Carries one session out and writes it into `record` as it goes. It never throws: a session that could not be
 * carried out ends `broken` with its reason, and what it yielded until then stays in the record. `holding` is
 * turned false here, on the first result the judge did not keep of a call that may have run.
 */
export async function carryOut(record: SessionRecord, options: Options, conduct: Conduct, judge: ResultJudge, holding: Holding): Promise<void> {
  record.options = asSet(options);
  const requests = voice();
  const session = query({ prompt: requests.heard, options });
  const turn: { open?: TurnRecord } = {};
  let lastInit: string | undefined;
  const ask = async (): Promise<void> => {
    const request = await conduct(session);
    if (request === undefined) {
      turn.open = undefined;
      return requests.end();
    }
    turn.open = { asked: request.label, prompt: request.prompt, messages: [] };
    record.turns.push(turn.open);
    requests.say(request.prompt);
  };
  const recordOf = (message: SDKMessage): MessageRecord => {
    const kept = messageRecord(message, judge, holding);
    if (handedAnUnknownResult(kept)) holding.onlyKnownShapes = false;
    if (kept.init === undefined) return kept;
    const init = JSON.stringify(kept.init);
    if (init === lastInit) return { type: kept.type, subtype: kept.subtype, initUnchanged: true };
    lastInit = init;
    return kept;
  };
  try {
    await ask();
    for await (const message of session) {
      record.sessionId ??= "session_id" in message && typeof message.session_id === "string" ? message.session_id : undefined;
      (turn.open?.messages ?? record.afterTheLastTurn).push(recordOf(message));
      const refusal = refusalOf(message);
      if (refusal !== undefined) throw new SessionBroken(refusal);
      if (message.type !== "result") continue;
      const failure = failureOf(message, holding);
      if (failure !== undefined) throw new SessionBroken(failure);
      await ask();
    }
    if (turn.open !== undefined) throw new SessionBroken("the runtime ended before the turn's result");
    record.ended = "to-its-end";
  } catch (error) {
    record.ended = "broken";
    const said = error instanceof Error ? error.message : String(error);
    record.why = options.abortController?.signal.aborted ? "the trial's time ran out before the session ended" : error instanceof SessionBroken ? said : `the runtime failed: ${said.slice(0, SHORT)}`;
  } finally {
    requests.end();
    session.close();
  }
}

/**
 * The conduct of a session whose requests go in order, each repeated once when it was not `made`. After the
 * repeat: a request the model answered with some call, though not the one asked, is left as not made (SPEC §7);
 * one it answered with no call at all does what `ifNeverCalled` says — it breaks the session only once the
 * requests after it were asked too, so that the receipt holds what they found. `log.during` tells the session's
 * own log which request is in progress — a repeat is in progress under its request's own label; `calls` counts
 * what that log holds for a label.
 */
export function inOrder(requests: readonly Request[], log: { during: string }, made: (label: string) => boolean, calls: (label: string) => number, ifNeverCalled: NeverCalled): Conduct {
  let at = -1;
  let repeated = false;
  const neverCalled: string[] = [];
  return async (session) => {
    const last = requests[at];
    if (last !== undefined && !made(last.label)) {
      if (!repeated) {
        repeated = true;
        return { label: repeatLabel(last.label), prompt: last.prompt };
      }
      if (ifNeverCalled === "breaks-the-session" && calls(last.label) === 0) neverCalled.push(last.label);
    }
    at += 1;
    repeated = false;
    const next = requests[at];
    if (next === undefined && neverCalled.length > 0) throw new SessionBroken(`the model never called the tool after one repeat of the request (${neverCalled.join(", ")})`);
    if (next === undefined) return undefined;
    await next.before?.(session);
    log.during = next.label;
    return next;
  };
}
