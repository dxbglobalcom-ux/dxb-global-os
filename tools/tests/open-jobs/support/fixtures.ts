import { afterEach } from "vitest";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { spawnSync } from "node:child_process";

const roots: string[] = [];
export function temp() {
  const dir = mkdtempSync(join(tmpdir(), "open-jobs-"));
  roots.push(dir);
  return dir;
}
afterEach(() => {
  for (const dir of roots.splice(0)) rmSync(dir, { recursive: true, force: true });
});

export const script = (name: string) => resolve("tools/scripts/open-jobs", name + ".mjs");
export async function load(name: string) {
  const file = name === "decisions" ? resolve("tools/vscode-open-jobs/decisions.js") : script(name);
  const url = pathToFileURL(file).href;
  const mod = await import(/* @vite-ignore */ url);
  return name === "decisions" ? mod.default : mod;
}
export const read = (file: string) => readFileSync(file, "utf8");
export const mode = (file: string) => statSync(file).mode & 0o777;
export const a = "aaaaaaaa-1234-4abc-8000-111111111111";
export const b = "bbbbbbbb-1234-4abc-8000-222222222222";
export const c = "cccccccc-1234-4abc-8000-333333333333";
export const d = "dddddddd-1234-4abc-8000-444444444444";
export const first = "2026-12-22T11:00:00.000Z";
export const last = "2026-12-22T11:01:00.000Z";
export const day = "2026-12-22";
export const job = {
  id: "atlas",
  area: "diger",
  title: "Atlas",
  what: "",
  left: "",
  next: "",
  brief: "",
  turn: "later",
  state: "open",
  started: day,
  last_talked: first,
  talks: [] as string[],
  sources: [] as string[],
  today: null,
  log: [{ at: first, who: "session", change: "added" }],
};
export const sessionFile = (folder: string, id = a) => join(folder, id + ".jsonl");
export const lines = (...rows: unknown[]) => rows.map((row) => JSON.stringify(row) + "\n").join("");
export const user = (content: unknown, extra = {}) => ({
  type: "user",
  timestamp: first,
  origin: { kind: "human" },
  message: { content },
  ...extra,
});
export const block = (text: string) => ({ type: "text", text });
export const answer = (text: string, id = "msg-first", stop_reason = "end_turn") => ({
  type: "assistant",
  timestamp: last,
  message: { id, content: [block(text)], stop_reason },
});
export function liveFixture(
  dirs: { liveDir: string; procDir: string; cwd: string },
  pid: number,
  sessionId: string,
  status: string,
  extra = {},
) {
  const row = {
    pid,
    sessionId,
    status,
    cwd: dirs.cwd,
    procStart: 34567,
    entrypoint: "cli",
    updatedAt: Date.parse(first),
    ...extra,
  };
  writeFileSync(join(dirs.liveDir, pid + ".json"), JSON.stringify(row));
  const folder = join(dirs.procDir, String(pid));
  mkdirSync(folder, { recursive: true });
  writeFileSync(
    join(folder, "stat"),
    pid + " (sample ) worker ( child) S 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20 21 34567 23 24\n",
  );
}
export function cli(record: string, args: string[], session?: string) {
  const cwd = temp();
  return spawnSync(process.execPath, [script("jobs"), ...args], {
    cwd,
    encoding: "utf8",
    timeout: 4000,
    env: {
      HOME: cwd,
      PATH: process.env.PATH,
      TZ: process.env.TZ,
      OPEN_JOBS_RECORD: record,
      CLAUDE_CODE_SESSION_ID: session,
    },
  });
}
