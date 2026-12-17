import { check, clear } from "../fixtures/screened.ts";
import { expect } from "vitest";
import { call, one, take } from "../../runs/fixtures/stage.ts";
import { rejected, transaction } from "../../memory/fixtures/doors.ts";
import { endings } from "../../desk/fixtures/barrier.ts";
import { add, asOwner, bookRow, born, mail, own, put, unchanged, type Scene, type Step } from "../fixtures/scene.ts";
import { give, need, onlyPart, version } from "../fixtures/work.ts";

async function closed(w: Scene, book: string, seat: string) {
  const err = await unchanged(w, () => rejected(w.owner, need(w, book, seat)));
  expect(err).toMatchObject({ code: "23001", message: expect.stringMatching(/^os\.fn_book_signed: \S/) });
}

// Keep every grant still legal, removing just the one made impossible in
// the second statement. Each change must also move at least one grant.
const wall = `with r as (update os.seat_roles set wall='unwalled' where id=$1 returning id,wall),
  removed as (delete from os.seat_role_tools where seat_role_id=$1 and tool_reach='machine')
  update os.seat_role_tools g set seat_role_wall=r.wall from r
  where g.seat_role_id=r.id and g.tool_reach='door'`;
const reach = `with t as (update os.tools set reach='machine' where id=$1 returning id,reach),
  removed as (delete from os.seat_role_tools where tool_id=$1 and seat_role_wall='unwalled')
  update os.seat_role_tools g set tool_reach=t.reach from t
  where g.tool_id=t.id and g.seat_role_wall='walled'`;

function signingGuards(test: Step) {
  for (const [when, offset] of [["later", 1], ["earlier", -1], ["own", 0]] as const) {
    check(test, "N14 A book inserted with a written transaction number / " + when, async w => {
      const id = w.id();
      const sql = `insert into os.books(id,job_type_id,version,path,hash,signed_in)
        values ($1,$2,2,$3,repeat('a',64),(pg_current_xact_id()::text::bigint+$4::bigint)::text::xid8)
        returning pg_current_xact_id()::text xid`;
      const params = [id, w.type, "books/" + id, offset];
      if (offset === 0) {
        const inserted = await one(w.owner, sql, params);
        expect(await one(w.reader, "select signed_in::text xid from os.books where id=$1", [id])).toEqual(inserted);
      } else {
        const error = await unchanged(w, () => rejected(w.owner, [sql, params]));
        expect(error).toMatchObject({ code: "23001", where: expect.stringMatching(/\bfn_book_signed\(\)/) });
      }
    });
  }

  check(test, "N15 The signing guard refuses a machine tool for an unwalled seat", async w => {
    const book = w.id();
    const tool = await add(w, "tools", { slug: "file_" + w.slug.replaceAll("-", "_"), reach: "machine" });
    await one(w.owner, "update os.seat_roles set wall='unwalled' where id=$1 returning id", [w.otherSeat]);
    await transaction(w.owner, async () => {
      await bookRow(w, book, 2);
      await w.owner.query(...need(w, book, w.seat, tool));
      await w.owner.query(...need(w, book, w.otherSeat));
      const error = await unchanged(w, () => rejected(w.owner, need(w, book, w.otherSeat, tool)));
      expect(error).toMatchObject({ code: "23514", where: expect.stringMatching(/\bfn_book_signed\(\)/) });
    });
  });

  for (const first of ["wall", "reach"]) {
    check(test, "N16 A signed need survives a change with the grants and then holds the job / " + first + " first", async w => {
      const other = await add(w, "tools", { slug: "more_" + w.slug.replaceAll("-", "_"), reach: "door" });
      await put(w, "seat_role_tools", { seat_role_id: w.seat, seat_role_wall: "walled", tool_id: other, tool_reach: "door" });
      await give(w, w.otherSeat);
      const book = await version(w, [w.seat]);
      const job = await born(w, own(w));
      const changeWall = () => w.owner.query(wall, [w.seat]);
      const changeReach = () => w.owner.query(reach, [w.tool]);
      const [move, finish] = first === "wall" ? [changeWall, changeReach] : [changeReach, changeWall];
      expect((await move()).rowCount).toBe(2);
      expect(await one(w.reader, `select seat_role_wall,tool_reach from os.seat_role_tools
        where seat_role_id=$1 and tool_id=$2`, [w.seat, w.tool])).toEqual(first === "wall"
        ? { seat_role_wall: "unwalled", tool_reach: "door" } : { seat_role_wall: "walled", tool_reach: "machine" });
      expect((await w.owner.query(...call("fn_needs_unmet", book))).rows).toEqual([]);
      expect(await one(w.engine, ...call("needs_sweep"))).toEqual({ answer: "nothing", job: null });
      expect((await finish()).rowCount).toBe(1);
      expect(await one(w.reader, `select s.wall,t.reach from os.book_tools b
        join os.seat_roles s on s.id=b.seat_role_id join os.tools t on t.id=b.tool_id
        where b.book_id=$1`, [book])).toEqual({ wall: "unwalled", reach: "machine" });
      expect(await one(w.owner, ...call("fn_needs_unmet", book))).toEqual({ book, seat_role: w.seat, tool: w.tool });
      expect(await one(w.engine, ...call("needs_sweep"))).toEqual({ answer: "waits", job });
      expect(await one(w.reader, `select j.status,j.waits_on,e.payload from os.jobs j
        join os.events e on e.id=j.status_event_id join os.alerts a on a.event_id=e.id where j.id=$1`, [job]))
        .toEqual({ status: "waiting", waits_on: "need",
          payload: { from: "routed", on: "need", seat_role: w.seat, tool: w.tool, lacking: 1 } });
    });
  }
}

export function signing(test: Step) {
  signingGuards(test);
  check(test, "N11 Signature survives savepoints and rewrites", async w => {
    const id = w.id();
    await w.owner.query("begin");
    try {
      const { xid } = await one(w.owner, "select pg_current_xact_id()::text xid");
      await bookRow(w, id, 2);
      await w.owner.query(...need(w, id, w.seat));
      await w.owner.query("savepoint signing");
      await w.owner.query(...need(w, id, w.otherSeat));
      await w.owner.query("release signing");
      expect(await one(w.owner, "select signed_in::text as xid from os.books where id=$1", [id])).toEqual({ xid });
      await w.owner.query("commit");
      expect(await one(w.reader, "select signed_in::text as xid from os.books where id=$1", [id])).toEqual({ xid });
    } finally { await w.owner.query("rollback"); }
    expect(await one(w.reader, "select count(*)::int n from os.book_tools where book_id=$1", [id])).toEqual({ n: 2 });
    const guard = await unchanged(w, () => rejected(w.owner,
      ["update os.books set signed_in=pg_current_xact_id() where id=$1", [id]]));
    expect(guard).toMatchObject({ code: "23001", message: "os.fn_fixed: signed_in of os.books is fixed once written" });
    for (const sql of [
      "update os.book_tools set seat_role_id=seat_role_id where book_id=$1",
      "delete from os.book_tools where book_id=$1", "truncate os.book_tools",
    ]) {
      const fields = await unchanged(w, () => rejected(w.owner, [sql, sql.includes("$1") ? [id] : []]));
      expect(fields).toMatchObject({ code: "23001", message: expect.stringMatching(/^os\.fn_keep: os\.book_tools /) });
    }
  });

  check(test, "N12 A later transaction cannot extend a signed list", async w => {
    await closed(w, w.book, w.seat);
    const book = await version(w, [w.seat]);
    const change = await unchanged(w, () => rejected(w.owner, [
      "update os.book_tools set seat_role_id=$2 where book_id=$1", [book, w.otherSeat],
    ]));
    expect(change).toMatchObject({ code: "23001", message: expect.stringMatching(/^os\.fn_keep: os\.book_tools /) });
    await closed(w, book, w.otherSeat);
    const job = await born(w, mail(w));
    await closed(w, book, w.otherSeat);
    const original = await one(w.reader, "select signed_in::text as xid from os.books where id=$1", [book]);
    const rewrite = "update os.books set version=version where id=$1 returning signed_in::text as xid";
    await transaction(w.owner, async () => {
      // xmin is now this transaction's. The signing xid must still be the original one.
      expect(await one(w.owner, rewrite, [book])).toEqual(original);
      await closed(w, book, w.otherSeat);
    });
    expect(await one(w.owner, rewrite, [book])).toEqual(original);
    await closed(w, book, w.otherSeat);
    const newer = await version(w, [w.seat, w.otherSeat], 3);
    const later = await born(w, own(w));
    expect(await one(w.reader, "select book_id,status from os.jobs where id=$1", [later]))
      .toEqual({ book_id: newer, status: "waiting" });
    await clear(w, job);
    await take(w, await onlyPart(w, job));
    expect(await one(w.reader, "select book_id,status from os.jobs where id=$1", [job]))
      .toEqual({ book_id: book, status: "working" });
  });

  for (const end of endings) {
    for (const signingFirst of [true, false]) {
      const mode = signingFirst ? "signing first" : "birth first";
      check(test, "N13 Independent signing / " + mode + " / " + end, async w => {
        await asOwner(async rival => {
          const book = w.id();
          const writer = signingFirst ? w.owner : rival;
          const sign = async () => {
            await writer.query("begin");
            await bookRow({ ...w, owner: writer }, book, 2);
            await writer.query(...need(w, book, w.otherSeat));
          };
          if (signingFirst) await sign();
          else await w.owner.query("begin");
          const { xid } = await one(w.owner, "select pg_current_xact_id()::text as xid");
          const job = await born(w, mail(w), signingFirst ? rival : w.owner);
          if (!signingFirst) {
            await sign();
            await writer.query("commit");
          }
          expect(await one(w.reader, "select pg_xact_status($1::xid8) as state", [xid])).toEqual({ state: "in progress" });
          await w.owner.query(end);
          const first = await w.reader.query("select book_id,status from os.jobs where id=$1", [job]);
          expect(first.rows).toEqual(!signingFirst && end === "rollback" ? [] : [{ book_id: w.book, status: "routed" }]);
          const next = await born(w, own(w));
          expect(await one(w.reader, "select book_id,status from os.jobs where id=$1", [next]))
            .toEqual(signingFirst && end === "rollback" ? { book_id: w.book, status: "routed" } :
              { book_id: book, status: "waiting" });
        });
      });
    }
  }
}
