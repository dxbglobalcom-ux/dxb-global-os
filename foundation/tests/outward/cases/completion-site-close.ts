import { expect } from "vitest";
import { met } from "../../artifacts/fixtures/decision.ts";
import { check, end, rejected } from "../../artifacts/fixtures/world.ts";
import { asOwner, born, mail, opening, type Scene, type Step } from "../../birth/fixtures/scene.ts";
import { plant } from "../../birth/fixtures/work.ts";
import { meet, withoutWaiting } from "../../desk/fixtures/barrier.ts";
import { status } from "../../halal/fixtures/answers.ts";
import { transaction } from "../../memory/fixtures/doors.ts";
import { call, engine, one } from "../../runs/fixtures/stage.ts";
import { deny, unchanged } from "../fixtures/authority.ts";
import { agreed, atomic, closed, dispose, hold, incoming, offer, restart, settled } from "../fixtures/completion-site.ts";
import { answer, sweep } from "../fixtures/delivery.ts";
import { install, quality } from "../fixtures/delivery-site.ts";
import { replace } from "./delivery-story.ts";

const step = call("needs_sweep");
const scan = (w: Scene) => one(w.engine, ...step);

export function closure(test: Step) {
  check(test, "L21 Birth compares every required site rule and direct obligation to the pinned profile", async w => {
    const profile = await install(w);
    const order = mail(w);
    for (const rule of ["ceo.choice", "site.merge", ...quality, "delivery.screen", "client.approval"]) {
      await transaction(w.owner, async () => {
        await one(w.owner, "update os.job_type_parts set rule='other.role' where job_type_id=$1 and rule=$2 returning place",
          [w.type, rule]);
        await deny(w, opening(order), "birth.profile_mismatch", w.owner);
      });
    }
    for (const rule of quality) {
      await transaction(w.owner, async () => {
        await one(w.owner, `delete from os.job_type_part_needs n using os.job_type_parts p
          where n.job_type_id=$1 and p.job_type_id=$1 and p.rule=$2 and n.place=(select place from os.job_type_parts where job_type_id=$1 and rule='client.approval')
          and p.place=n.needs_place returning p.place`, [w.type, rule]);
        await deny(w, opening(order), "birth.profile_mismatch", w.owner);
      });
    }
    const job = await born(w, order);
    expect(await one(w.reader, `select profile_id,company_id,deal_id,client_id,book_id,job_type_id
      from os.job_completion_terms where job_id=$1`, [job])).toEqual({ profile_id: profile,
      company_id: w.company, deal_id: w.deal, client_id: w.client, book_id: w.book, job_type_id: w.type });
  });

  check(test, "L22 Accepted version closes after restart despite an unsent revision, never through a bare move", async w => {
    const q = await offer(w);
    const run = await agreed(w, q);
    await replace(w, q);
    await met(w, q.part, q.artifact);
    await end(w, run);
    for (const to of ["delivered", "closed"]) {
      await deny(w, call("job_transition", q.job, to, w.service, null, null), "job.no_completion", w.owner);
    }
    await restart(w);
    expect((await scan(w)).answer).toBe("again");
    await closed(w, q);
  });

  check(test, "L23 Failure between delivered and closed rolls back the proof. Only one sweep may commit", async w => {
    const q = await settled(w);
    await plant(w, "before insert", "events", `if new.type='job.closed'
      and exists(select from os.job_completions where job_id=new.job_id)
      and exists(select from os.jobs where id=new.job_id and status='delivered') then
        raise exception 'Late close' using errcode='P0027'; end if;`, async () => {
      expect(await unchanged(w, () => rejected(w.engine, step))).toMatchObject({ code: "P0027", message: "Late close" });
    });
    await status(w, q.job, "working");
    await engine(async other => {
      await w.engine.query("begin");
      try {
        expect((await scan(w)).answer).toBe("again");
        expect((await one(other, ...step)).answer).toBe("again");
        await status(w, q.job, "working");
        await w.engine.query("commit");
      } finally { await w.engine.query("rollback"); }
    });
    await closed(w, q);
  });

  check(test, "L24 Intake owns the job before the sweep and blocks closure through restart", async w => {
    const q = await settled(w);
    const h = await incoming(w, q, q.ask);
    await atomic(w, async () => {
      await hold(w, h);
      expect((await scan(w)).answer).toBe("again");
    });
    await met(w, q.part, null);
    await restart(w);
    expect((await scan(w)).answer).toBe("nothing");
    await status(w, q.job, "working");
    await dispose(w, h, "unrelated");
    await met(w, q.part, q.artifact);
    expect((await scan(w)).answer).toBe("again");
    await closed(w, q);
  });

  check(test, "L25 Closure wins the race against an incoming message. Late review cannot spend the deal again", async w => {
    const q = await settled(w);
    const h = await incoming(w, q, q.ask);
    await w.engine.query("begin");
    try {
      expect((await scan(w)).answer).toBe("again");
      await meet(w, w.engine, w.owner, "commit", () => atomic(w, () => hold(w, h)),
        () => status(w, q.job, "working"));
    } finally { await w.engine.query("rollback"); }
    await dispose(w, h, "late");
    await closed(w, q);
    expect(await one(w.reader, `select d.kind,d.reader_id from os.reply_dispositions d
      join os.reply_holds h using(source_id,source_key) where h.source_id=$1 and h.source_key=$2`,
    [w.source, h.row.source_key])).toEqual({ kind: "late", reader_id: w.worker });
    await deny(w, opening(mail(w)), "birth.deal_has_a_job", w.owner);
    expect(await one(w.reader, "select job_id from os.job_births where deal_id=$1", [w.deal])).toEqual({ job_id: q.job });
  });

  check(test, "L26 A competing job lock postpones proof, then closure succeeds without a new wake", async w => {
    const q = await settled(w);
    await withoutWaiting(w, q.job, async () => {
      expect((await scan(w)).answer).toBe("again");
      await status(w, q.job, "working");
    });
    expect((await scan(w)).answer).toBe("again");
    await closed(w, q);
  });

  for (const first of ["source", "answer"]) {
    check(test, "L34 Source and real answer serialized with an intervening sweep / " + first + " first", async w => {
      const q = await offer(w);
      const h = await incoming(w, q, q.ask);
      const give = await answer(w, q, q.ask);
      const record = async (side: Scene) => {
        expect(await one(side.owner, ...give)).toEqual({ fn_approval_give: "approved" });
      };
      const [winner, contender] = first === "source" ? [hold, record] : [record, hold];
      await asOwner(async rival => {
        await w.owner.query("begin");
        try {
          await winner(w, h);
          const side = { ...w, owner: rival };
          await meet(w, w.owner, rival, "commit", () => atomic(side, () => contender(side, h)), async () => {
            expect((await scan(w)).answer).toBe("nothing");
            await status(w, q.job, "waiting", "approval");
          });
        } finally { await w.owner.query("rollback"); }
      });
      await sweep(w);
      await met(w, q.part, null);
      await dispose(w, h, "unrelated");
      await met(w, q.part, q.artifact);
      expect(await one(w.reader, "select approved from os.approvals where ask_id=$1", [q.ask]))
        .toEqual({ approved: true });
    });
  }
}
