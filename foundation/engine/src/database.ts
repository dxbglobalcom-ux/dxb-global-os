import pg from "pg";
import type { Doors } from "@dxb-foundation/chain/doors";

export function code(error: unknown) {
  const value = (error as NodeJS.ErrnoException)?.code;
  if (typeof value === "string" && /^[A-Z0-9_]{2,32}$/.test(value)) return value;
  // A message can hold a row's values. The kind of error cannot.
  return error instanceof Error && /^\w{1,32}$/.test(error.name) ? error.name : "UNKNOWN";
}

export function rule(error: unknown) {
  if (code(error) === "OS001" && error instanceof Error) {
    return /^os\.\w+: ([a-z_]+\.[a-z_]+):/.exec(error.message)?.[1];
  }
}

export function collision(error: unknown) {
  return /^(55P03|40...|57014)$/.test(code(error));
}

export function loginRefused(error: unknown) {
  return /^(28...|3D000)$/.test(code(error));
}

export function away(error: unknown) {
  const syscall = (error as NodeJS.ErrnoException)?.syscall;
  if (syscall && /^(connect|read|write|recv|send|getaddrinfo|socket)$/.test(syscall)) return true;
  if (/^(08...|53...|57P0[123]|E(CONN\w+|HOST\w+|NET\w+|PIPE|TIMEDOUT|AI_AGAIN|NOTFOUND|NOENT))$/.test(code(error))) return true;
  // The driver leaves a lost socket and its own timeouts without a SQL state.
  return error instanceof Error && /^(Connection (terminated|ended)|Client (has encountered|was closed)|timeout expired|timeout exceeded when trying to connect|Query read timeout)/i.test(error.message);
}

export function fault(code: string) {
  return Object.assign(new Error(code), { code });
}

export function timeout() {
  return fault("ETIMEDOUT");
}

export function backoff(previous: number) {
  return Math.min(previous * 2 || 1000, 30_000);
}

export class Line {
  private client: pg.Client;
  private failure?: Error;
  private closed = false;

  constructor(connection: string, lost: (error: Error) => void, wake?: () => void) {
    this.client = new pg.Client({
      connectionString: connection, keepAlive: true, keepAliveInitialDelayMillis: 10_000,
      connectionTimeoutMillis: 30_000,
    });
    this.client.on("error", error => {
      if (this.closed || this.failure) return;
      this.failure = error;
      lost(error);
    });
    if (wake) this.client.on("notification", n => { if (n.channel === "os_wake") wake(); });
  }

  async connect(role: "loop" | "seat" = "loop") {
    await this.client.connect();
    await this.query(role === "seat" ? "set lock_timeout = '20s'" : "set lock_timeout = '1s'", []);
  }

  close() {
    if (this.closed) return;
    this.closed = true;
    // A silent peer cannot be relied on to finish a graceful socket close.
    this.client.connection.stream.destroy();
  }

  private async query(sql: string, values: string[], ms = 30_000) {
    if (this.failure) throw this.failure;
    if (this.closed) throw timeout();
    const timer = setTimeout(() => { this.failure = timeout(); this.close(); }, ms);
    try {
      const result = await this.client.query(sql, values);
      if (sql.startsWith("select") && result.rows.length !== 1) throw fault("ENGINE_DOOR_REPLY");
      return result.rows[0];
    } catch (error) {
      throw this.failure ?? error;
    } finally { clearTimeout(timer); }
  }

  async listen() { await this.query("listen os_wake", []); }
  async probe() { await this.query("select 1", [], 2000); }

  // One implicit transaction per call. The driver's successful reply includes ReadyForQuery.
  async start(): Promise<Doors["engine_start"]["returns"]> {
    return (await this.query("select os.engine_start() as life", [])).life;
  }
  async sweep(life: string): Promise<Doors["engine_sweep"]["returns"][number]> {
    return this.query("select * from os.engine_sweep($1)", [life]);
  }
  async needs(): Promise<Doors["needs_sweep"]["returns"][number]> {
    return this.query("select * from os.needs_sweep()", []);
  }
  async claim(life: string): Promise<Doors["run_claim"]["returns"][number]> {
    return this.query("select * from os.run_claim('seat', $1)", [life]);
  }
  async renew(run: string) { await this.query("select os.run_renew($1)", [run]); }
  async end(run: string, outcome: "broken" | "done" | "failed") {
    await this.query("select os.run_end($1, $2)", [run, outcome]);
  }
  async beat() { await this.query("select os.liveness_beat()", []); }
}
