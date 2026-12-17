import { readFileSync, writeFileSync } from "node:fs";
import { runEngine } from "@dxb-foundation/engine";

const [name, seats, program, path] = process.argv.slice(2);
const engine = runEngine({
  name, seats: Number(seats), program, connection: readFileSync(path, "utf8"),
  window() {
    const [reads, age] = readFileSync(path + ".window", "utf8").split(" ");
    if (reads === "throw") throw new Error("private-window-detail");
    if (reads !== "free" && reads !== "full") return null;
    return { reads, at: new Date(Date.now() - Number(age)) };
  },
});
if (typeof engine.stop !== "function" || !(engine.ended instanceof Promise)) process.exit(91);
process.on("SIGUSR2", () => {
  engine.stop();
  writeFileSync(path + ".stopping", "");
});
// Two calls in one turn. Repeated Unix signals can coalesce.
process.on("SIGHUP", () => {
  engine.stop();
  engine.stop();
});
try {
  const end = await engine.ended;
  if (![0, 1, 3, 4, 5].includes(end)) process.exit(92);
  process.exitCode = end;
} catch { process.exit(93); }
