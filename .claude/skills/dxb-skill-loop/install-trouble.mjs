// What the modules of the install step share: what goes wrong, said by name (CONTRACT-INSTALL.md, C and F), the points at
// which a test makes it go wrong (H), and a JSON object or nothing.
import { spawnSync } from "node:child_process";
import { Refusal } from "./common.mjs";

/**
 * Something that is not as it has to be, or that the system refuses. `code` is the cause's own, or null when it has none
 * (F1); said alone it is then `E_NOT_INSTALLED`.
 */
export class Trouble extends Refusal {
  constructor(code, detail) {
    super(code ?? "E_NOT_INSTALLED", detail);
    this.code = code;
    this.detail = detail;
  }
}

/** Does one step; what the system refuses in it, or an unforeseen error, is said of `name`. */
export function step(name, act) {
  try {
    return act();
  } catch (error) {
    throw error instanceof Refusal ? error : new Trouble(null, `${name}: ${error.code ?? error.message}`);
  }
}

/** The JSON object a text holds, or null: an array is none. */
export function objectIn(text) {
  try {
    const value = JSON.parse(text);
    return isObject(value) ? value : null;
  } catch {
    return null;
  }
}
export const isObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);

const FAULT = "DXB_SKILL_LOOP_FAULT";
const POINT = /^(?:claim|claimed|closing|clearing|(?:staged|before|after|back)-[1-9]\d*)$/;
const KIND = /^(?:fail|kill|run:\/.+)$/s;

/**
 * The points the tests-only variable makes use of, as a function to call at each: `reach(point, name)`, `name` being
 * what a failure there is said of. Null when the variable is wrong usage.
 */
export function faultsIn(env) {
  const { [FAULT]: given, ...others } = env;
  if (!given) return () => {};
  const faults = given.split(",").map((fault) => {
    const [point, ...kind] = fault.split("=");
    return { point, kind: kind.join("=") };
  });
  if (!env.DXB_SKILL_LOOP_NOW || !faults.every(({ point, kind }) => POINT.test(point) && KIND.test(kind))) return null;
  return (reached, name) => {
    for (const { kind } of faults.filter(({ point }) => point === reached)) happen(kind, name, others);
  };
}

function happen(kind, name, env) {
  if (kind === "fail") throw new Trouble(null, `${name}: EIO`);
  if (kind === "kill") process.kill(process.pid, "SIGKILL");
  if (!kind.startsWith("run:")) return;
  const { error } = spawnSync(kind.slice("run:".length), [], { env, stdio: "ignore" });
  if (error) throw new Trouble(null, `${name}: the program of ${FAULT} did not run, ${error.code}`);
}
