import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, describe, expect } from "vitest";
import { connectionString, readInstances } from "@dxb-foundation/bench";
import { applyChain, rowsOf, snapshotOf } from "@dxb-foundation/chain";
import { orderedSteps } from "../bench/fixtures/ordered-steps.ts";
import { PROVED_GONE_MS, command, removeTheInstanceAndProveItGone, tail } from "../bench/fixtures/real-bench.ts";
import { removeTheChainRoots } from "../chain/fixtures/chain-on-disk.ts";
import { ledgerToTheInstant } from "../chain/fixtures/looking.ts";
import { onTheInstance } from "../chain/fixtures/throwaway-database.ts";
import { passesRoot } from "../passes/fixtures/passes-on-disk.ts";
import { COMMAND_MS, DESTROY_MS, MAKE_MS } from "../roles/fixtures/the-run.ts";
import { asTheOwner } from "../snapshot/fixtures/changes.ts";
import { EXPECTED_REAL } from "../snapshot/fixtures/the-chains.ts";
import { DESK, vocabulariesBeforeMemory } from "./fixtures/before-memory.ts";
import { THE_ROOT } from "./fixtures/the-root.ts";

// Piece 21 §5 M. The lock runs in a copy without Git. Only the three doors whose signatures
// changed need their file-16 bytes here (d10deeff). Use them to make real moves before 0017.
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
  "0016-jobs-parts-and-the-law.sql",
];
const CHANGED = ["fn_event.sql", "job_transition.sql", "part_transition.sql"];
const UNCHANGED = ["broadcast.sql", "fn_actor.sql", "fn_fixed.sql", "fn_is_ceo.sql", "fn_keep.sql", "fn_look.sql", "fn_moved.sql", "liveness_beat.sql"];
const CLAIM = "0017-runs-and-the-claim.sql";
const MEMORY = "0019-memory.sql";

function atSixteen(): string {
  const files = (dir: string, names: string[]) => Object.fromEntries(names.map((name) => [name, readFileSync(join(THE_ROOT, dir, name))]));
  const earlier = CHANGED.map((name) => [name, readFileSync(new URL(`./fixtures/at-file-16/${name}`, import.meta.url))]);
  return passesRoot({
    schema: files("schema", SCHEMA),
    functions: { ...files("functions", UNCHANGED), ...Object.fromEntries(earlier) },
    reference: vocabulariesBeforeMemory(),
  });
}

const COMPANY = "00000000-0000-4000-8000-000000000101";
const ACTOR = "00000000-0000-4000-8000-000000000011";
const SEAT = "00210000-0000-4000-8000-000000000001";
const TYPE = "00210000-0000-4000-8000-000000000002";
const JOB = "00210000-0000-4000-8000-000000000003";
const PART = "00210000-0000-4000-8000-000000000004";
const move = (status: "ready" | "working") => `select os.part_transition('${PART}', '${status}', '${ACTOR}')`;

// A fresh installer session also sees a send that escaped the failed file.
const messages = () => onTheInstance(async (client) =>
  (await client.query("select to_jsonb(m) as message from realtime.messages m where topic = $1 order by m.id", [`os:job:${JOB}`])).rows,
);

// Compare the entire rows of the two changed tables, and all other rows and sequence positions byte for byte.
function contents(text: string) {
  const lines = text.split("\n");
  const table = (prefix: string): Record<string, unknown>[] =>
    lines.filter((line) => line.startsWith(prefix)).map((line) => JSON.parse(line.slice(prefix.length)));
  return {
    parts: table("row os.parts "),
    events: table("row os.events "),
    rest: lines.filter((line) => !line.startsWith("row os.parts ") && !line.startsWith("row os.events ")),
  };
}

const step = orderedSteps();

describe("piece 21 — files 17 through 19 over a part and its events at file 16", () => {
  afterAll(async () => {
    try {
      removeTheChainRoots();
    } finally {
      await removeTheInstanceAndProveItGone(DESTROY_MS);
    }
  }, DESTROY_MS + PROVED_GONE_MS);

  step("fresh instance, file 16 with its own doors, a routed job and a working part", MAKE_MS + DESTROY_MS + 2 * COMMAND_MS, async () => {
    const fresh = await command("fresh", MAKE_MS + DESTROY_MS - 5_000);
    expect(fresh.lastLine, tail(fresh.output)).toMatch(/^INSTANCE_UP sysid=\d+ /);
    expect(fresh.code).toBe(0);
    expect(readInstances()).toHaveLength(1);
    expect(await applyChain({ target: { connectionString: connectionString() }, root: atSixteen() })).toEqual({
      state: "applied", applied: SCHEMA, standing: 16, functions: 11, reference: 4,
    });
    await asTheOwner(
      `insert into os.seat_roles (id, slug, name, does, wall) values ('${SEAT}', 'writer', 'Writer', 'Write', 'walled')`,
      `insert into os.job_types (id, slug, name_en, name_tr, owner_seat_role_id) values ('${TYPE}', 'report', 'Report', 'Rapor', '${SEAT}')`,
      `insert into os.jobs (id, company_id, job_type_id, came_through, giver_id, owner_id, value_tier, priority, status)
       values ('${JOB}', '${COMPANY}', '${TYPE}', 'clock', '${ACTOR}', '${ACTOR}', 'normal', 1, 'received')`,
      `insert into os.parts (id, job_id, company_id, kind, origin, mandatory, lane, seat_role_id, status)
       values ('${PART}', '${JOB}', '${COMPANY}', 'work', 'own', true, 'machine', '${SEAT}', 'waiting')`,
      `select os.job_transition('${JOB}', 'routed', '${ACTOR}', null)`,
      move("ready"),
      move("working"),
    );
  });

  step("M a working part refuses 0017 at that file, leaving the ledger, catalogue, rows and sequence unchanged", 6 * COMMAND_MS, async () => {
    const target = { connectionString: connectionString() };
    const before = await rowsOf(target);
    const { parts, events } = contents(before);
    expect(parts.map(({ id, status }) => [id, status])).toEqual([[PART, "working"]]);
    expect(events.map((event) => event.type)).toEqual(["job.routed", "part.ready", "part.working"]);
    const schema = await snapshotOf(target);
    const history = await onTheInstance(ledgerToTheInstant);
    const sent = await messages();
    expect(history).toHaveLength(17);
    expect(await applyChain({ target, root: THE_ROOT })).toEqual({
      state: "file-failed", file: CLAIM, applied: [], message: "0017: a part is still working without a run",
    });
    expect(await onTheInstance(ledgerToTheInstant)).toEqual(history);
    expect(await rowsOf(target)).toBe(before);
    expect(await snapshotOf(target)).toBe(schema);
    expect(await messages()).toEqual(sent);
  });

  step("M the old door returns the part to ready, 0017 gives it 0 and 3, every earlier event has no run and 0018 and 0019 add only the two undrawn sequences to the rows text", 5 * COMMAND_MS, async () => {
    await asTheOwner(move("ready"));
    const target = { connectionString: connectionString() };
    const history = await onTheInstance(ledgerToTheInstant);
    const before = contents(await rowsOf(target));
    expect(before.parts.map(({ id, status }) => [id, status])).toEqual([[PART, "ready"]]);
    for (const row of before.parts) {
      expect(row).not.toHaveProperty("attempts");
      expect(row).not.toHaveProperty("cap");
    }
    for (const event of before.events) expect(event).not.toHaveProperty("run_id");
    expect(before.events.map((event) => event.type)).toEqual(["job.routed", "part.ready", "part.working", "part.ready"]);
    expect(await applyChain({ target, root: THE_ROOT })).toEqual({
      state: "applied", applied: [CLAIM, DESK, MEMORY], standing: 19, functions: 33, reference: 5,
    });
    const after = await onTheInstance(ledgerToTheInstant);
    expect(after).toHaveLength(20);
    if (after === "no ledger") throw new Error("the ledger disappeared after 0017 through 0019");
    expect(after.filter((entry) => !entry.includes(CLAIM) && !entry.includes(DESK) && !entry.includes(MEMORY))).toEqual(history);
    expect(contents(await rowsOf(target))).toEqual({
      parts: before.parts.map((row) => ({ ...row, attempts: 0, cap: 3 })),
      events: before.events.map((row) => ({ ...row, run_id: null })),
      rest: before.rest.flatMap((line) => line.startsWith("sequence-position os.events_id_seq ") ?
        ["sequence-position os.desk_reads_id_seq 1 called f ascending t", line, "sequence-position os.memory_reads_id_seq 1 called f ascending t"] : [line]),
    });
    expect(await snapshotOf(target)).toBe(readFileSync(EXPECTED_REAL, "utf8"));
  });
});
