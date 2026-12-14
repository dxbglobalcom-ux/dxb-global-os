// T06 — a due time wakes its owner and never satisfies a dependency; each due occurrence is claimed once;
// due while the engine was down fires once on return unless not_after passed; a part is ready only when
// its dependencies are met; a failed dependency; a dependency added to a running job.
import { check, done, dropSchemas, jobRow, native, newBoss, pool, sleep } from "./lib.ts";
import { randomUUID } from "node:crypto";

const BOSS = "t06_boss";
const p = pool(20);
await dropSchemas(p, BOSS);
const boss = await newBoss(BOSS);
for (const q of ["work", "wake", "wake2"]) await boss.createQueue(q, { retryLimit: 1000, expireInSeconds: 3600 });
await boss.createQueue("brittle", { retryLimit: 0, expireInSeconds: 3600 });

// a) P waits for the client's sample; C depends on P; a reminder W for P's owner comes due.
{
  const ids = await boss.flow([{ ref: "P", name: "work", data: { part: "P" } }, { ref: "C", name: "work", data: { part: "C" }, dependsOn: ["P"] }]);
  const [p1]: any[] = await boss.fetch("work");
  await boss.sendAfter("wake", { owner: "master", about: ids.P }, null, 1);
  await sleep(1300);
  const [w]: any[] = await boss.fetch("wake");
  await boss.complete("wake", w.id);
  await boss.resolveFlow();
  const cAfterWake = await p.query(`select state, blocked, pending_dependencies from ${BOSS}.job where id = $1`, [ids.C]);
  const fetchAfterWake: any[] = await boss.fetch("work");
  await boss.complete("work", p1.id);
  const fetchBeforeResolve: any[] = await boss.fetch("work");
  await boss.resolveFlow();
  const fetchAfterResolve: any[] = await boss.fetch("work");
  check("T06a the due wake fired and was handled; C stayed blocked; C became ready only after P completed and the resolver ran", w?.data?.about === ids.P && cAfterWake.rows[0].blocked === true && fetchAfterWake.length === 0 && fetchBeforeResolve.length === 0 && fetchAfterResolve[0]?.id === ids.C,
    { wakeFired: !!w, cAfterWake: cAfterWake.rows[0], fetchAfterWake: fetchAfterWake.length, fetchAfterParentCompleteBeforeResolver: fetchBeforeResolve.length, fetchAfterResolver: fetchAfterResolve[0]?.id === ids.C ? "C" : fetchAfterResolve.length });
  native("T06a a wake is a separate job: nothing in pg-boss lets it count as a dependency unless a flow names it so", "flow() is the only place a dependency is made (docs: jobs.md 'Flows')");
}

// b) one due occurrence, scheduled twice (same occurrence key) and fetched by 8 concurrent fetchers.
{
  const occurrence = randomUUID();
  const first = await boss.sendAfter("wake2", { occ: 1 }, { id: occurrence }, 1);
  const second = await boss.sendAfter("wake2", { occ: 1 }, { id: occurrence }, 1);
  await sleep(1300);
  const got = await Promise.all(Array.from({ length: 8 }, () => boss.fetch("wake2")));
  const claims = got.flat().length;
  check("T06b one occurrence: the second scheduling is refused (same id), 8 concurrent fetchers claim it once", first === occurrence && second === null && claims === 1, { first: first === occurrence, second, claims });
}

// c) due while the engine was down: A (not_after +10 s) and B (not_after +2 s), due at +1 s; the engine
//    is back at +4 s. pg-boss fires both; not_after is the layer's check at firing.
{
  const now = Date.now();
  const a = await boss.sendAfter("wake", { name: "A", notAfter: now + 10_000 }, null, 1);
  const b = await boss.sendAfter("wake", { name: "B", notAfter: now + 2_000 }, null, 1);
  await sleep(4000);
  const fired: string[] = [], returnedUnfired: string[] = [];
  for (;;) {
    const [j]: any[] = await boss.fetch("wake");
    if (!j) break;
    if (Date.now() > j.data.notAfter) returnedUnfired.push(j.data.name); else fired.push(j.data.name);
    await boss.complete("wake", j.id);
  }
  const again: any[] = await boss.fetch("wake");
  check("T06c due while down: A fires once on return; B (not_after passed) is returned unfired by the layer's check; nothing fires twice", fired.join() === "A" && returnedUnfired.join() === "B" && again.length === 0, { fired, returnedUnfired, fetchedAgain: again.length, aId: !!a, bId: !!b });
  native("T06c not_after has no place in pg-boss: both came due and were handed out; the layer judged them", { pgBossHandedOut: fired.length + returnedUnfired.length });
}

// d) a dependency that failed: the child waits for ever, with no event.
{
  const ids = await boss.flow([{ ref: "P", name: "brittle" }, { ref: "C", name: "work", dependsOn: ["P"] }]);
  const [pp]: any[] = await boss.fetch("brittle");
  await boss.fail("brittle", pp.id, { reason: "gave up" });
  await boss.resolveFlow();
  await sleep(1100);
  await boss.supervise();
  const parent = await jobRow(p, BOSS, ids.P);
  const child = (await p.query(`select state, blocked, pending_dependencies from ${BOSS}.job where id = $1`, [ids.C])).rows[0];
  native("T06d parent failed for good; the child after resolver and supervise", { parent: parent.state, child });
  check("T06d confirmed: a child of a failed parent stays blocked with nothing raised (plan: 'blocked with an event, never waits for ever')", parent.state === "failed" && child.blocked === true && child.state === "created", { parent: parent.state, child });
}

// e) a dependency added to a running job: a new part that depends on a part already born.
{
  const running = (await boss.send("work", { part: "already running" })) as string;
  let refused = "accepted";
  try {
    await boss.flow([{ ref: "new", name: "work", dependsOn: [running] }, { ref: "other", name: "work" }]);
  } catch (e) { refused = (e as Error).message; }
  check("T06e confirmed: flow() cannot make a new part depend on a job that already exists", refused !== "accepted", { refused });
}

await boss.stop({ graceful: false });
await dropSchemas(p, BOSS);
await p.end();
done();
