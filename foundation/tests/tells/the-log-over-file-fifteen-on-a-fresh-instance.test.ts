import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, describe, expect } from "vitest";
import { readInstances } from "@dxb-foundation/bench";
import { orderedSteps } from "../bench/fixtures/ordered-steps.ts";
import { PROVED_GONE_MS, command, removeTheInstanceAndProveItGone, tail } from "../bench/fixtures/real-bench.ts";
import { removeTheChainRoots } from "../chain/fixtures/chain-on-disk.ts";
import { chainCommand } from "../chain/fixtures/command.ts";
import { qualifiedLinesOf } from "../fixed/fixtures/reading-the-catalogue.ts";
import { passesRoot } from "../passes/fixtures/passes-on-disk.ts";
import { COMMAND_MS, DESTROY_MS, LOOK_MS, MAKE_MS } from "../roles/fixtures/the-run.ts";
import { ACCEPTED, asExpected, asTheOwner, committed, rowsOf, type Act } from "../shape/fixtures/the-owners-acts.ts";
import { FEB, JAN } from "../shape/fixtures/the-shape.ts";
import { inserted, principalBeforeBirth } from "../workers/fixtures/the-workers.ts";
import { THE_WORDS, expectCatalogue } from "./fixtures/the-catalogue.ts";
import { CHAIN_UP, THE_ROOT } from "./fixtures/the-root.ts";
import { aBrandAndALegalCompanysClient, aWord, keysOf } from "./fixtures/the-rows.ts";

// Piece 20 §5 M. A catalogue-only root. The schema files give the triggers their guards.
// No function pass at file 15, so no later writer or door can reach the old tables.
const SCHEMA = [
  "0001-roles.sql",
  "0002-os.sql",
  "0003-definer-functions-closed.sql",
  "0004-liveness.sql",
  "0005-broadcast.sql",
  "0006-clock.sql",
  "0007-clock-engine.sql",
  "0008-principals.sql",
  "0009-his-sign-in.sql",
  "0010-who-is-dealt-with.sql",
  "0011-accounts.sql",
  "0012-who-works.sql",
  "0013-the-menu-and-the-register.sql",
  "0014-what-stands-fixed.sql",
  "0015-what-the-system-tells.sql",
];
const VOCABULARIES = ["channel_kinds.json", "platforms.json", "relationship_kinds.json"];
const AT_FIFTEEN = "CHAIN_GREEN applied=15 standing=15 reference=4";
const DELIVERED = "CHAIN_GREEN applied=8 standing=23 functions=106 reference=6";

function rootAtFifteen(): string {
  const files = (directory: string, names: string[]) => Object.fromEntries(names.map((name) => [name, readFileSync(join(THE_ROOT, directory, name))]));
  return passesRoot({
    schema: files("schema", SCHEMA),
    reference: { ...files("reference", VOCABULARIES), "event_types.json": "[]\n" },
  });
}

async function up(args: readonly string[], verdict: string): Promise<void> {
  const chain = await chainCommand([...args], COMMAND_MS);
  expect(chain.lines, chain.stderr.slice(-1_500)).toEqual([verdict]);
  expect(chain.code).toBe(0);
}

// A signature alone, never called. Omitting the drop from 0016 would leave a second signature.
// The case makes the old rows directly, before the job and part columns exist.
const OLD_WRITER = `create function os.fn_event(pg_catalog.text, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.uuid, pg_catalog.jsonb, pg_catalog.bool)
  returns pg_catalog.int8 language sql security definer set search_path = pg_catalog, pg_temp as $old$ select null::pg_catalog.int8 $old$`;
const WRITERS = `select p.oid::pg_catalog.regprocedure::pg_catalog.text from pg_catalog.pg_proc p
                  where p.pronamespace = 'os'::pg_catalog.regnamespace and p.proname = 'fn_event'`;

const K = keysOf(20, 1);
const { brand, legal, client, acts: companies } = aBrandAndALegalCompanysClient(K);
// Both words must survive the delivery's reference pass. A test-only word would correctly stop it.
const events = [
  { id: 501, happened_at: JAN, type: "job.routed", actor_id: K(1), company_id: brand, client_id: null, payload: { from: "received" }, look_failed: null },
  { id: 502, happened_at: FEB, type: "job.closed", actor_id: K(1), company_id: legal, client_id: client, payload: { from: "delivered" }, look_failed: "55P03" },
];
const alerts = [{ id: K(6), event_id: 501 }, { id: K(7), event_id: 502 }];

async function commitTheRows(): Promise<void> {
  const acts: Act[] = [
    ["the old signature", OLD_WRITER, ACCEPTED],
    ["an actor", inserted("principals", principalBeforeBirth(K(1), "human", null)), ACCEPTED],
    ...companies,
  ];
  for (const event of events) {
    const { id, happened_at, type, actor_id, company_id, client_id, payload, look_failed } = event;
    acts.push(
      ["the word " + type, aWord(type), ACCEPTED],
      ["event " + id, [
        "insert into os.events (id, happened_at, type, actor_id, company_id, client_id, payload, look_failed) overriding system value values ($1,$2,$3,$4,$5,$6,$7,$8)",
        [id, happened_at, type, actor_id, company_id, client_id, payload, look_failed],
      ], ACCEPTED, 1],
    );
  }
  for (const alert of alerts) acts.push(["alert " + alert.id, ["insert into os.alerts (id, event_id) values ($1,$2)", [alert.id, alert.event_id]], ACCEPTED, 1]);
  expect(await committed(acts)).toEqual([...asExpected(acts), `commit: ${ACCEPTED}`]);
}

const readBack = () => asTheOwner(async (owner) => ({
  events: await rowsOf(owner, "os.events", "t.actor_id = $1 order by t.id", [K(1)]),
  alerts: await rowsOf(owner, "os.alerts", "t.id = any($1::pg_catalog.uuid[]) order by t.id", [alerts.map(({ id }) => id)]),
  writers: await qualifiedLinesOf(owner, WRITERS),
}));

const step = orderedSteps();

describe("piece 20 — files 16 through 22 over committed events and alerts at file 15", () => {
  afterAll(async () => {
    try {
      removeTheChainRoots();
    } finally {
      await removeTheInstanceAndProveItGone(DESTROY_MS);
    }
  }, DESTROY_MS + PROVED_GONE_MS);

  step("fresh makes an instance: INSTANCE_UP, listed", MAKE_MS + DESTROY_MS, async () => {
    const fresh = await command("fresh", MAKE_MS + DESTROY_MS - 5_000);
    expect(fresh.lastLine, tail(fresh.output)).toMatch(/^INSTANCE_UP sysid=\d+ /);
    expect(fresh.code).toBe(0);
    expect(readInstances()).toHaveLength(1);
  });

  step(`T4.3 at file 15 the catalogue is empty and equal to its file — ${AT_FIFTEEN}. A word written inside a transaction appears and rolls back`, COMMAND_MS + LOOK_MS, async () => {
    const root = rootAtFifteen();
    await up(["up", "--root", root], AT_FIFTEEN);
    await expectCatalogue([], root);
  });

  step(`M upgrade over rows — two committed events, one with a client, and both alerts survive ${DELIVERED}, job, part and run absent, own derived, one new signature`, COMMAND_MS + 2 * LOOK_MS, async () => {
    await commitTheRows();
    expect(await readBack()).toEqual({ events, alerts, writers: ["os.fn_event(text,uuid,uuid,uuid,jsonb,boolean)"] });
    await up(CHAIN_UP, DELIVERED);
    expect(await readBack()).toEqual({
      events: events.map((row) => ({ ...row, job_id: null, part_id: null, run_id: null, own: row.client_id === null })),
      alerts,
      writers: ["os.fn_event(text,uuid,uuid,uuid,uuid,uuid,uuid,jsonb,boolean)"],
    });
    await expectCatalogue(THE_WORDS);
  });

  step("down → INSTANCE_DOWN", DESTROY_MS, async () => {
    const down = await command("down", DESTROY_MS - 5_000);
    expect(down.lastLine, tail(down.output)).toBe("INSTANCE_DOWN");
    expect(down.code).toBe(0);
  });
});
