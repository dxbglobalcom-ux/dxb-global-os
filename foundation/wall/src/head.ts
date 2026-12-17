import { EventEmitter } from "node:events";
import { PassThrough } from "node:stream";
import { StringDecoder } from "node:string_decoder";
import type { SpawnedProcess, SpawnOptions } from "@anthropic-ai/claude-agent-sdk";
import type { Boxes } from "./boxes.ts";
import type { Ask, End, Given } from "./contract.ts";
import { environment } from "./options.ts";
import { head } from "./rooms.ts";
import { escapeSeparators, lines } from "./lines.ts";

type Session = {
  working: () => boolean;
  closed: () => boolean;
  accept: () => void;
  end: (by: End["by"], said?: string | Promise<string>, code?: number | null, signal?: NodeJS.Signals | null) => void;
};

export function loginForms(token: string) {
  return token ? new Set([JSON.stringify(token).slice(1, -1), token]) : [];
}

function diagnostics(token: string, stderr: Given["stderr"]) {
  const decoder = new StringDecoder();
  const forms = loginForms(token);
  let pending = "";
  let tail = Buffer.alloc(0);
  function send(text: string, final = false) {
    pending += text;
    for (const form of forms) pending = pending.replaceAll(form, "[redacted]");
    let hold = 0;
    for (const form of forms) {
      if (final) continue;
      for (let n = Math.min(form.length - 1, pending.length); n > hold; n--) {
        if (pending.endsWith(form.slice(0, n))) { hold = n; break; }
      }
    }
    const clean = pending.slice(0, pending.length - hold);
    pending = pending.slice(clean.length);
    if (!clean) return;
    tail = Buffer.from(Buffer.concat([tail, Buffer.from(clean)]).subarray(-2000));
    try { void Promise.resolve(stderr?.(clean)).catch(() => {}); }
    catch { /* A diagnostic sink cannot take down the runner. */ }
  }
  return {
    push: (bytes: Buffer) => send(decoder.write(bytes)),
    finish() { send(decoder.end(), true); return tail.toString(); },
  };
}

// Only rewrite string contents. A short login like ":" can also match JSON punctuation.
function hideLogin(bytes: Buffer, token: string, match: string) {
  if (!token || (!bytes.includes(match) && !bytes.includes("\\u") && !bytes.includes("\\/"))) return bytes;
  const line = bytes.toString();
  let start = 0, clean = "";
  for (let i = 0; i < line.length; i++) {
    if (line[i] !== '"') continue;
    const first = ++i;
    while (i < line.length && line[i] !== '"') {
      if (line[i] === "\\") i++;
      i++;
    }
    let value = line.slice(first, i);
    if (value.includes("\\")) {
      try { value = JSON.parse(line.slice(first - 1, i + 1)); }
      catch { continue; }
    }
    if (token.length < 16 ? value !== token : !value.includes(token)) continue;
    clean += line.slice(start, first - 1) + JSON.stringify(value.replaceAll(token, token === "*" ? "#" : "*"));
    start = i + 1;
  }
  clean += line.slice(start);
  // A line that is no JSON has no strings to look into.
  if (token.length >= 16) clean = clean.replaceAll(token, "*");
  return clean === line ? bytes : Buffer.from(escapeSeparators(clean));
}

export function startHead(boxes: Boxes, ask: Ask & { runtime: string }, socket: string,
  request: SpawnOptions, offer: Given, session: Session): SpawnedProcess {
  const room = head(ask, socket, request.args, environment(request.env));
  const token = "token" in ask.login ? ask.login.token : "";
  const match = JSON.stringify(token).slice(1, -1);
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
    reject: (reason, said) => session.end(reason, token.length < 16 ? said : said.replaceAll(token, "*")),
    send(bytes) {
      if (!exited && session.closed()) return;
      if (!stdout.write(hideLogin(bytes, token, match)) && !exited) child.stdout.pause();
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
    failure(started) { if (!started) session.end("start", tail); },
    exit(code, signal, started) {
      // Stop admitting work at exit, even if the last stderr bytes are still in flight.
      exited = !session.closed();
      if (started) session.end("session", tail, code, signal);
      else session.end("start", tail);
    },
    close(code, signal, started) {
      reader.flush();
      finishErrors(errors.finish());
      if (!started) session.end("start", tail);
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
