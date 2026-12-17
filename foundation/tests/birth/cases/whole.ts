import { check } from "../fixtures/screened.ts";
import { Socket } from "node:net";
import { setTimeout as pause } from "node:timers/promises";
import { expect } from "vitest";
import { rejected } from "../../memory/fixtures/doors.ts";
import { one } from "../../runs/fixtures/stage.ts";
import { again, born, installer, mail, opening, unchanged, type Step } from "../fixtures/scene.ts";
import { expand, plant, version } from "../fixtures/work.ts";

export function whole(test: Step) {
  check(test, "W4 Server termination before COMMIT leaves nothing and redelivery is born", async w => {
    const q = mail(w);
    await unchanged(w, () => installer(async c => {
      await c.query("set role os_owner; begin");
      const { pid, xid } = await one(c, "select pg_backend_pid() as pid,pg_current_xact_id()::text as xid");
      const job = await born(w, q, c);
      expect(await one(c, "select status from os.jobs where id=$1", [job])).toEqual({ status: "routed" });
      const errors: Error[] = [];
      c.on("error", err => errors.push(err));
      const ended = new Promise<void>(resolve => c.once("end", resolve));
      expect(await one(w.reader, "select pg_terminate_backend($1,5000) as gone", [pid])).toEqual({ gone: true });
      await ended;
      expect(errors).toContainEqual(expect.objectContaining({ code: "57P01" }));
      expect(await one(w.reader, "select pg_xact_status($1::xid8) as state", [xid])).toEqual({ state: "aborted" });
    }));
    await born(w, q);
  });

  check(test, "W5 Commit with an unread birth reply survives disconnect and redelivery is again", async w => {
    const q = mail(w);
    const job = await installer(async c => {
      await c.query("set role os_owner; set statement_timeout='10s'");
      const socket = c.connection.stream;
      if (!(socket instanceof Socket)) throw new Error("expected a direct bench socket");
      // Stop delivery to the driver before sending the autocommit call.
      // Only a second session can tell us that the birth was committed.
      socket.pause();
      const reply = Promise.allSettled([c.query(...opening(q))]);
      try {
        const until = performance.now() + 8_000;
        do {
          const seen = await w.reader.query("select job_id from os.job_births where source_id=$1 and source_key=$2",
            [q.source, q.source_key]);
          if (seen.rows.length) {
            expect(seen.rows).toHaveLength(1);
            expect(socket.isPaused()).toBe(true);
            return seen.rows[0].job_id as string;
          }
          await pause(5);
        } while (performance.now() < until);
        throw new Error("no committed birth while the caller was disconnected from its reply");
      } finally {
        // pg closes the socket immediately when a query is outstanding.
        await c.end();
        expect(socket.destroyed).toBe(true);
        expect((await reply)[0].status).toBe("rejected");
      }
    });
    await again(w, q, job);
  });

  const steps = [
    ["principals", "new.kind='external'"], ["jobs", "new.status='received'"], ["job_births", "true"],
    ["screenings", "new.what='brief' and new.answer='passed'"],
    ...["job.opened", "part.ready", "job.routed", "job.waiting"].map(type => ["events", "new.type='" + type + "'"]),
    ...["check", "work"].map(kind => ["events", "new.type='part.opened' and new.payload->>'kind'='" + kind + "'"]),
    ...[1, 2, 3, 4, 5, 6, 7].map(n => ["desk_entries", "new.number=" + n]),
    ["parts", "new.rule='halal.screen'"],
    ...[3, 4, 2].map(n => ["parts", "new.rule is distinct from 'halal.screen' and new.cap=" + n]),
    // Fail on each opening that adds edges. The screen has none.
    ...[3, 4, 2].map(n => ["part_dependencies", "(select cap from os.parts where id=new.part_id)=" + n]),
    ["parts", "new.status='ready'", "update"],
    ["jobs", "new.status='routed'", "update"], ["jobs", "new.status='waiting'", "update"],
    ["alerts", "true"],
  ];
  for (const [table, condition, action = "insert"] of steps) {
    check(test, "W1 Rollback after " + table + " / " + condition, async w => {
      await expand(w);
      await version(w, [w.otherSeat]);
      const q = mail(w);
      await plant(w, "after " + action, table,
        `if ${condition} then raise exception 'birth probe' using errcode='P0024'; end if;`, async () => {
          expect(await unchanged(w, () => rejected(w.owner, opening(q))))
            .toMatchObject({ code: "P0024", message: "birth probe" });
        });
      const job = await born(w, q);
      expect(await one(w.reader, `select status,waits_on,
        (select count(*)::int from os.screenings where job_id=j.id and what='brief' and answer='passed') as screened,
        (select count(*)::int from os.parts where job_id=j.id) as parts,
        (select count(*)::int from os.desk_entries where job_id=j.id) as entries,
        (select count(*)::int from os.part_dependencies where job_id=j.id) as edges
        from os.jobs j where id=$1`, [job])).toEqual({ status: "waiting", waits_on: "need", screened: 1, parts: 4, entries: 7, edges: 6 });
    });
  }

  for (const code of ["55P03", "57014", "40001", "40P01"]) {
    check(test, "W2 Company send / " + code, async w => {
      const q = mail(w);
      // A test trigger on the owner's view intercepts the company topic
      // alone for the fault. The successful-send case uses the real view.
      await plant(w, "instead of insert", "realtime_messages",
        `if new.topic='os:company:${w.company}' then raise exception 'send probe' using errcode='${code}'; end if;`,
        async () => {
          if (code !== "55P03") {
            expect(await unchanged(w, () => rejected(w.owner, opening(q))))
              .toMatchObject({ code, message: "send probe" });
            return;
          }
          const id = await born(w, q);
          expect(await one(w.reader, `select j.status,e.payload,e.look_failed from os.jobs j
            join os.events e on e.job_id=j.id where j.id=$1 and e.type='job.opened'`, [id]))
            .toEqual({ status: "routed", payload: { through: "client", look: "55P03" }, look_failed: null });
        });
      if (code !== "55P03") await born(w, q);
    });
  }

  check(test, "W3 A failed job send has its own field", async w => {
    await plant(w, "instead of insert", "realtime_messages",
      "if new.topic like 'os:job:%' then raise exception 'job send' using errcode='55P03'; end if;",
      async () => {
        const job = await born(w, mail(w));
        expect(await one(w.reader, `select payload,look_failed from os.events
          where job_id=$1 and type='job.opened'`, [job]))
          .toEqual({ payload: { through: "client" }, look_failed: "55P03" });
      });
  });
}
