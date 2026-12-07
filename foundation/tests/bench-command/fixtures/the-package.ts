// The contract of @dxb-foundation/bench-command (piece 13's SPEC §8.7) and the chain's reading of an inventory's marks
// (§8.6), as the cases meet them. The shapes are declared here, structurally equal to §8.7's, because the package
// exports none of them yet; the functions are read by their names through a namespace import, so that this file and
// every case typecheck before the code stands, and a case that calls one is red, saying which name is missing, until
// it does (as auditor/fixtures/the-auditor.ts reads 13c's export). Once a name is exported, its type must fit the
// contract's: the typecheck fails on `Fitting` below when it does not.
import * as benchCommand from "@dxb-foundation/bench-command";
import * as chain from "@dxb-foundation/chain";
import { expect } from "vitest";

export type Called = { file: string; args: readonly string[]; timeoutMs: number; input?: string | Buffer; env?: Readonly<Record<string, string>> };
/** A program that did not run, or did not end by itself within its bound, is thrown (§8.7). */
export type Ran = { code: number; stdout: string; stderr: string };
export type WitnessSummary = { answered: number; slowestMs: number; timeouts: number; lagMaxMs: number };
export type Witness = { stop(): Promise<WitnessSummary> };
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
export type WitnessAt = { host: string; port: number; everyMs?: number; boundMs?: number };

/** §8.7's functions and §8.6's `inLinesOf`, each as the contract spells it. */
type Contract = {
  theBenchCommand: (world: World, only?: "proof") => Promise<Ended>;
  toldToStop: (signal: "SIGINT" | "SIGTERM") => void;
  theRealWorld: () => World;
  startClosed: (programs: string) => World["start"];
  theWitness: (logFile: string, at?: WitnessAt) => Witness;
  theLook: (committed: Texts, looked: Texts, auditor: string) => string[];
  wordsOf: (argv: readonly string[]) => { only?: "proof" } | undefined;
};
type ChainContract = { inLinesOf: (text: string) => number };

// Until a name is exported, `Exported` is the contract's own type and the typecheck passes; once it is, the export's
// type must be assignable to the contract's, or `Fitting` fails the typecheck.
type Exported<Name extends keyof Contract> = Name extends keyof typeof benchCommand ? (typeof benchCommand)[Name] : Contract[Name];
type Fitting<Name extends keyof Contract, Made extends Contract[Name]> = Made;
type ExportedByTheChain<Name extends keyof ChainContract = "inLinesOf"> = Name extends keyof typeof chain ? (typeof chain)[Name] : ChainContract[Name];
type FittingTheChain<Made extends ChainContract["inLinesOf"]> = Made;

export type TheBenchCommand = Fitting<"theBenchCommand", Exported<"theBenchCommand">>;
export type ToldToStop = Fitting<"toldToStop", Exported<"toldToStop">>;
export type TheRealWorld = Fitting<"theRealWorld", Exported<"theRealWorld">>;
export type StartClosed = Fitting<"startClosed", Exported<"startClosed">>;
export type TheWitness = Fitting<"theWitness", Exported<"theWitness">>;
export type TheLook = Fitting<"theLook", Exported<"theLook">>;
export type WordsOf = Fitting<"wordsOf", Exported<"wordsOf">>;
export type InLinesOf = FittingTheChain<ExportedByTheChain>;

const PACKAGE = "@dxb-foundation/bench-command";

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
export const inLinesOf = (): InLinesOf => exported(chain, "@dxb-foundation/chain", "inLinesOf", "§8.6");

/** The names a file uses: the first case of every file says, in one line, which of them are not exported. */
export type Name = keyof Contract | "inLinesOf";

/** Every one of `names` is exported as a function — said once, plainly, naming every one that is not. */
export function expectExported(names: readonly Name[]): void {
  const missing = names.filter((name) => typeof Reflect.get(name === "inLinesOf" ? chain : benchCommand, name) !== "function");
  expect(missing, `the names of SPEC §8.7 (and §8.6's inLinesOf) this file uses that ${PACKAGE} and @dxb-foundation/chain do not export`).toEqual([]);
}

/** The auditor's role, as the bench makes it (SPEC §7.1) and as theLook is given it by the command (§8.5). */
export const AUDITOR = "dxb_bench_auditor";
