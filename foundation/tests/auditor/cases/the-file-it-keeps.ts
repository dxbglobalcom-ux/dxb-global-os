import { chmodSync, lstatSync, mkdtempSync, readFileSync, readlinkSync, rmSync, symlinkSync, unlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { expect } from "vitest";
import { THE_FOUR, withTheInstallersSetting } from "../../roles/fixtures/catalogue.ts";
import { linesHolding, openTheLogsWindow, theLogsWindow } from "../../roles/fixtures/server-log.ts";
import { PASSWORD_REFUSED, expectTheInstallerComesIn, howRefused } from "../../roles/fixtures/tcp-logins.ts";
import { passwordsIfReadable, standingAt } from "../../roles/fixtures/the-logins-file.ts";
import {
  AS_THE_CALL_WRITES_IT, MINTED_FORM, auditorFileNow, auditorFilePath, expectTheAuditorComesIn, howTheAuditorFileStands, readTheAuditorFile, rewriteTheAuditorFile, theFilesPassword,
} from "../fixtures/the-auditor.ts";
import { auditorSet, callSaying } from "../fixtures/the-call.ts";
import { AUDITOR } from "../fixtures/the-lists.ts";
import { COMMAND_MS, LOOK_MS, type Step, type TheRun } from "../fixtures/the-module.ts";

// SPEC §7.4 item 7 and §7.3: the secret — the file's place, mode, owner and shape; nothing the call wrote holds the
// password (every call of the module is guarded: fixtures/the-call.ts); a file that names another cluster is replaced
// and its password no longer comes in; and, by the same rules as the logins' file, a file the call could not have
// written does not stand — it is replaced, never followed, and every password that lay in it is refused afterwards.

/** What a case did to the file, and how it is put back when the call did not replace it. */
type Changed = { putBack: () => void };

/** The inode at the file's path, a link not followed: another after a call means a file written whole beside and renamed over it, not one written in place. */
const inodeAtThePath = (): number => lstatSync(auditorFilePath()).ino;

/** The file changed into one the call could not have written (`change`); the call replaces it — a new file, 600 again, a new password of the minted form; the old refused, the new comes in. */
async function notKept(run: TheRun, change: () => Changed): Promise<void> {
  const before = theFilesPassword();
  const { putBack } = change();
  try {
    const changed = inodeAtThePath();
    await callSaying(auditorSet(run.sysid), 0, COMMAND_MS);
    expect(howTheAuditorFileStands()).toBe(AS_THE_CALL_WRITES_IT);
    expect(inodeAtThePath() !== changed, "the file at the path is a new one, renamed over it").toBe(true);
    const minted = theFilesPassword();
    expect([MINTED_FORM.test(minted), minted !== before]).toEqual([true, true]);
    await expectTheInstallerComesIn();
    expect(await howRefused({ user: AUDITOR, password: before })).toBe(PASSWORD_REFUSED);
    await expectTheAuditorComesIn();
  } finally {
    putBack();
  }
}

/** The file rewritten by `change`; put back to its bytes when what stands is still what the case wrote. */
function rewritten(change: (file: Record<string, unknown>) => Record<string, unknown>): Changed {
  const bytes = readFileSync(auditorFilePath());
  rewriteTheAuditorFile(change);
  const written = auditorFileNow();
  return {
    putBack: () => {
      if (JSON.stringify(auditorFileNow()) === JSON.stringify(written)) writeFileSync(auditorFilePath(), bytes);
    },
  };
}

export function theSecret(aCase: Step, run: TheRun): void {
  aCase("§7.4 item 7 the file: auditor.json in the bench's state directory (mode 700) — a regular file, mode 600, this user's; exactly sysid, role and password; this instance's, dxb_bench_auditor's, a password of the minted form (43 characters) that none of the four logins holds", LOOK_MS, async () => {
    expect(howTheAuditorFileStands()).toBe(AS_THE_CALL_WRITES_IT);
    expect((lstatSync(dirname(auditorFilePath())).mode & 0o777).toString(8)).toBe("700");
    const held = readTheAuditorFile();
    expect(Object.keys(held).sort()).toEqual(["password", "role", "sysid"]);
    expect([held["sysid"], held["role"]]).toEqual([run.sysid, AUDITOR]);
    const password = theFilesPassword();
    expect(MINTED_FORM.test(password), "the password is of the minted form").toBe(true);
    expect(passwordsIfReadable(THE_FOUR).length).toBe(4);
    expect(passwordsIfReadable(THE_FOUR).includes(password), "a password of the four's").toBe(false);
  });

  aCase("§7.4 item 7 a file that names another cluster is replaced on the next call: AUDITOR_SET; a new file — written beside and renamed over it — names this instance again, mode 600, a new password of the minted form; the old password is refused (28P01), the new comes in; with the installer's statements logged, no line of the server's log around the call holds either", 2 * COMMAND_MS + LOOK_MS, async () => {
    const old = theFilesPassword();
    rewriteTheAuditorFile((file) => ({ ...file, sysid: `${BigInt(run.sysid) + 1n}` }));
    const changed = inodeAtThePath();
    const lines = await withTheInstallersSetting(run.installer, "log_min_duration_statement", "0", async () => {
      const window = await openTheLogsWindow();
      await callSaying(auditorSet(run.sysid), 0, COMMAND_MS);
      return theLogsWindow(window);
    });
    expect(readTheAuditorFile()["sysid"]).toBe(run.sysid);
    expect(howTheAuditorFileStands()).toBe(AS_THE_CALL_WRITES_IT);
    expect(inodeAtThePath() !== changed, "the file at the path is a new one, written whole beside and renamed over it").toBe(true);
    const minted = theFilesPassword();
    expect([MINTED_FORM.test(minted), minted !== old]).toEqual([true, true]);
    await expectTheInstallerComesIn();
    expect(await howRefused({ user: AUDITOR, password: old })).toBe(PASSWORD_REFUSED);
    await expectTheAuditorComesIn();
    expect(linesHolding(lines, [old, minted]), "lines of the server's log holding a password").toBe(0);
  });

  aCase("§7.3 read only when mode 600: the file made mode 644 → auditor replaces it: AUDITOR_SET, 600 again with a new password; the old refused, the new comes in", COMMAND_MS + LOOK_MS, async () => {
    await notKept(run, () => {
      const { ino } = lstatSync(auditorFilePath());
      chmodSync(auditorFilePath(), 0o644);
      return {
        putBack: () => {
          if (lstatSync(auditorFilePath()).ino === ino) chmodSync(auditorFilePath(), 0o600);
        },
      };
    });
  });

  aCase("§7.3 read only when regular: a symbolic link in the file's place, to a well-formed file of mode 600 → auditor replaces it — a regular file of mode 600 in its place with a new password, the link's target untouched; the old refused, the new comes in", COMMAND_MS + LOOK_MS, async () => {
    const directory = mkdtempSync(join(tmpdir(), "dxb-foundation-auditor-link-"));
    const target = join(directory, "auditor.json");
    try {
      let targetBefore: ReturnType<typeof standingAt> = "absent";
      await notKept(run, () => {
        const bytes = readFileSync(auditorFilePath());
        writeFileSync(target, bytes, { mode: 0o600 });
        chmodSync(target, 0o600);
        targetBefore = standingAt(target);
        unlinkSync(auditorFilePath());
        symlinkSync(target, auditorFilePath());
        return {
          putBack: () => {
            const stands = lstatSync(auditorFilePath(), { throwIfNoEntry: false });
            if (stands?.isSymbolicLink() && readlinkSync(auditorFilePath()) === target) {
              unlinkSync(auditorFilePath());
              writeFileSync(auditorFilePath(), bytes, { mode: 0o600 });
            }
          },
        };
      });
      expect(standingAt(target)).toEqual(targetBefore);
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });

  aCase("§7.3 a file of { sysid, role, password } and no other: one that names another role (os_reader) → auditor replaces it with a new password; the old refused, the new comes in", COMMAND_MS + LOOK_MS, async () => {
    await notKept(run, () => rewritten((file) => ({ ...file, role: "os_reader" })));
  });

  aCase("§7.3 a password minted by the call (43 characters of its alphabet): one of another form — 43 characters, %41 among them → auditor replaces it with a new password; the old refused, the new comes in", COMMAND_MS + LOOK_MS, async () => {
    const anotherForm = `a%41${theFilesPassword().slice(0, 39)}`;
    expect([anotherForm.length, MINTED_FORM.test(anotherForm)]).toEqual([43, false]);
    await notKept(run, () => rewritten((file) => ({ ...file, password: anotherForm })));
  });
}
