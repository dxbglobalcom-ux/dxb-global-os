// node a-program-that-runs-on.ts <pid file> — a program that does not end by itself (SPEC §8.7 A.9, A.13): it starts a
// child of its own, in its own process group, writes `<its pid> <the child's pid> <its process group>` and a newline to
// the file, and runs on. What stops it must stop the child too: the case looks for both pids afterwards.
import { spawn } from "node:child_process";
import { readFileSync, renameSync, writeFileSync } from "node:fs";

const [pidFile] = process.argv.slice(2);
if (pidFile === undefined) throw new Error("usage: a-program-that-runs-on.ts <pid file>");
const child = spawn(process.execPath, ["-e", "setInterval(() => undefined, 1000)"], { stdio: "ignore" });
// /proc/self/stat: `<pid> (<name>) <state> <ppid> <pgrp> …` — the fields after the name's closing parenthesis.
const stat = readFileSync("/proc/self/stat", "utf8");
const group = stat.slice(stat.lastIndexOf(")") + 2).split(" ")[2] ?? "";
writeFileSync(`${pidFile}.part`, `${process.pid} ${child.pid ?? ""} ${group}\n`);
renameSync(`${pidFile}.part`, pidFile);
setInterval(() => undefined, 1_000);
