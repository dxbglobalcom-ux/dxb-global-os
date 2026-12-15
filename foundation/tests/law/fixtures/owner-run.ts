// The owner stands in for the claim here so the law can judge even work the claim would never pick.
import type { Client } from "pg";
import { expect } from "vitest";
import type { RecordOfWork, Run } from "./evidence.ts";
import type { Move } from "./moves.ts";
import type { Work } from "./work.ts";

export function jobEnded(record: RecordOfWork, job: unknown) {
  const parent = record.jobs.find((j) => j.id === job);
  if (!parent) throw new Error("no job " + job);
  return ["delivered", "closed", "failed", "cancelled"].includes(String(parent.status));
}

async function engine(c: Client) {
  await c.query(`
    insert into os.engines (principal_id, life, looks, started_at, looked_at)
    select id, 1, 0, now(), now() from os.principals where login = 'os_engine'
    on conflict (principal_id) do nothing`);
  const { rows } = await c.query<{ principal_id: string; life: string; looks: string }>(`
    select e.principal_id, e.life, e.looks from os.engines e
    join os.principals p on p.id = e.principal_id where p.login = 'os_engine'
    for key share of e`);
  expect(rows).toHaveLength(1);
  return rows[0];
}

// The caller owns the transaction, including any wait at a barrier. Hold the
// job before writing the run. Only the door that follows moves a status.
export async function stageRun(w: Work, c: Client, before: RecordOfWork, change: Move) {
  const { id, from, to } = change;
  const staged = structuredClone(before);
  const part = staged.parts.find((p) => p.id === id);
  if (!part) throw new Error("no part " + id);
  expect(part.status).toBe(from);
  const opening = from !== "working" && to === "working";
  const service = opening ? await engine(c) : null;
  expect((await c.query("select id from os.jobs where id=$1 for no key update", [part.job_id])).rowCount).toBe(1);
  const runs = staged.runs.filter((r) => r.part_id === id);
  const open = runs.filter((r) => r.ended_at === null);
  if (service) {
    expect(open).toHaveLength(0);
    const run = w.id();
    const agent = part.agent_id ?? (part.lane === "seat" ? w.agent : null);
    if (agent) {
      await c.query(`
        insert into os.principals (id, kind, login, sign_in, is_ceo, agent_id)
        values (gen_random_uuid(), 'agent', null, null, false, $1)
        on conflict (agent_id) do nothing`, [agent]);
    }
    const { rows } = await c.query<{ row: Run }>(`
      insert into os.runs as r
        (id, job_id, part_id, number, agent_id, opened_by, life, claimed_at, renewed_at, renewed_look, ended_at, outcome)
      values ($1,$2,$3,$4,$5,$6,$7,now(),now(),$8,null,null)
      returning to_jsonb(r) as row`, [run, part.job_id, id, runs.length + 1, agent, service.principal_id, service.life, service.looks]);
    expect(rows).toHaveLength(1);
    staged.runs.push(rows[0].row);
    return { staged, run };
  }

  expect(from).toBe("working");
  expect(open).toHaveLength(1);
  const current = open[0];
  const run = current.id;
  // A refused self-pair names its existing run. There is no exit to stage.
  if (to === "working") return { staged, run };
  const outcome = jobEnded(staged, part.job_id) ? "job_ended" : to === "done" || to === "failed" ? to
    : to === "blocked" || change.loss ? "broken" : "outage";
  const { rows } = await c.query(`
    update os.runs set ended_at = clock_timestamp(), outcome = $2
    where id = $1 and ended_at is null returning to_jsonb(ended_at) as ended`, [run, outcome]);
  expect(rows).toEqual([{ ended: expect.any(String) }]);
  current.ended_at = rows[0].ended;
  current.outcome = outcome;

  // Stand in for the counted loss immediately before the inner door.
  if (outcome === "broken") {
    await c.query("select id from os.parts where job_id=$1 order by id for no key update", [part.job_id]);
    part.attempts = Number(part.attempts) + 1;
    expect(part.attempts === part.cap).toBe(to === "blocked");
    expect((await c.query("update os.parts set attempts=$2 where id=$1", [id, part.attempts])).rowCount).toBe(1);
  }
  return { staged, run };
}
