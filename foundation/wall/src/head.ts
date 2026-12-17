import { EventEmitter } from "node:events";
import { PassThrough } from "node:stream";
import { StringDecoder } from "node:string_decoder";
import type { SpawnedProcess, SpawnOptions } from "@anthropic-ai/claude-agent-sdk";
import type { Boxes } from "./boxes.ts";
import type { Ask, End, Given } from "./contract.ts";
import { environment } from "./options.ts";
import { head } from "./rooms.ts";
import { lines } from "./lines.ts";

type Session = {
  working: () => boolean;
  closed: () => boolean;
  accept: () => void;
  end: (by: End["by"], said?: string | Promise<string>, code?: number | null, signal?: NodeJS.Signals | null) => void;
};

function diagnostics(token: string, stderr: Given["stderr"]) {
  const decoder = new StringDecoder();
  let pending = "";
  let tail = Buffer.alloc(0);
  function send(text: string, final = false) {
    pending += text;
    if (token) pending = pending.replaceAll(token, "[redacted]");
    let hold = 0;
    if (!final && token) {
      for (let n = Math.min(token.length - 1, pending.length); n > 0; n--) {
        if (pending.endsWith(token.slice(0, n))) { hold = n; break; }
      }
    }
    const clean = pending.slice(0, pending.length - hold);
    pending = pending.slice(clean.length);
    if (!clean) return;
    tail = Buffer.from(Buffer.concat([tail, Buffer.from(clean)]).subarray(-2000));
    try { stderr?.(clean); } catch { /* A diagnostic sink cannot take down the runner. */ }
  }
  return {
    push: (bytes: Buffer) => send(decoder.write(bytes)),
    finish() { send(decoder.end(), true); return tail.toString(); },
  };
}

export function startHead(boxes: Boxes, ask: Ask & { runtime: string }, socket: string,
  request: SpawnOptions, offer: Given, session: Session): SpawnedProcess {
  const room = head(ask, socket, request.args, environment(request.env));
  const token = "token" in ask.login ? ask.login.token : "";
  const quoted = JSON.stringify(token);
  const errors = diagnostics(token, offer.stderr);
  const stdin = new PassThrough();
  const stdout = new PassThrough();
  const events = new EventEmitter();
  let finishErrors!: (tail: string) => void;
  const tail = new Promise<string>(resolve => { finishErrors = resolve; });
  let exited = false;
  const reader = lines(offer, {
    working: session.working,
    accept: session.accept,
    reject: session.end,
    send(bytes) {
      if (!exited && session.closed()) return;
      // Preserve JSON syntax even for a login consisting of a single quote or digit.
      if (token && bytes.includes(quoted)) {
        bytes = Buffer.from(bytes.toString().replaceAll(quoted, '"*"'));
      }
      if (!stdout.write(bytes) && !exited) child.stdout.pause();
    },
  });
  const { child } = boxes.start(room, {
    ready(proc) {
      if (session.closed()) return;
      proc.stdin.write(token + "\0");
      stdin.pipe(proc.stdin);
    },
    out: reader.push,
    err: errors.push,
    failure(started) { if (!started) session.end("start"); },
    exit(code, signal, started) {
      // Stop admitting work at exit, even if the last stderr bytes are still in flight.
      exited = !session.closed();
      if (started) session.end("session", tail, code, signal);
      else session.end("start");
    },
    close(code, signal, started) {
      reader.flush();
      finishErrors(errors.finish());
      if (!started) session.end("start");
      request.signal.removeEventListener("abort", abort);
      stdin.destroy();
      stdout.end();
      events.emit("exit", code, signal);
    },
  });
  const abort = () => session.end("closed");
  stdin.on("error", abort);
  stdout.on("error", abort);
  stdout.on("drain", () => child.stdout.resume());
  request.signal.addEventListener("abort", abort, { once: true });
  if (request.signal.aborted) abort();
  return {
    stdin, stdout,
    get killed() { return child.killed; },
    get exitCode() { return child.exitCode; },
    get signalCode() { return child.signalCode; },
    kill: signal => child.kill(signal),
    on: events.on.bind(events), once: events.once.bind(events), off: events.off.bind(events),
  };
}
