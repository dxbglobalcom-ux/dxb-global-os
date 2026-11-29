// Evidence for piece 9's T1, the corrections — not a locked test: what the bench answers before a literal is written.
// One instance made for it (the corrected fifth file present: run through bench-run.sh new) and destroyed. Each
// question is asked as its speaker, its answer written beside it into explore-2.out; nothing is expected of any.
// Run: bench-run.sh new pnpm -s exec vitest run --config <this directory>/explore-2.vitest.config.ts
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import type { Client } from "pg";
import { afterAll, describe, expect, it } from "vitest";
import { command } from "../../../../../../../../../../foundation/tests/bench/fixtures/real-bench.ts";
import { chainCommand } from "../../../../../../../../../../foundation/tests/chain/fixtures/command.ts";
import { onTheInstance } from "../../../../../../../../../../foundation/tests/chain/fixtures/throwaway-database.ts";
import { asItself } from "../../../../../../../../../../foundation/tests/liveness/fixtures/the-callers.ts";
import { logins } from "../../../../../../../../../../foundation/tests/roles/fixtures/bench-command.ts";
import { makeTheDoor, removeTheDoor } from "../../../../../../../../../../foundation/tests/broadcast/fixtures/the-door.ts";

const HERE = fileURLToPath(new URL(".", import.meta.url));

const said: string[] = [];

/** One statement's answer: its rows as the server spells them and how many it wrote, or its refusal. */
async function ask(client: Client, statement: string): Promise<void> {
  try {
    const answered = await client.query({ text: statement, rowMode: "array" });
    const answers = Array.isArray(answered) ? answered : [answered];
    const last = answers.at(-1);
    said.push(`> ${statement}`, ...(last?.rows ?? []).map((row: unknown[]) => `    ${row.map((value) => (typeof value === "string" ? value : JSON.stringify(value))).join(" | ")}`), `    (${last?.command} ${last?.rowCount})`);
  } catch (refusal) {
    const { code, message } = refusal as { code?: string; message?: string };
    said.push(`> ${statement}`, `    REFUSED ${code} ${message}`);
  }
}

const PASSES = `case when r.rolsuper then 'a superuser' when r.rolbypassrls then 'BYPASSRLS'
                     when not t.relforcerowsecurity and pg_catalog.pg_has_role(r.oid, t.relowner, 'usage') then 'holds the owner''s rights' end`;

const THE_ROLES = `
select r.rolname::text || ' super=' || r.rolsuper || ' bypassrls=' || r.rolbypassrls || ' login=' || r.rolcanlogin || ' inherit=' || r.rolinherit
       || ' insert=' || pg_catalog.has_table_privilege(r.oid, t.oid, 'insert') || ' select=' || pg_catalog.has_table_privilege(r.oid, t.oid, 'select')
       || ' owner=' || pg_catalog.pg_has_role(r.oid, t.relowner, 'usage') || ' passes=' || coalesce(${PASSES}, '-')
       || ' member of ' || coalesce((select pg_catalog.string_agg(m.roleid::pg_catalog.regrole::text || '/' || m.inherit_option, ', ') from pg_catalog.pg_auth_members m where m.member = r.oid), '-')
  from pg_catalog.pg_roles r, pg_catalog.pg_class t where t.oid = 'realtime.messages'::pg_catalog.regclass order by r.rolname collate "C"`;

const A = "aaaaaaaa-0000-4000-8000-00000000000";
const row = (n: number, payload = `'{"id":"${A}${n}"}'`): string =>
  `insert into os.realtime_messages (id, topic, extension, private, event, payload) values ('${A}${n}', 'os:explore', 'broadcast', true, 'look', ${payload})`;

describe("piece 9 T1, the corrections — what the bench answers", () => {
  afterAll(async () => {
    writeFileSync(`${HERE}explore-2.out`, `${said.join("\n")}\n`);
    await removeTheDoor().catch(() => undefined);
    await command("down", 60_000).catch(() => undefined);
  }, 90_000);

  it("an instance, the real chain, the logins, the trial door", { timeout: 200_000 }, async () => {
    expect((await command("fresh", 180_000)).lastLine).toMatch(/^INSTANCE_UP /);
    expect((await chainCommand(["up"], 60_000)).lines.at(-1)).toBe("CHAIN_GREEN applied=5 standing=5 functions=2 reference=0");
    expect((await logins(60_000)).lastLine).toMatch(/^LOGINS_SET logins=4 /);
    await makeTheDoor();
  });

  it("the catalogue", { timeout: 30_000 }, async () => {
    await onTheInstance(async (installer) => {
      said.push("== as the installer: the catalogue");
      await ask(installer, `select p.policyname::text || ' ' || p.permissive || ' ' || p.cmd || ' to ' || pg_catalog.array_to_string(p.roles, ', ') || ' using ' || coalesce(p.qual, '-') || ' with check ' || coalesce(p.with_check, '-') from pg_catalog.pg_policies p where p.schemaname = 'realtime' and p.tablename = 'messages' order by p.policyname collate "C"`);
      await ask(installer, "select c.relrowsecurity, c.relforcerowsecurity, pg_catalog.pg_get_userbyid(c.relowner), c.relkind, c.relacl::text from pg_catalog.pg_class c where c.oid = 'realtime.messages'::pg_catalog.regclass");
      await ask(installer, "select conname, contype, pg_catalog.pg_get_constraintdef(oid) from pg_catalog.pg_constraint where conrelid = 'realtime.messages'::pg_catalog.regclass");
      await ask(installer, "select indexrelid::pg_catalog.regclass::text, pg_catalog.pg_get_indexdef(indexrelid) from pg_catalog.pg_index where indrelid = 'realtime.messages'::pg_catalog.regclass");
      await ask(installer, "select attname, atttypid::pg_catalog.regtype::text, attnotnull, pg_catalog.pg_get_expr(d.adbin, d.adrelid) from pg_catalog.pg_attribute a left join pg_catalog.pg_attrdef d on d.adrelid = a.attrelid and d.adnum = a.attnum where a.attrelid = 'realtime.messages'::pg_catalog.regclass and a.attnum > 0 order by a.attnum");
      await ask(installer, THE_ROLES);
      await ask(installer, "select polname::text, polcmd::text, polpermissive, polroles::pg_catalog.regrole[]::text from pg_catalog.pg_policy where polrelid = 'realtime.messages'::pg_catalog.regclass order by 1");
    });
  });

  it("os_engine's own session", { timeout: 30_000 }, async () => {
    await asItself("os_engine", async (engine) => {
      said.push("== as os_engine on its own session");
      await ask(engine, "set row_security = off");
      await ask(engine, "show row_security");
      await ask(engine, `select os.trial_send('os:explore-off', 'look', '{"mark":"off"}'::pg_catalog.jsonb)`);
      await ask(engine, "reset row_security");
      await ask(engine, `select os.trial_send('os:explore-off', 'look', '{"mark":"on again"}'::pg_catalog.jsonb)`);
      await ask(engine, "begin");
      await ask(engine, `select os.trial_send('os:explore-rolled-back', 'look', '{"mark":"rolled back"}'::pg_catalog.jsonb)`);
      await ask(engine, "rollback");
      await ask(engine, `select os.trial_send('os:explore-null', 'look', 'null'::pg_catalog.jsonb)`);
      await ask(engine, `select os.trial_send('os:explore-keys', 'look', '{"private":false,"extension":"presence","topic":"dxb:x","event":"other"}'::pg_catalog.jsonb)`);
    });
  });

  it("os_owner through the view, in a transaction rolled back", { timeout: 30_000 }, async () => {
    await onTheInstance(async (installer) => {
      said.push("== as os_owner on the installer's session, through the view, in one transaction rolled back (each attempt in a savepoint)");
      await installer.query("begin");
      await installer.query("set local role os_owner");
      const attempt = async (statement: string): Promise<void> => {
        await installer.query("savepoint attempt");
        const before = said.length;
        await ask(installer, statement);
        await installer.query(said.slice(before).some((line) => line.startsWith("    REFUSED")) ? "rollback to savepoint attempt" : "release savepoint attempt");
      };
      await attempt(row(1));
      await attempt(`${row(2)} returning 1`);
      await attempt(`${row(3)} returning id`);
      await attempt(`${row(4)} on conflict do nothing`);
      await attempt(`${row(4)} on conflict do nothing`);
      await attempt(`${row(5)} on conflict (id) do nothing`);
      await attempt(`${row(6)} on conflict (id, inserted_at) do nothing`);
      await attempt(row(7, `'"scalar"'`));
      await attempt(row(8, `'[{"id":"${A}8"}]'`));
      await attempt(row(9, "'null'"));
      await attempt(row(9, "null"));
      await attempt(row(9, "'{}'"));
      await attempt(row(9, `'{"id":"${A}1"}'`));
      await attempt(row(9).replace("'look'", "''"));
      await attempt(row(9).replace("'look'", "null"));
      await attempt(`insert into os.realtime_messages (topic, extension, private, event, payload) values ('os:explore', 'broadcast', true, 'look', '{"id":"${A}9"}')`);
      await installer.query("reset role");
      said.push("== what stands in the transaction, read by the installer");
      await ask(installer, "select m.id::text || ' ' || m.topic || ' ' || m.event || ' ' || m.payload::text from realtime.messages m where m.topic like 'os:explore%' order by m.id");
      said.push("== the restrictive policy beside a wide one");
      await ask(installer, "create policy t1_wide on realtime.messages for insert to public with check (true)");
      await installer.query("set local role os_owner");
      await attempt(row(7, `'"scalar"'`));
      await attempt(row(8).replace("'os:explore'", "'dxb:explore'"));
      await installer.query("reset role");
      await ask(installer, "drop policy os_broadcast_send_only on realtime.messages");
      await installer.query("set local role os_owner");
      await attempt(row(7, `'"scalar"'`));
      await attempt(row(8).replace("'os:explore'", "'dxb:explore'"));
      await installer.query("reset role");
      await installer.query("rollback");
      said.push("== after the rollback, and what the engine's calls left");
      await ask(installer, "select m.topic || ' ' || m.event || ' ' || m.private || ' ' || m.extension || ' ' || (m.payload - 'id')::text || ' id is the row''s=' || ((m.payload ->> 'id') = m.id::text) from realtime.messages m where m.topic like 'os:explore%' or m.topic like 'dxb:%' order by m.inserted_at, m.id");
    });
  });

  it("down → INSTANCE_DOWN", { timeout: 60_000 }, async () => {
    await removeTheDoor();
    expect((await command("down", 55_000)).lastLine).toBe("INSTANCE_DOWN");
  });
});
