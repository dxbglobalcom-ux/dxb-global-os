import { expect } from "vitest";
import type { Scene, Step } from "../../birth/fixtures/scene.ts";
import { called } from "../../birth/fixtures/part-opening.ts";
import { resumed } from "../../halal/fixtures/answers.ts";
import { call, one, scalar, take } from "../../runs/fixtures/stage.ts";
import { instruct, pear, respond, sentBack } from "../fixtures/decision.ts";
import { inspect, read, work } from "../fixtures/versions.ts";
import { ask, check, end, gate, hash, list, make, open, rejected, rpc, start, still } from "../fixtures/world.ts";

const pine = "artifact 1\n7859fff77202a94fe95933600c98c5b7ec3f858f64150ad75816eaf1cda1a2a9 4 page.txt\n";
const joined = "artifact 1\n69318b0c6a928e7e61624740d7382f513070ab28aa832b1da1d5e16995ae6a8b 6 page.txt\n";
const revised = "artifact 1\na95671b6583aa676ba510fea23eb8ceb17f2741084896d2a615dab259dbbeee4 7 page.txt\n";
const pearHash = "65cc42eca35880ff249659b91420b3b7d72a85107f6b810b10317be5133d8892";
const pineHash = "726a9388fa88ed8cfe8dd6991d0c7a652a5cc351b4a93a298613d141f1b18459";
const joinedHash = "3ae5f6920f940c6a4e8f2225382574b46b0d61f231860cb19d13fc24222c8ca8";
const revisedHash = "e468780a294f9c4222673df70264215a98c7f51d13bd90b408e6b8eb1d034a51";

async function exact(w: Scene, job: string) {
  await w.owner.query(`create table os.bound_version(job uuid not null, artifact integer not null, hash text not null,
    constraint bound_version_fkey foreign key(job,artifact,hash) references os.artifacts(job_id,number,hash) on delete restrict)`);
  try {
    const sql = "insert into os.bound_version values ($1,4,$2)";
    await w.owner.query(sql, [job, joinedHash]);
    expect(await still(w, () => rejected(w.owner, [sql, [job, revisedHash]])))
      .toMatchObject({ code: "23503", constraint: "bound_version_fkey" });
    expect((await w.reader.query("select * from os.bound_version")).rows)
      .toEqual([{ job, artifact: 4, hash: joinedHash }]);
  } finally { await w.owner.query("drop table os.bound_version"); }
}

export function story(test: Step) {
  check(test, "S2 Worker doors write neither choice nor verdict, and each judgement stands alone", async w => {
    const { job, run } = await start(w);
    expect(await make(w, run)).toBe(1);
    expect(await make(w, run, "pear", 0, "Pear", pear)).toBe(2);
    expect(await make(w, run, "pine", 0, "Pine", pine)).toBe(3);
    await end(w, run);
    const checker = await work(w, job, "check", w.otherSeat);
    await inspect(w, checker.run, 1, { files: list, hash });
    expect(await scalar(w.engine, "artifact_check", checker.run, 1, true, null)).toBe("passed");
    await end(w, checker.run);
    const g = await gate(w, job, "choice");
    const flags = async () => (await read(w, g)).map(({ number, checked, chosen }) => ({ number, checked, chosen }));
    const checked = { number: 1, checked: "passed", chosen: false };
    const offered = { number: 2, checked: null, chosen: false };
    const third = { number: 3, checked: null, chosen: false };
    expect(await flags()).toEqual([checked, offered, third]);
    const id = await ask(w, g.run, "choice", [1, 2]);
    expect(await one(w.reader, `select
      exists(select from os.choices c join os.asks a on a.id=c.ask_id where a.job_id=$1) as choice,
      exists(select from os.verdicts where job_id=$1) as verdict`, [job])).toEqual({ choice: false, verdict: false });
    await respond(w, "choice", id, 2, true);
    await resumed(w, job);
    const picked = { ...offered, chosen: true };
    expect(await flags()).toEqual([checked, picked, third]);
    expect(await rpc("verdict_write", { request: w.id(), job, artifact: 3, level: "praised", words: "Vora" }))
      .toEqual({ status: 200, body: expect.any(Number) });
    expect(await flags()).toEqual([checked, picked, third]);
  });

  check(test, "S1 Three designs, the chosen input, a checked merge and an unchecked successor", async w => {
    const first = await start(w);
    const { job } = first;
    const second = await open(w, job, called(w));
    const third = await open(w, job);
    expect(await make(w, first.run, "leaf", 0, "Leaf", list)).toBe(1);
    await inspect(w, first.run, 1, { files: list, hash });
    await end(w, first.run);
    const middle = await take(w, second);
    expect(await make(w, middle, "pear", 0, "Pear", pear)).toBe(2);
    await end(w, middle);
    const last = await take(w, third);
    expect(await make(w, last, "pine", 0, "Pine", pine)).toBe(3);
    await end(w, last);
    const g = await gate(w, job, "choice");
    const merge = await open(w, job, { needs: [g.part] });
    const id = await ask(w, g.run, "choice", [3, 1, 2]);
    await sentBack(w, g.run);
    await respond(w, "choice", id, 2, true);
    await resumed(w, job);
    const owner = await take(w, g.part);
    const spec = await instruct(w, owner, merge, [2]);
    await end(w, owner);
    const run = await take(w, merge);
    expect(await one(w.engine, ...call("desk_open", run, spec)))
      .toMatchObject({ part: merge, inputs: [null], artifacts: [2], reasons: ["Layout"] });
    await inspect(w, run, 2, { files: pear, hash: pearHash });
    expect(await make(w, run, "page", 0, "Joined", joined)).toBe(4);
    await end(w, run);
    const checker = await work(w, job, "check", w.otherSeat);
    expect(await scalar(w.engine, "artifact_check", checker.run, 4, true, null)).toBe("passed");
    await end(w, checker.run);
    const { id: other } = await one(w.reader, "select id from os.principals where agent_id=$1", [w.otherAgent]);
    expect(await one(w.reader, `select c.picked,i.artifact,a.hash,a.part_id,k.checked_by from os.choices c
      join os.desk_inputs i on i.job_id=$2 and i.artifact=c.picked and i.spec=$3
      join os.desk_entries d on d.job_id=i.job_id and d.number=i.spec
      join os.artifacts a on a.job_id=d.job_id and a.part_id=d.part_id
      join os.artifact_checks k on k.job_id=a.job_id and k.artifact=a.number where c.ask_id=$1`, [id, job, spec]))
      .toEqual({ picked: 2, artifact: 2, hash: joinedHash, part_id: merge, checked_by: other });
    const editor = await work(w, job);
    const plain = { version: 1, in_force: true, checked: null, chosen: false, approved: false, made_by: w.worker };
    const designs = [
      { ...plain, number: 1, latest: 1, name: "leaf", about: "Leaf", hash, part: first.part },
      { ...plain, number: 2, latest: 2, name: "pear", about: "Pear", hash: pearHash, part: second, made_by: other, chosen: true },
      { ...plain, number: 3, latest: 3, name: "pine", about: "Pine", hash: pineHash, part: third },
    ];
    const page = { ...plain, number: 4, latest: 4, name: "page", about: "Joined", hash: joinedHash, part: merge, checked: "passed" };
    expect(await read(w, editor)).toEqual([...designs, page]);
    expect(await make(w, editor.run, "page", 1, "Revised", revised)).toBe(5);
    await end(w, editor.run);
    const reader = await work(w, job);
    expect(await read(w, reader)).toEqual([...designs, { ...page, latest: 5, in_force: false },
      { ...plain, number: 5, latest: 5, version: 2, name: "page", about: "Revised", hash: revisedHash, part: editor.part }]);
    await inspect(w, reader.run, 4, { files: joined, hash: joinedHash });
    await exact(w, job);
    await end(w, reader.run);
  });
}
