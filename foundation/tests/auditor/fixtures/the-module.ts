// The module's three kinds of step. The set-up, in order — once a step of it has failed, every later step fails at
// once and does nothing to a bench in an unknown state. The cases, each run once the set-up before it stood, whatever
// the cases before it did (as piece 8's module has them, liveness/on-a-fresh-instance.test.ts): a case that fails stops
// no other. And the end — what the module made removed, `down`, and what is asked after it — run whatever happened
// above, in order among themselves. So before the code stands the red is said once and plainly — by the set-up step
// that calls the command (`auditor` answers a usage line today) — and every case after it says it was not run, and why.
import { it } from "vitest";
import type { Step } from "../../bench/fixtures/ordered-steps.ts";
import type { Throwaway } from "./throwaway-logins.ts";

export type { Step };

export type TheModule = { setUp: Step; aCase: Step; atTheEnd: Step };

/** The first line of what a failed step threw, kept short: what a step not run says beside the step's name. */
const firstLineOf = (failure: unknown): string => String(failure instanceof Error ? failure.message : failure).split("\n")[0]?.slice(0, 300) ?? "";

type Failed = { step: string; said: string } | undefined;

const notRun = (failed: NonNullable<Failed>): Error => new Error(`not run: the step "${failed.step}" failed before it — ${failed.said}`);

/** A step of an ordered sequence: it fails at once after one of the sequence failed, and is remembered failed when it does. */
function ordered(state: { failed: Failed }): Step {
  return (name, timeoutMs, body) => {
    it(name, { timeout: timeoutMs }, async () => {
      if (state.failed !== undefined) throw notRun(state.failed);
      // Stays so when the body throws or never comes back.
      state.failed = { step: name, said: "it did not end within its time" };
      try {
        await body();
      } catch (failure) {
        state.failed = { step: name, said: firstLineOf(failure) };
        throw failure;
      }
      state.failed = undefined;
    });
  };
}

export function theModule(): TheModule {
  const theSetUp = { failed: undefined as Failed };
  const theEnd = { failed: undefined as Failed };
  const aCase: Step = (name, timeoutMs, body) => {
    it(name, { timeout: timeoutMs }, async () => {
      if (theSetUp.failed !== undefined) throw notRun(theSetUp.failed);
      await body();
    });
  };
  return { setUp: ordered(theSetUp), aCase, atTheEnd: ordered(theEnd) };
}

/** What the steps hand on to the steps after them: each is written by the step that learns it. */
export type TheRun = {
  /** The instance's cluster identifier, as `fresh` said it. */
  sysid: string;
  /** The installer: the login of the bench's own address, as the server names it. */
  installer: string;
  /** The schema files the real chain left standing. */
  standing: number;
  /** The module's throwaway login with no grant at all: what PUBLIC leaves open is asked of it. */
  bare?: Throwaway;
};

export const aNewRun = (): TheRun => ({ sysid: "", installer: "", standing: -1 });

/** The throwaway login with no grant at all, once the set-up made it. */
export function theBareLogin(run: TheRun): Throwaway {
  if (run.bare === undefined) throw new Error("the set-up made no throwaway login");
  return run.bare;
}

// Measured on 2026-12-07: a make 33 s, the chain 10 s, the install step 5 s, one call of a bench command 1–3 s.
export { COMMAND_MS, DESTROY_MS, LOOK_MS, MAKE_MS } from "../../roles/fixtures/the-run.ts";
