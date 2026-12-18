import { expect } from "vitest";
import type { Scene, Step } from "../../birth/fixtures/scene.ts";
import { give, revoke, version } from "../../birth/fixtures/work.ts";
import { endings, meet, withoutWaiting } from "../../desk/fixtures/barrier.ts";
import { resumed, status } from "../../halal/fixtures/answers.ts";
import { call, engine, one, take } from "../../runs/fixtures/stage.ts";
import { held, pair, respond, sentBack } from "../fixtures/decision.ts";
import { ask, check, gate, still, type Kind } from "../fixtures/world.ts";

async function answered(w: Scene, kind: Kind) {
  const job = await pair(w);
  const { part, run } = await gate(w, job, kind);
  const id = await ask(w, run, kind, kind === "choice" ? [1, 2] : [1]);
  await sentBack(w, run);
  await respond(w, kind, id, 1, false);
  await status(w, job, "waiting", kind);
  return { w, job, part, id, kind };
}

type Wait = Awaited<ReturnType<typeof answered>>;

// EXCLUSIVE admits the candidate read but stops even a SKIP LOCKED row
// query. Change the candidate only once the server shows that exact wait.
async function between({ w, job, kind }: Wait, holder: Scene["engine"], end: typeof endings[number],
  change: () => Promise<void>) {
  const reply = await engine(async other => {
    const { pid } = await one(other, "select pg_backend_pid() pid");
    return meet(w, holder, other, end, () => one(other, ...call("needs_sweep")), async () => {
      expect(await one(w.reader, `select mode from pg_locks where pid=$1 and not granted
        and locktype='relation' and relation='os.jobs'::regclass`, [pid])).toEqual({ mode: "RowShareLock" });
      await change();
    });
  });
  if (end === "rollback") {
    expect(reply).toEqual({ answer: "resumed", job });
    await status(w, job, "working");
  } else {
    expect(["nothing", "again"]).toContain(reply.answer);
    expect(reply.job).toBeNull();
    await held(w, job, kind);
  }
}

export function sweep(test: Step, kinds: readonly Kind[] = ["choice"]) {
  for (const kind of kinds) for (const end of endings) {
    check(test, "R6 A newer unanswered question between sweep readings / " + kind + " / " + end, async w => {
      const wait = await answered(w, kind);
      const { job, part, id } = wait;
      // Only the lock needs owner rights. Resume, claim and ask all run
      // under the service login, in one transaction on this instance.
      await w.owner.query(`create function os.hold_for_sweep() returns void security definer language plpgsql
        set search_path=pg_catalog,pg_temp as $$begin lock table os.jobs in exclusive mode; end;$$;
        revoke all on function os.hold_for_sweep() from public;
        grant execute on function os.hold_for_sweep() to os_engine`);
      try {
        await w.engine.query("begin; select os.hold_for_sweep()");
        await between(wait, w.engine, end, async () => {
          expect(await one(w.engine, ...call("needs_sweep"))).toEqual({ answer: "resumed", job });
          const next = await ask(w, await take(w, part), kind, kind === "choice" ? [2, 1] : [2], "Again");
          expect(next).not.toBe(id);
        });
      } finally {
        await w.engine.query("rollback");
        await w.owner.query("drop function os.hold_for_sweep()");
      }
    });

    check(test, "R7 A required tool withdrawn between sweep readings / " + kind + " / " + end, async w => {
      await version(w, [w.seat]);
      const wait = await answered(w, kind);
      const { job } = wait;
      await withoutWaiting(w, job, async () => {
        expect(await still(w, () => one(w.engine, ...call("needs_sweep")))).toEqual({ answer: "again", job: null });
      });
      await w.owner.query("begin; lock table os.jobs in exclusive mode");
      try {
        await between(wait, w.owner, end, async () => { await revoke(w); });
        if (end === "commit") {
          await give(w);
          await resumed(w, job);
        }
      } finally { await w.owner.query("rollback"); }
    });
  }
}
