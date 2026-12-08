// node the-proof-run-by-itself.ts <repository> <runs> — the real proof (`--only proof`) in a process of its own, as the
// CLI runs the command (SPEC §8.7 B.3): the package's own starter and witness, `programs` the repository this file
// stands in, `repository` the throwaway one the case made, each line said on stdout as it comes, the signal handlers
// telling the command to stop (SIGHUP among them, §9.1 item 7), and the exit code its verdict carries. The functions
// are read by their names, as the cases read them: a package that does not export one ends this process at once.
import { fileURLToPath } from "node:url";
import * as benchCommand from "@dxb-foundation/bench-command";
import type { StartClosed, TheBenchCommand, TheWitness, ToldToStop, World } from "./the-package.ts";

const [repository, runs] = process.argv.slice(2);
if (repository === undefined || runs === undefined) throw new Error("usage: the-proof-run-by-itself.ts <repository> <runs>");

function exported<T>(name: string): T {
  const made: unknown = Reflect.get(benchCommand, name);
  if (typeof made !== "function") throw new Error(`@dxb-foundation/bench-command exports no ${name} (SPEC §8.7)`);
  return made as T;
}

const theBenchCommand = exported<TheBenchCommand>("theBenchCommand");
const toldToStop = exported<ToldToStop>("toldToStop");
const startClosed = exported<StartClosed>("startClosed");
const theWitness = exported<TheWitness>("theWitness");

const programs = fileURLToPath(new URL("../../../../", import.meta.url)).replace(/\/$/, "");
for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"] as const) process.on(signal, () => toldToStop(signal));
const world: World = {
  programs,
  repository,
  runs,
  start: startClosed(programs),
  witness: (logFile) => theWitness(logFile),
  say: (line) => process.stdout.write(`${line}\n`),
};
const ended = await theBenchCommand(world, "proof");
process.exitCode = ended.exit;
