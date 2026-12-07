// node a-witness-stopped.ts <log file> <port> — the package's witness in a process of its own (SPEC §8.7 A.14): on
// 127.0.0.1:<port>, every 100 ms, each try bounded at 300 ms; stopped after 700 ms; its summary said on one line,
// `STOPPED <json>`; then nothing more — the process is left to end by itself, which it does only when nothing of the
// witness holds it open. The function is read by its name, as the cases read it.
import * as benchCommand from "@dxb-foundation/bench-command";
import type { TheWitness } from "./the-package.ts";

const [logFile, port] = process.argv.slice(2);
if (logFile === undefined || port === undefined) throw new Error("usage: a-witness-stopped.ts <log file> <port>");
const theWitness = Reflect.get(benchCommand, "theWitness") as TheWitness | undefined;
if (typeof theWitness !== "function") throw new Error("@dxb-foundation/bench-command exports no theWitness (SPEC §8.7)");
const witness = theWitness(logFile, { host: "127.0.0.1", port: Number(port), everyMs: 100, boundMs: 300 });
await new Promise((resolve) => setTimeout(resolve, 700));
const summary = await witness.stop();
process.stdout.write(`STOPPED ${JSON.stringify(summary)}\n`);
