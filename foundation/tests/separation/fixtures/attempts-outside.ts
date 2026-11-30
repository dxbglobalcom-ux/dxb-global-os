// The identities outside the new side as they really come in (piece 7's SPEC §6.C.7–9): a login of the platform's API
// or of the rest of the platform over TCP with the bench's local password — the one the bench's own address carries (§3 fact 2)
// — and, for a role that cannot log in, through `set role` from the login that may take it. A role nobody can come
// in as over TCP is asked through the bench's superuser.
import type { Client } from "pg";
import { expect } from "vitest";
import { assertFoundationTarget, connectionString } from "@dxb-foundation/bench";
import { asLogin } from "../../roles/fixtures/tcp-logins.ts";
import { asTheSuperuser } from "../../snapshot/fixtures/superuser.ts";
import { whoIs } from "./attempts-forms.ts";

/** A login, and the role it takes after coming in — none for the login as itself. */
export type Outside = { login: string; as?: string };

/** The role whose privileges the session then has. */
export const roleOf = (who: Outside): string => who.as ?? who.login;

export const nameOf = (who: Outside): string => (who.as === undefined ? who.login : `${who.as} through ${who.login}`);

/** What a login outside is tried with on the bench: its role, and the local password. */
export const withTheLocalPassword = (user: string): { user: string; password: string } => ({ user, password: decodeURIComponent(new URL(connectionString()).password) });

/**
 * `work` on one session of an outside identity, after the bench's guard and the identity control on that session. The
 * local password is the platform CLI's fixed, public one, so it says nothing of where the session landed: the guard
 * says, of this session, that it is the foundation's instance — before the role is taken and before anything else is
 * sent — and then the session is who it must be.
 */
export const asOutside = <T>(who: Outside, work: (client: Client) => Promise<T>): Promise<T> =>
  asLogin(withTheLocalPassword(who.login), async (client) => {
    await assertFoundationTarget(client);
    if (who.as !== undefined) await client.query(`set role "${who.as}"`);
    expect(await whoIs(client)).toBe(`${roleOf(who)} ${who.login}`);
    return work(client);
  });

/**
 * What `role` reads of the new side's fixture and of the ledger, asked through the bench's superuser after
 * `set local role` in a read-only transaction: `<current_user>: rows=<both rows> ledger=<true when it holds a row>`,
 * or `<current_user>: refused <SQLSTATE>`. The superuser's fixture answers nothing but an error, so the block says
 * what it read by raising it; one that ended without raising is said as such.
 */
export async function readsThroughTheSuperuser(role: string): Promise<string> {
  const question = `begin transaction read only; set local role "${role}"; do $q$ declare seen text; begin
    begin
      select 'rows=' || (select string_agg(id::text || ':' || note, ',' order by id) from os.sep_rows)
          || ' ledger=' || (select count(*) > 0 from os_chain.ledger)::text into seen;
    exception when others then seen := 'refused ' || sqlstate;
    end;
    raise exception 'READ BY %: %', current_user, seen;
  end $q$`;
  try {
    await asTheSuperuser(question);
  } catch (raised) {
    // The error's text holds the question too: only the server's own line begins with ERROR.
    return /ERROR: +READ BY (.+)$/m.exec(String(raised))?.[1] ?? `the question failed otherwise: ${String(raised).slice(-300)}`;
  }
  return "the question ended without saying what it read";
}
