// node foundation/bench/src/cli.ts <up|down|fresh|status|logins|auditor|ceo> or <golden|warm|forget> [--trial]
//
// Progress goes to stderr as the steps run; the last line on stdout is the
// answer of SPEC §4's table, and the exit code is the one beside it — for
// `logins`, piece 5's SPEC §6; for `auditor`, piece 13's SPEC §7.1; for `ceo`,
// piece 16's SPEC §4.
import { performance } from "node:perf_hooks";
import { BENCH, InstanceStands, LockRefused, RemovalRefused, acquireHostLock, answerOf, bindTheCeo, destroyInstance, instanceStatus, makeInstance, setLogins, setTheAuditor } from "./index.ts";
import { WarmRefusal } from "./warm-refusal.ts";
import { forget, golden, warm } from "./warm.ts";
import { oneLine, stopTheWork, toldToStopBy } from "./run.ts";

type Answer = { line: string; exit: number };

/** Told to stop, the command ends with a plain exit code — 128 and the signal's number (SPEC §5b.2). */
const EXIT_WHEN_STOPPED = { SIGINT: 130, SIGTERM: 143 } as const;

const CALLS = ["up", "down", "fresh", "status", "logins", "auditor", "ceo", "golden", "warm", "forget"] as const;
type Call = (typeof CALLS)[number];

/** DXB_FOUNDATION_LOCK_WAIT: how long to wait for the host lock — a positive integer of seconds, or unset for not at all. */
function lockWaitSeconds(): number | undefined {
  const written = process.env.DXB_FOUNDATION_LOCK_WAIT;
  if (written === undefined) return undefined;
  if (!/^[1-9]\d*$/.test(written)) {
    throw new Error(`DXB_FOUNDATION_LOCK_WAIT must be a positive integer of seconds, not "${written}"`);
  }
  return Number(written);
}

async function status(): Promise<Answer> {
  const found = await instanceStatus();
  if (found.state === "standing") return { line: `INSTANCE_STANDING sysid=${found.record.sysid}`, exit: 0 };
  if (found.state === "absent") return { line: "INSTANCE_ABSENT", exit: 0 };
  return { line: `INSTANCE_FOREIGN ${oneLine(found.detail)}`, exit: 5 };
}

/**
 * `up`, `down`, `fresh`, `logins`, `auditor` and `ceo` under one hold of the host lock; `fresh` is a `down` and then an `up`.
 * From the moment it holds the lock the command is stopped in order: SIGINT or
 * SIGTERM stops the child that makes or changes the stack, the make then removes
 * what it made, and the lock is let go last. A removal is never cut short.
 */
async function underTheHostLock(call: Exclude<Call, "status">, trial: boolean): Promise<Answer> {
  const started = performance.now();
  const lock = acquireHostLock({ waitSeconds: lockWaitSeconds() });
  for (const signal of ["SIGINT", "SIGTERM"] as const) process.on(signal, () => stopTheWork(signal));
  try {
    if (call === "logins") {
      const { sysid, logins } = await setLogins(lock);
      return { line: `LOGINS_SET logins=${logins.length} sysid=${sysid}`, exit: 0 };
    }
    if (call === "auditor") {
      const { role, sysid } = await setTheAuditor(lock);
      return { line: `AUDITOR_SET role=${role} sysid=${sysid}`, exit: 0 };
    }
    if (call === "ceo") {
      const { signIn, sysid } = await bindTheCeo(lock);
      return { line: `CEO_BOUND sign_in=${signIn} sysid=${sysid}`, exit: 0 };
    }
    if (call === "forget") {
      await forget(lock, trial);
      return { line: "GOLDEN_ABSENT", exit: 0 };
    }
    if (call === "golden") {
      const record = await golden(lock, trial);
      const seconds = ((performance.now() - started) / 1_000).toFixed(1);
      return { line: `GOLDEN_READY sysid=${record.sysid} containers=${record.containers.length} seconds=${seconds}`, exit: 0 };
    }
    if (call === "fresh" || call === "down") {
      const removal = await destroyInstance(lock);
      if (call === "down") return { line: removal === "destroyed" ? "INSTANCE_DOWN" : "INSTANCE_ABSENT", exit: 0 };
    }
    const record = call === "warm" ? await warm(lock, trial) : await makeInstance(lock);
    const seconds = ((performance.now() - started) / 1_000).toFixed(1);
    return { line: `INSTANCE_UP sysid=${record.sysid} db=${BENCH.bind}:${BENCH.dbPort} seconds=${seconds}`, exit: 0 };
  } finally {
    lock.release();
  }
}

async function answer(call: string | undefined): Promise<Answer> {
  const known = CALLS.find((name) => name === call);
  const cache = known === "warm" || known === "golden" || known === "forget";
  const trial = cache && process.argv.length === 4 && process.argv[3] === "--trial";
  if (known === undefined || (process.argv.length !== 3 && !trial)) return { line: `usage: cli.ts <${CALLS.join("|")}>`, exit: 1 };
  try {
    return await (known === "status" ? status() : underTheHostLock(known, trial));
  } catch (failure) {
    // The cold start and Docker can include private settings in their errors.
    if (cache) {
      if (failure instanceof LockRefused) return answerOf(failure);
      const reason = failure instanceof WarmRefusal ? failure.reason :
        failure instanceof RemovalRefused ? "foreign-instance" :
        failure instanceof InstanceStands ? "instance-present" : "unexpected";
      return { line: `${known.toUpperCase()}_REFUSED ${reason}`, exit: 1 };
    }
    const refusal = answerOf(failure);
    // A refusal is said in one line; anything else is shown whole to whoever reads the run.
    if (refusal.exit === 1) console.error(failure);
    else process.stderr.write(`[bench] ${oneLine(String(failure))}\n`);
    return refusal;
  }
}

const { line, exit } = await answer(process.argv[2]);
const stoppedBy = toldToStopBy();
console.log(line);
process.exitCode = stoppedBy === undefined ? exit : EXIT_WHEN_STOPPED[stoppedBy];
