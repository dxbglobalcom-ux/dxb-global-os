import { expect } from "vitest";
import { one, take } from "../../runs/fixtures/stage.ts";
import { rejected, transaction } from "../../memory/fixtures/doors.ts";
import { endings } from "../../desk/fixtures/barrier.ts";
import { asOwner, bookRow, born, check, mail, own, unchanged, type Scene, type Step } from "../fixtures/scene.ts";
import { need, onlyPart, version } from "../fixtures/work.ts";

async function closed(w: Scene, book: string, seat: string) {
  const err = await unchanged(w, () => rejected(w.owner, need(w, book, seat)));
  expect(err).toMatchObject({ code: "23001", message: expect.stringMatching(/^os\.fn_book_signed: \S/) });
}

export function signing(test: Step) {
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
