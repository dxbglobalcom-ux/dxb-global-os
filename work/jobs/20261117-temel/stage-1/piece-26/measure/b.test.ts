// Number 4: the real 0022 over a chain standing at file 21 with 20,000 desk inputs, 20,000 tool calls and 200,000 events of
// one job. Each statement of 0022 timed inside a transaction that is rolled back (three times), then the real chain applied once.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect } from "vitest";
import { applyChain } from "@dxb-foundation/chain";
import { connectionString, readInstances } from "@dxb-foundation/bench";
import { firstEntries } from "../../../../../../foundation/tests/birth/cases/desk.ts";
import { master, terms } from "../../../../../../foundation/tests/birth/fixtures/desk.ts";
import { opened } from "../../../../../../foundation/tests/birth/fixtures/part-opening.ts";
import { born, installer, mail, type Scene } from "../../../../../../foundation/tests/birth/fixtures/scene.ts";
import { scene } from "../../../../../../foundation/tests/birth/fixtures/screened.ts";
import { write } from "../../../../../../foundation/tests/desk/fixtures/desk.ts";
import { signIn } from "../../../../../../foundation/tests/memory/fixtures/doors.ts";
import { one, scalar } from "../../../../../../foundation/tests/runs/fixtures/stage.ts";
import { instanceAt } from "../../../../../../foundation/tests/tells/fixtures/before-memory.ts";
import { THE_ROOT } from "../../../../../../foundation/tests/tells/fixtures/the-root.ts";
import { clone, median, say } from "./common.ts";

function statements(sql: string) {
  const out: string[] = [];
  let buf: string[] = [], inside = false;
  for (const line of sql.split("\n")) {
    if (!buf.length && (line.trim() === "" || line.trim().startsWith("--"))) continue;
    buf.push(line);
    if ((line.match(/\$upgrade\$/g) ?? []).length % 2) inside = !inside;
    if (!inside && line.trimEnd().endsWith(";")) { out.push(buf.join("\n")); buf = []; }
  }
  return out;
}

describe("piece 26 measure B", () => {
  const step = instanceAt(21);
  signIn(step, () => readInstances()[0].sysid);
  step("B number 4", 150_000, () => scene(async (w: Scene) => {
    for (const c of [w.engine, w.owner, w.reader]) await c.query("set statement_timeout = '120s'");
    const job = await born(w, { ...mail(w), headline: "G", words: "Begin" });
    await firstEntries(w, job, true, terms, "Begin");
    const seat = await master(w, job);
    const part = await opened(w, job, { run: seat.run });
    const spec = { kind: "spec", part, headline: "Later", body: "Read", inputs: [3, 2], places: [null, "Here"], reasons: ["Client", "Terms"] };
    expect(await write(w, seat.run, spec)).toBe(6);
    const call = await scalar(w.engine, "call_start", seat.run, w.tool);
    const o = w.owner;
    const runPart = (await one(o, "select part_id from os.runs where id=$1", [seat.run])).part_id;
    await o.query("begin");
    const notes = await clone(o, "os.desk_entries", "e", { number: "n", request_id: "gen_random_uuid()", kind: "'decision'", part_id: "null",
      closes: "false", replaces: "null", run_id: "$2::uuid", from_part_id: "$3::uuid" },
      "from os.desk_entries e cross join generate_series(1001,2100) n where e.job_id=$1 and e.number=6", [job, seat.run, runPart]);
    const inputs = await o.query(`insert into os.desk_inputs (job_id,spec,number,entry,place,why)
      select $1, s, n, s-n, null, 'Client' from generate_series(1101,2100) s cross join generate_series(1,20) n`, [job]);
    const calls = await clone(o, "os.tool_calls", "c", { id: "gen_random_uuid()", ended_at: "now()",
      outcome: "'done'", failure: "null" }, "from os.tool_calls c cross join generate_series(1,20000) k where c.id=$1", [call]);
    const filler = (await one(o, "select slug from os.event_types order by slug limit 1")).slug;
    const events = await o.query(`insert into os.events (type, actor_id, payload, job_id, company_id, client_id)
      select $1, $2, '{}'::jsonb, j.id, j.company_id, j.client_id from os.jobs j cross join generate_series(1,200000) k where j.id=$3`,
      [filler, w.ceo, job]);
    await o.query("commit");
    await o.query("analyze os.desk_entries; analyze os.desk_inputs; analyze os.tool_calls; analyze os.events");
    const n = await one(o, `select (select count(*) from os.desk_inputs)::int di, (select count(*) from os.tool_calls)::int tc,
      (select count(*) from os.events)::int ev`);
    say(`4. inserted notes ${notes} inputs ${inputs.rowCount} calls ${calls} events ${events.rowCount}; ` +
      `standing desk_inputs ${n.di} tool_calls ${n.tc} events ${n.ev}`);

    // Each statement of 0022, three times, rolled back.
    const sql = readFileSync(join(THE_ROOT, "schema", "0022-what-a-job-makes.sql"), "utf8");
    const parts = statements(sql);
    const times: number[][] = parts.map(() => []);
    const totals: number[] = [];
    await installer(async c => {
      await c.query("set statement_timeout = '120s'");
      for (let r = 0; r < 3; r++) {
        await c.query("begin");
        const s0 = performance.now();
        try {
          for (const [i, s] of parts.entries()) {
            const t = performance.now();
            await c.query(s);
            times[i].push(performance.now() - t);
          }
        } finally {
          totals.push(performance.now() - s0);
          await c.query("rollback");
        }
      }
    });
    say(`4. 0022 statements ${parts.length}, all in one transaction, rolled back: median ${median(totals).toFixed(1)} ms ` +
      `[${totals.map(x => x.toFixed(1)).join(", ")}]`);
    const firstLock = parts.findIndex(s => s.startsWith("lock table"));
    for (const [i, s] of parts.entries()) {
      const m = median(times[i]);
      if (m >= 2) say(`   ${m.toFixed(1)} ms  ${s.replace(/\s+/g, " ").slice(0, 110)}`);
    }
    const held = parts.slice(firstLock).reduce((a, _, i) => a + median(times[firstLock + i]), 0);
    say(`   sum of medians from the first lock to the end: ${held.toFixed(1)} ms`);

    // The real delivery once.
    const t = performance.now();
    const applied = await applyChain({ target: { connectionString: connectionString() }, root: THE_ROOT });
    say(`4. the real chain over file 21 (0022 and the functions pass): ${(performance.now() - t).toFixed(1)} ms ` +
      JSON.stringify(applied));
    expect(applied).toMatchObject({ state: "applied", standing: 22 });
    const after = await one(o, `select count(*) filter (where artifact is null)::int nulls, count(*)::int n from os.desk_inputs`);
    say(`   desk_inputs after: ${after.n}, artifact null on ${after.nulls}`);
    await scalar(w.engine, "call_end", call, "done", null);
  }));
});
