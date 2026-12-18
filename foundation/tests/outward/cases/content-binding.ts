import { expect } from "vitest";
import { end, rejected } from "../../artifacts/fixtures/world.ts";
import { born, deal, mail, type Step } from "../../birth/fixtures/scene.ts";
import { screening } from "../../birth/fixtures/screened.ts";
import { blocked } from "../../halal/fixtures/gate.ts";
import { call, one, scalar, take } from "../../runs/fixtures/stage.ts";
import { deny, unchanged } from "../fixtures/authority.ts";
import { bind, content, current, fault, read, record, report } from "../fixtures/content.ts";
import { binary, readDelivery } from "../fixtures/delivery.ts";

export function binding(test: Step) {
  content(test, "C1 A delivery report cannot change version, even to its byte-identical twin", async w => {
    const d = await readDelivery(w, { twin: true });
    expect(d.twin).toBeTypeOf("number");
    const twin = { ...d, artifact: d.twin! };
    expect(await one(w.reader, "select hash from os.artifacts where job_id=$1 and number=$2", [d.job, twin.artifact]))
      .toEqual({ hash: d.hash });
    await deny(w, report(d, await current(w)), "screen.not_read");
    await deny(w, call("order_read", d.readRun), "screen.other_part");
    await deny(w, call("rulings_read", d.readRun), "22023");
    await deny(w, call("screen_report", d.readRun, "clear", await current(w), null, null, null), "22023");
    await deny(w, call("artifact_check", d.readRun, twin.artifact, true, null), "check.not_a_checker");
    const at = await bind(w, d);
    await unchanged(w, () => bind(w, d));
    for (const q of [read(twin), report(twin, at), fault(twin)]) await deny(w, q, "screen.other_version");
    await record(w, d, at);
    await end(w, d.readRun);
    await deny(w, read(d), "run.not_current");
    await deny(w, report(twin, at), "screen.reported");
    await deny(w, report(d, at, { about: "Different" }), "screen.reported");
    expect(await unchanged(w, () => one(w.engine, ...report(d, at)))).toEqual({ screen_report: "passed" });
  });

  content(test, "C2 Order-only signatures still work and the first reader cannot act as a quality checker", async w => {
    const job = await born(w, mail(w));
    const run = await take(w, await screening(w, job));
    const at = await current(w);
    const args = [run, "clear", at, null, null, null];
    const files = [Buffer.from("Paper")];
    await deny(w, binary("rulings_read", [run, 1], files), "22023");
    await deny(w, binary("screen_report", [...args, 1], files), "22023");
    await deny(w, call("artifact_check", run, 1, true, null), "check.not_a_checker");
    await deny(w, call("delivery_unreadable", run, 1, "damaged"), "screen.other_part");
    expect((await w.engine.query(...call("order_read", run))).rows[0].name).toBe("headline");
    expect((await one(w.engine, ...call("rulings_read", run))).ruling_at).toBe(at);
    expect(await scalar(w.engine, "screen_report", ...args)).toBe("passed");
    await end(w, run);
    expect(await unchanged(w, () => scalar(w.engine, "screen_report", ...args, null, null))).toBe("passed");
    expect(await one(w.reader, "select subject,artifact,manifest_hash from os.screenings where run_id=$1", [run]))
      .toEqual({ subject: "order", artifact: null, manifest_hash: null });
    await deny(w, binary("screen_report", [...args, 1], files), "22023");
  });

  content(test, "C3 A verified manifest is complete, dense, in order and rechecked even on replay", async w => {
    const d = await readDelivery(w, { files: {
      "a.txt": Buffer.from("First"), "b.txt": Buffer.alloc(0), "c.css": Buffer.from("Third"),
    } });
    const [a, empty, b] = d.files;
    const at = await current(w);
    const broken = [[a, b], [a, empty, b, empty], [b, empty, a], [a, empty, a],
      [a, empty, b.subarray(1)], [Buffer.from("Firsu"), empty, b]];
    for (const files of broken) await deny(w, read({ ...d, files }), "screen.bad_contents");
    for (const q of [
      read({ ...d, files: [] }), call("rulings_read", d.readRun, null, null),
      call("rulings_read", d.readRun, d.artifact, null), binary("rulings_read", [d.readRun, null], d.files),
    ]) await deny(w, q, "22023");
    for (const array of ["array[$3::bytea,null,$4::bytea]", "array[array[$3::bytea,$4::bytea]]",
      "array_fill($3::bytea,array[3],array[0])"]) {
      await deny(w, ["select * from os.rulings_read($1,$2," + array + ")",
        [d.readRun, d.artifact, a, ...(array.includes("$4") ? [b] : [])]], "22023");
    }
    await bind(w, d);
    for (const files of broken) {
      await deny(w, read({ ...d, files }), "screen.bad_contents");
      await deny(w, report({ ...d, files }, at), "screen.bad_contents");
    }
    // A verified empty file is still required. Ask for the opaque member.
    const doubt = { answer: "doubt", about: "Empty member" } as const;
    await record(w, d, at, doubt, "asked");
    await end(w, d.readRun);
    await deny(w, report({ ...d, files: broken[0] }, at, doubt), "screen.bad_contents");
    expect(await unchanged(w, () => one(w.engine, ...report(d, at, doubt)))).toEqual({ screen_report: "asked" });
  });

  content(test, "C4 The same local number on another real job cannot supply bytes", async w => {
    const d = await readDelivery(w, { files: { "leaf.txt": Buffer.from("Alpha") } });
    const { profile_id: profile } = await one(w.reader,
      "select profile_id from os.job_completion_terms where job_id=$1", [d.job]);
    expect(profile).toEqual(expect.any(String));
    const other = { ...w, deal: await deal(w) };
    const peer = await readDelivery(other, { profile, files: { "leaf.txt": Buffer.from("Bravo") } });
    expect(peer.job).not.toBe(d.job);
    expect(peer.artifact).toBe(d.artifact);
    expect(peer.hash).not.toBe(d.hash);
    await deny(w, read({ ...d, files: peer.files }), "screen.bad_contents");
    const at = await bind(w, d);
    await deny(w, report({ ...d, files: peer.files }, at), "screen.bad_contents");
    await record(other, peer, await bind(other, peer));
    await record(w, d, at);
  });

  content(test, "C5 A cancelled first read leaves no binding and a clean retry succeeds", async w => {
    const d = await readDelivery(w);
    await unchanged(w, async () => {
      await w.owner.query("begin");
      const { pid } = await one(w.owner, "select pg_backend_pid() pid from os.jobs where id=$1 for update", [d.job]);
      const reply = rejected(w.engine, read(d));
      try {
        const caller = await blocked(w, pid, "os.jobs");
        expect(await one(w.reader, `select pg_cancel_backend(pid) stopped from pg_stat_activity
          where pid=$1 and datname=current_database() and usename='os_engine'
            and $2=any(pg_blocking_pids(pid))`, [caller, pid])).toEqual({ stopped: true });
        expect((await reply).code).toBe("57014");
      } finally {
        await w.owner.query("rollback");
        await Promise.allSettled([reply]);
      }
    });
    const at = await bind(w, d);
    await record(w, d, at);
    await end(w, d.readRun);
    await deny(w, read(d), "run.not_current");
  });
}
