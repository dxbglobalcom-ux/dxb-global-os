// The contract of @dxb-foundation/bench-command (piece 13's SPEC §8.7, as §9.1 changes it) and the chain's readings the
// command uses — of an inventory's marks (§8.6) and of a rows' text (§9.1 item 13) — as the cases meet them. The shapes
// are declared here, structurally equal to the contract's; the functions are read by their names through a namespace
// import, so that this file and every case typecheck before the code stands, and a case that calls one is red, saying
// which name is missing, until it does (as auditor/fixtures/the-auditor.ts reads 13c's export). Once a name is
// exported, its type must fit the contract's: the typecheck fails on `Fitting` below when it does not.
import * as benchCommand from "@dxb-foundation/bench-command";
import * as chain from "@dxb-foundation/chain";
import { expect } from "vitest";

export type Called = { file: string; args: readonly string[]; timeoutMs: number; input?: string | Buffer; env?: Readonly<Record<string, string>> };
/** A program that did not run, did not end by itself within its bound, or left something of its group running, is thrown (§8.7, §9.1 item 3). */
export type Ran = { code: number; stdout: string; stderr: string };
/** §8.9 item 5, and §9.1 item 14: `notKept` the witness.log lines that could not be written. */
export type WitnessSummary = { answered: number; slowestMs: number; timeouts: number; lagMaxMs: number; notKept: number };
export type Witness = { stop(): Promise<WitnessSummary> };
/** What the CLI's signal handlers tell the command (§8.7; SIGHUP §9.1 item 7). */
export type Signal = "SIGINT" | "SIGTERM" | "SIGHUP";
export type World = {
  /** The repository whose commands are started — the command's own. */
  programs: string;
  /** The repository whose HEAD, history and committed texts are judged — the same directory in the command. */
  repository: string;
  /** Under it the run's directory is made. */
  runs: string;
  start(called: Called): Promise<Ran>;
  witness(logFile: string): Witness;
  say(line: string): void;
};
export type Ended = { line: string; exit: number };
export type Texts = { snapshot: string; outside: string; separation: string };
/** The looks of steps 10–12 (§8.5): the three texts, and the outside text since step 09's inventory (§9.1 item 8). */
export type Looks = Texts & { outsideSince: string };
export type WitnessAt = { host: string; port: number; everyMs?: number; boundMs?: number };

/** §8.7's functions, each as the contract spells it. */
type Contract = {
  theBenchCommand: (world: World, only?: "proof") => Promise<Ended>;
  toldToStop: (signal: Signal) => void;
  theRealWorld: () => World;
  startClosed: (programs: string) => World["start"];
  theWitness: (logFile: string, at?: WitnessAt) => Witness;
  theLook: (committed: Texts, looked: Looks, auditor: string) => string[];
  wordsOf: (argv: readonly string[]) => { only?: "proof" } | undefined;
};
/** The chain's readings the command uses: §8.6's `inLinesOf`, and its strict reader of a rows' text (§9.1 item 13). */
type ChainContract = { inLinesOf: (text: string) => number; isARowsText: (text: string) => boolean };

// Until a name is exported, `Exported` is the contract's own type and the typecheck passes; once it is, the export's
// type must be assignable to the contract's, or `Fitting` fails the typecheck.
type Exported<Name extends keyof Contract> = Name extends keyof typeof benchCommand ? (typeof benchCommand)[Name] : Contract[Name];
type Fitting<Name extends keyof Contract, Made extends Contract[Name]> = Made;
type ExportedByTheChain<Name extends keyof ChainContract> = Name extends keyof typeof chain ? (typeof chain)[Name] : ChainContract[Name];
type FittingTheChain<Name extends keyof ChainContract, Made extends ChainContract[Name]> = Made;

export type TheBenchCommand = Fitting<"theBenchCommand", Exported<"theBenchCommand">>;
export type ToldToStop = Fitting<"toldToStop", Exported<"toldToStop">>;
export type TheRealWorld = Fitting<"theRealWorld", Exported<"theRealWorld">>;
export type StartClosed = Fitting<"startClosed", Exported<"startClosed">>;
export type TheWitness = Fitting<"theWitness", Exported<"theWitness">>;
export type TheLook = Fitting<"theLook", Exported<"theLook">>;
export type WordsOf = Fitting<"wordsOf", Exported<"wordsOf">>;
export type InLinesOf = FittingTheChain<"inLinesOf", ExportedByTheChain<"inLinesOf">>;
export type IsARowsText = FittingTheChain<"isARowsText", ExportedByTheChain<"isARowsText">>;

const PACKAGE = "@dxb-foundation/bench-command";
const CHAIN = "@dxb-foundation/chain";

/** One function of the package, by its name — a failed expectation naming it while the package exports no such function. */
function exported<T>(from: object, where: string, name: string, section: string): T {
  const made: unknown = Reflect.get(from, name);
  expect(typeof made, `${where} exports ${name} (SPEC ${section})`).toBe("function");
  return made as T;
}

export const theBenchCommand = (): TheBenchCommand => exported(benchCommand, PACKAGE, "theBenchCommand", "§8.7");
export const toldToStop = (): ToldToStop => exported(benchCommand, PACKAGE, "toldToStop", "§8.7");
export const theRealWorld = (): TheRealWorld => exported(benchCommand, PACKAGE, "theRealWorld", "§8.7");
export const startClosed = (): StartClosed => exported(benchCommand, PACKAGE, "startClosed", "§8.7");
export const theWitness = (): TheWitness => exported(benchCommand, PACKAGE, "theWitness", "§8.7");
export const theLook = (): TheLook => exported(benchCommand, PACKAGE, "theLook", "§8.7");
export const wordsOf = (): WordsOf => exported(benchCommand, PACKAGE, "wordsOf", "§8.7");
export const inLinesOf = (): InLinesOf => exported(chain, CHAIN, "inLinesOf", "§8.6");
export const isARowsText = (): IsARowsText => exported(chain, CHAIN, "isARowsText", "§9.1 item 13");

/** The names a file uses: the first case of every file says, in one line, which of them are not exported. */
export type Name = keyof Contract | keyof ChainContract;

const OF_THE_CHAIN: ReadonlySet<Name> = new Set<Name>(["inLinesOf", "isARowsText"]);

/** Every one of `names` is exported as a function — said once, plainly, naming every one that is not. */
export function expectExported(names: readonly Name[]): void {
  const missing = names.filter((name) => typeof Reflect.get(OF_THE_CHAIN.has(name) ? chain : benchCommand, name) !== "function");
  expect(missing, `the names of SPEC §8.7 (and the chain's inLinesOf, isARowsText) this file uses that ${PACKAGE} and ${CHAIN} do not export`).toEqual([]);
}

/** The auditor's role, as the bench makes it (SPEC §7.1) and as theLook is given it by the command (§8.5). */
export const AUDITOR = "dxb_bench_auditor";
