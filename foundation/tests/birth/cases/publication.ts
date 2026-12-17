import { check } from "../fixtures/screened.ts";
import { expect } from "vitest";
import { meet } from "../../desk/fixtures/barrier.ts";
import { one } from "../../runs/fixtures/stage.ts";
import { asOwner, bookRow, born, first, mail, put, type Scene, type Step } from "../fixtures/scene.ts";
import { need } from "../fixtures/work.ts";

// All four writes belong to the same publication, including the edge.
async function publish(w: Scene, book: string) {
  await bookRow(w, book, 2);
  expect((await w.owner.query(...need(w, book, w.otherSeat))).rowCount).toBe(1);
  await first(w, { place: 3, kind: "check", origin: "class", rule: "quality.review", seat_role_id: w.otherSeat });
  await put(w, "job_type_part_needs", { job_type_id: w.type, place: 3, needs_place: 2 });
}

async function coherent(w: Scene, job: string, book: string, order: "old" | "new" | "either") {
  const row = await one(w.reader, "select book_id,status,waits_on from os.jobs where id=$1", [job]);
  const fresh = order === "either" ? row.book_id === book : order === "new";
  expect(row).toEqual(fresh
    ? { book_id: book, status: "waiting", waits_on: "need" }
    : { book_id: w.book, status: "routed", waits_on: null });
  const parts = await w.reader.query(`select kind,origin,rule,status,mandatory,seat_role_id from os.parts
    where job_id=$1 order by kind desc,rule`, [job]);
  expect(parts.rows).toEqual([
    { kind: "work", origin: "own", rule: null, status: "waiting", mandatory: true, seat_role_id: w.seat },
    { kind: "check", origin: "class", rule: "halal.screen", status: "ready", mandatory: true, seat_role_id: w.otherSeat },
    ...(fresh ? [{ kind: "check", origin: "class", rule: "quality.review", status: "waiting", mandatory: true, seat_role_id: w.otherSeat }] : []),
  ]);
  const edges = await w.reader.query(`select coalesce(p.rule,p.kind) as kind, coalesce(n.rule,n.kind) as needs from os.part_dependencies d
    join os.parts p on p.id=d.part_id join os.parts n on n.id=d.needs_id where d.job_id=$1 order by 1,2`, [job]);
  expect(edges.rows).toEqual([
    ...(fresh ? [{ kind: "quality.review", needs: "halal.screen" }, { kind: "quality.review", needs: "work" }] : []),
    { kind: "work", needs: "halal.screen" },
  ]);
  expect((await w.owner.query("select * from os.fn_needs_unmet($1)", [book])).rows)
    .toEqual([{ book, seat_role: w.otherSeat, tool: w.tool }]);
}

export function publication(test: Step) {
  check(test, "G9 Publication before the deal lock clears gives the new policy", async w => {
    const book = w.id();
    await asOwner(async rival => {
      await w.owner.query("begin");
      await one(w.owner, "select id from os.deals where id=$1 for no key update", [w.deal]);
      const job = await meet(w, w.owner, rival, "commit", () => born(w, mail(w), rival), () => publish(w, book));
      await coherent(w, job, book, "new");
    });
  });

  check(test, "G10b A birth commits before the pending publication and keeps the old policy", async w => {
    const book = w.id();
    await asOwner(async rival => {
      await w.owner.query("begin");
      await publish(w, book);
      const job = await born(w, mail(w), rival);
      expect(await one(w.reader, `select book_id,exists(select from os.books where id=$2) as published
        from os.jobs where id=$1`, [job, book])).toEqual({ book_id: w.book, published: false });
      await w.owner.query("commit");
      await coherent(w, job, book, "old");
    });
  });

  for (const point of ["jobs", "contact principal", "books", "job_type_parts"]) {
    const inserting = point === "jobs";
    const title = inserting ? "G10 Publication at the job insert leaves the old policy"
      : "G11 No mixed policy across a wait on " + point;
    check(test, title, async w => {
      const book = w.id();
      await asOwner(async rival => {
        await w.owner.query("begin");
        if (point === "contact principal") {
          await put(w, "principals", { id: w.id(), kind: "external", contact_id: w.contact });
        } else if (inserting) {
          // Compatible with the master's load query, not the job insert.
          await w.owner.query("lock table os.jobs in share mode");
        } else {
          // A fresh backend must acquire AccessShare while preparing the read.
          // In a split implementation this can stop the second SELECT after the
          // first. A single statement may take either snapshot at this barrier.
          await w.owner.query("lock table os." + point + " in access exclusive mode");
        }
        const { pid } = await one(rival, "select pg_backend_pid() as pid");
        const job = await meet(w, w.owner, rival, "commit", () => born(w, mail(w), rival), async () => {
          const wait = await one(w.reader, `select locktype,mode,relation=to_regclass($2) as target
            from pg_locks where pid=$1 and not granted`, [pid, point === "contact principal" ? null : "os." + point]);
          if (point === "contact principal") expect(wait.locktype).toBe("transactionid");
          else expect(wait).toEqual({ locktype: "relation", mode: inserting ? "RowExclusiveLock" : "AccessShareLock", target: true });
          await publish(w, book);
        });
        await coherent(w, job, book, inserting ? "old" : "either");
      });
    });
  }
}
