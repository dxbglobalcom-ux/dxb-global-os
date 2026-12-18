import { expect } from "vitest";
import { check, open } from "../../artifacts/fixtures/world.ts";
import type { Scene } from "../../birth/fixtures/scene.ts";
import { revoke, version } from "../../birth/fixtures/work.ts";
import { deny, unchanged } from "../../outward/fixtures/authority.ts";
import { closed } from "../../outward/fixtures/completion-site.ts";
import { accept, decide, delivery, question, receipt, request, result, slice, sweep, terminal } from "../../outward/fixtures/delivery.ts";
import { asTheSuperuser } from "../../snapshot/fixtures/superuser.ts";
import type { Step } from "../../roles/fixtures/the-run.ts";
import { call, one, scalar, take } from "../../runs/fixtures/stage.ts";

// A committed delivered source no longer exists. Observe it inside the
// sweep before the next move. Roll back the probe, its DDL and all rows.
async function whileDelivered(w: Scene, job: string) {
  const absent = async () => {
    expect(await one(w.reader, `select to_regprocedure('os.law_delivered_probe()') as probe,
      exists(select from pg_trigger where tgrelid='os.jobs'::regclass and tgname='law_delivered_probe') as installed`))
      .toEqual({ probe: null, installed: false });
  };
  await absent();
  expect(job).toMatch(/^[a-f0-9-]{36}$/);
  await unchanged(w, () => asTheSuperuser(`
    begin;
    set local role os_owner;
    create function os.law_delivered_probe() returns trigger language plpgsql as $probe$
    declare
      target text;
      child uuid;
      checked integer := 0;
    begin
      if new.status <> 'delivered' then return new; end if;
      foreach target in array array['received','routed','working','waiting','delivered','failed','cancelled'] loop
        begin
          perform os.job_transition(new.id, target, new.owner_id, case when target='waiting' then 'need' end, null);
          raise exception 'unexpected move to %', target;
        exception when sqlstate 'OS001' then
          if sqlerrm not like 'os.job_transition: job.no_such_move:%' then raise; end if;
        end;
      end loop;
      for child in select id from os.parts where job_id=new.id and
        (rule='delivery.final' or (not mandatory and status='failed')) loop
        foreach target in array array['waiting','ready','working','done','failed','blocked'] loop
          begin
            perform os.part_transition(child, target, new.owner_id, null, null);
            raise exception 'unexpected part move to %', target;
          exception when sqlstate 'OS001' then
            if sqlerrm not like 'os.part_transition: part.job_ended:%' then raise; end if;
          end;
        end loop;
        checked := checked + 1;
      end loop;
      if checked <> 2 then raise exception 'missing terminal parts'; end if;
      perform set_config('law.probed',new.id::text,true);
      return new;
    end $probe$;
    create trigger law_delivered_probe after update of status on os.jobs
      for each row execute function os.law_delivered_probe();
    reset role;
    set local session authorization os_engine;
    select * from os.needs_sweep();
    reset session authorization;
    do $verify$ begin
      if current_setting('law.probed',true) is distinct from '${job}' or
         not exists(select from os.jobs where id='${job}' and status='closed') then
        raise exception 'the sweep did not traverse delivery';
      end if;
    end $verify$;
    rollback;`));
  await absent();
}

// Run first on an empty queue. The original delivery pair is now atomic:
// only the intermediate event, not a stranded delivered row, survives.
export function completion(test: Step) {
  check(test, "The release waits for a decision, the sample for receipt and the final for the sweep", async w => {
    expect(w.outward).toBe(true);
    w.book = await version(w, [w.seat]);
    const d = await delivery(w, { final: true });
    const optional = await open(w, d.job, { mandatory: false });
    expect(await scalar(w.engine, "run_end", await take(w, optional), "failed")).toBe("failed");
    const move = (to: string, on: string | null = null) => call("job_transition", d.job, to, w.service, on, null);
    await deny(w, call("job_transition", d.job, "waiting", w.worker, "release", d.run), "job.no_request", w.owner);
    await deny(w, call("artifact_ask", d.run, "approval", "Review", [d.artifact]), "22023");
    await deny(w, call("artifact_ask", d.run, "approval", "Review", [d.artifact], w.missing), "ask.no_receipt");
    await deny(w, call("run_end", d.run, "paused"), "22023");
    const q = await request(w, { ...d, slice: await slice(w, d.run) });
    expect(await one(w.reader, `select j.waits_on,p.status,p.request_id,r.outcome,
      je.payload->>'request' job_request,pe.payload->>'request' part_request
      from os.jobs j join os.parts p on p.job_id=j.id join os.runs r on r.part_id=p.id
      join os.events je on je.id=j.status_event_id join os.events pe on pe.id=p.status_event_id where r.id=$1`, [q.run]))
      .toEqual({ waits_on: "release", status: "waiting", request_id: q.request, outcome: "paused",
        job_request: q.request, part_request: q.request });
    await deny(w, move("working"), "job.release_open", w.owner);
    await decide(q);
    await sweep(w);
    await deny(w, call("part_transition", q.part, "ready", w.service, null), "part.request_open", w.owner);
    await receipt(w, q);
    const ask = await question(w, q);
    await deny(w, move("delivered"), "job.no_such_move", w.owner);
    await deny(w, move("working"), "job.approval_open", w.owner);
    await accept(w, q, ask);
    const last = await terminal(w, q);
    await result(w, last);
    const final = await request(w, last, "final");
    await revoke(w);
    await decide(final);
    await sweep(w);
    expect(await one(w.reader, "select status from os.jobs where id=$1", [q.job])).toEqual({ status: "working" });
    await receipt(w, final);
    for (const to of ["delivered", "closed"]) await deny(w, move(to), "job.no_completion", w.owner);
    await whileDelivered(w, q.job);
    await sweep(w);
    await closed(w, final);
    const moves = await w.reader.query(`select e.type,e.payload,e.xmin=c.xmin same_transaction,a.id alert
      from os.events e join os.job_completions c using(job_id) left join os.alerts a on a.event_id=e.id
      where e.job_id=$1 and e.type in ('job.delivered','job.closed') order by e.id`, [q.job]);
    expect(moves.rows).toEqual([
      { type: "job.delivered", payload: { from: "working" }, same_transaction: true, alert: null },
      { type: "job.closed", payload: { from: "delivered" }, same_transaction: true, alert: null },
    ]);
    for (const to of ["received", "routed", "working", "waiting", "delivered", "closed", "failed", "cancelled"]) {
      await deny(w, move(to, to === "waiting" ? "need" : null), "job.no_such_move", w.owner);
    }
    for (const id of [final.part, optional]) for (const to of ["waiting", "ready", "working", "done", "failed", "blocked"]) {
      await deny(w, call("part_transition", id, to, w.service, null), "part.job_ended", w.owner);
    }
  });
}
