// A stand-in runner for the death tests (question 3): starts one scoped shell box running `sleep N`, records pids and unit,
// then: hold (killed from outside), throw (uncaught error after 1 s), loopend (unrefs everything; the event loop ends by itself).
// "nodie" in the mode drops --die-with-parent (the control that shows survivors are seen).
import { writeFileSync } from "node:fs";
import { shellBoxArgs } from "./shellbox.mjs";
import { startBox } from "./launch.mjs";
const [mode, n, launch = "scope"] = process.argv.slice(2);
const cmd = ["/bin/bash", "-c", `sleep ${n}; echo done`];
let args = shellBoxArgs("/tmp/m2b-C.GkpI/parts/q3/work", cmd, {});
if (mode.includes("nodie")) args = args.filter((a) => a !== "--die-with-parent");
const c = startBox(args, { launch, cmdCount: cmd.length, props: { TasksMax: "64", MemoryMax: "256M" } });
writeFileSync(`/tmp/m2b-C.GkpI/logs/q3kid-${n}.pids`, `${process.pid} ${c.pid} ${c.unitName ?? "-"}\n`);
if (mode.startsWith("throw")) setTimeout(() => { throw new Error("planned uncaught error"); }, 3000);
if (mode.startsWith("loopend")) setTimeout(() => { c.unref(); for (const s of c.stdio) if (s) { s.destroy?.(); s.unref?.(); } }, 3000); // ends 3 s after the start
if (mode.startsWith("race-exit")) setTimeout(() => process.exit(0), Number(mode.split(":")[1] ?? 20));
if (mode.startsWith("race-kill")) setTimeout(() => process.kill(process.pid, "SIGKILL"), Number(mode.split(":")[1] ?? 20));
if (mode.startsWith("hold")) setInterval(() => {}, 1000);
