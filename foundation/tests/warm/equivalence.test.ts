// Piece 26b §§3–5. Only these three calls see the trial namespace. The cold
// start, installation, identity checks and removal are the ordinary bench's.
import { execFile } from "node:child_process";
import { closeSync, constants, fstatSync, ftruncateSync, lstatSync, openSync, readFileSync, writeSync } from "node:fs";
import { userInfo } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect } from "vitest";
import { acquireHostLock, instanceStatus, stateDirectory } from "@dxb-foundation/bench";
import { orderedSteps } from "../bench/fixtures/ordered-steps.ts";
import {
  askInsideTheContainer, benchVolumes, command, expectNothingStands, identityOn, plantTheDatabaseVolumeWithoutALabel,
  PROVED_GONE_MS, removeTheInstanceAndProveItGone, removeThePlantedDatabaseVolume, repositoryRoot, withConnection,
} from "../bench/fixtures/real-bench.ts";
import { accountsUnderHisAddress, boundOn, ceo } from "../bench/fixtures/the-ceo-step.ts";
import { chainCommand } from "../chain/fixtures/command.ts";
import { asked, claimsOf, hisSession, OS_SERVED, theAccounts, thePlatformIsRead, untilTheApiServesOs } from "../identity/fixtures/the-platform.ts";
import { THE_CEOS, thePrincipals } from "../principals/fixtures/the-principals.ts";
import { guarded, logins } from "../roles/fixtures/bench-command.ts";
import { everyLoginComesIn } from "../roles/fixtures/tcp-logins.ts";
import { COMMAND_MS, DESTROY_MS, LOOK_MS, MAKE_MS } from "../roles/fixtures/the-run.ts";
import { checkPlants, plant, sameState, sql, state } from "./equivalence-state.ts";

const directory = join(stateDirectory, "warm-trial");
const manifest = join(directory, "stack.json");
const absent = () => lstatSync(manifest, { throwIfNoEntry: false }) === undefined;
const removalMs = DESTROY_MS + PROVED_GONE_MS;
const makeMs = MAKE_MS + DESTROY_MS;
type Call = "golden" | "warm" | "forget";

function trial(call: Call): Promise<{ code: number; line: string }> {
  return new Promise((resolve, reject) => {
    const options = { cwd: repositoryRoot, timeout: makeMs, env: { PATH: process.env.PATH } };
    execFile(process.execPath, ["foundation/bench/src/cli.ts", call, "--trial"], options, (error, stdout, stderr) => {
      // Neither a killed child's Error nor any unverified output enters a report.
      if (error && typeof error.code !== "number") return reject(new Error(`${call} did not finish`));
      if (/eyJ[\w-]+\.|sb_secret_|SCRAM-SHA-256|"(?:Env|HostConfig|Config)"\s*:|(?:password|jwt_secret)=/i.test(stdout + stderr)) {
        return reject(new Error(`${call} printed private service data`));
      }
      resolve({ code: Number(error?.code ?? 0), line: stdout.trim() });
    });
  });
}

async function refused(call: Call): Promise<void> {
  const { code, line } = await trial(call);
  expect(code, `${call} must refuse`).toBeGreaterThan(0);
  expect(line.length > 0 && !/^(?:usage:|LOCK_REFUSED|INSTANCE_UP|GOLDEN_READY)/.test(line)).toBe(true);
}

async function volumes(): Promise<string[]> {
  return new Promise((resolve, reject) => {
    execFile("docker", ["volume", "ls", "--format", "{{.Name}}"], { timeout: LOOK_MS }, (error, stdout) => {
      if (error) reject(new Error("could not list the local volumes"));
      else resolve(stdout.split("\n").filter(Boolean).sort());
    });
  });
}

function checkDirectory(): void {
  const dir = lstatSync(directory);
  expect(dir.isDirectory() && dir.uid === userInfo().uid && (dir.mode & 0o777) === 0o700).toBe(true);
}

function privateManifest(): Buffer {
  checkDirectory();
  const file = lstatSync(manifest);
  expect(file.isFile() && file.nlink === 1 && file.uid === userInfo().uid && (file.mode & 0o777) === 0o600).toBe(true);
  return readFileSync(manifest);
}

// Add one legal JSON space. Parsing still succeeds, but these are no longer
// the bytes bound to the retained volume. Restore only our own open inode.
async function withAlteredManifest(original: Buffer, check: () => Promise<void>): Promise<void> {
  const fd = openSync(manifest, constants.O_RDWR | constants.O_NOFOLLOW);
  try {
    expect(fstatSync(fd).nlink).toBe(1);
    expect(readFileSync(fd).equals(original)).toBe(true);
    writeSync(fd, " ", original.length);
    try {
      await check();
    } finally {
      ftruncateSync(fd, original.length);
    }
  } finally {
    closeSync(fd);
  }
  expect(privateManifest().equals(original)).toBe(true);
}

async function standing(sysid: string): Promise<string> {
  const current = await instanceStatus();
  if (current.state !== "standing") throw new Error("the expected instance is not standing");
  const { record } = current;
  expect(record.sysid).toBe(sysid);
  expect(record.containers).toHaveLength(5);
  expect(record.containers.includes(record.dbContainer)).toBe(true);
  const identity = await withConnection("postgres", identityOn);
  expect(identity).toEqual({ sysid, dbname: record.dbname, dboid: record.dboid });
  expect(await askInsideTheContainer(record.dbContainer, "select system_identifier::text from pg_control_system()")).toBe(sysid);
  expect(await sql(record.dbContainer, "select current_setting('data_directory_mode') = '0750'")).toBe("t");
  return record.dbContainer;
}

async function install(sysid: string): Promise<void> {
  const up = await chainCommand(["up"], COMMAND_MS);
  expect(up.code).toBe(0);
  expect(/^CHAIN_GREEN applied=([1-9]\d*) standing=\1 /.test(up.lines.at(-1) ?? "")).toBe(true);
  const result = await guarded(() => logins(COMMAND_MS));
  expect(result.code).toBe(0);
  expect(result.lastLine === `LOGINS_SET logins=4 sysid=${sysid}`).toBe(true);
  await everyLoginComesIn();
}

async function boundTwice(sysid: string): Promise<void> {
  await thePlatformIsRead();
  expect((await untilTheApiServesOs(LOOK_MS)).said === OS_SERVED).toBe(true);
  let first: string | undefined;
  for (let attempt = 0; attempt < 2; attempt++) {
    const answer = await ceo();
    expect(answer.code).toBe(0);
    const id = boundOn(sysid).exec(answer.lastLine)?.[1];
    if (!id) throw new Error("ceo gave no binding on this instance");
    first ??= id;
    expect(id === first, "same binding").toBe(true);
    const accounts = await accountsUnderHisAddress();
    expect(accounts.length === 1 && accounts[0] === first).toBe(true);
    expect((await thePrincipals()).find(({ row }) => row.id === THE_CEOS)?.row.sign_in === first).toBe(true);
    const bearer = await hisSession();
    expect(claimsOf(bearer).sub === first).toBe(true);
    const door = await asked({ method: "POST", path: "/rest/v1/rpc/fn_is_ceo", bearer, body: {} });
    expect(door.status === 200 && door.body === true).toBe(true);
  }
}

const step = orderedSteps();
describe("piece 26b — a private, independently identified copy of the real cold stack", () => {
  let started = false;
  let prepared = false;
  let before: string[];
  let original: Buffer;
  let coldBefore: Map<string, string>;
  let coldAfter: Map<string, string>;
  const identities = new Set<string>();
  let sysid: string;
  let database: string;

  afterAll(async () => {
    if (!started) return;
    await removeTheInstanceAndProveItGone(DESTROY_MS);
    if (prepared && (await trial("forget")).code !== 0) throw new Error("the trial cache was not removed");
    if (!absent() || JSON.stringify(await volumes()) !== JSON.stringify(before)) throw new Error("trial resources remain or previous volumes changed");
  }, removalMs + makeMs + LOOK_MS);

  step("an empty bench and no earlier trial, then all three commands respect the host lock", makeMs + COMMAND_MS, async () => {
    await expectNothingStands();
    if (lstatSync(directory, { throwIfNoEntry: false })) checkDirectory();
    expect(absent(), "refuse to overwrite an existing trial").toBe(true);
    before = await volumes();
    started = true;
    const lock = acquireHostLock();
    try {
      for (const call of ["golden", "warm", "forget"] as const) {
        const answer = await trial(call);
        expect(answer.code === 2 && answer.line === "LOCK_REFUSED", call).toBe(true);
      }
    } finally {
      lock.release();
    }
  });

  step("missing cache refuses a copy, forget is safe and nothing is created", makeMs + COMMAND_MS, async () => {
    await refused("warm");
    expect((await trial("forget")).code).toBe(0);
    await expectNothingStands();
  });

  step("golden publishes five services privately and leaves only one new volume", makeMs + COMMAND_MS, async () => {
    const result = await trial("golden");
    prepared = result.code === 0;
    expect(prepared).toBe(true);
    const ready = /^GOLDEN_READY sysid=([1-9]\d*) containers=5 seconds=(\d+(?:\.\d+)?)$/.exec(result.line);
    if (!ready) throw new Error("no golden identifier, count and preparation time");
    identities.add(ready[1]);
    console.log(`golden seconds=${ready[2]}`);
    original = privateManifest();
    expect(original.length).toBeGreaterThan(0);
    await expectNothingStands();
    const retained = await volumes();
    expect(retained.filter(name => !before.includes(name)).length).toBe(1);
    expect(before.every(name => retained.includes(name))).toBe(true);
  });

  step("a second prepare and an altered manifest refuse use or deletion of the retained source", 3 * makeMs + COMMAND_MS, async () => {
    await refused("golden");
    await withAlteredManifest(original, async () => {
      await refused("warm");
      await refused("forget");
    });
    await expectNothingStands();
  });

  step("a volume already at the destination is refused and left for its owner", makeMs + COMMAND_MS, async () => {
    await expectNothingStands();
    await plantTheDatabaseVolumeWithoutALabel();
    try {
      await refused("warm");
      expect((await benchVolumes()).length).toBe(1);
    } finally {
      expect(await removeThePlantedDatabaseVolume()).toBe(true);
    }
    await expectNothingStands();
  });

  for (const name of ["cold", "first copy", "second copy"] as const) {
    step(`${name} has a new identity on both paths, no account and no leak before installation`, makeMs + 4 * COMMAND_MS, async () => {
      const result = name === "cold" ? await command("fresh", makeMs) : await trial("warm");
      expect(result.code).toBe(0);
      const made = /^INSTANCE_UP sysid=([1-9]\d*) db=127\.0\.0\.1:54522 seconds=(\d+(?:\.\d+)?)$/.exec("line" in result ? result.line : result.lastLine);
      if (!made) throw new Error("the instance did not report its identifier, loopback address and time");
      console.log(`${name} seconds=${made[2]}`);
      sysid = made[1];
      expect(identities.has(sysid)).toBe(false);
      identities.add(sysid);
      database = await standing(sysid);
      expect(privateManifest().equals(original)).toBe(true);
      expect((await theAccounts()).length).toBe(0);
      await checkPlants(database, false);
      const observed = await state(database, false);
      if (name === "cold") coldBefore = observed;
      else sameState(coldBefore, observed);
    });

    step(`${name} runs the chain and all four logins, matching inventory, snapshot, rows, access and platform`, 5 * COMMAND_MS, async () => {
      await install(sysid);
      const observed = await state(database, true);
      if (name === "cold") coldAfter = observed;
      else sameState(coldAfter, observed);
    });

    if (name === "cold") {
      step("a live destination survives refused forget and invalid source replacement", 2 * makeMs + COMMAND_MS, async () => {
        await refused("forget");
        await withAlteredManifest(original, () => refused("warm"));
        expect(await standing(sysid) === database).toBe(true);
        await removeTheInstanceAndProveItGone(DESTROY_MS);
      });
    }
    if (name === "first copy") {
      step("ceo twice binds the same real account and both password sessions pass the HTTP door", 5 * COMMAND_MS, async () => {
        await boundTwice(sysid);
      });
      step("detect a table and row, role, server, database and role settings and a platform row before replacement", 3 * COMMAND_MS, async () => {
        await plant(database);
        await checkPlants(database, true);
      });
    }
  }

  step("four distinct clusters, down proved, source forgotten twice and prior volumes unchanged", removalMs + 2 * makeMs + COMMAND_MS, async () => {
    expect(identities.size).toBe(4);
    await removeTheInstanceAndProveItGone(DESTROY_MS);
    expect(privateManifest().equals(original)).toBe(true);
    for (let attempt = 0; attempt < 2; attempt++) {
      expect((await trial("forget")).code).toBe(0);
      expect(absent()).toBe(true);
      expect(JSON.stringify(await volumes()) === JSON.stringify(before)).toBe(true);
    }
    prepared = false;
    await expectNothingStands();
  });
});
