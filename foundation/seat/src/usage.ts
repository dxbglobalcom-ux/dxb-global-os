// The usage's arithmetic (piece 12's SPEC §4, "Usage, in A and B"): what one turn's `result` covers, read from
// the numbers the session yielded and from nothing else. Pure: numbers in, findings out.
import { yesOrNo } from "./finding.ts";
import type { Finding } from "./finding.ts";

/** The four counts a usage carries, under one name each whether a message or a `modelUsage` entry gave them. */
export type Tokens = { input: number; output: number; cacheCreation: number; cacheRead: number };

/** One turn's numbers: every assistant message with its id, the `result`'s usage, and its `modelUsage` by model. */
export type TurnUsage = { asked: string; messages: { id: string; usage: Tokens }[]; result: Tokens; modelUsage: Record<string, Tokens> };

/** A session's turns that ended in a `result`, in order. */
export type SessionUsage = { name: string; turns: TurnUsage[] };

const NOTHING: Tokens = { input: 0, output: 0, cacheCreation: 0, cacheRead: 0 };

const combined = (a: Tokens, b: Tokens, sign: 1 | -1): Tokens => ({
  input: a.input + sign * b.input,
  output: a.output + sign * b.output,
  cacheCreation: a.cacheCreation + sign * b.cacheCreation,
  cacheRead: a.cacheRead + sign * b.cacheRead,
});
const plus = (a: Tokens, b: Tokens): Tokens => combined(a, b, 1);
const less = (a: Tokens, b: Tokens): Tokens => combined(a, b, -1);

/**
 * What was sent: an assistant message's `output_tokens` is a placeholder (SPEC §2), so a `result` is set beside
 * its turn's messages on the other three counts alone — and the finding says so (`SENT_COMPARED`).
 */
const sameSent = (a: Tokens, b: Tokens): boolean => a.input === b.input && a.cacheCreation === b.cacheCreation && a.cacheRead === b.cacheRead;
const SENT_COMPARED = "compared=input,cache_creation,cache_read output_not_compared";
const same = (a: Tokens, b: Tokens): boolean => sameSent(a, b) && a.output === b.output;

/** `input/output/cache_creation/cache_read`, as the receipt's lines write a usage. */
const written = (tokens: Tokens): string => `${tokens.input}/${tokens.output}/${tokens.cacheCreation}/${tokens.cacheRead}`;

/** The sum over a turn's assistant messages, each id counted once: the last message of an id stands for it. */
export function onceById(messages: readonly { id: string; usage: Tokens }[]): Tokens {
  const lastOfId = new Map(messages.map((message) => [message.id, message.usage]));
  return [...lastOfId.values()].reduce(plus, NOTHING);
}

const acrossModels = (modelUsage: Record<string, Tokens>): Tokens => Object.values(modelUsage).reduce(plus, NOTHING);

/** `yes` when every reading says "a", `no` when every reading says "b", `unclear` when there is none or they are mixed. */
function agreed<Reading extends string>(readings: readonly (Reading | "neither")[], yes: Reading, no: Reading): "yes" | "no" | "unclear" {
  if (readings.length > 0 && readings.every((reading) => reading === yes)) return "yes";
  if (readings.length > 0 && readings.every((reading) => reading === no)) return "no";
  return "unclear";
}

/**
 * Is a `result`'s usage that turn's own? For every turn after a session's first, the result is set beside the
 * turn's own sum (once per id) and beside the running sum over all the session's turns so far: per-turn when it
 * equals the first and not the second, cumulative the other way round — on the counts `sameSent` compares, which
 * the finding names first.
 */
function resultIsPerTurn(sessions: readonly SessionUsage[]): Finding {
  const readings: ("per-turn" | "cumulative" | "neither")[] = [];
  const numbers: string[] = [];
  for (const session of sessions) {
    let running = NOTHING;
    session.turns.forEach((turn, at) => {
      const own = onceById(turn.messages);
      running = plus(running, own);
      const ids = new Set(turn.messages.map((message) => message.id)).size;
      const beside = `${session.name}.${turn.asked} result=${written(turn.result)} once_per_id=${written(own)} ids=${ids} messages=${turn.messages.length}`;
      numbers.push(at === 0 ? beside : `${beside} running=${written(running)}`);
      if (at === 0) return;
      const isOwn = sameSent(turn.result, own);
      const isRunning = sameSent(turn.result, running);
      readings.push(isOwn && !isRunning ? "per-turn" : isRunning && !isOwn ? "cumulative" : "neither");
    });
  }
  if (readings.length === 0) numbers.push("no second turn's result");
  return { name: "usage.result_is_per_turn", value: agreed(readings, "per-turn", "cumulative"), details: [SENT_COMPARED, ...numbers].join("; ") };
}

/**
 * Does `modelUsage` run on across turns? For every turn after a session's first: cumulative when this turn's
 * `modelUsage` less the turn before's equals this turn's `result` usage and the `modelUsage` itself does not;
 * per-turn the other way round. The first turn's two usages stand beside each other as numbers only. Every
 * turn also says what its `modelUsage` holds beyond its `result` usage — the calls outside the main loop, as
 * far as the counts show them (`beyond_main_loop`).
 */
function modelUsageIsCumulative(sessions: readonly SessionUsage[]): Finding {
  const readings: ("cumulative" | "per-turn" | "neither")[] = [];
  const numbers: string[] = [];
  for (const session of sessions) {
    session.turns.forEach((turn, at) => {
      const before = session.turns[at - 1];
      const whole = acrossModels(turn.modelUsage);
      const difference = before === undefined ? whole : less(whole, acrossModels(before.modelUsage));
      const beyond = `beyond_main_loop=${written(less(difference, turn.result))}`;
      numbers.push(`${session.name}.${turn.asked} model_usage=${written(whole)}${before === undefined ? "" : ` less_previous=${written(difference)}`} result=${written(turn.result)} ${beyond}`);
      if (before === undefined) return;
      const runsOn = same(difference, turn.result);
      const isOwn = same(whole, turn.result);
      readings.push(runsOn && !isOwn ? "cumulative" : isOwn && !runsOn ? "per-turn" : "neither");
    });
  }
  if (readings.length === 0) numbers.push("no second turn's result");
  return { name: "usage.model_usage_is_cumulative", value: agreed(readings, "cumulative", "per-turn"), details: numbers.join("; ") };
}

/** The two statements SPEC §4 asks of A's and B's usage, each with the numbers it rests on. */
export function usageFindings(sessions: readonly SessionUsage[]): Finding[] {
  return [resultIsPerTurn(sessions), modelUsageIsCumulative(sessions)];
}

/**
 * Whether any model other than the one asked for appears in `modelUsage` — read in every session, for a model the
 * runtime turned to on its own shows there first — with the names each session's `modelUsage` held.
 */
export function otherModelFinding(sessions: readonly SessionUsage[], asked: string): Finding {
  const name = "usage.other_model_in_model_usage";
  const seenIn = sessions.map((session) => ({ session: session.name, models: [...new Set(session.turns.flatMap((turn) => Object.keys(turn.modelUsage)))].sort() }));
  const details = `asked=${asked} ${seenIn.map(({ session, models }) => `${session}=${models.join(",") || "none"}`).join(" ")}`;
  const seen = seenIn.flatMap(({ models }) => models);
  if (seen.length === 0) return { name, value: "unclear", details: `${details} no_model_usage_was_yielded` };
  return { name, value: yesOrNo(seen.some((model) => model !== asked)), details };
}
