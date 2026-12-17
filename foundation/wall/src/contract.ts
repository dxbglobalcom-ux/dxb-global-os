import type { Options, McpSdkServerConfigWithInstance } from "@anthropic-ai/claude-agent-sdk";

export const HANDS = Object.freeze({ shell: "machine", read: "machine", write: "machine", edit: "machine" });
export type Hand = keyof typeof HANDS;
export type Ask = {
  owner: string;
  hands: readonly Hand[];
  folder: string | null;
  runtime: string | null;
  login: { token: string } | { file: string };
  maker: string;
};
export type Given = Pick<Options, "model" | "effort" | "thinking" | "maxTurns" | "outputFormat" |
  "includePartialMessages" | "abortController" | "stderr"> & {
  tools?: readonly string[];
  mcpServers?: Record<string, McpSdkServerConfigWithInstance>;
  systemPrompt?: string;
};
export type End = {
  by: "session" | "start" | "offers_more" | "noise" | "disk" | "closed";
  exit: number | null;
  signal: NodeJS.Signals | null;
  said: string;
};
export type Report = { asked: { name: string; times: number; let: number }[] };
export type Stop = "time" | "output" | "disk" | "closed" | "start" | "machine";
export type Shell = {
  exit: number | null; signal: NodeJS.Signals | null; stopped: Stop | null;
  out: string; err: string; outBytes: number; errBytes: number; ms: number;
};
export type Failure = { ok: false; why: Exclude<Stop, "output"> | "shape" | "outside" | "too_big" |
  "binary" | "same" | "many" | "not_found" | "no_such_file" | "not_a_file" | "not_allowed" | "failed" };
export type Read = Failure | { ok: true; kind: "image"; type: string; data: string } |
  { ok: true; kind: "text"; text: string; from: number; lines: number; total: number; more: number | null; cut: boolean };
export type Write = Failure | { ok: true; bytes: number };
export type Edit = Failure | { ok: true; changed: number };
export type Order = { path: string } & (
  { op: "read"; from: number; lines: number } |
  { op: "write"; text: string } |
  { op: "edit"; old: string; replacement: string; all: boolean }
);
export interface Wall {
  readonly working: boolean;
  readonly ended: Promise<End>;
  options(given: Given): Options;
  shell(script: string, options?: { seconds?: number }): Promise<Shell>;
  read(path: string, options?: { from?: number; lines?: number }): Promise<Read>;
  write(path: string, text: string): Promise<Write>;
  edit(path: string, old: string, replacement: string, options?: { all?: boolean }): Promise<Edit>;
  close(): Promise<Report>;
}

export class WallRefused extends Error {
  readonly code: string;
  constructor(reason: string, names: string[] = []) {
    super(["wall." + reason, ...names].join(" "));
    this.name = "WallRefused";
    this.code = "wall." + reason;
  }
}
export function fields(value: unknown, allowed: readonly string[], exact = false): boolean {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  if (proto !== null && proto !== Object.prototype) return false;
  const keys = Reflect.ownKeys(value);
  return (!exact || keys.length === allowed.length) &&
    keys.every(k => typeof k === "string" && allowed.includes(k));
}
export function text(s: unknown): s is string {
  return typeof s === "string" && !s.includes("\0") && !/[\ud800-\udfff]/u.test(s);
}
export function integer(n: unknown, min: number, max = Number.MAX_SAFE_INTEGER): n is number {
  return typeof n === "number" && Number.isSafeInteger(n) && n >= min && n <= max;
}
export function address(name: unknown): name is string {
  if (typeof name !== "string" || !/^[a-zA-Z0-9.-]+:[0-9]+$/.test(name)) return false;
  return integer(Number(name.split(":")[1]), 1, 65535);
}
