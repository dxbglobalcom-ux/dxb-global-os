import { randomBytes } from "node:crypto";
import type { Client, Notification } from "pg";
import { expect } from "vitest";
import { loginConnectionString } from "@dxb-foundation/bench";
import { chainCommand } from "../../chain/fixtures/command.ts";
import { columnOf, valueOf } from "../../chain/fixtures/looking.ts";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { asLogin, sqlstateOf } from "../../roles/fixtures/tcp-logins.ts";
import { COMMAND_MS, LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { asTheInstaller, linesOf } from "../../snapshot/fixtures/changes.ts";
import { EXPECTED_REAL } from "../../snapshot/fixtures/the-chains.ts";
import { expectEqual, expectRedBy } from "../../snapshot/fixtures/the-check.ts";
import { THE_DEFINERS_BODY } from "../fixtures/attempts-fixtures.ts";
import { answersTo } from "../fixtures/attempts-forms.ts";
import { type Outside, asOutside } from "../fixtures/attempts-outside.ts";

// Piece 7's SPEC §6.C.9 (§3 fact 10): what no privilege separates, each pinned so that a change is seen — the
// catalogue's visibility, NOTIFY, the chain's advisory lock, signals, a login's own setting — and the setting the
// platform gives every role, the new logins among them.

const ANON: Outside = { login: "authenticator", as: "anon" };
const asTheEngine = <T>(work: (engine: Client) => Promise<T>): Promise<T> => asLogin(loginConnectionString("os_engine"), work);
const backendOf = (client: Client): Promise<unknown> => valueOf(client, "select pg_catalog.pg_backend_pid()");

// The chain's one advisory key — the eight bytes of "os_chain" read as one number — spelled as the measurement held it.
const THE_CHAINS_LOCK = "8030867441089341806";

const DELIVERY_MS = 10_000;

/**
 * A NOTIFY of `sender` on `channel`, awaited at `listener` as the driver's own event: the case goes on the moment the
 * server delivers it and fails when none came in time — no sleep stands in for the delivery. The payload is the
 * case's own, so no other notification can pass for it. Answers whose backend the server says it came from.
 */
async function deliveredFrom(sender: Client, listener: Client, channel: string): Promise<string> {
  const payload = `sep ${randomBytes(8).toString("hex")}`;
  await listener.query(`listen ${channel}`);
  const arrival = new Promise<Notification>((resolve, reject) => {
    const tooLate = setTimeout(() => reject(new Error(`no notification on ${channel} within ${DELIVERY_MS} ms`)), DELIVERY_MS);
    listener.on("notification", (message) => {
      if (message.channel !== channel || message.payload !== payload) return;
      clearTimeout(tooLate);
      resolve(message);
    });
  });
  // Awaited below; a failure of the NOTIFY itself must not leave this one unhandled.
  arrival.catch(() => undefined);
  const sendersBackend = await backendOf(sender);
  await sender.query(`notify ${channel}, '${payload}'`);
  const { processId } = await arrival;
  await listener.query(`unlisten ${channel}`);
  return processId === sendersBackend ? "the sender's backend" : `backend ${processId}, not the sender's ${String(sendersBackend)}`;
}

/** `chain up` on the real chain: its exit code and its verdict. */
async function chainUp(): Promise<string> {
  const said = await chainCommand(["up"], COMMAND_MS);
  return `exit=${said.code} ${said.lines.at(-1) ?? said.stderr.slice(-500)}`;
}

export function theCatalogueShowsTheNewSide(step: Step): void {
  step("C.9 the catalogue is separated by no privilege: anon, who is refused the schema os, reads the fixture table's column names and the definer function's body from it", LOOK_MS, async () => {
    await asOutside(ANON, async (anon) => {
      expect(await sqlstateOf(anon, "select from os.sep_rows limit 0")).toBe("42501");
      const columns = await columnOf(
        anon,
        `select a.attname::text from pg_catalog.pg_attribute a join pg_catalog.pg_class c on c.oid = a.attrelid join pg_catalog.pg_namespace n on n.oid = c.relnamespace
          where n.nspname = 'os' and c.relname = 'sep_rows' and a.attnum > 0 order by a.attnum`,
      );
      expect(columns).toEqual(["id", "note"]);
      const bodies = await columnOf(anon, "select p.prosrc from pg_catalog.pg_proc p join pg_catalog.pg_namespace n on n.oid = p.pronamespace where n.nspname = 'os' and p.proname = 'sep_as_owner'");
      expect(bodies).toEqual([THE_DEFINERS_BODY]);
    });
  });
}

// Only this boolean ever leaves the server: the setting's value is never selected, and so can stand in no message.
const HOLDS_THE_SIGNING_SETTING = "select current_setting('app.settings.jwt_secret', true) is not null and length(current_setting('app.settings.jwt_secret', true)) > 0";

export function withoutAPrivilege(step: Step): void {
  step("C.9 OPEN on this bench — stage 5 measures the company's: the platform hands its signing setting to every role, the new logins among them — os_engine's session holds a non-empty app.settings.jwt_secret", LOOK_MS, async () => {
    expect(await asTheEngine((engine) => valueOf(engine, HOLDS_THE_SIGNING_SETTING))).toBe(true);
  });

  step("C.9 NOTIFY: anon's on os_wake is delivered to os_engine listening, and os_engine's on sep_heard_outside to anon listening — each from the sender's own backend", LOOK_MS + 2 * DELIVERY_MS, async () => {
    await asTheEngine((engine) =>
      asOutside(ANON, async (anon) => {
        expect(await deliveredFrom(anon, engine, "os_wake")).toBe("the sender's backend");
        expect(await deliveredFrom(engine, anon, "sep_heard_outside")).toBe("the sender's backend");
      }),
    );
  });

  step("C.9 the chain's advisory lock: held by anon, chain up answers CHAIN_REFUSED busy, exit 2; released, it is green and applies nothing", LOOK_MS + 2 * COMMAND_MS, async () => {
    await asOutside(ANON, async (anon) => {
      expect(await valueOf(anon, "select pg_catalog.pg_try_advisory_lock($1::bigint)", [THE_CHAINS_LOCK])).toBe(true);
      expect(await chainUp()).toBe("exit=2 CHAIN_REFUSED busy");
      expect(await valueOf(anon, "select pg_catalog.pg_advisory_unlock($1::bigint)", [THE_CHAINS_LOCK])).toBe(true);
    });
    expect(await chainUp()).toMatch(/^exit=0 CHAIN_GREEN applied=0 standing=\d+ /);
  });

  step("C.9 signals: pg_cancel_backend and pg_terminate_backend are refused (42501) from anon to os_engine and from os_engine to anon; the installer's on os_engine each answer true, and the session is ended", LOOK_MS, async () => {
    await asTheEngine((engine) =>
      asOutside(ANON, async (anon) => {
        const [enginesBackend, anonsBackend] = [Number(await backendOf(engine)), Number(await backendOf(anon))];
        const signalling = (backend: number): string[] => [`select pg_catalog.pg_cancel_backend(${backend})`, `select pg_catalog.pg_terminate_backend(${backend})`];
        const refused = ["42501 permission denied to cancel query", "42501 permission denied to terminate process"];
        expect(await answersTo(anon, signalling(enginesBackend))).toEqual(refused);
        expect(await answersTo(engine, signalling(anonsBackend))).toEqual(refused);
        await onTheInstance(async (installer) => {
          expect(await valueOf(installer, "select pg_catalog.pg_cancel_backend($1)", [enginesBackend])).toBe(true);
          // With a wait, the answer is true only once the backend is gone: no later look can find it still ending.
          expect(await valueOf(installer, "select pg_catalog.pg_terminate_backend($1, 5000)", [enginesBackend])).toBe(true);
          expect(await valueOf(installer, "select count(*)::int from pg_catalog.pg_stat_activity where pid = $1", [enginesBackend])).toBe(0);
        });
      }),
    );
  });

  step("C.9 a login's own setting: alter role os_engine set statement_timeout by os_engine itself is accepted; snapshot --check on the real text is red by that line; after the installer's reset it is equal", 4 * COMMAND_MS, async () => {
    await expectEqual(EXPECTED_REAL, linesOf(EXPECTED_REAL));
    expect(await asTheEngine((engine) => sqlstateOf(engine, "alter role os_engine set statement_timeout = '1h'"))).toBe("allowed");
    try {
      await expectRedBy(EXPECTED_REAL, { actualOnly: ["role-setting os_engine in * statement_timeout=1h"] });
    } finally {
      await asTheInstaller("alter role os_engine reset statement_timeout");
    }
    await expectEqual(EXPECTED_REAL, linesOf(EXPECTED_REAL));
  });
}
