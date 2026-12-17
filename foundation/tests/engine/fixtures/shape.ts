import { readFileSync } from "node:fs";
import { EngineRefused, runEngine } from "@dxb-foundation/engine";

const [path, program, name] = process.argv.slice(2);
const valid = { name, connection: readFileSync(path, "utf8"), seats: 2, program, window: () => null };
const check = runEngine as (ask: unknown) => { stop(): void };
const refuse = (field: string, value: unknown, ask: unknown) => {
  try {
    check(ask).stop();
  } catch (e) {
    if (e instanceof EngineRefused && e instanceof Error && "code" in e && e.code === "engine.ask"
      && e.message.includes(field) && !(typeof value === "string" && value && e.message.includes(value))) return;
  }
  throw new Error("expected synchronous engine.ask naming only " + field);
};
for (const field of Object.keys(valid)) {
  const missing: Record<string, unknown> = { ...valid };
  delete missing[field];
  refuse(field, undefined, missing);
}
for (const [field, values] of Object.entries({
  name: ["", "UpperCase", "k-k", "k_k", "ö", name + "zzzz", 1, null],
  connection: ["", null, 2], program: ["", "relative", false, null],
  seats: [0, -1, 17, 1.1, NaN, Infinity, "3", null], window: [null, {}, "function"],
  extra: ["unexpected-detail"],
})) for (const value of values) refuse(field, value, { ...valid, [field]: value });
process.stdout.write("shape checked");
