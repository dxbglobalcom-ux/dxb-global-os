import { spawn, type ChildProcess } from "node:child_process";
import { chmodSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { LockRefused, acquireHostLock } from "@dxb-foundation/bench";

// Piece 14's SPEC §6.2 item 4 (Sol A5): every Docker call of the bench that makes or removes — the network's making,
// and the removal of a container, a volume and a network — is handed the host lock's open file, as `supabase start` is
// since piece 1's audit (instance-unfinished.test.ts proves it of the start, on a real make killed outright). So a
// parent killed outright does not free the lock while its call is in flight. A stand-in for docker — written here, first
// on the PATH of the parent the case starts (fixtures/a-change-under-the-host-lock.ts) — says that it started and with
// what, sleeps, and says that it ended. The lock is the machine's one host lock: these cases are run as every case of
// this directory is, when no other command of the bench runs.

const PARENT = fileURLToPath(new URL("./fixtures/a-change-under-the-host-lock.ts", import.meta.url));

/** How long the stand-in sleeps: each case asks for the lock well inside it. */
const SLEEP_SECONDS = 4;

const STAND_IN = `#!/bin/sh
# A stand-in for docker (piece 14's SPEC §6.2 item 4): it says that it started and with what, sleeps, and says that it ended.
here=$(dirname "$0")
printf '%s\\n' "$*" > "$here/started"
sleep ${SLEEP_SECONDS}
printf 'ended\\n' > "$here/ended"
`;

/** Each call of the bench that makes or removes, and what the stand-in must be handed for it — written out. */
const CHANGES: [string, string][] = [
  [
    "network-create",
    "network create --label com.supabase.cli.project=DxB_Foundation --opt com.docker.network.bridge.host_binding_ipv4=127.0.0.1 dxb_foundation_bench",
  ],
  ["container-rm", "rm --force -- stand-in-container"],
  ["volume-rm", "volume rm -- stand-in-volume"],
  ["network-rm", "network rm -- stand-in-network"],
];

let directory: string;
const parents: ChildProcess[] = [];

beforeEach(() => {
  directory = mkdtempSync(join(tmpdir(), "dxb-foundation-stand-in-"));
  writeFileSync(join(directory, "docker"), STAND_IN);
  chmodSync(join(directory, "docker"), 0o755);
  // The host lock is free when a case begins: a refusal later in it is the stand-in's.
  acquireHostLock().release();
});

afterEach(() => {
  for (const parent of parents.splice(0)) parent.kill("SIGKILL");
  // A stand-in that outlived its case still holds the host lock: the case ends when it has let go.
  acquireHostLock({ waitSeconds: SLEEP_SECONDS + 6 }).release();
  rmSync(directory, { recursive: true, force: true });
});

type Parent = { child: ChildProcess; said: () => string; ended: Promise<void> };

/** The parent, started with the stand-in first on its PATH: it takes the host lock and makes the call. */
function startTheParent(call: string, ...how: string[]): Parent {
  const child = spawn(process.execPath, [PARENT, call, ...how], {
    env: { PATH: `${directory}:${process.env.PATH ?? ""}`, HOME: process.env.HOME },
    stdio: ["ignore", "pipe", "pipe"],
  });
  parents.push(child);
  let said = "";
  child.stdout?.on("data", (chunk) => (said += String(chunk)));
  child.stderr?.on("data", (chunk) => (said += String(chunk)));
  const ended = new Promise<void>((resolve) => child.on("exit", () => resolve()));
  return { child, said: () => said, ended };
}

/** Resolves once the stand-in has said that it started; rejects when the parent ends first, or nothing starts within 10 s. */
async function theStandInStarted(parent: Parent): Promise<void> {
  const deadline = Date.now() + 10_000;
  while (!existsSync(join(directory, "started"))) {
    if (parent.child.exitCode !== null || parent.child.signalCode !== null) throw new Error(`the parent ended before the stand-in started: ${parent.said()}`);
    if (Date.now() > deadline) throw new Error(`the stand-in did not start within 10 s: ${parent.said()}`);
    await new Promise((resolve) => setTimeout(resolve, 25));
  }
}

const lastLineOf = (said: string): string | undefined => said.trim().split("\n").at(-1);
const theStandInEnded = (): boolean => existsSync(join(directory, "ended"));

/** A second taker asks for the host lock at once: true when it is refused. Given it, it lets it go again at once. */
function aSecondTakerIsRefused(): boolean {
  try {
    acquireHostLock().release();
    return false;
  } catch (refusal) {
    if (refusal instanceof LockRefused) return true;
    throw refusal;
  }
}

describe("piece 14 — every Docker call of the bench that makes or removes keeps the host lock while it runs (SPEC §6.2 item 4)", { timeout: 30_000 }, () => {
  it.each(CHANGES)(
    "%s: its parent killed with SIGKILL while the call runs — a second taker is refused the host lock until the stand-in ends, and is given it then; the stand-in was handed `%s`",
    async (call, handed) => {
      const parent = startTheParent(call);
      await theStandInStarted(parent);
      expect(parent.said()).toContain("HOLDING");
      parent.child.kill("SIGKILL");
      await parent.ended;
      expect(theStandInEnded(), "the stand-in had ended before the second taker asked").toBe(false);
      expect(aSecondTakerIsRefused(), "a second taker was given the host lock while the stand-in ran").toBe(true);
      const lock = acquireHostLock({ waitSeconds: SLEEP_SECONDS + 6 });
      try {
        expect(theStandInEnded(), "the lock was given before the stand-in ended").toBe(true);
      } finally {
        lock.release();
      }
      expect(readFileSync(join(directory, "started"), "utf8")).toBe(`${handed}\n`);
    },
  );

  it("a removal is never cut short: its parent told to stop by SIGTERM, as the command is, while a container's removal runs — the stand-in runs to its end, and the call ends well", async () => {
    const parent = startTheParent("container-rm", "stop-on-sigterm");
    await theStandInStarted(parent);
    parent.child.kill("SIGTERM");
    await parent.ended;
    expect(lastLineOf(parent.said())).toBe("CALL_ENDED");
    expect(theStandInEnded()).toBe(true);
  });

  it("the network's making is stopped with the command, as the start is: its parent told to stop by SIGTERM while it runs — the stand-in is stopped and never ends by itself, and the call fails saying so", async () => {
    const parent = startTheParent("network-create", "stop-on-sigterm");
    await theStandInStarted(parent);
    parent.child.kill("SIGTERM");
    await parent.ended;
    expect(lastLineOf(parent.said())).toBe(
      "CALL_FAILED Error: docker network create --label com.supabase.cli.project=DxB_Foundation --opt com.docker.network.bridge.host_binding_ipv4=127.0.0.1 dxb_foundation_bench was stopped: the command was told to stop by SIGTERM:",
    );
    // Past the stand-in's own sleep: stopped, it never says that it ended.
    await new Promise((resolve) => setTimeout(resolve, (SLEEP_SECONDS + 1) * 1_000));
    expect(theStandInEnded()).toBe(false);
  });
});
