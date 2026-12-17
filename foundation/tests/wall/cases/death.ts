import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { fixture, owner, pass, present, runtime, variant } from "../fixtures/seat.ts";
import { limit, until, bounded } from "../fixtures/limits.ts";
import { live, gone, members } from "../fixtures/scopes.ts";
import { maker } from "../fixtures/maker.ts";

const echo = await maker();
// A runtime that started too early leaves an observable connection before
// reading any input. This also supplies a positive control on ordinary runs.
const script = readFileSync(runtime, "utf8").replace("for line in sys.stdin:", `
import socket
with socket.create_connection(("127.0.0.1",3128),timeout=${limit.tool / 1000}) as s:
    s.sendall(b"CONNECT ${echo.address} HTTP/1.1\\r\\n\\r\\n")
    assert b"200" in s.recv(512)
for line in sys.stdin:`);
writeFileSync(runtime, script);
const runner = spawn(process.execPath, [fixture("runner.ts"), variant, echo.address],
  { stdio: ["ignore", "ignore", "pipe"], timeout: limit.case - limit.event, killSignal: "SIGKILL" });
const exit = once(runner, "exit");
let log = "";
runner.stderr.on("data", data => { log = (log + data).slice(-2000); });
const asked = variant.endsWith("asked");
const control = variant === "control";
const barrier = variant.includes("-");
try {
  const reached = () => control ? present("ran") : barrier ? existsSync(asked ? "waiting" : "barrier") : present("working");
  await until(variant + " runner", () => reached() || runner.exitCode !== null || runner.signalCode !== null);
  assert(reached(), "runner stopped before barrier: " + log);
  const ownPids = ["error", "done", "control"].includes(variant) ? [] :
    ["hand", "head"].flatMap(kind => live(owner, kind).flatMap(members));
  if (!barrier && !control && !["done", "error"].includes(variant)) {
    assert.equal(live(owner, "head").length, 1);
    assert.equal(live(owner, "hand").length, 2);
  }
  if (!control && !["error", "done"].includes(variant)) assert(runner.kill(variant === "term" ? "SIGTERM" : "SIGKILL"));
  const [code, signal] = await bounded("runner death", exit);
  if (control || variant === "done") assert.equal(code, 0, log);
  else if (variant === "error") {
    assert.equal(code, 1);
    assert.match(log, /planted runner error/);
  } else assert.equal(signal, variant === "term" ? "SIGTERM" : "SIGKILL", log);
  if (asked) {
    const pid = Number(readFileSync("waiting", "utf8"));
    assert(Number.isSafeInteger(pid) && pid > 1);
    writeFileSync("proceed", "");
    await until("late launch exited", () => !existsSync("/proc/" + pid), limit.gone);
  }
  await gone(owner);
  for (const pid of ownPids) await until("test process " + pid + " gone", () => !existsSync("/proc/" + pid), limit.gone);
  assert.equal(present("ran"), control, "execution marker disagrees with barrier");
  assert.equal(echo.count(), variant.startsWith("head-") ? 0 : 1, "premature or missing runtime");
} finally {
  if (runner.exitCode === null && !runner.signalCode) runner.kill("SIGKILL");
  if (asked) writeFileSync("proceed", "");
  await echo.stop();
}
pass();
