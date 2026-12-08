import { readFileSync, writeFileSync } from "node:fs";
import { expect } from "vitest";
import { acquireHostLock, defaultStatePath, instanceStatus } from "@dxb-foundation/bench";
import { valueOf } from "../../chain/fixtures/looking.ts";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { PLANTINGS } from "../../bench/fixtures/the-callers-shell.ts";
import { withTheInstallersSetting } from "../../roles/fixtures/catalogue.ts";
import { linesHolding, openTheLogsWindow, theLogsWindow } from "../../roles/fixtures/server-log.ts";
import { PASSWORD_REFUSED, expectTheInstallerComesIn, howRefused } from "../../roles/fixtures/tcp-logins.ts";
import { reachOf } from "../../separation/fixtures/attempts-cells.ts";
import { asTheAuditor, auditorFileNow, expectTheAuditorComesIn, theAuditorsAddress, theFilesPassword } from "../fixtures/the-auditor.ts";
import { type Said, auditorCall, auditorSet, callSaying, expectNothingSecretIn, secretsNow, tailOf } from "../fixtures/the-call.ts";
import { AUDITOR, THE_THREE } from "../fixtures/the-lists.ts";
import { COMMAND_MS, LOOK_MS, type Step, type TheRun } from "../fixtures/the-module.ts";

// SPEC §7.1 and §7.4 item 1: the call — its answer, what it leaves, run again, and its refusals as every call's.

/** What a call that must change nothing must leave as it found: the file, the role's row, and every ACL entry naming it in the three schemas. */
export async function whatTheCallLeaves(): Promise<{ file: ReturnType<typeof auditorFileNow>; oid: unknown; reach: Awaited<ReturnType<typeof reachOf>> }> {
  const oid = await onTheInstance((installer) => valueOf(installer, "select oid::text from pg_catalog.pg_roles where rolname = $1", [AUDITOR]));
  return { file: auditorFileNow(), oid, reach: await reachOf([AUDITOR], THE_THREE) };
}

export function theCall(setUp: Step, run: TheRun): void {
  setUp("§7.1 the call: auditor → AUDITOR_SET role=dxb_bench_auditor sysid=<the instance's>, exit 0, nothing secret said; with the installer's statements logged (log_min_duration_statement = 0, role-level, put back) no line of the server's log around it holds the file's password — never sent in a statement (§7.3); the auditor comes in over TCP with its own address, through the one rule, and is itself", COMMAND_MS + 2 * LOOK_MS, async () => {
    await withTheInstallersSetting(run.installer, "log_min_duration_statement", "0", async () => {
      const window = await openTheLogsWindow();
      await callSaying(auditorSet(run.sysid), 0, COMMAND_MS);
      const lines = await theLogsWindow(window);
      expect(linesHolding(lines, [theFilesPassword()]), "lines of the server's log holding the file's password").toBe(0);
    });
    await expectTheAuditorComesIn();
  });
}

export function theCallAgain(aCase: Step, run: TheRun): void {
  aCase("§7.4 item 1 the address: the export answers postgresql://127.0.0.1:54522/postgres, the user dxb_bench_auditor, the file's password, and nothing beside", LOOK_MS, async () => {
    const address = new URL(theAuditorsAddress());
    // Spelled, not computed: the bench's local address, read once (decision 1 [choice]: it logs in over the bench's local address only).
    expect(`${address.protocol}//${address.host}${address.pathname} ${decodeURIComponent(address.username)}`).toBe(`postgresql://127.0.0.1:54522/postgres ${AUDITOR}`);
    expect(decodeURIComponent(address.password) === theFilesPassword(), "the address's password is the file's").toBe(true);
    expect(`${address.search}${address.hash}`).toBe("");
  });

  aCase("§7.4 item 1 again: auditor → the same line, exit 0; the file's bytes, inode and time unchanged; one role of its name, the same row; every ACL entry naming it as it was; it still comes in", COMMAND_MS + LOOK_MS, async () => {
    const before = await whatTheCallLeaves();
    await callSaying(auditorSet(run.sysid), 0, COMMAND_MS);
    expect(await whatTheCallLeaves()).toEqual(before);
    expect(await onTheInstance((installer) => valueOf(installer, "select count(*)::int from pg_catalog.pg_roles where rolname = $1", [AUDITOR]))).toBe(1);
    await expectTheAuditorComesIn();
  });

  aCase("§7.1 again brings the login up: the auditor takes its own password away — PUBLIC lets any login (item 5) — and is then refused (28P01) while the installer comes in; auditor → AUDITOR_SET; it comes in with the file's password again, the file unchanged", 2 * COMMAND_MS, async () => {
    const file = auditorFileNow();
    await asTheAuditor((client) => client.query("alter role current_user password null"));
    await expectTheInstallerComesIn();
    expect(await howRefused(theAuditorsAddress())).toBe(PASSWORD_REFUSED);
    await callSaying(auditorSet(run.sysid), 0, COMMAND_MS);
    expect(auditorFileNow()).toEqual(file);
    await expectTheAuditorComesIn();
  });

  aCase("§7.1 LOCK_REFUSED as every call: the host lock held by another → auditor says LOCK_REFUSED, exit 2; the file, the role and its grants as they stood", COMMAND_MS + LOOK_MS, async () => {
    const before = await whatTheCallLeaves();
    const lock = acquireHostLock();
    try {
      await callSaying("LOCK_REFUSED", 2, COMMAND_MS);
    } finally {
      lock.release();
    }
    expect(await whatTheCallLeaves()).toEqual(before);
  });

  aCase("§7.1 the target's refusal as every call: the list's record naming another cluster — the instance still standing by it — → auditor says TARGET_REFUSED reason=not-listed, exit 4, nothing secret said; the file, the role and its grants as they stood; the list put back byte for byte", COMMAND_MS + LOOK_MS, async () => {
    const before = await whatTheCallLeaves();
    // Read while the list stands: with it changed, the guard refuses the test's own sessions too.
    const secrets = await secretsNow();
    const list = defaultStatePath();
    const bytes = readFileSync(list);
    let said: Said | undefined;
    try {
      const parsed = JSON.parse(bytes.toString("utf8")) as { instances: { sysid: string }[] };
      const [record] = parsed.instances;
      expect(record?.sysid).toBe(run.sysid);
      if (record !== undefined) record.sysid = `${BigInt(run.sysid) + 1n}`;
      writeFileSync(list, `${JSON.stringify(parsed, null, 2)}\n`);
      expect((await instanceStatus()).state).toBe("standing");
      said = await auditorCall(COMMAND_MS);
    } finally {
      writeFileSync(list, bytes);
    }
    expect(readFileSync(list).equals(bytes)).toBe(true);
    expectNothingSecretIn(said, secrets, await secretsNow());
    expect(said.lastLine, tailOf(said)).toBe("TARGET_REFUSED reason=not-listed");
    expect(said.code).toBe(4);
    expect(await whatTheCallLeaves()).toEqual(before);
  });

  for (const [what, planted] of PLANTINGS) {
    aCase(`§7.3 the call's connections are made through the one rule — ${what} planted in its environment → AUDITOR_SET, the same; the file unchanged; it still comes in`, COMMAND_MS + LOOK_MS, async () => {
      const file = auditorFileNow();
      await callSaying(auditorSet(run.sysid), 0, COMMAND_MS, { alsoSet: planted });
      expect(auditorFileNow()).toEqual(file);
      await expectTheAuditorComesIn();
    });
  }
}

export function afterDown(aCase: Step): void {
  aCase("§7.1 no instance, after down: auditor → AUDITOR_REFUSED no-instance, exit 6, nothing secret said; the file stands as it stood", COMMAND_MS, async () => {
    const before = auditorFileNow();
    await callSaying("AUDITOR_REFUSED no-instance", 6, COMMAND_MS);
    expect(auditorFileNow()).toEqual(before);
  });
}
