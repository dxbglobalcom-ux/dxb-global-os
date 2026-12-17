import { describe, expect } from "vitest";
import { applyChain } from "@dxb-foundation/chain";
import { born, opening } from "../birth/fixtures/scene.ts";
import { check } from "../birth/fixtures/screened.ts";
import { one } from "../runs/fixtures/stage.ts";
import { finishProgram, internalProgram, reviewedProgram } from "./fixtures/installation-program.ts";
import { atFile22, refuses } from "./fixtures/installation-upgrade.ts";
import { migration, state, target, unchanged } from "./fixtures/installation.ts";

describe("piece 27 — retain the obligations of a real live 0022 job", () => {
  const test = atFile22();
  check(test, "A L Only a reviewed one-to-one mapping installs, then a distinct check and use permit closure", async w => {
    const p = await internalProgram(w);
    const job = await born(w, p.order);
    const before = await one(w.reader, "select status,book_id,owner_id from os.jobs where id=$1", [job]);
    expect(before).toEqual({ status: "routed", book_id: w.book, owner_id: w.worker });
    await refuses("completion mapping");
    for (const fault of ["company", "duplicate"] as const) {
      await refuses("completion mapping", reviewedProgram(w, p, job, fault));
    }
    const root = reviewedProgram(w, p, job);
    expect(await applyChain({ root, target: target() })).toMatchObject({
      state: "applied", applied: [migration], standing: 23, reference: 6,
    });
    expect(await one(w.reader, "select status,book_id,owner_id from os.jobs where id=$1", [job])).toEqual(before);
    expect(await one(w.reader, `select profile_id,company_id,job_type_id,book_id,client_id,deal_id
      from os.job_completion_terms where job_id=$1`, [job])).toEqual({
      profile_id: p.profile, company_id: w.company, job_type_id: w.type, book_id: w.book, client_id: null, deal_id: null,
    });
    const copied = await state();
    expect(await applyChain({ root, target: target() })).toMatchObject({ state: "applied", applied: [] });
    expect(await one(w.owner, ...opening(p.order))).toEqual({ answer: "again", job });
    await unchanged(copied);
    await finishProgram(w, p, job);
  });
});
