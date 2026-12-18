import { expect } from "vitest";
import { THE_GUARD } from "../../fixed/fixtures/the-guards-road.ts";
import { qualifiedLinesOf } from "../../fixed/fixtures/reading-the-catalogue.ts";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { asTheOwner } from "../../shape/fixtures/the-owners-acts.ts";
import { FEB, JAN, MAR, type Row } from "../../shape/fixtures/the-shape.ts";
import { refused } from "../fixtures/evidence.ts";
import { job, newJob, newPart, written, withWork, type Work } from "../fixtures/work.ts";
import { kept } from "./rows.ts";

const triggers = [
  "CREATE TRIGGER jobs_fixed AFTER UPDATE ON os.jobs FOR EACH ROW EXECUTE FUNCTION os.fn_fixed('id', 'company_id', 'client_id', 'job_type_id', 'book_id', 'came_through', 'giver_id')",
  "CREATE TRIGGER jobs_kept BEFORE DELETE OR TRUNCATE ON os.jobs FOR EACH STATEMENT EXECUTE FUNCTION os.fn_keep()",
  "CREATE TRIGGER jobs_moved AFTER INSERT OR UPDATE ON os.jobs FOR EACH ROW EXECUTE FUNCTION os.fn_moved('job', 'received')",
  "CREATE TRIGGER parts_fixed AFTER UPDATE ON os.parts FOR EACH ROW EXECUTE FUNCTION os.fn_fixed('id', 'job_id', 'company_id', 'kind', 'origin', 'reason', 'rule', 'mandatory', 'lane', 'seat_role_id')",
  "CREATE TRIGGER parts_kept BEFORE DELETE OR TRUNCATE ON os.parts FOR EACH STATEMENT EXECUTE FUNCTION os.fn_keep()",
  "CREATE TRIGGER parts_moved AFTER INSERT OR UPDATE ON os.parts FOR EACH ROW EXECUTE FUNCTION os.fn_moved('part', 'waiting')",
  "CREATE TRIGGER part_dependencies_kept BEFORE DELETE OR UPDATE OR TRUNCATE ON os.part_dependencies FOR EACH STATEMENT EXECUTE FUNCTION os.fn_keep()",
];

// Decision 3 fixes membership. Keep duplicates visible and preserve
// argument order on every other trigger, especially fn_moved.
function fixedOrder(line: string) {
  return line.replace(/os\.fn_fixed\(([^)]*)\)/, (_, args: string) =>
    "os.fn_fixed(" + args.split(", ").sort().join(", ") + ")");
}

// A dash stands for a single-column key whose name the contract leaves open.
const keys = [
  "jobs - (company_id) REFERENCES os.companies(id)",
  "jobs jobs_client_fkey (company_id, client_id) REFERENCES os.clients(company_id, id)",
  "jobs jobs_job_type_id_fkey (job_type_id) REFERENCES os.job_types(id)",
  "jobs jobs_book_fkey (book_id, job_type_id) REFERENCES os.books(id, job_type_id)",
  "jobs - (giver_id) REFERENCES os.principals(id)",
  "jobs - (owner_id) REFERENCES os.principals(id)",
  "jobs - (status_event_id) REFERENCES os.events(id)",
  "parts parts_job_fkey (company_id, job_id) REFERENCES os.jobs(company_id, id)",
  "parts - (seat_role_id) REFERENCES os.seat_roles(id)",
  "parts parts_agent_fkey (agent_id, seat_role_id) REFERENCES os.agents(id, seat_role_id)",
  "parts parts_request_fkey (job_id, id, request_id) REFERENCES os.action_requests(job_id, part_id, id)",
  "parts - (status_event_id) REFERENCES os.events(id)",
  "part_dependencies part_dependencies_part_fkey (job_id, part_id) REFERENCES os.parts(job_id, id)",
  "part_dependencies part_dependencies_needs_fkey (job_id, needs_id) REFERENCES os.parts(job_id, id)",
  "events events_company_id_fkey (company_id) REFERENCES os.companies(id)",
  "events events_client_fkey (company_id, client_id) REFERENCES os.clients(company_id, id)",
  "events events_job_fkey (company_id, job_id) REFERENCES os.jobs(company_id, id)",
  "events events_job_own_fkey (job_id, own) REFERENCES os.jobs(id, own)",
  "events events_job_client_fkey (job_id, client_id) REFERENCES os.jobs(id, client_id)",
  "events events_part_fkey (job_id, part_id) REFERENCES os.parts(job_id, id)",
  "events events_run_fkey (run_id) REFERENCES os.runs(id)",
];

async function fixed(w: Work, table: string, id: string, changes: Row, inside = false) {
  for (const [column, value] of Object.entries(changes)) {
    const error = await refused(w, [`update os.${table} set ${column} = $2 where id = $1`, [id, value]],
      { code: "23001", prefix: "os.fn_fixed:" }, inside);
    expect(error.code + " " + error.message).toBe(THE_GUARD.fixed(table, column));
  }
}

async function free(w: Work, table: string, row: Row, changes: Row) {
  let expected = row;
  for (const [column, value] of Object.entries(changes)) {
    expected = { ...expected, [column]: value };
    await written(w, table, expected, [`update os.${table} set ${column} = $2 where id = $1`, [row.id, value]]);
  }
  for (const id of [String(row.id), w.missing]) await kept(w, table, "DELETE", id);
  await kept(w, table, "TRUNCATE");
  // Every direct reference blocks a plain truncate. The server reports just one.
  const referencing = table === "jobs"
    ? ["approvals", "desk_entries", "events", "job_births", "memory_proposals", "parts",
       ...(w.outward ? ["action_requests", "job_completion_terms", "job_completions", "reply_holds"] : [])]
    : ["desk_entries", "events", "part_dependencies", "runs", ...(w.outward ? ["reply_holds"] : [])];
  referencing.sort();
  const { rows } = await w.reader.query<{ name: string }>(`
    select distinct t.relname::text as name from pg_constraint c join pg_class t on t.oid = c.conrelid
    where c.contype = 'f' and c.confrelid = $1::regclass`, ["os." + table]);
  expect(rows.map((r) => r.name).sort()).toEqual(referencing);
  await refused(w, ["truncate os." + table, []], {
    code: "0A000", detail: new RegExp(`Table "(${referencing.join("|")})" references "${table}"`),
  });
}

export function fixedColumns(test: Step) {
  test("L4 Jobs fixed by column, mutable fields and removal", LOOK_MS, () => withWork(async (w) => {
    const row = newJob(w, { client_id: null, book_id: null });
    await written(w, "jobs", row);
    await fixed(w, "jobs", row.id, {
      id: w.missing, company_id: w.otherCompany, client_id: w.client, job_type_id: w.otherType,
      book_id: w.book, came_through: "clock", giver_id: w.actor,
    });
    await free(w, "jobs", row, { owner_id: w.actor, value_tier: "valuable", priority: 2, due_at: JAN, wake_at: FEB, not_after: MAR });
  }));

  test("L4 Parts fixed by column, mutable fields and removal", LOOK_MS, () => withWork(async (w) => {
    const parent = await job(w);
    const row = newPart(w, parent);
    const called = newPart(w, parent, { origin: "called", reason: "first" });
    const check = newPart(w, parent, { origin: "class", rule: "first" });
    for (const p of [row, called, check]) await written(w, "parts", p);
    await fixed(w, "parts", row.id, {
      id: w.missing, job_id: await job(w), kind: "plan", mandatory: false, lane: "studio", seat_role_id: w.otherSeat,
    });
    await fixed(w, "parts", called.id, { reason: "second" });
    await fixed(w, "parts", check.id, { rule: "second" });
    // Neither change can satisfy the full table in isolation. Keep the real
    // trigger, remove just the competing constraint for this probe, roll back.
    for (const [obstacle, changes] of [
      ["parts_called_has_a_reason_check", { origin: "called" }],
      ["parts_job_fkey", { company_id: w.otherCompany }],
    ] as const) {
      await w.owner.query("begin");
      try {
        await w.owner.query("alter table os.parts drop constraint " + obstacle);
        await fixed(w, "parts", row.id, changes, true);
      } finally {
        await w.owner.query("rollback");
      }
    }
    await free(w, "parts", row, { agent_id: w.agent, wake_at: FEB, not_after: MAR });
  }));

  test("L3 L4 Seven complete triggers and every foreign key of 0016 plus the event run", LOOK_MS, () => asTheOwner(async (owner) => {
    const tables = ["os.jobs", "os.parts", "os.part_dependencies"];
    const definitions = await qualifiedLinesOf(owner, `
      select pg_get_triggerdef(oid) || ' enabled ' || tgenabled::text from pg_trigger
      where not tgisinternal and tgrelid = any($1::regclass[])`, [tables]);
    expect(definitions.map(fixedOrder).sort()).toEqual(triggers.map((s) => fixedOrder(s) + " enabled A").sort());
    const actual = await qualifiedLinesOf(owner, `
      select t.relname || ' ' || case when cardinality(c.conkey) = 1 and t.relname <> 'events'
        and not (t.relname = 'jobs' and c.conkey[1] = (select attnum from pg_attribute where attrelid = t.oid and attname = 'job_type_id')) then '-' else c.conname::text end
        || ' ' || replace(pg_get_constraintdef(c.oid), 'FOREIGN KEY ', '')
        || ' ' || (c.convalidated and not c.condeferrable and not c.condeferred)::text
      from pg_constraint c join pg_class t on t.oid = c.conrelid
      where c.contype = 'f' and (c.conrelid = any($1::regclass[]) or
        (c.conrelid = 'os.events'::regclass and c.conname not in ('events_type_fkey','events_actor_id_fkey')))`, [tables]);
    expect(actual).toEqual(keys.map((s) => s + " ON DELETE RESTRICT true").sort());
    expect(await qualifiedLinesOf(owner, `
      select conname || ' ' || pg_get_constraintdef(oid) from pg_constraint
      where conrelid = any($1::regclass[]) and contype = 'u'`, [tables])).toEqual([
        "jobs_company_id_key UNIQUE (company_id, id)", "jobs_given_key UNIQUE (id, came_through, giver_id, job_type_id)", "jobs_id_client_key UNIQUE (id, client_id)",
        "jobs_terms_key UNIQUE (id, company_id, job_type_id, book_id, own)",
        "parts_reader_key UNIQUE (job_id, id, seat_role_id)",
        "jobs_id_own_key UNIQUE (id, own)", "parts_job_id_key UNIQUE (job_id, id)",
      ].sort());
  }));
}
