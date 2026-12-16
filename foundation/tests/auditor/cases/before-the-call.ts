import { randomBytes } from "node:crypto";
import { expect } from "vitest";
import { columnOf, valueOf } from "../../chain/fixtures/looking.ts";
import { onTheInstance } from "../../chain/fixtures/throwaway-database.ts";
import { rolledBack } from "../../separation/fixtures/attempts-forms.ts";
import { asTheInstaller } from "../../snapshot/fixtures/changes.ts";
import { auditorFileNow } from "../fixtures/the-auditor.ts";
import { callSaying } from "../fixtures/the-call.ts";
import { policiesOn, whatStandsInTheThree } from "../fixtures/the-catalogue.ts";
import { AUDITOR, FUNCTIONS, RELATIONS, SCHEMAS, THE_CHAINS_POLICIES, THE_ENUM, THE_THREE, THE_VIEW } from "../fixtures/the-lists.ts";
import { COMMAND_MS, LOOK_MS, type Step, type TheRun, theBareLogin } from "../fixtures/the-module.ts";
import { countOn } from "../fixtures/the-rows.ts";
import { askTheSuperuser, countAsTheSuperuser } from "../fixtures/the-superuser.ts";
import { EVERY_WRITE, answerAlone, answerTo, nameOf } from "../fixtures/the-writes.ts";
import { asTheThrowaway } from "../fixtures/throwaway-logins.ts";

// SPEC §7.1's refusal of a chain that is not there, and what the proof stands on, measured first — before the auditor
// is made by the call (cases/the-call.ts): none of these needs the call to succeed, so before the code stands they say
// what they measure, and the refusals say the call's usage line, once each. The seen-first of item 4 names the
// auditor in some of its statements (a REVOKE from it, a default privilege for it), so it runs once the role stands.

/** How many roles of the auditor's name stand. */
export const auditorsStanding = (): Promise<unknown> =>
  onTheInstance((installer) => valueOf(installer, "select count(*)::int from pg_catalog.pg_roles where rolname = $1", [AUDITOR]));

/** The call refused, `no-chain`, exit 6, with `made` made empty first by the installer and dropped after: no role made, the file as it stood. */
async function noChain(made: readonly string[]): Promise<void> {
  const before = auditorFileNow();
  if (made.length > 0) await asTheInstaller(...made.map((schema) => `create schema ${schema}`));
  try {
    const standing = await onTheInstance((installer) => columnOf(installer, "select nspname::text from pg_catalog.pg_namespace where nspname = any($1::text[]) order by 1", [[...THE_THREE]]));
    expect(standing).toEqual([...made].sort());
    await callSaying("AUDITOR_REFUSED no-chain", 6, COMMAND_MS);
    expect(await auditorsStanding()).toBe(0);
    expect(auditorFileNow()).toEqual(before);
  } finally {
    if (made.length > 0) await asTheInstaller(...made.map((schema) => `drop schema if exists ${schema}`));
  }
}

export function beforeTheChain(aCase: Step): void {
  aCase("§7.1 before the chain — none of os, os_clock, os_chain stands → auditor says AUDITOR_REFUSED no-chain, exit 6, nothing secret; no role of its name is made, the file stands as it stood", COMMAND_MS + LOOK_MS, async () => {
    await noChain([]);
  });

  aCase("§7.1 the three not all there — os and os_clock made empty by the installer, os_chain not → AUDITOR_REFUSED no-chain, exit 6; nothing made; both dropped again", COMMAND_MS + LOOK_MS, async () => {
    await noChain(["os", "os_clock"]);
  });

  aCase("§7.1 the three not all there — os_chain alone made empty by the installer → AUDITOR_REFUSED no-chain, exit 6; nothing made; dropped again", COMMAND_MS + LOOK_MS, async () => {
    await noChain(["os_chain"]);
  });
}

/** What the measurements of 2026-12-07 found, held as cases: what the rest of the proof is built on. */
export function measuredFirst(aCase: Step, run: TheRun): void {
  aCase("§7.4 the written-out list is the catalogue's: in os, os_clock and os_chain stand exactly the three schemas with their owners, the fifty-seven relations with their kinds and owners, the thirty-eight functions and the one enum — a relation, function or type the chain adds turns this red until it is named in the relation and routine lists", LOOK_MS, async () => {
    expect(await onTheInstance(whatStandsInTheThree)).toEqual({
      schemas: SCHEMAS.map((schema) => `${schema.name} ${schema.owner}`).sort(),
      relations: RELATIONS.map((relation) => `${relation.name} ${relation.kind} ${relation.owner}`).sort(),
      functions: FUNCTIONS.map((routine) => `${routine.name}(${routine.args.join(", ")}) f os_owner`).sort(),
      types: [`${THE_ENUM.name} e os_owner`],
    });
  });

  aCase("measured first (§7.2 item 3): no relation of the three schemas has row security enabled or forced, and no policy stands on one; the chain's three policies stand on the platform's realtime.messages, each as its text says", LOOK_MS, async () => {
    await onTheInstance(async (installer) => {
      const secured = `select count(*)::int from pg_catalog.pg_class c join pg_catalog.pg_namespace n on n.oid = c.relnamespace
                        where n.nspname = any($1::text[]) and (c.relrowsecurity or c.relforcerowsecurity)`;
      expect(await valueOf(installer, secured, [[...THE_THREE]])).toBe(0);
      const policed = `select count(*)::int from pg_catalog.pg_policy p join pg_catalog.pg_class c on c.oid = p.polrelid join pg_catalog.pg_namespace n on n.oid = c.relnamespace
                        where n.nspname = any($1::text[])`;
      expect(await valueOf(installer, policed, [[...THE_THREE]])).toBe(0);
      expect((await policiesOn(installer)).filter((policy) => policy.startsWith("os_"))).toEqual(THE_CHAINS_POLICIES);
    });
  });

  aCase("measured first (§7.4 item 3): os.realtime_messages is refused to a superuser session — 42501 permission denied for table messages — its owner holding INSERT alone on realtime.messages; the same session reads a table of os", LOOK_MS, async () => {
    expect(await countAsTheSuperuser(THE_VIEW)).toBe("refused 42501 permission denied for table messages");
    const ownersOnTheTable = "select string_agg(p, ',' order by p) from unnest(array['SELECT', 'INSERT', 'UPDATE', 'DELETE']) p where pg_catalog.has_table_privilege('os_owner', 'realtime.messages', p)";
    expect(await askTheSuperuser(ownersOnTheTable)).toEqual({ rows: ["INSERT"] });
    expect(Number(await countAsTheSuperuser("os.liveness"))).toBeGreaterThan(0);
  });

  aCase("measured first (§7.2 item 3): the bench's installer may give BYPASSRLS — a role it makes with it, in a transaction rolled back, holds it", LOOK_MS, async () => {
    const name = `aud_bypass_${randomBytes(6).toString("hex")}`;
    const held = await onTheInstance((installer) =>
      rolledBack(installer, async () => {
        await installer.query(`create role ${name} nologin bypassrls`);
        return valueOf(installer, "select rolbypassrls from pg_catalog.pg_roles where rolname = $1", [name]);
      }),
    );
    expect(held).toBe(true);
    expect(await onTheInstance((installer) => valueOf(installer, "select count(*)::int from pg_catalog.pg_roles where rolname = $1", [name]))).toBe(0);
  });

  aCase("seen first (§7.4 item 3): the reads rest on a grant — the login with no grant at all is refused every relation of the list at its schema (42501)", LOOK_MS, async () => {
    const bare = theBareLogin(run);
    const counts = await asTheThrowaway(bare, (client) =>
      rolledBack(client, async () => {
        const read: string[] = [];
        for (const relation of RELATIONS) read.push(`${relation.name} ${await countOn(client, relation.name)}`);
        return read;
      }),
    );
    expect(counts).toEqual(RELATIONS.map((relation) => `${relation.name} refused 42501 permission denied for schema ${relation.schema}`));
  });
}

/**
 * The seen-first of SPEC §7.4 item 4, for every write of the list: the same statement said by the object's owner — the
 * owner of os through `set local role`, the installer as itself — in a savepoint of a transaction rolled back.
 */
export function seenFirst(aCase: Step): void {
  aCase("seen first (§7.4 item 4): every write of the list, said by the object's owner in a transaction rolled back, answers as written out — allowed, a GRANT or REVOKE changing the ACL — but where the owner is refused too: a write through the view past INSERT, a TRUNCATE, a policy or an index on a view, a function's own answer once EXECUTE passed", 4 * LOOK_MS, async () => {
    const byTheOwner = EVERY_WRITE.filter((write) => write.owner !== undefined && write.alone === undefined);
    expect(byTheOwner.length).toBeGreaterThan(200);
    const answered = await onTheInstance((installer) =>
      rolledBack(installer, async () => {
        const answers: string[] = [];
        for (const write of byTheOwner) answers.push(`${nameOf(write)} — by its owner: ${await answerTo(installer, write, write.ownedBy === "os_owner" ? "set local role os_owner" : undefined)}`);
        return answers;
      }),
    );
    expect(answered).toEqual(byTheOwner.map((write) => `${nameOf(write)} — by its owner: ${write.owner}`));
  });

  aCase("seen first (§7.4 item 4): CREATE DATABASE, said by the installer on its own, is allowed — the database dropped again by its name", LOOK_MS, async () => {
    const alone = EVERY_WRITE.filter((write) => write.alone !== undefined);
    expect(alone.map((write) => `${write.kind} ${write.statement}`)).toEqual(["CREATE DATABASE create database aud_database"]);
    try {
      expect(await onTheInstance((installer) => answerAlone(installer, "create database aud_database"))).toBe("allowed");
    } finally {
      await onTheInstance((installer) => installer.query("drop database if exists aud_database with (force)"));
    }
    expect(await onTheInstance((installer) => valueOf(installer, "select count(*)::int from pg_catalog.pg_database where datname = 'aud_database'"))).toBe(0);
  });
}
