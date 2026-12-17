import * as actual from "@dxb-foundation/wall";
import type { Readable, Writable } from "node:stream";

// The SDK's observable launch contract. Resolve the real SDK from the
// consumer package at run time, including its exhaustive Options declaration.
export type SpawnOptions = {
  command: string; args: string[]; cwd: string; env: NodeJS.ProcessEnv; signal: AbortSignal;
};
export type SpawnedProcess = {
  stdin: Writable; stdout: Readable; kill(signal: NodeJS.Signals): boolean;
  on(event: "exit", callback: (exit: number | null, signal: string | null) => void): void;
  on(event: "error", callback: (error: Error) => void): void;
};
export type Options = Fields & {
  env?: NodeJS.ProcessEnv;
  spawnClaudeCodeProcess?: (request: SpawnOptions) => SpawnedProcess;
};

// Independent consumer vocabulary, including intentionally malformed calls.
// The module is empty at test-writing time. Missing exports must fail at runtime.
export type Fields = Record<string, unknown>;
export type Shell = { exit: number | null; signal: string | null; stopped: string | null;
  out: string; err: string; outBytes: number; errBytes: number; ms: number };
export type Answer = { ok: false; why: string } | { ok: true } & Fields;
export type Wall = {
  working: boolean;
  options(given: Fields): Options;
  shell(script: unknown, options?: unknown): Promise<Shell>;
  read(path: unknown, options?: unknown): Promise<Answer>;
  write(path: unknown, text: unknown): Promise<Answer>;
  edit(path: unknown, old: unknown, replacement: unknown, options?: unknown): Promise<Answer>;
  ended: Promise<{ by: string; exit: number | null; signal: string | null; said: string }>;
  close(): Promise<{ asked: { name: string; times: number; let: number }[] }>;
};

export const { openWall, WallRefused, HANDS, RUNTIME_OPTIONS, tight } = actual as unknown as {
  openWall(ask: unknown): Promise<Wall>;
  WallRefused: new (...args: never[]) => Error & { code: string };
  HANDS: Fields;
  RUNTIME_OPTIONS: Fields;
  tight(found: Fields): string[];
};
