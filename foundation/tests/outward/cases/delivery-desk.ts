import { expect } from "vitest";
import { check, end, make, open, rpc } from "../../artifacts/fixtures/world.ts";
import { instruct } from "../../artifacts/fixtures/decision.ts";
import type { Scene, Step } from "../../birth/fixtures/scene.ts";
import { args, write } from "../../desk/fixtures/desk.ts";
import { call, move, one, scalar, take } from "../../runs/fixtures/stage.ts";
import { answerHistory, checkSnapshots, choice, clientAnswer, releaseAnswer } from "../fixtures/answer-history.ts";
import { deny, dispatch } from "../fixtures/authority.ts";
import { accept, decide, delivery, passDelivery, question, readDelivery, receipt, request, slice, sweep,
  type Delivery } from "../fixtures/delivery.ts";
import { specNumber } from "../fixtures/delivery-site.ts";
import { submit } from "./delivery-story.ts";

async function linked(w: Scene, mode: "entry" | "result" | "artifact") {
  const d = await readDelivery(w);
  const part = await open(w, d.job);
  const run = await take(w, part);
  const input = mode === "artifact" ? await make(w, run, "material")
    : await write(w, run, { kind: mode === "result" ? "result" : "open_item", headline: "Keep" });
  const replaces = await specNumber(w, d.part);
  if (mode === "artifact") {
    // The producer must have finished successfully before its output can
    // become a reviewed input. A separate owner run writes the instructions.
    await end(w, run);
    const editor = await take(w, await open(w, d.job));
    await instruct(w, editor, d.part, [input], replaces);
    await end(w, editor);
  } else {
    await write(w, run, { kind: "spec", part: d.part, body: "Use it", replaces,
      inputs: [input], reasons: ["Read"], places: [null] });
    await end(w, run);
  }
  return { d: await passDelivery(w, d), part, input };
}

async function restore(w: Scene, d: Delivery) {
  const editor = await take(w, await open(w, d.job));
  const decision = (headline: string, replaces?: number) => write(w, editor, { kind: "decision", headline, replaces });
  const first = await decision("First");
  const second = await decision("Change", first);
  await decision("First", second);
  await end(w, editor);
}

export function desk(test: Step) {
  check(test, "E1 The actual latest slice is required. An opening or a lookup cannot refresh it", async w => {
    const d = await delivery(w);
    await deny(w, submit(d, d.artifact, null), "22023");
    const part = await open(w, d.job);
    await write(w, d.run, { kind: "spec", part, body: "Read" });
    const wrong = await take(w, part);
    const key = await slice(w, wrong);
    await end(w, wrong);
    await deny(w, submit(d, d.artifact, key), "action.desk_moved");
    const second = await slice(w, d.run);
    expect(second).not.toBe(d.slice);
    await deny(w, submit(d), "action.desk_moved");
    d.slice = second;
    await restore(w, d);
    await one(w.engine, ...call("desk_open", d.run, await specNumber(w, d.part)));
    await w.engine.query(...call("desk_headlines", d.run, "decision", 0));
    await deny(w, submit(d), "action.desk_moved");
    d.slice = await slice(w, d.run);
    const q = await request(w, d);
    await decide(q, false);
    await decide(q, false);
    await answerHistory(w, q.job, [choice, releaseAnswer(q, false)]);
  });

  for (const mode of ["entry", "result", "artifact"] as const) {
    for (const stage of ["request", "dispatch"]) {
      check(test, "E2 Reviewed input ceases to stand / " + mode + " / " + stage, async w => {
        const { d, part, input } = await linked(w, mode);
        const q = stage === "request" ? null : await request(w, d);
        if (q) {
          await decide(q);
          await sweep(w);
          expect(await dispatch(w, q.job, q.request)).toBe("eligible");
        }
        if (mode === "result") {
          await move(w, "part", part, "waiting");
        } else {
          const editor = await take(w, await open(w, d.job));
          if (mode === "entry") await write(w, editor, { kind: "open_item", replaces: input, closes: true });
          else await make(w, editor, "material", 1);
          await end(w, editor);
        }
        if (q) expect(await dispatch(w, q.job, q.request)).toBe("desk");
        else await deny(w, submit(d), "action.desk_moved");
      });
    }
  }

  check(test, "E3 A superseded decision restored in words still voids an outstanding permission", async w => {
    const q = await request(w, await delivery(w));
    await decide(q);
    await sweep(w);
    expect(await dispatch(w, q.job, q.request)).toBe("eligible");
    await restore(w, q);
    expect(await dispatch(w, q.job, q.request)).toBe("desk");
    await sweep(w);
    expect(await one(w.reader, "select reason from os.action_voids where request_id=$1", [q.request]))
      .toEqual({ reason: "desk" });
  });

  check(test, "E4 Keep the newest release whole, count omissions, withhold client text and protect the answer", async w => {
    const d = await delivery(w);
    for (let i = 0; i < 3; i++) {
      expect(await rpc("verdict_write", { request: w.id(), job: d.job, artifact: d.artifact,
        level: "praised", words: "V" + "a".repeat(3999) })).toEqual({ status: 200, body: expect.any(Number) });
    }
    const q = await request(w, { ...d, slice: await slice(w, d.run) });
    const words = "A" + "\u0001".repeat(999);
    await decide(q, true, words);
    await decide(q, true, words);
    const newest = () => one(w.reader, `select number,body::jsonb content from os.desk_entries
      where job_id=$1 and kind='answer' order by number desc limit 1`, [d.job]);
    const release = await newest();
    expect(release.content).toEqual({ answers: [expect.objectContaining({ of: "release", request: q.request,
      artifact: d.artifact, approved: true, words, at: expect.any(String) })], more: 4 });
    expect(await dispatch(w, q.job, q.request)).toBe("eligible");
    await receipt(w, q);
    const ask = await question(w, q);
    await accept(w, q, ask, false);
    await sweep(w);
    const run = await take(w, q.part);
    const client = await newest();
    expect(client.content.answers[0]).toMatchObject({ of: "approval", approved: false, words: null });
    expect(JSON.stringify(client.content)).not.toContain("Revise");
    expect(client.content.more + client.content.answers.length).toBe(6);
    expect((await one(w.engine, ...call("desk_open", run, client.number))).kind).toBe("answer");
    for (const closes of [true, false]) {
      await deny(w, call("desk_write", ...args(w, run, { kind: "answer", replaces: client.number, closes })), "22023");
    }
    expect(await newest()).toEqual(client);
    expect(await scalar(w.owner, "fn_gate_met", q.part)).toBeNull();

    // Two 4,000-character verdicts cannot fit together. The escaped release
    // fits beside the short client answer, but never beside a verdict.
    const verdict = { of: "verdict", about: "Trial page", artifact: d.artifact,
      level: "praised", words: "V" + "a".repeat(3999) };
    const omitted = [0, 0, 2, 3, 4, 4];
    const { rows, expected } = await answerHistory(w, q.job,
      [choice, verdict, verdict, verdict, releaseAnswer(q, true, words), clientAnswer(q, false)], omitted);
    const sliceHead = await one(w.engine,
      "select entry,whole,body from os.desk_read($1,24000) where section='answer'", [run]);
    expect(sliceHead).toMatchObject({ entry: client.number, whole: true });
    expect(JSON.parse(sliceHead.body)).toStrictEqual(client.content);
    let entry = sliceHead.entry;
    for (const [i, row] of rows.entries()) {
      expect(entry).toBe(row.number);
      const opened = await one(w.engine, ...call("desk_open", run, entry));
      expect(opened).toMatchObject({ kind: "answer", headline: row.headline, replaces: row.replaces,
        replaced_by: rows[i - 1]?.number ?? null, closes: false });
      expect(JSON.parse(opened.body)).toStrictEqual(row.content);
      entry = opened.replaces;
    }
    expect(entry).toBeNull();

    // Corrupt copies only. A plausible latest snapshot cannot hide a gap or
    // an inflated count further down the chain.
    expect(() => checkSnapshots(rows.toSpliced(2, 1), expected, omitted)).toThrow("one snapshot per answer");
    const doubled = structuredClone(rows);
    doubled[2].content.more++;
    expect(() => checkSnapshots(doubled, expected, omitted)).toThrow("answer count including omissions");
    const skipped = structuredClone(rows);
    skipped[1].replaces = skipped[3].number;
    expect(() => checkSnapshots(skipped, expected, omitted)).toThrow("previous answer number");
  });
}
