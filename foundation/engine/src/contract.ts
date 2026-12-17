import { isAbsolute } from "node:path";

export type Ask = {
  name: string;
  seats: number;
  program: string;
  connection: string;
  window: () => { reads: "free" | "full"; at: Date } | null;
};

export class EngineRefused extends Error {
  readonly code = "engine.ask";
}

export function checked(ask: Ask): Ask {
  if (!ask || typeof ask !== "object" || Array.isArray(ask)) throw new EngineRefused("ask");
  const fields = ["name", "seats", "program", "connection", "window"] as const;
  for (const field of fields) {
    if (!Object.hasOwn(ask, field) || !("value" in Object.getOwnPropertyDescriptor(ask, field)!)) {
      throw new EngineRefused(field);
    }
  }
  for (const field of Reflect.ownKeys(ask)) {
    if (!fields.some(name => name === field)) {
      throw new EngineRefused(typeof field === "string" && /^\w+$/.test(field) ? field : "extra");
    }
  }
  const { name, seats, program, connection, window } = ask;
  if (typeof name !== "string" || !/^[a-z0-9]{1,24}$/.test(name)) throw new EngineRefused("name");
  if (!Number.isInteger(seats) || seats < 1 || seats > 16) throw new EngineRefused("seats");
  if (typeof program !== "string" || !isAbsolute(program) || program.includes("\0")) throw new EngineRefused("program");
  if (typeof connection !== "string" || !/^postgres(?:ql)?:\/\//i.test(connection)
    || /[\0\r\n]/.test(connection) || !URL.canParse(connection)) throw new EngineRefused("connection");
  if (typeof window !== "function") throw new EngineRefused("window");
  return { name, seats, program, connection, window };
}

export function tell(event: string, fields: Record<string, unknown> = {}) {
  process.stdout.write(JSON.stringify({ event, ...fields }) + "\n");
}

export function capacity(ask: Ask) {
  try {
    const reading = ask.window();
    if (reading && Math.abs(Date.now() - reading.at.getTime()) <= 600_000) {
      if (reading.reads === "free") return ask.seats;
      if (reading.reads === "full") return 0;
    }
  } catch { tell("window refused"); }
  return 1;
}
