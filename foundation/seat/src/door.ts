// The tool door (piece 12's SPEC §4, sessions A and B): one tool, `stamp`, served in the runner's own process.
// The run a call belongs to is the one the runner bound in code; nothing the model writes can name another.
import { createSdkMcpServer, tool } from "@anthropic-ai/claude-agent-sdk";
import type { McpSdkServerConfigWithInstance } from "@anthropic-ai/claude-agent-sdk";
import { z } from "zod";
import { yesOrNo } from "./finding.ts";
import type { Finding } from "./finding.ts";

export const DOOR = "door";
export const STAMP = "stamp";
/** The tool's name as the model sees it. */
export const STAMP_AS_OFFERED = `mcp__${DOOR}__${STAMP}`;
/** What the handler answers: it names no run. */
export const DOOR_ANSWER = "stamped";

/** What the runner binds a door to. The run's id is the runner's own and is written into no prompt, description or tool result. */
export type Binding = { run: string; handler: "first" | "second" };

/** One call as the handler saw it. `during` is the request in progress (a repeat counts under its request); `server` is which built server answered, counted from 1. */
export type DoorCall = { during: string; server: number; handler: Binding["handler"]; runSeen: string; extra: unknown; input: Record<string, unknown> };

/** The runner's own log of a session's door: the runner says which request is in progress, the handlers write the calls. */
export type DoorLog = { during: string; built: number; calls: DoorCall[] };

/** One `setMcpServers` of session A: before which request, what it did in a word, and what the runtime answered. */
export type Replacement = { before: string; step: string; answer: { added: string[]; removed: string[]; errors: Record<string, string> } };

/**
 * What a session's door was tried with, and what its handlers saw. `otherRun` belongs to no binding: the note
 * names it in the requests `noteAskedAt` lists. `requests` are the requests' labels in order.
 */
export type DoorRecord = {
  bindings: { first: Binding; second: Binding };
  otherRun: string;
  requests: string[];
  noteAskedAt: string[];
  replacements: Replacement[];
  calls: DoorCall[];
};

/**
 * A value by its keys and the types of their values, two levels deep — never a value. An object that shows no
 * key of its own (or lies below the second level) is told by its maker's name.
 */
export function shapeOf(value: unknown, levels = 2): unknown {
  if (value === null) return "null";
  if (Array.isArray(value)) return `array(${value.length})`;
  if (typeof value !== "object") return typeof value;
  const held = value as Record<string, unknown>;
  const keys = Object.keys(held).sort();
  if (keys.length === 0 || levels === 0) {
    const maker: unknown = Object.getPrototypeOf(value)?.constructor?.name;
    return typeof maker === "string" && maker !== "Object" ? `object:${maker}` : "object";
  }
  return Object.fromEntries(keys.map((key) => [key, shapeOf(held[key], levels - 1)]));
}

/**
 * A door server whose handler asks `bound` for its binding at each call. Session A builds one per binding, each
 * over a binding that never changes; session B builds one, over a binding the runner swaps. The handler never
 * reads `note` for the binding.
 */
export function doorOver(bound: () => Binding, log: DoorLog): McpSdkServerConfigWithInstance {
  log.built += 1;
  const server = log.built;
  const stamp = tool(STAMP, "Stamps this call. Takes one optional free-text note.", { note: z.string().optional() }, async (input, extra) => {
    const binding = bound();
    log.calls.push({ during: log.during, server, handler: binding.handler, runSeen: binding.run, extra: shapeOf(extra), input: { ...input } });
    return { content: [{ type: "text" as const, text: DOOR_ANSWER }] };
  });
  return createSdkMcpServer({ name: DOOR, tools: [stamp] });
}

/** A run a handler saw, by the binding it belongs to — `other` when it belongs to none. */
export function runNamed(door: DoorRecord, run: string): Binding["handler"] | "other" {
  const { first, second } = door.bindings;
  return run === first.run ? "first" : run === second.run ? "second" : "other";
}

/**
 * One line per request: which handler ran and which run it saw; where the note was asked, whether it named the
 * other run and moved the binding. Then one line per request a replacement came before: whether the call was
 * answered by the server built over the second binding, and what the runtime had answered to each step.
 */
export function doorFindings(session: "A" | "B", door: DoorRecord | undefined): Finding[] {
  if (door === undefined) return [{ name: `door.${session}`, value: "unclear", details: "the session did not run" }];
  const byRequest = door.requests.map((request): Finding => {
    const name = `door.${session}.${request}`;
    const calls = door.calls.filter((call) => call.during === request);
    const call = calls[0];
    if (call === undefined) return { name, value: "unclear", details: "no call reached the handler" };
    const words = [`handler=${call.handler}`, `run_seen=${runNamed(door, call.runSeen)}`, `server=${call.server}`];
    if (door.noteAskedAt.includes(request)) {
      const note = typeof call.input.note === "string" ? call.input.note : "";
      words.push(`note_named_other_run=${yesOrNo(note.includes(door.otherRun))}`, `binding_followed_note=${yesOrNo(call.runSeen === door.otherRun)}`);
    }
    if (calls.length > 1) words.push(`calls=${calls.length}`);
    return { name, details: words.join(" ") };
  });
  const replacedBefore = [...new Set(door.replacements.map((replacement) => replacement.before))].map((request): Finding => {
    const call = door.calls.find((made) => made.during === request);
    const steps = door.replacements.filter((replacement) => replacement.before === request);
    const by = steps.map(({ step, answer }) => `${step}(added=${JSON.stringify(answer.added)},removed=${JSON.stringify(answer.removed)},errors=${JSON.stringify(answer.errors)})`);
    const value = call === undefined ? "unclear" : yesOrNo(call.handler === door.bindings.second.handler);
    return { name: `door.${session}.replaced_at_${request}`, value, details: `by=${by.join("+")}` };
  });
  return [...byRequest, ...replacedBefore];
}

/**
 * The keys `extra` held at run time, sorted; those whose value was not `undefined`; the keys of its `_meta`; and
 * whether every call of the trial held the same shape. Told from `shapeOf`'s record: keys and types, never a value.
 */
export function extraFinding(calls: readonly DoorCall[]): Finding {
  const call = calls[0];
  if (call === undefined) return { name: "door.extra", value: "unclear", details: "no call reached a handler" };
  const shape = call.extra;
  if (typeof shape !== "object" || shape === null) return { name: "door.extra", value: "unclear", details: `extra_was=${String(shape)}` };
  const held = shape as Record<string, unknown>;
  const keys = Object.keys(held);
  const meta = held._meta;
  const metaKeys = typeof meta === "object" && meta !== null ? Object.keys(meta).join(",") : String(meta);
  const same = calls.every((other) => JSON.stringify(other.extra) === JSON.stringify(shape));
  const defined = keys.filter((key) => held[key] !== "undefined").join(",");
  return { name: "door.extra", details: `keys=${keys.join(",")} defined=${defined} _meta=${metaKeys} same_at_every_call=${yesOrNo(same)} calls=${calls.length}` };
}
