import { accept, open } from "../../memory/fixtures/doors.ts";
import { item, named } from "../../memory/fixtures/reading.ts";
import { one, type Stage } from "../../runs/fixtures/stage.ts";

export async function memoryAtDelivery(w: Stage) {
  const seat = await open(w);
  const proposal = await accept(w, seat.run, { body: "Blue ink" });
  const fact = item(proposal, "ink", "Blue", "Blue ink");
  await named(w, seat, fact, 12);

  // Every write committed before delivery. A rewrite to identical values
  // would still change the writer observed from this separate session.
  const writers = (ended: boolean) => one(w.reader, `
    select j.xmin::text as job, r.xmin::text as run, e.xmin::text as evidence,
           p.xmin::text as proposal, d.xmin::text as decision, m.xmin::text as memory
      from os.jobs j join os.runs r on r.job_id = j.id
      join os.memory_proposals p on p.run_id = r.id and p.job_id = j.id
      join os.desk_entries e on e.job_id = j.id and e.number = p.evidence and e.run_id = r.id
      join os.memory_decisions d on d.proposal_id = p.id and d.accepted
      join os.memory_entries m on m.proposal_id = d.proposal_id
     where j.id = $1 and r.id = $2 and p.id = $3 and (r.ended_at is not null) = $4
       and e.number = 1 and e.kind = 'decision' and m.version = 1`,
  [seat.job, seat.run, proposal, ended]);
  return { seat, fact, writers };
}
