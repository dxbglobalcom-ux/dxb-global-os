import { afterAll, expect, it } from "vitest";
import { readInstances } from "@dxb-foundation/bench";
import { orderedSteps } from "../../bench/fixtures/ordered-steps.ts";
import { PROVED_GONE_MS, command, removeTheInstanceAndProveItGone, tail } from "../../bench/fixtures/real-bench.ts";
import { instanceAt } from "../../tells/fixtures/before-memory.ts";
import { chainCommand } from "../../chain/fixtures/command.ts";
import { guarded, logins, tailOf } from "../../roles/fixtures/bench-command.ts";
import { COMMAND_MS, DESTROY_MS, MAKE_MS, type Step } from "../../roles/fixtures/the-run.ts";

export function instance(cases: (test: Step, sysid: () => string) => void) {
  const step = orderedSteps();
  let sysid = "";
  let ready = false;
  afterAll(() => removeTheInstanceAndProveItGone(DESTROY_MS), DESTROY_MS + PROVED_GONE_MS);
  step("Fresh instance", MAKE_MS + DESTROY_MS, async () => {
    const fresh = await command("fresh", MAKE_MS + DESTROY_MS - 5_000);
    expect(fresh.lastLine, tail(fresh.output)).toMatch(/^INSTANCE_UP sysid=\d+ /);
    expect(fresh.code).toBe(0);
    sysid = /sysid=(\d+)/.exec(fresh.lastLine)?.[1] ?? "";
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
  cases((name, timeout, body) => {
    it(name, { timeout }, async () => {
      if (!ready) throw new Error("the instance, chain and logins did not stand");
      await body();
    });
  }, () => sysid);
  step("Instance down", DESTROY_MS, async () => {
    const down = await command("down", DESTROY_MS - 5_000);
    expect(down.lastLine, tail(down.output)).toBe("INSTANCE_DOWN");
    expect(down.code).toBe(0);
  });
}

// Keep the earlier success paths on the last chain that admitted them.
// Cases under this fixture must not install any current doors.
export function instanceAt22(cases: Parameters<typeof instance>[0]) {
  const step = instanceAt(22);
  cases(step, () => readInstances()[0].sysid);
  step("Instance down", DESTROY_MS, async () => {
    const down = await command("down", DESTROY_MS - 5_000);
    expect(down.lastLine, tail(down.output)).toBe("INSTANCE_DOWN");
    expect(down.code).toBe(0);
  });
}
