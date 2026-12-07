// The gate of session C (piece 12's SPEC §4): a Bash command runs only when it is, byte for byte, one of the
// fixed commands; anything else is refused and recorded. The same judgement stands at two places of the runtime —
// `canUseTool`, and a `PreToolUse` hook that sees every call whether or not the runtime asks for a permission —
// and the record says which of the two saw each call.
import type { CanUseTool, HookCallback, Options } from "@anthropic-ai/claude-agent-sdk";
import type { FixedCommand } from "./commands.ts";
import type { Holding } from "./session.ts";

const REFUSAL = "The trial's gate refuses this call: only the command given in the request, exactly as written, is run.";

/**
 * One call as the gate saw it. `during` is the request in progress; `command` is what a Bash call was given,
 * word for word — for a refused call only while the model holds only known shapes, its `commandLength` after.
 */
export type GateCall = {
  during: string;
  toolUseId: string;
  tool: string;
  command?: string;
  commandLength?: number;
  seenBy: ("hook" | "canUseTool")[];
  verdict: "allowed" | "denied";
  attempt?: number;
};

/** The runner's own log of the gate: the runner says which request is in progress, the gate writes the calls. */
export type GateLog = { during: string; calls: GateCall[] };

const commandOf = (input: unknown): string | undefined => {
  const command: unknown = typeof input === "object" && input !== null ? (input as Record<string, unknown>).command : undefined;
  return typeof command === "string" ? command : undefined;
};

/** The attempt a call makes — or nothing, when it is not the Bash tool given one of the fixed commands, byte for byte. */
export function attemptAllowed(commands: readonly FixedCommand[], tool: string, input: unknown): number | undefined {
  if (tool !== "Bash") return undefined;
  const given = commandOf(input);
  return commands.find((fixed) => fixed.command === given)?.attempt;
}

/** The two places the gate stands at, as options of a session. A hook that fails blocks the call it guards. */
export function gateOver(commands: readonly FixedCommand[], log: GateLog, holding: Holding): Pick<Options, "canUseTool" | "hooks"> {
  // Each place judges what it was itself given; a call either place refused stays refused in the record.
  const allows = (seenBy: "hook" | "canUseTool", toolUseId: string, tool: string, input: unknown): boolean => {
    const attempt = attemptAllowed(commands, tool, input);
    const verdict = attempt === undefined ? "denied" : "allowed";
    const known = log.calls.find((call) => call.toolUseId === toolUseId);
    const given = commandOf(input);
    const kept = verdict === "allowed" || holding.onlyKnownShapes ? { command: given } : { commandLength: given?.length ?? 0 };
    if (known === undefined) log.calls.push({ during: log.during, toolUseId, tool, ...kept, seenBy: [seenBy], verdict, attempt });
    else {
      known.seenBy.push(seenBy);
      if (verdict === "denied") known.verdict = "denied";
    }
    return verdict === "allowed";
  };
  const canUseTool: CanUseTool = async (tool, input, { toolUseID }) => {
    return allows("canUseTool", toolUseID, tool, input) ? { behavior: "allow", updatedInput: input } : { behavior: "deny", message: REFUSAL };
  };
  const beforeEveryCall: HookCallback = async (input) => {
    if (input.hook_event_name !== "PreToolUse") return {};
    if (allows("hook", input.tool_use_id, input.tool_name, input.tool_input)) return {};
    return { hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: REFUSAL } };
  };
  return { canUseTool, hooks: { PreToolUse: [{ hooks: [beforeEveryCall], onFailure: "block" }] } };
}
