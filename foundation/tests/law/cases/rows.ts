import { expect } from "vitest";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { JAN, FEB, type Row } from "../../shape/fixtures/the-shape.ts";
import { THE_KEEPER } from "../../tells/fixtures/the-keeper.ts";
import { constraint, refused } from "../fixtures/evidence.ts";
import { insert, job, needs, newJob, newPart, part, withWork, type Work } from "../fixtures/work.ts";

const casesOf = async (w: Work, table: string, base: Row, cases: [Row, string][]) => {
  for (const [changes, name] of cases) {
    const expected = name.endsWith("_fkey") ? constraint("23503", name) : constraint("23514", name);
    await refused(w, insert(table, { ...base, ...changes }), expected);
  }
};

const times = (table: string): [Row, string][] => {
  const check = table + "_due_time_check";
  return [
    [{ not_after: JAN }, check], [{ wake_at: FEB, not_after: JAN }, check],
    [{ wake_at: "infinity" }, check], [{ wake_at: "-infinity" }, check],
    [{ wake_at: JAN, not_after: "infinity" }, check],
  ];
};

// The contract fixes the columns and target of these keys, but gives them
// no name. L4 checks their definitions independently of this lookup.
async function requiredReference(w: Work, table: string, row: Row, column: string) {
  const { rows } = await w.reader.query(`
    select c.conname from pg_constraint c join pg_attribute a
      on a.attrelid=c.conrelid and c.conkey=array[a.attnum]
    where c.conrelid=$1::regclass and c.contype='f' and a.attname=$2`, ["os." + table, column]);
  expect(rows).toEqual([{ conname: expect.any(String) }]);
  await refused(w, insert(table, { ...row, [column]: null }), { code: "23502", column, table });
  await refused(w, insert(table, { ...row, [column]: w.missing }), constraint("23503", rows[0].conname));
}

export function rows(test: Step) {
  test("L1 Job scope, type, book, words, times and generated own", LOOK_MS, () => withWork(async (w) => {
    await job(w, { came_through: "client" });
    await job(w, { client_id: null, came_through: "revenue", value_tier: "valuable" });
    await job(w, { job_type_id: null, book_id: null });
    await job(w, { book_id: null, came_through: "owner", value_tier: "simple" });
    await job(w, { came_through: "clock", wake_at: JAN, not_after: JAN });
    const row = newJob(w);
    await casesOf(w, "jobs", row, [
      [{ client_id: w.foreign }, "jobs_client_fkey"], [{ client_id: w.missing }, "jobs_client_fkey"],
      [{ book_id: w.otherBook }, "jobs_book_fkey"], [{ job_type_id: null }, "jobs_book_needs_a_type_check"],
      [{ job_type_id: w.missing, book_id: null }, "jobs_job_type_id_fkey"],
      [{ came_through: "outside" }, "jobs_came_through_check"], [{ value_tier: "high" }, "jobs_value_tier_check"],
      [{ status: "done" }, "jobs_status_check"], [{ status: "waiting", waits_on: "other" }, "jobs_waits_on_check"],
      [{ waits_on: "choice" }, "jobs_waits_on_check"], [{ status: "waiting" }, "jobs_waits_on_check"],
      [{ job_type_id: null, book_id: null, status: "routed" }, "jobs_routed_has_a_type_check"],
      [{ client_id: null, came_through: "client" }, "jobs_inside_door_check"],
      ...times("jobs"), [{ due_at: "infinity" }, "jobs_due_at_check"], [{ due_at: "-infinity" }, "jobs_due_at_check"],
    ]);
    for (const column of ["company_id", "giver_id", "owner_id"]) {
      await requiredReference(w, "jobs", { ...row, client_id: null }, column);
    }
    const error = await refused(w, insert("jobs", { ...row, own: false }), { code: "428C9" });
    expect(error.message).toMatch(/\bown\b/);
  }));

  test("L2 Part origins, reasons, rules, mandatory checks, seats, scope and words", LOOK_MS, () => withWork(async (w) => {
    const parent = await job(w);
    const called = { origin: "called", reason: "x" };
    const fixed = { origin: "class", rule: "screen.first_pass" };
    await part(w, parent);
    await part(w, parent, { ...called, agent_id: w.agent, lane: "studio" });
    await part(w, parent, { ...called, reason: "ğ".repeat(500) });
    await part(w, parent, { ...fixed, kind: "check", lane: "machine" });
    await part(w, parent, { ...fixed, kind: "walk", rule: "x".repeat(64) });
    await part(w, parent, { kind: "plan", wake_at: JAN, not_after: JAN });
    const row = newPart(w, parent);
    const reason = "parts_called_has_a_reason_check";
    const rule = "parts_class_has_a_rule_check";
    for (const bad of [null, "", "   ", "\t", "\n", "x".repeat(501)]) {
      await casesOf(w, "parts", row, [[{ ...called, reason: bad }, reason]]);
    }
    for (const bad of [null, "", "no-rule", "A", "two__words", ".bad", "one..two", "2bad", "x".repeat(65)]) {
      await casesOf(w, "parts", row, [[{ ...fixed, rule: bad }, rule]]);
    }
    await casesOf(w, "parts", row, [
      [{ ...called, rule: "x" }, reason], [{ ...called, kind: "plan" }, "parts_called_is_work_check"],
      [{ ...fixed, reason: "x" }, rule], [{ ...fixed, mandatory: false }, "parts_class_is_mandatory_check"],
      [{ reason: "x" }, "parts_own_has_neither_check"], [{ rule: "x" }, "parts_own_has_neither_check"],
      [{ kind: "check", mandatory: false }, "parts_check_is_mandatory_check"],
      [{ agent_id: w.otherAgent }, "parts_agent_fkey"], [{ company_id: w.otherCompany }, "parts_job_fkey"],
      [{ kind: "task" }, "parts_kind_check"], [{ origin: "other" }, "parts_origin_check"],
      [{ lane: "outside" }, "parts_lane_check"], [{ status: "cancelled" }, "parts_status_check"], ...times("parts"),
    ]);
    await requiredReference(w, "parts", row, "seat_role_id");
  }));

  test("L3 Dependencies stay inside one job and cannot be changed or removed", LOOK_MS, () => withWork(async (w) => {
    const own = await job(w, { client_id: null });
    const first = await job(w);
    const other = await job(w);
    const a = await part(w, own);
    const b = await part(w, first);
    const c = await part(w, other);
    const d = await part(w, first);
    await needs(w, first, b, d);
    const edge = (job_id: string, part_id: string, needs_id: string) => insert("part_dependencies", { job_id, part_id, needs_id });
    await refused(w, edge(first, b, b), constraint("23514", "part_dependencies_other_check"));
    for (const call of [edge(own, a, b), edge(first, b, a), edge(first, b, c)]) {
      await refused(w, call, constraint("23503", "part_dependencies_needs_fkey"));
    }
    await refused(w, edge(first, a, b), constraint("23503", "part_dependencies_part_fkey"));
    const primary = (await w.reader.query("select conname from pg_constraint where conrelid='os.part_dependencies'::regclass and contype='p'")).rows;
    expect(primary).toEqual([{ conname: expect.any(String) }]);
    await refused(w, edge(first, b, d), constraint("23505", primary[0].conname));
    for (const id of [b, w.missing]) {
      await kept(w, "part_dependencies", "UPDATE", id);
      await kept(w, "part_dependencies", "DELETE", id);
    }
    for (const table of ["part_dependencies", "parts", "jobs"]) await kept(w, table, "TRUNCATE");
  }));
}

export async function kept(w: Work, table: string, verb: "DELETE" | "UPDATE" | "TRUNCATE", id?: string) {
  const target = "os." + table;
  const key = table === "part_dependencies" ? "part_id" : "id";
  const cascade = verb === "TRUNCATE" && table !== "part_dependencies";
  const sql = verb === "TRUNCATE" ? "truncate " + target + (cascade ? " cascade" : "")
    : (verb === "DELETE" ? "delete from " + target : "update " + target + " set needs_id = needs_id") + " where " + key + " = $1";
  const error = await refused(w, [sql, id ? [id] : []], { code: "23001", prefix: "os.fn_keep:" });
  if (cascade) {
    // Both roots reach the same cycle through events. UNION visits each table once.
    const { rows } = await w.reader.query<{ name: string }>(`
      with recursive reached(id) as (
        select $1::regclass::oid
        union
        select c.conrelid from pg_constraint c join reached r on r.id = c.confrelid where c.contype = 'f'
      )
      select n.nspname || '.' || t.relname as name from reached r
      join pg_class t on t.oid = r.id join pg_namespace n on n.oid = t.relnamespace`, [target]);
    expect(rows.map((r) => r.name).sort()).toEqual([
      "os.alerts", "os.approvals", "os.artifact_checks", "os.artifacts", "os.ask_versions", "os.asks", "os.choices",
      "os.desk_entries", "os.desk_inputs", "os.desk_reads", "os.events", "os.job_births", "os.jobs",
      "os.memory_decisions", "os.memory_entries", "os.memory_proposals", "os.memory_reads",
      "os.part_dependencies", "os.parts", "os.run_attempts", "os.runs",
      "os.screening_answers", "os.screening_rulings", "os.screenings", "os.tool_calls", "os.verdicts",
    ]);
  }
  expect(error.code + " " + error.message).toBe(THE_KEEPER.refused(target, verb));
}
