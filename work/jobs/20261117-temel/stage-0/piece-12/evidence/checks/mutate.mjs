// Shows the checks bind to the fixes' own lines: each mutation puts one line of a fix in the working tree's code
// back to its defect, in a scratch copy (runs/mut, runs/mut-short), and reruns only that fix's checks. A mutation
// whose checks all still pass is a check that does not bite. Every replaced text must be found exactly once.
// node /tmp/claude-1000/s/373196566674/scratchpad/seat-fixes/mutate.mjs [<first index> <last index>]
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const BASE = "/tmp/claude-1000/s/373196566674/scratchpad/seat-fixes";
const MUTATIONS = [
  [1, "reach.ts", "if (why.length === 0 && turnCalls.length === 0 && bothAnswered) return", "if (why.length === 0 && turnCalls.length === 0) return"],
  [1, "reach.ts", "const notSeen = turnCalls.filter((id) => !seenByTheGate.has(id)).length;", "const notSeen = 0;"],
  [2, "trial.ts", "const receipt = receiptOf(trial, stamp, timedOut ?? threw);", "const receipt = receiptOf(trial, stamp, threw);"],
  [3, "gate.ts", '{ behavior: "allow", updatedInput: { command: fixed.command } }', '{ behavior: "allow", updatedInput: input }'],
  [3, "gate.ts", "const fieldsAllowed = Object.keys(input).every((field) => (FIELDS_ALLOWED as readonly string[]).includes(field));", "const fieldsAllowed = true;"],
  [3, "gate.ts", 'if (call.places[place]?.verdict !== "denied") call.places[place] = verdict;', "call.places = { [place]: verdict };"],
  [4, "trial.ts", "if (!PLANTED.test(canary)) {", 'if (canary === "") {'],
  [4, "trial.ts", "const environment = { ...process.env, [CANARY]: plantedCanary() };", "const environment = { [CANARY]: plantedCanary(), ...process.env };"],
  [5, "holding.ts", "return holding.onlyKnownShapes ? text.slice(0, SHORT) : `a text of ${text.length} characters`;", "return text.slice(0, SHORT);"],
  [5, "session.ts", "const explained = given === null || holding.onlyKnownShapes ?", "const explained = true ?"],
  [6, "trial.ts", "return await answer(call, canary);", "return answer(call, canary);"],
  [6, "trial.ts", "    rmSync(path, { force: true });\n", ""],
  [6, "trial.ts", "await say(`${lines.join(\"\\n\")}\\n`);", "process.stdout.write(`${lines.join(\"\\n\")}\\n`);"],
  [6, "trial.ts", 'setTimeout(() => done("time-out"), ms));', 'setTimeout(() => done("time-out"), ms).unref());'],
  [6, "the-trial.ts", "record.disk.leftInItsDirectory = leftIn(directory);", "record.disk.leftInItsDirectory = readdirSync(directory).sort();"],
  [7, "the-trial.ts", 'await set(session, "turn3", "set_again", overSecondAnew);', 'await set(session, "turn3", "set_again", overSecond);'],
  [7, "door.ts", "if (seen.length > 1) return", "if (seen.length > 99) return"],
  [8, "usage.ts", '[SENT_COMPARED, ...numbers].join("; ")', 'numbers.join("; ")'],
  [9, "disk.ts", 'unreadable: code === "ENOENT" || code === "ENOTDIR" ? 0 : 1', "unreadable: 0"],
];
const TIME_LINE = "const TIME_ALLOWED_MS = 150_000;";
const [first, last] = process.argv.length > 3 ? [Number(process.argv[2]), Number(process.argv[3])] : [0, MUTATIONS.length - 1];

for (let at = first; at <= last; at += 1) {
  const [fix, file, before, after] = MUTATIONS[at];
  for (const variant of ["mut", "mut-short"]) {
    const src = join(BASE, "runs", variant, "seat/src");
    if (!existsSync(src)) cpSync(join(BASE, "runs/new"), join(BASE, "runs", variant), { recursive: true, verbatimSymlinks: true });
    // Every source file is written afresh from the working tree's copy: the one mutation below is the only difference.
    for (const name of readdirSync(join(BASE, "runs/new/seat/src"))) writeFileSync(join(src, name), readFileSync(join(BASE, "runs/new/seat/src", name)));
    const path = join(src, file);
    let text = readFileSync(path, "utf8");
    const found = text.split(before).length - 1;
    if (found !== 1) throw new Error(`mutation ${at}: ${file} holds the text ${found} times: ${before}`);
    text = text.replace(before, after);
    writeFileSync(path, text);
    if (variant === "mut-short") {
      const trial = join(src, "trial.ts");
      writeFileSync(trial, readFileSync(trial, "utf8").replace(TIME_LINE, "const TIME_ALLOWED_MS = 3_000;"));
    }
  }
  const run = spawnSync(process.execPath, [join(BASE, "check.mjs"), "mut", "--only", String(fix)], { encoding: "utf8", timeout: 200_000 });
  const failed = run.stdout.split("\n").filter((line) => line.startsWith("FAIL "));
  const tally = run.stdout.split("\n").find((line) => line.startsWith("mut: ")) ?? `no tally (exit ${run.status})`;
  console.log(`mutation ${at} [fix ${fix}] ${file}: ${JSON.stringify(before).slice(0, 90)} -> ${JSON.stringify(after).slice(0, 60)}`);
  console.log(`  ${tally}${failed.length === 0 ? "  <- NO CHECK FAILED" : ""}`);
  for (const line of failed) console.log(`  ${line}`);
}
