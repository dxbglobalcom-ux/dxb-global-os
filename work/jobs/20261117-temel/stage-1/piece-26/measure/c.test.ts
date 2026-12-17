// Numbers 5-7 on the tree's own chain: os.needs_sweep over 2,000 jobs waiting on a choice (0, 1, 2,000 answered),
// os.fn_answers over 5,000 events of a job among 200,000 of others (with and without events_job_idx),
// os.fn_artifacts for a job of 200 versions among 200,000 versions of other jobs.
// The 2,000 jobs are copies of one real waiting job, written by the owner with the move guard switched off for the copy.
import { describe, expect } from "vitest";
import { instance } from "../../../../../../foundation/tests/runs/fixtures/instance.ts";
import { add } from "../../../../../../foundation/tests/birth/fixtures/scene.ts";
import { scene } from "../../../../../../foundation/tests/birth/fixtures/screened.ts";
import { ask, gate, signIn } from "../../../../../../foundation/tests/artifacts/fixtures/world.ts";
import { pair, sentBack } from "../../../../../../foundation/tests/artifacts/fixtures/decision.ts";
import { status } from "../../../../../../foundation/tests/halal/fixtures/answers.ts";
import { one } from "../../../../../../foundation/tests/runs/fixtures/stage.ts";
import { between, clone, door, plan, say, thrice } from "./common.ts";

const N = 2000;

describe("piece 26 measure C", () => instance((test, sysid) => {
  signIn(test, sysid);
  test("C numbers 5 to 7", 150_000, () => scene(async w => {
    w.giver = await add(w, "principals", { kind: "external", contact_id: w.contact });
    for (const c of [w.engine, w.owner, w.reader]) await c.query("set statement_timeout = '150s'");
    const job = await pair(w);
    const { run } = await gate(w, job, "choice");
    const asked = await ask(w, run, "choice", [1, 2]);
    await sentBack(w, run);
    await status(w, job, "waiting", "choice");

    // The copies: job, its parts, the gate's run and its question.
    const o = w.owner;
    await o.query("begin");
    await o.query("alter table os.jobs disable trigger jobs_moved; alter table os.parts disable trigger parts_moved");
    await o.query(`create temp table m as select g, gen_random_uuid() job, gen_random_uuid() run, gen_random_uuid() ask
      from generate_series(1,${N}) g`);
    await o.query("create temp table pm as select m.g, p.id old, gen_random_uuid() new from m cross join os.parts p where p.job_id=$1", [job]);
    say(`5. jobs ${await clone(o, "os.jobs", "j", { id: "m.job" }, "from os.jobs j cross join m where j.id=$1", [job])}` +
      ` parts ${await clone(o, "os.parts", "p", { id: "pm.new", job_id: "m.job" },
        "from os.parts p join pm on pm.old=p.id join m on m.g=pm.g")}` +
      ` runs ${await clone(o, "os.runs", "r", { id: "m.run", job_id: "m.job", part_id: "pm.new" },
        "from os.runs r join pm on pm.old=r.part_id join m on m.g=pm.g where r.id=$1", [run])}` +
      ` asks ${await clone(o, "os.asks", "q", { id: "m.ask", job_id: "m.job", part_id: "pm.new", run_id: "m.run" },
        "from os.asks q join pm on pm.old=q.part_id join m on m.g=pm.g where q.id=$1", [asked])}`);
    await o.query("alter table os.jobs enable always trigger jobs_moved; alter table os.parts enable always trigger parts_moved");
    await o.query("commit");
    await o.query("analyze os.jobs; analyze os.parts; analyze os.runs; analyze os.asks; analyze os.choices");
    const waiting = await one(w.reader, "select count(*)::int n from os.jobs where status='waiting' and waits_on='choice'");
    say(`5. jobs waiting on a choice: ${waiting.n}`);

    // 5. The sweep, as the engine calls it, rolled back each time; then the candidate query's plan as the owner.
    const candidates = between(door("needs_sweep.sql"), "for candidate in\n", "\n  loop");
    const answer = (where: string) => o.query(`insert into os.choices (ask_id,kind,picked,words,decided_by,decided_at)
      select m.ask,'choice',null,'Revise',$1,clock_timestamp() from m where ${where}`, [w.ceo]);
    for (const [label, where] of [["0 answered", ""], ["1 answered (the last copy)", `g=${N}`], [`${N} answered`, `g<${N}`]]) {
      if (where) await answer(where);
      let reply = "";
      await thrice(async () => {
        await w.engine.query("begin");
        try { reply = JSON.stringify((await w.engine.query("select * from os.needs_sweep()")).rows[0]); }
        finally { await w.engine.query("rollback"); }
      }, `5. needs_sweep, ${label}`);
      say(`   reply ${reply}`);
      say("   candidate query plan:\n" + await plan(o, candidates));
    }

    // 6. fn_answers: 200,000 events of the copies and 5,000 of copy 1 interleaved, 50 of them its answer.
    const target = await one(o, "select job, ask from m where g=1");
    const filler = (await one(o, `select slug from os.event_types where slug not in
      ('choice.answered','verdict.given','approval.answered','screen.answered') order by slug limit 1`)).slug;
    const ins = await o.query(`insert into os.events (type, actor_id, payload, job_id, company_id, client_id)
      select case when k%41=0 and k%4100=0 then 'choice.answered' else $1 end, $2,
             case when k%41=0 and k%4100=0 then jsonb_build_object('ask',$3::text) else '{}'::jsonb end,
             case when k%41=0 then $4::uuid else m.job end, $5::uuid, (select client_id from os.jobs where id=$4::uuid)
        from generate_series(1,205000) k join m on m.g = k%${N}+1`, [filler, w.ceo, target.ask, target.job, w.company]);
    await o.query("analyze os.events");
    const ev = await one(o, `select count(*)::int total, count(*) filter (where job_id=$1)::int mine,
      count(*) filter (where job_id=$1 and type='choice.answered')::int answers from os.events`, [target.job]);
    say(`\n6. events inserted ${ins.rowCount}; in the table ${ev.total}, of the job ${ev.mine}, its answers ${ev.answers}`);
    const loop = between(door("fn_answers.sql"), "for item in\n", "\n  loop").replaceAll("fn_answers.job", "$1::uuid");
    let head = "";
    await thrice(async () => { head = (await one(o, "select headline from os.fn_answers($1)", [target.job])).headline; },
      "6. fn_answers with events_job_idx");
    say(`   headline ${head}\n   loop query plan:\n` + await plan(o, loop, [target.job]));
    await o.query("begin");
    await o.query("drop index os.events_job_idx");
    await thrice(() => one(o, "select headline from os.fn_answers($1)", [target.job]), "6. fn_answers without the index");
    say("   loop query plan without:\n" + await plan(o, loop, [target.job]));
    await o.query("rollback");

    // 7. fn_artifacts: 100 versions on each copy's run, 198 more on the real job's work run.
    const files = "artifact 1\n" + "ab".repeat(32) + " 4 page.txt\n";
    const hash = `encode(sha256(convert_to($1::text,'UTF8')),'hex')`;
    const others = await o.query(`insert into os.artifacts (job_id,number,name,base,version,about,files,hash,part_id,run_id,made_by,made_at)
      select r.job_id, k, 'n'||k, 0, 1, 'Sheet', $1, ${hash}, r.part_id, r.id, $2, clock_timestamp()
        from m join os.runs r on r.id=m.run cross join generate_series(1,100) k`, [files, w.service]);
    const maker = await one(o, "select run_id, part_id, made_by from os.artifacts where job_id=$1 and number=1", [job]);
    const mine = await o.query(`insert into os.artifacts (job_id,number,name,base,version,about,files,hash,part_id,run_id,made_by,made_at)
      select $3, k+2, 'x'||k, 0, 1, 'Sheet', $1, ${hash}, $4, $5, $2, clock_timestamp() from generate_series(1,198) k`,
      [files, maker.made_by, job, maker.part_id, maker.run_id]);
    await o.query("analyze os.artifacts; analyze os.artifact_checks; analyze os.approvals");
    say(`\n7. versions of other jobs ${others.rowCount}; of the job ${2 + (mine.rowCount ?? 0)}`);
    let rows = 0;
    await thrice(async () => { rows = (await o.query("select * from os.fn_artifacts($1)", [job])).rowCount ?? 0; },
      "7. fn_artifacts");
    say(`   rows ${rows}`);
    const body = between(door("fn_artifacts.sql"), "return query\n", ";\nend").replaceAll("$1", "$1::uuid");
    say("   query plan:\n" + await plan(o, body, [job]));
    expect(rows).toBe(200);

    // Close the copies so the scene's own cleanup has only its own jobs to end.
    await o.query("begin");
    await o.query("alter table os.jobs disable trigger jobs_moved");
    const closed = await o.query("update os.jobs set status='cancelled', waits_on=null where id in (select job from m)");
    await o.query("alter table os.jobs enable always trigger jobs_moved");
    await o.query("commit");
    say(`copies closed ${closed.rowCount}`);
    await o.query("analyze os.jobs");
    say("5b. candidate plan with the 2,000 copies closed:\n" + await plan(o, candidates));
    await o.query("begin");
    await o.query("create index jobs_open_status_idx on os.jobs (status) where status in ('received','routed','working','waiting')");
    await o.query("analyze os.jobs");
    say("5b. the same with a partial index on status (tried once, rolled back):\n" + await plan(o, candidates));
    await o.query("rollback");
  }));
}));
