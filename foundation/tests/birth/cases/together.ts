import { check } from "../fixtures/screened.ts";
import { expect } from "vitest";
import { endings, meet, together } from "../../desk/fixtures/barrier.ts";
import { refusal, rejected } from "../../memory/fixtures/doors.ts";
import { one } from "../../runs/fixtures/stage.ts";
import {
  asOwner, born, deal, mail, opening, order, pending, snapshot, source, type Row, type Scene, type Step,
} from "../fixtures/scene.ts";
import { endAt, mailbox, neighbour } from "./givers.ts";

type End = typeof endings[number];
const principal = async (w: Scene) => {
  const { id } = await one(w.reader, "select id from os.principals where contact_id=$1", [w.contact]);
  const jobs = await w.reader.query("select giver_id from os.jobs where company_id=$1", [w.company]);
  expect(jobs.rows.length).toBeGreaterThan(0);
  for (const row of jobs.rows) expect(row.giver_id).toBe(id);
};

// Compare the second session's committed view with exactly the first
// session's own writes, including broadcasts. Only the holder may wake.
async function winner(w: Scene) {
  const { pid } = await one(w.owner, "select pg_backend_pid() as pid");
  const expected = await pending(w);
  return { ...expected, wakes: [...expected.wakes, { pid, payload: "" }] };
}

async function compete(w: Scene, a: Row, b: Row, end: End, rule?: string) {
  await asOwner(async rival => {
    await w.owner.query("begin");
    const id = await born(w, a);
    // A foreign key check still passes while the numbering row and the
    // deal are held. FOR UPDATE would stop it.
    const numbering = a.source ? "message_sources" : "principals";
    await one(rival, "select id from os." + numbering + " where id=$1 for key share nowait", [a.source ?? w.ceo]);
    await one(rival, "select id from os.deals where id=$1 for key share nowait", [a.deal]);
    const expected = await winner(w);
    const reply = await meet(w, w.owner, rival, end, async () => {
      if (rule && end === "commit") return refusal("job_open", rule, await rejected(rival, opening(b)));
      return one(rival, ...opening(b));
    });
    if (end === "commit") {
      expect(await snapshot(w)).toEqual(expected);
      if (!rule) expect(reply).toEqual({ answer: "again", job: id });
      else expect(JSON.stringify(reply)).not.toContain(id);
    } else expect(reply).toEqual({ answer: "born", job: expect.any(String) });
    await one(w.reader, "select job_id from os.job_births where company_id=$1", [w.company]);
  });
}

async function independent(w: Scene, a: Row, b: Row, end: End) {
  await asOwner(async rival => {
    await w.owner.query("begin");
    const { xid } = await one(w.owner, "select pg_current_xact_id()::text as xid");
    const first = await born(w, a);
    const second = await born(w, b, rival);
    expect(second).not.toBe(first);
    expect(await one(w.reader, "select pg_xact_status($1::xid8) as state", [xid])).toEqual({ state: "in progress" });
    expect(await one(w.reader, "select job_id from os.job_births where company_id=$1", [w.company]))
      .toEqual({ job_id: second });
    await w.owner.query(end);
    const pairs = await w.reader.query("select job_id,deal_id,source_id,source_key from os.job_births where company_id=$1",
      [w.company]);
    const right = { job_id: second, deal_id: b.deal, source_id: b.source, source_key: "42" };
    expect(pairs.rows).toHaveLength(end === "commit" ? 2 : 1);
    expect(pairs.rows).toContainEqual(right);
    if (end === "commit") expect(pairs.rows).toContainEqual({
      job_id: first, deal_id: a.deal, source_id: a.source, source_key: "42",
    });
  });
}

export function races(test: Step) {
  for (const table of ["contact_authorities", "channel_uses", "contacts"]) {
    check(test, "G12 A pending birth permits a concurrent change to " + table, async w => {
      await asOwner(async rival => {
        await w.owner.query("begin");
        const job = await born(w, mail(w));
        const expected = await one(w.owner, "select * from os.job_births where job_id=$1", [job]);
        const id = table === "contacts" ? w.contact : table === "channel_uses" ? w.use : w.authority;
        // An address is part of a key, so erasing one waits for any row that names the contact.
        const change = table === "contacts" ? "name='Renamed'" : "ends_at=clock_timestamp()";
        await rival.query("begin");
        await one(rival, "select id from os." + table + " where id=$1 for no key update nowait", [id]);
        await one(rival, "update os." + table + " set " + change + " where id=$1 returning id", [id]);
        await rival.query("commit");
        expect((await w.reader.query("select job_id from os.job_births where job_id=$1", [job])).rows).toEqual([]);
        await w.owner.query("commit");
        expect(await one(w.reader, "select * from os.job_births where job_id=$1", [job])).toEqual(expected);
      });
    });
  }
  for (const end of endings) {
    for (const path of ["mail", "order"]) {
      check(test, "K11 The numbering row precedes the deal / " + path + " / " + end, async w => {
        const q = path === "mail" ? mail(w) : order(w);
        const table = path === "mail" ? "message_sources" : "principals";
        const key = path === "mail" ? w.source : w.ceo;
        await asOwner(async rival => {
          await w.owner.query("begin");
          await one(w.owner, "select id from os." + table + " where id=$1 for no key update", [key]);
          const result = await meet(w, w.owner, rival, end, () => born(w, q, rival), async () => {
            // A reversed order would have taken the deal already.
            await one(w.owner, "select id from os.deals where id=$1 for no key update nowait", [w.deal]);
          });
          expect(await one(w.reader, "select job_id from os.job_births where deal_id=$1", [w.deal]))
            .toEqual({ job_id: result });
        });
      });
    }
    check(test, "K5 A duplicate waits / " + end, async w => {
      const q = mail(w);
      await compete(w, q, q, end);
      await principal(w);
    });
    check(test, "K6 Three deliveries / " + end, async w => {
      const q = mail(w);
      await asOwner(a => asOwner(async b => {
        await w.owner.query("begin");
        const id = await born(w, q);
        const expected = await winner(w);
        const replies = await together(w, w.owner, [a, b], end, c => one(c, ...opening(q)));
        if (end === "commit") {
          expect(await snapshot(w)).toEqual(expected);
          expect(replies).toEqual([{ answer: "again", job: id }, { answer: "again", job: id }]);
        } else {
          const { job_id } = await one(w.reader, "select job_id from os.job_births where source_id=$1", [w.source]);
          expect(replies).toEqual(expect.arrayContaining([{ answer: "born", job: job_id }, { answer: "again", job: job_id }]));
        }
      }));
      await principal(w);
    });
    for (const reverse of [false, true]) {
      const suffix = (reverse ? " / reverse / " : " / forward / ") + end;
      check(test, "K7 One mailbox, different clients" + suffix, async w => {
        const a = { ...mail(w), source_key: "42" };
        const b = { ...(await neighbour(w)).args, source_key: "42" };
        await compete(w, reverse ? b : a, reverse ? a : b, end, "birth.source_reused");
      });
      for (const mode of ["two messages", "order and message"]) {
        check(test, "K8 One deal, " + mode + suffix, async w => {
          const a = mail(w);
          const b = mode === "two messages" ? { ...mail(w), ...await mailbox(w) } : order(w);
          await compete(w, reverse ? b : a, reverse ? a : b, end, "birth.deal_has_a_job");
        });
      }
      check(test, "G6 Same contact through two sources" + suffix, async w => {
        const a = mail(w);
        const b = { ...mail(w), ...await mailbox(w), deal: await deal(w) };
        await asOwner(async rival => {
          await w.owner.query("begin");
          const first = await born(w, reverse ? b : a);
          const second = await meet(w, w.owner, rival, end, () => born(w, reverse ? a : b, rival));
          expect(second).not.toBe(first);
          const ids = await w.reader.query("select job_id from os.job_births where company_id=$1", [w.company]);
          expect(ids.rows).toHaveLength(end === "commit" ? 2 : 1);
          expect(ids.rows).toContainEqual({ job_id: second });
          await principal(w);
        });
      });
      for (const mode of ["mailboxes", "subscribers"]) {
        check(test, "K9 Independent 42s / " + mode + suffix, async w => {
          const peer = await neighbour(w);
          const a = { ...mail(w), source_key: "42" };
          const b = { ...peer.args, source_key: "42" };
          if (mode === "mailboxes") Object.assign(b, await mailbox(w));
          else {
            a.source = await source(w, w.channel, w.party);
            b.source = await source(w, w.channel, peer.party);
          }
          await independent(w, reverse ? b : a, reverse ? a : b, end);
        });
      }
    }

    for (const [table, rule] of [
      ["contact_authorities", "birth.not_authorised"], ["channel_uses", "birth.channel_not_theirs"],
      ["deals", "birth.no_commission"], ["contacts", "birth.not_authorised"],
    ]) {
      check(test, "G7 Read after the deal lock / " + table + " / " + end, async w => {
        const q = mail(w);
        await asOwner(async rival => {
          await w.owner.query("begin");
          await one(w.owner, "select id from os.deals where id=$1 for no key update", [w.deal]);
          const prior = await snapshot(w);
          const answer = await meet(w, w.owner, rival, end, async () => {
            if (end === "commit") return refusal("job_open", rule, await rejected(rival, opening(q)));
            return one(rival, ...opening(q));
          }, async () => {
            if (table === "contacts") {
              await one(w.owner, `update os.contacts set name=null,email=null,erased_at=clock_timestamp()
                where id=$1 returning id`, [w.contact]);
            } else await endAt(w, table, table === "deals" ? w.deal :
              table === "channel_uses" ? w.use : w.authority, q.said_at);
          });
          if (end === "commit") expect(await snapshot(w)).toEqual(prior);
          else expect(answer).toEqual({ answer: "born", job: expect.any(String) });
        });
      });
    }
    check(test, "G8 The end waits behind birth / " + end, async w => {
      await asOwner(async rival => {
        await w.owner.query("begin");
        const id = await born(w, mail(w));
        await meet(w, w.owner, rival, end, () => one(rival,
          "update os.deals set ends_at=clock_timestamp() where id=$1 returning id", [w.deal]));
        expect((await w.reader.query("select job_id from os.job_births where deal_id=$1", [w.deal])).rows)
          .toEqual(end === "commit" ? [{ job_id: id }] : []);
      });
    });
    check(test, "K10 His repeated order waits / " + end, async w => {
      const q = order(w);
      await compete(w, q, q, end);
    });
  }
}
