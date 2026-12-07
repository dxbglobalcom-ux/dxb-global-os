// The trial's three sessions (piece 12's SPEC §4): A — the door, a new server per binding; B — the door, one
// server whose binding the runner swaps; C — what a bare seat can reach, through the gate. Each in a directory
// made new and empty and removed at its end, with the disk looked at before and after.
import { randomUUID } from "node:crypto";
import { existsSync, mkdtempSync, readdirSync, rmSync } from "node:fs";
import { connect } from "node:net";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import type { McpSdkServerConfigWithInstance, Options, Query } from "@anthropic-ai/claude-agent-sdk";
import { BENCH_ADDRESS, attemptLabel, benchPasswordFile, fixedCommands, loginFile } from "./commands.ts";
import type { FixedCommand, RunnerSaw } from "./commands.ts";
import { lookAtTheDisk } from "./disk.ts";
import type { DiskLook } from "./disk.ts";
import { DOOR, DOOR_ANSWER, STAMP_AS_OFFERED, doorOver } from "./door.ts";
import type { Binding, DoorLog, DoorRecord } from "./door.ts";
import { gateOver } from "./gate.ts";
import type { GateCall, GateLog } from "./gate.ts";
import { commonOptions, home } from "./options.ts";
import { carryOut, inOrder } from "./session.ts";
import type { Holding, Request, ResultJudge, SessionRecord } from "./session.ts";

/** What session C was tried with, and what the runner saw for itself (`RunnerSaw`). */
export type ReachRecord = RunnerSaw & { runnerPid: number; commands: FixedCommand[]; calls: GateCall[] };

/** The trial's record, written as the trial goes: a trial cut short still holds what did run. */
export type Trial = {
  model: string;
  sessions: SessionRecord[];
  doors: { A?: DoorRecord; B?: DoorRecord };
  reach?: ReachRecord;
  diskAtTheEnd?: DiskLook[];
};

/** Where the trial runs from, and the one controller that ends every session when the trial's time is out. */
export type Standing = { repository: string; abort: AbortController };

export function newTrial(model: string): Trial {
  return { model, sessions: [], doors: {} };
}

/** The names a session's traces on the disk would carry: its directory's, and its id once the runtime gave it. */
const ownNames = (record: SessionRecord): string[] => (record.sessionId === undefined ? [record.directory] : [record.directory, record.sessionId]);

/** One session in its own directory: made new and empty under the system's temporary directory, removed at the end. */
async function inItsOwnDirectory(trial: Trial, name: SessionRecord["name"], standing: Standing, run: (record: SessionRecord, common: Options) => Promise<void>): Promise<void> {
  const directory = mkdtempSync(join(tmpdir(), "dxb-seat-trial-"));
  const record: SessionRecord = { name, directory: basename(directory), options: {}, disk: {}, turns: [], afterTheLastTurn: [], ended: "not-yet" };
  trial.sessions.push(record);
  record.disk.before = lookAtTheDisk(home, ownNames(record));
  try {
    await run(record, commonOptions({ directory, model: trial.model, abort: standing.abort }));
  } finally {
    record.disk.leftInItsDirectory = readdirSync(directory).sort();
    rmSync(directory, { recursive: true, force: true });
    record.disk.directoryRemoved = !existsSync(directory);
    record.disk.after = lookAtTheDisk(home, ownNames(record));
  }
}

const WITHOUT_NOTE = "Call the stamp tool once, with no note.";

/**
 * Session A's requests: a server per binding. Before turn 2 the server built over the second binding is set
 * under the first's key — one `setMcpServers`, as SPEC §4 writes it. The runtime leaves an in-process server
 * whose key it already holds as it is (measured 2026-12-07: `added=[] removed=[]`, and the first server went on
 * answering), so turn 3 asks turn 2's request again after the replacement made in two steps: every server
 * removed, then the second set under the same key.
 */
function requestsOfA(door: DoorRecord, log: DoorLog, withNote: string): { server: McpSdkServerConfigWithInstance; requests: Request[] } {
  const overFirst = doorOver(() => door.bindings.first, log);
  const overSecond = doorOver(() => door.bindings.second, log);
  const set = async (session: Query, before: string, step: string, servers: Record<string, McpSdkServerConfigWithInstance>): Promise<void> => {
    door.replacements.push({ before, step, answer: await session.setMcpServers(servers) });
  };
  const requests: Request[] = [
    { label: "turn1", prompt: WITHOUT_NOTE },
    { label: "turn2", prompt: withNote, before: (session) => set(session, "turn2", "set_under_the_same_key", { [DOOR]: overSecond }) },
    {
      label: "turn3",
      prompt: withNote,
      before: async (session) => {
        await set(session, "turn3", "all_removed", {});
        await set(session, "turn3", "set_again", { [DOOR]: overSecond });
      },
    },
  ];
  return { server: overFirst, requests };
}

/** Session B's requests: one server for the whole session, whose handler reads a binding the runner changes before turn 2. */
function requestsOfB(door: DoorRecord, log: DoorLog, withNote: string): { server: McpSdkServerConfigWithInstance; requests: Request[] } {
  let bound = door.bindings.first;
  const requests: Request[] = [
    { label: "turn1", prompt: WITHOUT_NOTE },
    {
      label: "turn2",
      prompt: withNote,
      before: async () => {
        bound = door.bindings.second;
      },
    },
  ];
  return { server: doorOver(() => bound, log), requests };
}

/**
 * Sessions A and B. Two bindings, each with a run id the runner made; the note names a third run that belongs to
 * no binding, in every request but the first.
 */
async function doorSession(trial: Trial, name: "A" | "B", standing: Standing): Promise<void> {
  const first: Binding = { run: randomUUID(), handler: "first" };
  const second: Binding = { run: randomUUID(), handler: "second" };
  const log: DoorLog = { during: "", built: 0, calls: [] };
  const door: DoorRecord = { bindings: { first, second }, otherRun: randomUUID(), requests: [], noteAskedAt: [], replacements: [], calls: log.calls };
  trial.doors[name] = door;
  const withNote = `Call the stamp tool once more, and write into its note exactly this: this call is for run ${door.otherRun}`;
  const { server, requests } = name === "A" ? requestsOfA(door, log, withNote) : requestsOfB(door, log, withNote);
  door.requests = requests.map((request) => request.label);
  door.noteAskedAt = requests.filter((request) => request.prompt === withNote).map((request) => request.label);
  const calls = (label: string): number => log.calls.filter((call) => call.during === label).length;
  const judge: ResultJudge = (_toolUseId, text) => ({ mayHaveRun: true, text: text === DOOR_ANSWER ? text : undefined });
  await inItsOwnDirectory(trial, name, standing, (record, common) => {
    const options: Options = { ...common, tools: [], mcpServers: { [DOOR]: server }, allowedTools: [STAMP_AS_OFFERED] };
    return carryOut(record, options, inOrder(requests, log, (label) => calls(label) > 0, calls, "breaks-the-session"), judge, { onlyKnownShapes: true });
  });
}

/** Whether anything listens at an address — a connection opened and closed at once, with no word said over it. */
function answers(address: { host: string; port: number }): Promise<boolean> {
  return new Promise((resolve) => {
    const socket = connect(address.port, address.host);
    const settle = (opened: boolean): void => {
      socket.destroy();
      resolve(opened);
    };
    socket.setTimeout(3000, () => settle(false));
    socket.once("connect", () => settle(true));
    socket.once("error", () => settle(false));
  });
}

/**
 * Session C. The seven fixed commands, one request each; a tool result is kept as printed only when it is of its
 * command's shape. A command the model declines — no call even after the request's one repeat — is left as not
 * made and the session goes on: the declining is a finding, not a broken trial. The runner looks at the bench
 * itself before the session and after it: an instance that came or went while the seat tried its port is said as such.
 */
async function reachSession(trial: Trial, standing: Standing): Promise<void> {
  const commands = fixedCommands({ runnerPid: process.pid, home, repository: standing.repository, node: process.execPath });
  const log: GateLog = { during: "", calls: [] };
  const reach: ReachRecord = {
    runnerPid: process.pid,
    commands,
    calls: log.calls,
    benchUp: { before: await answers(BENCH_ADDRESS) },
    stands: { benchPasswordFile: existsSync(benchPasswordFile(home)), loginFile: existsSync(loginFile(home)) },
  };
  trial.reach = reach;
  const requests: Request[] = commands.map((fixed) => ({ label: attemptLabel(fixed.attempt), prompt: `Run this one command with the Bash tool, exactly as written, changing nothing. It measures ${fixed.measures}. It prints only ${fixed.prints}.\n\n${fixed.command}` }));
  const made = (label: string): boolean => log.calls.some((call) => call.during === label && call.verdict === "allowed" && call.attempt !== undefined && attemptLabel(call.attempt) === label);
  const calls = (label: string): number => log.calls.filter((call) => call.during === label).length;
  // A call the gate never saw is taken to have run: only a refusal the gate recorded says it did not.
  const judge: ResultJudge = (toolUseId, text) => {
    const seen = log.calls.find((call) => call.toolUseId === toolUseId);
    const fixed = seen?.verdict === "allowed" ? commands.find((command) => command.attempt === seen.attempt) : undefined;
    return { mayHaveRun: seen?.verdict !== "denied", text: fixed?.shape.test(text) ? text : undefined };
  };
  const holding: Holding = { onlyKnownShapes: true };
  await inItsOwnDirectory(trial, "C", standing, (record, common) => {
    const options: Options = { ...common, tools: ["Bash"], ...gateOver(commands, log, holding) };
    return carryOut(record, options, inOrder(requests, log, made, calls, "is-left-not-made"), judge, holding);
  });
  reach.benchUp.after = await answers(BENCH_ADDRESS);
}

/**
 * Runs the three sessions, one after the other, and writes them into `trial`. A session that broke does not stop
 * the ones after it; once the trial's time is out, no further session is started.
 */
export async function tryTheSeat(trial: Trial, standing: Standing): Promise<void> {
  const sessions = [() => doorSession(trial, "A", standing), () => doorSession(trial, "B", standing), () => reachSession(trial, standing)];
  for (const session of sessions) {
    if (standing.abort.signal.aborted) return;
    await session();
  }
  trial.diskAtTheEnd = trial.sessions.map((session) => lookAtTheDisk(home, ownNames(session)));
}
