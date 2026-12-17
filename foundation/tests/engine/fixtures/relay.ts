// PostgreSQL v3 over the bench's clear loopback transport. Only the kind of
// question, its timing and its public answer word survive a packet.
import { createServer, Socket } from "node:net";
import { once } from "node:events";
import { loginConnectionString } from "@dxb-foundation/bench";
import { until } from "./time.ts";

export type Role = "unknown" | "loop" | "ear" | "clock" | "seat";
export type Line = {
  role: Role; pid: number; closed: boolean; cut(): void; silent: boolean;
  peer: number; port: number; tx: string; wakes: number;
};
export type Ask = {
  line: Line; door: string; at: number; finished?: number; answer?: string;
  state?: string; committed?: number; seatLane?: boolean; release?: () => void;
};
type Action = "fatal" | "hold" | "lose" | "stall" | { code: string; rule?: string };
type Trap = { match: (a: Ask) => boolean; action: Action; hit?: Ask };

export function frames(startup: boolean, accept: (tag: string, frame: Buffer) => void) {
  let pending = Buffer.alloc(0);
  return (data: Buffer) => {
    pending = Buffer.concat([pending, data]);
    while (pending.length >= 5) {
      const offset = startup ? 0 : 1;
      const size = pending.readUInt32BE(offset) + offset;
      if (size < 4 || size > 1 << 26) throw new Error("invalid PostgreSQL frame size");
      if (pending.length < size) return;
      const frame = pending.subarray(0, size);
      pending = pending.subarray(size);
      accept(startup ? "" : frame.toString("ascii", 0, 1), frame);
      startup = false;
    }
  };
}

function refusal(code: string, message: string, severity = "ERROR") {
  const fields = Buffer.from(`S${severity}\0C${code}\0M${message}\0\0`);
  const packet = Buffer.alloc(5);
  packet[0] = 69;
  packet.writeInt32BE(fields.length + 4, 1);
  return Buffer.concat([packet, fields]);
}

function question(line: Line, sql: string): Ask {
  const name = sql.toLowerCase().replaceAll('"', "");
  const door = /\b(engine_start|engine_sweep|needs_sweep|run_claim|run_renew|run_end|liveness_beat)\s*\(/.exec(name)?.[1]
    ?? (/\blisten\s+os_wake\b/.test(name) ? "listen"
      : /\b(begin|commit|rollback)\b/.exec(name)?.[1] ?? "other");
  if (line.role === "unknown" || door.startsWith("engine_")) {
    if (door === "listen") line.role = "ear";
    else if (door === "run_renew" || door === "run_end") line.role = "seat";
    else if (door.startsWith("engine_") || door === "run_claim" || door === "liveness_beat") line.role = "loop";
  }
  return { door, line, at: performance.now(), seatLane: /'seat'/.test(name) };
}

export class Relay {
  lines: Line[] = [];
  asks: Ask[] = [];
  attempts: number[] = [];
  refuse = "";
  faults: string[] = [];
  private beforeClaim: (() => boolean)[] = [];

  requireGoneByClaim(gone: () => boolean) { this.beforeClaim.push(gone); }
  private traps: Trap[] = [];
  private server = createServer(socket => this.attach(socket));

  async open() {
    this.server.listen(0, "127.0.0.1");
    await once(this.server, "listening");
    return this;
  }

  address() {
    const target = new URL(loginConnectionString("os_engine"));
    const local = this.server.address();
    if (!local || typeof local === "string") throw new Error("relay not listening");
    target.port = String(local.port);
    return target.href;
  }

  async close() {
    this.server.close();
    for (const line of this.live()) line.cut();
    await until("relay sockets to close", () => !this.live().length);
  }

  live(role?: Role) { return this.lines.filter(l => !l.closed && (!role || l.role === role)); }
  calls(door: string, from = 0) { return this.asks.slice(from).filter(a => a.door === door); }
  trap(door: string, action: Action, role?: Role) {
    const trap: Trap = { match: a => a.door === door && (!role || a.line.role === role), action };
    this.traps.push(trap);
    return async () => {
      await until(`relay trap on ${role ?? "any"} ${door}`, () => !!trap.hit);
      return trap.hit!;
    };
  }

  private attach(client: Socket) {
    const upstream = new Socket();
    this.bridge(client, upstream);
    if (!this.refuse) {
      const target = new URL(loginConnectionString("os_engine"));
      upstream.connect(Number(target.port), target.hostname);
    }
  }

  bridge(client: Socket, upstream: Socket) {
    this.attempts.push(performance.now());
    const line: Line = {
      role: "unknown", pid: 0, peer: client.remotePort!, port: client.localPort!,
      closed: false, silent: false, tx: "I", wakes: 0,
      cut() { client.destroy(); upstream.destroy(); },
    };
    this.lines.push(line);
    client.on("error", line.cut).on("close", () => { line.closed = true; upstream.destroy(); });
    upstream.on("error", line.cut).on("close", () => { if (!line.silent) client.end(); });
    if (this.refuse) {
      const code = this.refuse;
      client.once("data", () => {
        if (code === "cut") line.cut();
        else client.end(refusal(code, "connection refused", "FATAL"));
      });
      return;
    }
    client.setNoDelay();
    upstream.setNoDelay();
    let current: Ask | undefined;
    let action: Action | undefined;
    let transaction: Ask | undefined;
    let onCommit: Action | undefined;
    let subject: Ask | undefined;
    let held: Buffer[] = [];
    const prepared = new Map<string, string>();

    const ask = (sql: string) => {
      if (current) this.faults.push("overlapping queries on " + line.role);
      current = question(line, sql);
      this.asks.push(current);
      if (current.door === "run_claim") {
        for (const gone of this.beforeClaim.splice(0)) if (!gone()) this.faults.push("previous worker still alive at claim");
      }
      if (current.door === "commit" && onCommit) {
        subject = transaction;
        action = onCommit;
        onCommit = undefined;
        return;
      }
      const index = this.traps.findIndex(t => t.match(current!));
      if (index >= 0) {
        const [trap] = this.traps.splice(index, 1);
        trap.hit = current;
        action = trap.action;
      }
    };
    const front = frames(true, (tag, frame) => {
      if (!tag && frame.includes(Buffer.from("application_name\0os_clock\0"))) line.role = "clock";
      if (line.silent) return;
      if (tag === "Q") ask(frame.toString("utf8", 5, frame.length - 1));
      if (tag === "P") {
        const start = frame.indexOf(0, 5) + 1;
        const sql = frame.toString("utf8", start, frame.indexOf(0, start));
        prepared.set(frame.toString("utf8", 5, start - 1), sql);
        ask(sql);
      }
      if (tag === "B") {
        const start = frame.indexOf(0, 5) + 1;
        if (!current) ask(prepared.get(frame.toString("utf8", start, frame.indexOf(0, start))) ?? "");
        if (current && frame.includes(Buffer.from("seat"))) current.seatLane = true;
      }
      if (action === "stall") { line.silent = true; return; }
      if (typeof action === "object" && current) {
        if (tag === "Q" || tag === "S") {
          const { code, rule } = action;
          current.state = code;
          current.finished = performance.now();
          client.write(refusal(code, `os.${current.door}: ${rule ?? "collision"}: simulated by relay`));
          client.write(Buffer.from("Z\0\0\0\x05" + (line.tx === "I" ? "I" : "E")));
          current = action = undefined;
        }
        return;
      }
      upstream.write(frame);
    });

    const back = frames(false, (tag, frame) => {
      if (line.silent) return;
      if (tag === "K") line.pid = frame.readInt32BE(5);
      if (tag === "A") line.wakes++;
      if (tag === "E" && current) current.state = /\x00C(\w{5})\x00/.exec(frame.toString())?.[1];
      if (tag === "D" && current && line.role !== "clock") {
        current.answer = /\b(taken|again|nothing|ended|none|resumed|waits)\b/.exec(frame.toString())?.[1];
      }
      if (tag === "Z") {
        line.tx = frame.toString("ascii", 5);
        if (current && !current.state) {
          if (current.door === "listen" && line.tx !== "I") this.faults.push("LISTEN inside transaction");
          if (/^(engine_|run_|needs_|liveness_)/.test(current.door)) {
            if (transaction) this.faults.push("two doors in one transaction");
            if (line.tx === "I") current.committed = performance.now();
            else transaction = current;
          }
          if (transaction && line.tx === "I") {
            if (current.door === "commit") transaction.committed = performance.now();
            transaction = undefined;
          }
        }
      }
      if (action === "hold" || action === "lose" || action === "fatal") held.push(frame);
      else client.write(frame);
      if (tag === "Z" && current) {
        current.finished = performance.now();
        const reply = Buffer.concat(held);
        // With explicit transactions the last observable point before a
        // process may start is COMMIT, not the statement's DataRow.
        if (transaction === current && action) {
          onCommit = action;
          client.write(reply);
        } else {
          if (action === "hold") (subject ?? current).release = () => client.write(reply);
          if (action === "lose") line.cut();
          if (action === "fatal") {
            client.write(refusal("XX000", "fatal after commit"));
            client.write(frame);
          }
        }
        subject = undefined;
        held = [];
        current = action = undefined;
      }
    });
    const guarded = (read: (data: Buffer) => void) => (data: Buffer) => {
      try { read(data); } catch { this.faults.push("invalid relay stream"); line.cut(); }
    };
    client.on("data", guarded(front));
    upstream.on("data", guarded(back));
  }
}
