import { afterAll, describe, expect, it } from "vitest";
import { readInstances } from "@dxb-foundation/bench";
import { orderedSteps } from "../bench/fixtures/ordered-steps.ts";
import { PROVED_GONE_MS, command, removeTheInstanceAndProveItGone, tail } from "../bench/fixtures/real-bench.ts";
import { signIn } from "../memory/fixtures/doors.ts";
import { chainCommand } from "../chain/fixtures/command.ts";
import { guarded, logins, tailOf } from "../roles/fixtures/bench-command.ts";
import { COMMAND_MS, DESTROY_MS, MAKE_MS, type Step } from "../roles/fixtures/the-run.ts";
import { atOnce } from "./cases/at-once.ts";
import { completion } from "./cases/completion.ts";
import { dependencies } from "./cases/dependencies.ts";
import { fixedColumns } from "./cases/fixed.ts";
import { guard } from "./cases/guard.ts";
import { ownerOnly } from "./cases/owner.ts";
import { pairs } from "./cases/pairs.ts";
import { delivery, questions } from "./cases/questions.ts";
import { rows } from "./cases/rows.ts";
import { story } from "./cases/story.ts";
import { theWriter } from "./cases/writer.ts";

// The setup alone is ordered. Every case gets its own rows and runs even
// after another case failed. Committed rows go away with the instance.
describe("piece 20 — jobs, parts and the law", () => {
  const step = orderedSteps();
  let ready = false;
  let sysid = "";
  const test: Step = (name, timeout, body) => {
    it(name, { timeout }, async () => {
      if (!ready) throw new Error("the instance, chain and logins did not stand");
      await body();
    });
  };

  afterAll(async () => {
    await removeTheInstanceAndProveItGone(DESTROY_MS);
  }, DESTROY_MS + PROVED_GONE_MS);

  step("Fresh instance", MAKE_MS + DESTROY_MS, async () => {
    const result = await command("fresh", MAKE_MS + DESTROY_MS - 5_000);
    expect(result.lastLine, tail(result.output)).toMatch(/^INSTANCE_UP sysid=\d+ /);
    expect(result.code).toBe(0);
    sysid = /sysid=(\d+)/.exec(result.lastLine)?.[1] ?? "";
    expect(readInstances()).toHaveLength(1);
  });

  step("Real chain and four logins", 3 * COMMAND_MS, async () => {
    const chain = await chainCommand(["up"], COMMAND_MS);
    expect(chain.lines.at(-1), chain.stderr.slice(-1500)).toMatch(/^CHAIN_GREEN applied=(\d+) standing=\1 /);
    expect(chain.code).toBe(0);
    const result = await guarded(() => logins(COMMAND_MS));
    expect(result.lastLine, tailOf(result)).toMatch(/^LOGINS_SET logins=4 /);
    expect(result.code).toBe(0);
    ready = true;
  });

  signIn(test, () => sysid);
  completion(test);
  rows(test);
  fixedColumns(test);
  guard(test);
  pairs(test);
  questions(test);
  delivery(test);
  dependencies(test);
  atOnce(test);
  theWriter(test);
  ownerOnly(test, () => sysid);
  story(test);

  step("Instance down", DESTROY_MS, async () => {
    const result = await command("down", DESTROY_MS - 5_000);
    expect(result.lastLine, tail(result.output)).toBe("INSTANCE_DOWN");
    expect(result.code).toBe(0);
  });
});
