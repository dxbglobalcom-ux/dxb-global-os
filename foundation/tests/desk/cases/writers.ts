import { expect } from "vitest";
import { move, one, part, ready, scalar, stage, take, written, type Stage } from "../../runs/fixtures/stage.ts";
import { args, deny, start, write, type Entry, type Step } from "../fixtures/desk.ts";
import { page } from "../fixtures/slice.ts";

async function worker(w: Stage, parent: string, kind = "work") {
  const principal = w.id();
  await written(w, "principals", {
    id: principal, kind: "agent", agent_id: w.otherAgent, is_ceo: false, sign_in: null, login: null,
  });
  const row = await ready(w, parent, { kind, seat_role_id: w.otherSeat, agent_id: w.otherAgent });
  return { ...row, principal, run: await take(w, row.part) };
}

async function changeOwner(w: Stage, parent: string, actor: string) {
  expect(await one(w.owner, "update os.jobs set owner_id=$2 where id=$1 returning owner_id", [parent, actor]))
    .toEqual({ owner_id: actor });
}

const refuse = (w: Stage, run: string, e: Entry, rule = "desk.not_yours") =>
  deny(w, "desk_write", args(w, run, e), rule);

function authority(test: Step) {
  for (const role of ["worker", "checker", "owner on check", "owner on walk", "service"]) {
    test("T Owner powers and personal lines for " + role, 60_000, () => stage(async (w) => {
      const owner = await start(w);
      const target = await part(w, owner.job);
      const outsider = role === "worker" || role === "checker"
        ? await worker(w, owner.job, role === "worker" ? "work" : "check")
        : await ready(w, owner.job, role === "service" ? { lane: "machine" }
          : { kind: role.endsWith("walk") ? "walk" : "check", agent_id: w.agent });
      const run = "run" in outsider ? outsider.run as string
        : await take(w, outsider.part, role === "service" ? "machine" : "seat");
      const rights = [
        { kind: "plan", body: "canary_plan" }, { kind: "decision", body: "canary_decision" },
        { kind: "spec", part: target, body: "canary_spec" },
      ];
      // Exercise first-write authority before a uniqueness check can also speak.
      if (role === "service") await changeOwner(w, owner.job, w.service);
      for (const e of rights) await refuse(w, run, e, "desk.not_the_owner");
      if (role === "service") await changeOwner(w, owner.job, w.worker);
      const first: number[] = [];
      for (const e of rights) first.push(await write(w, owner.run, e));
      const lines: Entry[] = [{ kind: "result" }, { kind: "handover" }, { kind: "note", part: target }, { kind: "open_item" }];
      const others = [];
      for (const e of lines) others.push(await write(w, owner.run, e));
      if (role === "service") await changeOwner(w, owner.job, w.service);
      for (const [i, e] of rights.entries()) {
        await refuse(w, run, { ...e, replaces: first[i] }, "desk.not_the_owner");
        if (e.kind === "decision") {
          await refuse(w, run, { ...e, replaces: first[i], closes: true }, "desk.not_the_owner");
        }
      }
      for (const [i, e] of lines.entries()) {
        const foreign = { ...e, replaces: others[i] };
        await refuse(w, run, foreign);
        if (i >= 2) await refuse(w, run, { ...foreign, closes: true });
        const own = await write(w, run, e);
        const newer = await write(w, run, { ...e, replaces: own });
        expect(await one(w.reader, `select from_part_id,run_id,actor_id,part_id,replaces
          from os.desk_entries where job_id=$1 and number=$2`, [owner.job, newer])).toEqual({
          from_part_id: outsider.part, run_id: run, replaces: own,
          actor_id: role === "service" ? w.service : "principal" in outsider ? outsider.principal : w.worker,
          part_id: i < 2 ? outsider.part : e.part ?? null,
        });
        if (i >= 2) await write(w, run, { ...e, replaces: newer, closes: true });
      }
    }));
  }

  test("T A new owner takes over the plan, decision and spec, including on retry", 30_000, () => stage(async (w) => {
    const old = await start(w);
    const next = await worker(w, old.job);
    const target = await part(w, old.job);
    for (const e of [
      { kind: "plan", body: "old" }, { kind: "decision", body: "old" }, { kind: "spec", part: target, body: "old" },
    ]) {
      const original = { ...e, request: w.id() };
      const n = await write(w, old.run, original);
      await changeOwner(w, old.job, next.principal);
      await refuse(w, old.run, original, "desk.not_the_owner");
      await refuse(w, old.run, { ...e, replaces: n }, "desk.not_the_owner");
      const replacement = await write(w, next.run, { ...e, replaces: n, body: "new" });
      expect(await one(w.reader, `select actor_id,body,replaces from os.desk_entries
        where job_id=$1 and number=$2`, [old.job, replacement]))
        .toEqual({ actor_id: next.principal, body: "new", replaces: n });
      await changeOwner(w, old.job, w.worker);
    }
  }));
}

function notes(test: Step) {
  for (const kind of ["check", "walk"]) {
    test("T Only the author part settles a " + kind + " note on its next run", 30_000, () => stage(async (w) => {
      const owner = await start(w);
      const addressed = await worker(w, owner.job);
      const check = await ready(w, owner.job, { kind });
      const run = await take(w, check.part);
      const note = { kind: "note", part: addressed.part };
      const n = await write(w, run, note);
      await refuse(w, run, note, "desk.one_stands");
      const correction = await write(w, run, { ...note, replaces: n });
      expect(await scalar(w.engine, "run_end", run, "broken")).toBe("ready");
      const next = await take(w, check.part);
      const close = { ...note, replaces: correction, closes: true };
      for (const who of [owner.run, addressed.run]) await refuse(w, who, close);
      await refuse(w, owner.run, { ...close, closes: false });
      await refuse(w, next, note, "desk.one_stands");
      const settled = await write(w, next, close);
      const again = await write(w, next, note);
      expect((await page(w, addressed, again, "check_note")).map((r) => r.entry)).toEqual([again]);
      expect(await one(w.reader, `select run_id,closes,replaces from os.desk_entries where job_id=$1 and number=$2`,
        [owner.job, settled])).toEqual({ run_id: next, closes: true, replaces: correction });
      const toOwner = { kind: "note", part: owner.part };
      const own = await write(w, next, toOwner);
      await refuse(w, owner.run, { ...toOwner, replaces: own, closes: true });
      await refuse(w, owner.run, { ...toOwner, replaces: own });
      const item = await write(w, next, { kind: "open_item" });
      await write(w, owner.run, { kind: "open_item", replaces: item, closes: true });
    }));
  }

  test("T Owner may settle but never rewrite another part's ordinary note or open item", 30_000, () => stage(async (w) => {
    const owner = await start(w);
    const other = await worker(w, owner.job);
    const target = await part(w, owner.job);
    const foreign = await write(w, other.run, { kind: "open_item" });
    // The target does not exist, or is another kind. Neither gives the
    // ownership test a line on which to decide.
    await refuse(w, owner.run, { kind: "note", part: target, replaces: 6117 }, "desk.no_such_entry");
    await refuse(w, owner.run, { kind: "note", part: target, replaces: foreign }, "22023");
    await refuse(w, owner.run, { kind: "open_item", replaces: foreign, body: "ş".repeat(1_001) });
    for (const e of [{ kind: "note", part: owner.part }, { kind: "note", part: target }, { kind: "open_item" }]) {
      const n = await write(w, other.run, e);
      if (e.kind === "note") await refuse(w, other.run, e, "desk.one_stands");
      const replacement = { ...e, replaces: n };
      await refuse(w, owner.run, replacement);
      if (e.part === target) {
        const own = await write(w, owner.run, e);
        await refuse(w, owner.run, replacement);
        await write(w, owner.run, { ...e, replaces: own });
      }
      const close = await write(w, owner.run, { ...replacement, closes: true });
      expect(await one(w.reader, `select from_part_id,replaces,closes from os.desk_entries
        where job_id=$1 and number=$2`, [owner.job, close]))
        .toEqual({ from_part_id: owner.part, replaces: n, closes: true });
      if (e.kind === "note") await write(w, other.run, e);
    }
    for (const kind of ["result", "handover"]) {
      const replaces = await write(w, other.run, { kind });
      await refuse(w, owner.run, { kind, replaces });
    }
  }));
}

export function writers(test: Step) {
  authority(test);
  notes(test);
  for (const [kind, action] of [
    ["handover", "replace the handover"],
    ["open_item", "replace and close the open item"],
    ["note", "replace and close the ordinary note"],
  ]) {
    test("T Later runs of the same part " + action, 30_000, () => stage(async (w) => {
      const owner = await start(w);
      const author = await worker(w, owner.job);
      const entry = { kind, part: kind === "note" ? owner.part : null };
      expect(await write(w, author.run, entry)).toBe(1);

      // The author is not the owner. Each successor acts on a different run's entry.
      async function writeOnNextRun(previous: string, replaces: number, closes: boolean) {
        expect(await scalar(w.engine, "run_end", previous, "broken")).toBe("ready");
        const run = await take(w, author.part);
        expect(run).not.toBe(previous);
        const number = await write(w, run, { ...entry, replaces, closes });
        expect(number).toBe(replaces + 1);
        expect(await one(w.reader, `select kind,from_part_id,run_id,replaces,closes from os.desk_entries
          where job_id=$1 and number=$2`, [owner.job, number]))
          .toEqual({ kind, from_part_id: author.part, run_id: run, replaces, closes });
        return run;
      }
      const next = await writeOnNextRun(author.run, 1, false);
      if (kind !== "handover") await writeOnNextRun(next, 2, true);
    }));
  }

  test("T Spec changes follow the part through all six statuses", 30_000, () => stage(async (w) => {
    const a = await start(w);
    const id = await part(w, a.job, { cap: 1 });
    const spec = { kind: "spec", part: id, body: "instructions" };
    let replaces = await write(w, a.run, spec);
    for (const [outcome, status] of [["failed", "failed"], ["broken", "blocked"], ["done", "done"]]) {
      await move(w, "part", id, "ready");
      replaces = await write(w, a.run, { ...spec, replaces });
      const run = await take(w, id);
      await refuse(w, a.run, { ...spec, replaces }, "desk.part_worked");
      expect(await scalar(w.engine, "run_end", run, outcome)).toBe(status);
      if (status === "done") await refuse(w, a.run, { ...spec, replaces }, "desk.part_worked");
      else replaces = await write(w, a.run, { ...spec, replaces });
      await move(w, "part", id, "waiting");
      replaces = await write(w, a.run, { ...spec, replaces });
    }
  }));

  test("T Three plans, one standing, no implicit replacement", 30_000, () => stage(async (w) => {
    const a = await start(w);
    const plan = { kind: "plan", body: "canary_original" };
    expect(await write(w, a.run, plan)).toBe(1);
    await refuse(w, a.run, { ...plan, body: "canary_attempt" }, "desk.one_stands");
    expect(await write(w, a.run, { ...plan, replaces: 1, body: "middle" })).toBe(2);
    expect(await write(w, a.run, { ...plan, replaces: 2, body: "last" })).toBe(3);
    expect((await page(w, a, 3, "plan")).map((r) => r.entry)).toEqual([3]);
    expect((await w.reader.query("select number,replaces,body from os.desk_entries where job_id=$1 order by number", [a.job])).rows)
      .toEqual([{ number: 1, replaces: null, body: "canary_original" },
        { number: 2, replaces: 1, body: "middle" }, { number: 3, replaces: 2, body: "last" }]);
  }));

  test("T Forty decisions, replacement at capacity, withdrawal and reuse of the slot", 30_000, () => stage(async (w) => {
    const a = await start(w);
    const decision = { kind: "decision" };
    const first = Array.from({ length: 40 }, (_, i) => i + 1);
    for (const n of first) expect(await write(w, a.run, decision)).toBe(n);
    await refuse(w, a.run, decision, "desk.too_many_decisions");
    expect(await write(w, a.run, { ...decision, replaces: 1 })).toBe(41);
    await refuse(w, a.run, decision, "desk.too_many_decisions");
    expect(await write(w, a.run, { ...decision, replaces: 2, closes: true })).toBe(42);
    for (const replaces of [2, 42]) for (const closes of [true, false]) {
      await refuse(w, a.run, { ...decision, replaces, closes }, "desk.not_in_force");
    }
    expect(await write(w, a.run, decision)).toBe(43);
    expect((await page(w, a, 43, "decision")).map((r) => r.entry)).toEqual([...first.slice(2), 41, 43]);
  }));
}
