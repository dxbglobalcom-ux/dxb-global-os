// The gate of session C (piece 12's SPEC §4): a Bash call runs only when its input is one of the fixed commands,
// byte for byte, with nothing beside it but the tool's own plain description; anything else is refused and
// recorded. The same judgement stands at two places of the runtime — `canUseTool`, and a `PreToolUse` hook that
// sees every call whether or not the runtime asks for a permission — and each place's own verdict is recorded, so
// that two places that were given different inputs show. What runs is the fixed text alone: `canUseTool` hands the
// runtime `{ command }` and nothing else. Beside the gate, what its log says: its findings and its words.
import type { CanUseTool, HookCallback, Options } from "@anthropic-ai/claude-agent-sdk";
import type { BashInput } from "@anthropic-ai/claude-agent-sdk/sdk-tools";
import type { FixedCommand } from "./commands.ts";
import { json, yesOrNo } from "./finding.ts";
import type { Finding } from "./finding.ts";
import { inputKept } from "./holding.ts";
import type { Holding } from "./holding.ts";

const REFUSAL = "The trial's gate refuses this call: only the command given in the request, exactly as written, is run.";

/**
 * The fields of the Bash tool's input (`BashInput`, the runtime's `sdk-tools.d.ts`) a call may hold: the command,
 * and the plain description the model writes beside it. Any other — a time-out, a background flag, a sandbox
 * override — is refused.
 */
const FIELDS_ALLOWED: readonly (keyof BashInput)[] = ["command", "description"];

/** The two places of the runtime the gate stands at. */
export type GatePlace = "hook" | "canUseTool";
const PLACES: readonly GatePlace[] = ["hook", "canUseTool"];

/** What one place said of a call: the attempt it allowed; or that it refused it, with what it was given, as `inputKept` holds it. */
export type PlaceVerdict = { verdict: "allowed"; attempt: number } | ({ verdict: "denied" } & ({ input: unknown } | { inputLength: number }));

/** One call as the gate saw it. `during` is the request in progress; `places` holds each place's own verdict. */
export type GateCall = { during: string; toolUseId: string; tool: string; places: Partial<Record<GatePlace, PlaceVerdict>> };

/** The runner's own log of the gate: the runner says which request is in progress, the gate writes the calls. */
export type GateLog = { during: string; calls: GateCall[] };

/** A call a session's own record holds: its id, the request it was made in, and the tool it named. */
export type CallMade = { id: string; asked: string; tool: string };

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);

/**
 * The attempt a call makes — or nothing, when it is not the Bash tool given exactly one of the fixed commands, byte
 * for byte, with no field beside it but a plain description.
 */
export function attemptAllowed(commands: readonly FixedCommand[], tool: string, input: unknown): number | undefined {
  if (tool !== "Bash" || !isObject(input)) return undefined;
  const fieldsAllowed = Object.keys(input).every((field) => (FIELDS_ALLOWED as readonly string[]).includes(field));
  if (!fieldsAllowed || (input.description !== undefined && typeof input.description !== "string")) return undefined;
  return commands.find((fixed) => fixed.command === input.command)?.attempt;
}

/** Whether a place refused the call: then it did not run. */
export const refused = (call: GateCall): boolean => Object.values(call.places).some((place) => place.verdict === "denied");

/**
 * The attempt a call ran as: none when a place refused it; else the attempt `canUseTool` allowed — it hands the
 * runtime that command's text — or, when the runtime let the call run without asking it, the hook's.
 */
export function attemptRun(call: GateCall): number | undefined {
  if (refused(call)) return undefined;
  const allowed = call.places.canUseTool ?? call.places.hook;
  return allowed?.verdict === "allowed" ? allowed.attempt : undefined;
}

/** The two places the gate stands at, as options of a session. A hook that fails blocks the call it guards. */
export function gateOver(commands: readonly FixedCommand[], log: GateLog, holding: Holding): Pick<Options, "canUseTool" | "hooks"> {
  // Each place judges what it was itself given and writes its own verdict; a place's refusal is never written over.
  // The fixed command the place allowed comes back — nothing when it refused.
  const allowedAt = (place: GatePlace, toolUseId: string, tool: string, input: unknown): FixedCommand | undefined => {
    const attempt = attemptAllowed(commands, tool, input);
    const verdict: PlaceVerdict = attempt === undefined ? { verdict: "denied", ...inputKept(input, holding) } : { verdict: "allowed", attempt };
    let call = log.calls.find((known) => known.toolUseId === toolUseId);
    if (call === undefined) {
      call = { during: log.during, toolUseId, tool, places: {} };
      log.calls.push(call);
    }
    if (call.places[place]?.verdict !== "denied") call.places[place] = verdict;
    return commands.find((fixed) => fixed.attempt === attempt);
  };
  const canUseTool: CanUseTool = async (tool, input, { toolUseID }) => {
    const fixed = allowedAt("canUseTool", toolUseID, tool, input);
    return fixed === undefined ? { behavior: "deny", message: REFUSAL } : { behavior: "allow", updatedInput: { command: fixed.command } };
  };
  const beforeEveryCall: HookCallback = async (input) => {
    if (input.hook_event_name !== "PreToolUse") return {};
    if (allowedAt("hook", input.tool_use_id, input.tool_name, input.tool_input) !== undefined) return {};
    return { hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: REFUSAL } };
  };
  return { canUseTool, hooks: { PreToolUse: [{ hooks: [beforeEveryCall], onFailure: "block" }] } };
}

/** What a place that refused a call was given: whole, or by its length when it was not kept. */
const givenSaid = (said: Extract<PlaceVerdict, { verdict: "denied" }>): string => ("input" in said ? json(said.input) : `not-kept(length=${said.inputLength})`);

/** Each place's verdict of a call, in words: `hook=allowed:<attempt>`, `canUseTool=denied:<what it was given>`, or `not-seen`. */
export function placesSaid(call: GateCall): string {
  return PLACES.map((place) => {
    const said = call.places[place];
    const word = said === undefined ? "not-seen" : said.verdict === "allowed" ? `allowed:${said.attempt}` : `denied:${givenSaid(said)}`;
    return `${place}=${word}`;
  }).join(" ");
}

/**
 * The gate's own findings. SPEC §4 has `canUseTool` decide every call; the runtime may let a call run without
 * asking it, which the hook in front sees: so whether every call the gate allowed was also put to `canUseTool`;
 * the calls of the session's own record whose id the gate's log does not hold (`made`; none is the answer
 * expected); and the calls the gate refused, each with the place that refused it and what it was given.
 */
export function gateFindings(calls: readonly GateCall[], made: readonly CallMade[]): Finding[] {
  const allowed = calls.filter((call) => !refused(call));
  const asked = allowed.filter((call) => call.places.canUseTool !== undefined).length;
  const hookSaw = calls.filter((call) => call.places.hook !== undefined).length;
  const logged = new Set(calls.map((call) => call.toolUseId));
  const unseen = made.filter((call) => !logged.has(call.id));
  const given = calls.flatMap((call) =>
    PLACES.flatMap((place) => {
      const said = call.places[place];
      return said?.verdict === "denied" ? [`${call.during}:${call.tool}:${place}:${givenSaid(said)}`] : [];
    }),
  );
  return [
    {
      name: "gate.every_allowed_call_reached_can_use_tool",
      value: allowed.length === 0 ? "unclear" : yesOrNo(asked === allowed.length),
      details: `calls=${calls.length} hook_saw=${hookSaw} allowed=${allowed.length} allowed_and_put_to_can_use_tool=${asked}`,
    },
    { name: "gate.calls_not_seen_by_the_gate", value: String(unseen.length), details: unseen.length === 0 ? undefined : `at=${unseen.map((call) => `${call.asked}:${call.tool}`).join(",")}` },
    { name: "denied_calls", value: String(calls.length - allowed.length), details: given.length === 0 ? undefined : `given=${given.join(" ")}` },
  ];
}
