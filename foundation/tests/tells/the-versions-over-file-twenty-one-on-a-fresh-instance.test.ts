import { describe, expect } from "vitest";
import { readInstances } from "@dxb-foundation/bench";
import { firstEntries } from "../birth/cases/desk.ts";
import { master, terms } from "../birth/fixtures/desk.ts";
import { opened } from "../birth/fixtures/part-opening.ts";
import { born, mail, type Scene } from "../birth/fixtures/scene.ts";
import { scene } from "../birth/fixtures/screened.ts";
import { write } from "../desk/fixtures/desk.ts";
import { open } from "../desk/fixtures/slice.ts";
import { signIn } from "../memory/fixtures/doors.ts";
import { COMMAND_MS } from "../roles/fixtures/the-run.ts";
import { one, scalar } from "../runs/fixtures/stage.ts";
import { instanceAt } from "./fixtures/before-memory.ts";
import { deliverArtifacts, deliverOutward } from "./fixtures/the-upgrade.ts";

async function commission(w: Scene) {
  const job = await born(w, { ...mail(w), headline: "G", words: "Begin" });
  await firstEntries(w, job, true, terms, "Begin");
  return job;
}

describe("piece 26 — versions over a live desk at file 21", () => {
  const step = instanceAt(21);
  signIn(step, () => readInstances()[0].sysid);

  step("M Keep an ordered input and an open tool call, then use both widened doors",
    5 * COMMAND_MS, () => scene(async w => {
      const job = await commission(w);
      const seat = await master(w, job);
      const part = await opened(w, job, { run: seat.run });
      const inputs = { inputs: [3, 2], places: [null, "Here"], reasons: ["Client", "Terms"] };
      const spec = { kind: "spec", part, headline: "Later", body: "Read", ...inputs };
      expect(await write(w, seat.run, spec)).toBe(6);
      const call = await scalar(w.engine, "call_start", seat.run, w.tool);
      const writers = () => one(w.reader, `select c.xmin::text as tool,
        array(select i.xmin::text from os.desk_inputs i where i.job_id=$2 and i.spec=6 order by i.number) as inputs
        from os.tool_calls c where c.id=$1 and c.run_id=$3 and c.ended_at is null`, [call, job, seat.run]);
      const before = await writers();
      expect(before.inputs).toHaveLength(2);
      await deliverArtifacts();
      expect(await writers()).toEqual(before);
      expect(await one(w.reader, "select job_id,artifact from os.tool_calls where id=$1", [call]))
        .toEqual({ job_id: null, artifact: null });
      expect(await open(w, seat, 6, 6)).toMatchObject({ ...inputs, artifacts: [null, null] });
      await scalar(w.engine, "call_end", call, "done", null);
      expect(await write(w, seat.run, { ...spec, replaces: 6 })).toBe(7);
      const next = await scalar(w.engine, "call_start", seat.run, w.tool);
      await scalar(w.engine, "call_end", next, "done", null);
    }));

  step("M A new client order after 0022 receives its own card and both first specs", COMMAND_MS,
    () => scene(async w => { await commission(w); }));

  step("M After both jobs end, 0023 preserves all history and the final catalogue", 3 * COMMAND_MS, deliverOutward);
});
