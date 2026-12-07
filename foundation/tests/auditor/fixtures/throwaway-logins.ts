// Logins of the case's own, made and removed by the case: the one with no grant at all that says what PUBLIC leaves
// open on this platform, and the plain one that holds USAGE and SELECT and no BYPASSRLS. Each is made by the installer
// with LOGIN and nothing else; its password is minted here and the server is sent a verifier of it, through a
// parameter and a `do` block — no statement's text carries it to the log, and a failure says no statement (as
// roles/cases/the-install-step.ts gives the owner one). Removed by the name it was made under, and seen gone.
import { randomBytes } from "node:crypto";
import type { Client } from "pg";
import { expect } from "vitest";
import { scramVerifier } from "@dxb-foundation/bench";
import { valueOf } from "../../chain/fixtures/looking.ts";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { asLogin } from "../../roles/fixtures/tcp-logins.ts";
import { whoIs } from "../../separation/fixtures/attempts-forms.ts";

/** Every object the module makes carries this prefix: asked for by it at the module's end. */
export const OF_THE_MODULE = "aud_";

export type Throwaway = { name: string; password: string };

const MAKE_IT = `do $m$ begin
  execute pg_catalog.format('create role %I login password %L', pg_catalog.current_setting('aud_test.role'), pg_catalog.current_setting('aud_test.verifier'));
exception when others then raise exception using errcode = sqlstate, message = 'the case could not make its throwaway login';
end $m$`;

/** A throwaway login, made now: `aud_<what>_<12 hex digits>`, LOGIN, its own minted password. */
export async function aThrowawayLogin(what: string): Promise<Throwaway> {
  const name = `${OF_THE_MODULE}${what}_${randomBytes(6).toString("hex")}`;
  const password = randomBytes(32).toString("base64url");
  await onTheInstance(async (installer) => {
    await installer.query("begin");
    try {
      await installer.query("select pg_catalog.set_config('aud_test.role', $1, true), pg_catalog.set_config('aud_test.verifier', $2, true)", [name, scramVerifier(password, randomBytes(16))]);
      await installer.query(MAKE_IT);
      await installer.query("commit");
    } catch (failure) {
      await installer.query("rollback").catch(() => undefined);
      throw failure;
    }
  });
  return { name, password };
}

/** `work` on a session of the throwaway login's own, seen to be itself before anything is asked of it. */
export const asTheThrowaway = <T>(login: Throwaway, work: (client: Client) => Promise<T>): Promise<T> =>
  asLogin({ user: login.name, password: login.password }, async (client) => {
    expect(await whoIs(client)).toBe(`${login.name} ${login.name}`);
    return work(client);
  });

/** The throwaway login removed by its name, and seen gone. */
export async function removeTheThrowaway(login: Throwaway): Promise<void> {
  await onTheInstance((installer) => installer.query(`drop role if exists "${login.name}"`));
  expect(await onTheInstance((installer) => valueOf(installer, "select count(*)::int from pg_catalog.pg_roles where rolname = $1", [login.name]))).toBe(0);
}

/** A throwaway login for the length of `work`, removed however the work ends. */
export async function withAThrowawayLogin<T>(what: string, work: (login: Throwaway) => Promise<T>): Promise<T> {
  const login = await aThrowawayLogin(what);
  try {
    return await work(login);
  } finally {
    await removeTheThrowaway(login);
  }
}
