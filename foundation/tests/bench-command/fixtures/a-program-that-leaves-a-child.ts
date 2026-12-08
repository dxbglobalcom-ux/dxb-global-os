// node a-program-that-leaves-a-child.ts <pid file> — a program that ends by itself and leaves something of its process
// group running (SPEC §9.1 item 3): it starts a child in its own group — not a group of the child's — whose output goes
// nowhere, so that nothing of it holds the program's own output open; writes `<its pid> <the child's pid>` and a newline
// to the file; says one line; and exits 0, the child running on. What starts it must find the child and stop it.
import { spawn } from "node:child_process";
import { renameSync, writeFileSync } from "node:fs";

const [pidFile] = process.argv.slice(2);
if (pidFile === undefined) throw new Error("usage: a-program-that-leaves-a-child.ts <pid file>");
const child = spawn(process.execPath, ["-e", "setInterval(() => undefined, 1000)"], { stdio: "ignore" });
child.unref();
writeFileSync(`${pidFile}.part`, `${process.pid} ${child.pid ?? ""}\n`);
renameSync(`${pidFile}.part`, pidFile);
process.stdout.write("done, and a child left running\n");
