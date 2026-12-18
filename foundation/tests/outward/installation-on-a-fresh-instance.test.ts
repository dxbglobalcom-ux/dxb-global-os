import { afterAll, describe, expect } from "vitest";
import { applyChain } from "@dxb-foundation/chain";
import { check, end, rpc, signIn } from "../artifacts/fixtures/world.ts";
import { installer, type Scene } from "../birth/fixtures/scene.ts";
import { plant } from "../birth/fixtures/work.ts";
import { removeTheChainRoots } from "../chain/fixtures/chain-on-disk.ts";
import { passesRoot } from "../passes/fixtures/passes-on-disk.ts";
import { REAL_ROOT } from "../roles/fixtures/the-run.ts";
import { instance } from "../runs/fixtures/instance.ts";
import { call, one, scalar } from "../runs/fixtures/stage.ts";
import { probe } from "./fixtures/authority-probe.ts";
import { answer, unchanged } from "./fixtures/authority.ts";
import { confirmation, decide, delivery, receipt, request } from "./fixtures/delivery.ts";
import { catalogue } from "./fixtures/installation-catalogue.ts";
import { bindings } from "./fixtures/installation-bindings.ts";
import { chainFiles, repeat, state, target, unchanged as sameDatabase } from "./fixtures/installation.ts";

// The worker still goes through its actual door. Vary one stored member
// immediately before the constraints judge it. Even an unexpected success
// of the door must roll back, including alerts and the proposed pause.
async function malformed(w: Scene, query: ReturnType<typeof call>, table: string, patch: string, code: string) {
  await plant(w, "before insert", table, patch + ";", async () => unchanged(w, async () => {
    await w.engine.query("begin");
    try {
      await expect(w.engine.query(...query), table + " " + patch).rejects.toMatchObject({ code, table });
    } finally { await w.engine.query("rollback"); }
  }));
}

const deliveryFields = [
  "purpose", "artifact", "manifest_hash", "screening_id", "ruling_at", "endpoint_hash", "destination_hash",
  "evidence_hash", "evidence_format", "contact_id", "client_id", "deal_id", "party_id", "authority_id", "use_id", "channel_id",
];

describe("piece 27 — the installed chain", () => instance((test, sysid) => {
  afterAll(removeTheChainRoots);
  test("A Fresh application reaches the full snapshot and privileges, a second pass changes nothing", 60_000, repeat);
  catalogue(test);
  test("A Exact versions, run, desk, approval, decision and receipt bindings and lookup indexes", 30_000,
    () => installer(bindings));

  signIn(test, sysid);
  check(test, "A A probe cannot acquire a payload, a false release or a second classifier", async w => {
    const p = await probe(w);
    const submit = call("action_request", p.run, "probe", null, null, p.slice);
    for (const patch of ["new.artifact := 1", "new.purpose := 'sample'", "new.endpoint_hash := repeat('a',64)",
      "new.contact_id := gen_random_uuid()", "new.line := new.job_id"]) {
      await malformed(w, submit, "action_requests", patch, "23514");
    }
    for (const patch of ["new.approved := false", "new.approved := true", "new.release_id := new.request_id"]) {
      await malformed(w, submit, "outbox", patch, "23514");
    }
    for (const tuple of [["unknown",1,"ordinary","autonomous"], ["delivery",2,"locked","gated"], ["probe",2,"locked","gated"]]) {
      await w.owner.query("begin");
      try {
        await expect(w.owner.query("insert into os.action_rules(effect,revision,risk,class) values($1,$2,$3,$4)", tuple))
          .rejects.toMatchObject({ code: "23514", table: "action_rules" });
      } finally { await w.owner.query("rollback"); }
    }
    const id = await scalar(w.engine, "action_request", p.run, "probe", null, null, p.slice);
    expect(await one(w.reader, `select r.id,o.approved,o.release_id from os.action_requests r
      join os.outbox o on o.request_id=r.id where r.run_id=$1`, [p.run])).toEqual({ id, approved: null, release_id: null });
    await end(w, p.run);
  });

  check(test, "A One missing delivery member, foreign identity, malformed digest or nonfinite clock stops the request", async w => {
    const d = await delivery(w);
    const submit = call("action_request", d.run, "sample", d.artifact, null, d.slice);
    for (const field of deliveryFields) await malformed(w, submit, "action_requests", "new." + field + " := null", "23514");
    for (const field of ["job_id", "part_id", "run_id", "company_id", "requested_by", "slice_id", "event_at", "action_hash"]) {
      await malformed(w, submit, "action_requests", "new." + field + " := null", "23502");
    }
    for (const field of ["run_id", "part_id", "company_id", "requested_by", "deal_id", "use_id", "screening_id"]) {
      await malformed(w, submit, "action_requests", "new." + field + " := gen_random_uuid()", "23503");
    }
    await malformed(w, submit, "action_requests", "new.job_id := gen_random_uuid(); new.line := new.job_id", "23503");
    for (const field of ["action_hash", "manifest_hash", "endpoint_hash", "destination_hash", "evidence_hash"]) {
      for (const value of ["repeat('A',64)", "repeat('a',63)", "repeat('z',64)"]) {
        await malformed(w, submit, "action_requests", "new." + field + " := " + value, "23514");
      }
    }
    await malformed(w, submit, "action_requests", "new.manifest_hash := repeat('a',64)", "23503");
    for (const patch of ["new.requested_at := 'infinity'", "new.requested_at := '-infinity'",
      "new.evidence_format := 2", "new.line := new.part_id", "new.previous := new.id"]) {
      await malformed(w, submit, "action_requests", patch, "23514");
    }
    const q = await request(w, d);
    expect(await one(w.reader, "select count(*)::int n from os.outbox where request_id=$1", [q.request])).toEqual({ n: 0 });
    for (const patch of ["new.release_id := null", "new.approved := null", "new.approved := false",
      "new.release_id := gen_random_uuid()", "new.queued_at := 'infinity'"]) {
      await plant(w, "before insert", "outbox", patch + ";", () => unchanged(w, async () => {
        const response = await rpc("action_decide", answer(q));
        expect(response, patch).toMatchObject({ status: 400, body: { code: "23514" } });
      }));
    }
    await decide(q);
    await unchanged(w, async () => {
      await expect(w.owner.query("update os.releases set approved=false where request_id=$1", [q.request]))
        .rejects.toMatchObject({ code: "23001", message: "os.fn_keep: os.releases keeps what is written: UPDATE is refused" });
    });
    expect(await one(w.reader, "select approved,decided_by from os.releases where request_id=$1", [q.request]))
      .toEqual({ approved: true, decided_by: w.ceo });
    const [sql, original] = confirmation(w, q);
    for (const index of [1,2,3,4,5]) {
      const values = [...original];
      values[index] = index < 3 ? w.id() : index === 3 ? q.pick : "e".repeat(64);
      await unchanged(w, async () => {
        await w.owner.query("begin");
        try {
          await expect(w.owner.query(sql, values)).rejects.toMatchObject({ code: "23503", table: "delivery_receipts" });
        } finally { await w.owner.query("rollback"); }
      });
    }
    await receipt(w, q);
    expect(await one(w.reader, "select job_id,part_id,artifact from os.delivery_receipts where request_id=$1", [q.request]))
      .toEqual({ job_id: q.job, part_id: q.part, artifact: q.artifact });
  });

  test("A Reference cannot silently remove the used handler or action word, including previous changes of that pass",
    90_000, async () => {
      const schema = chainFiles("schema");
      const reference = chainFiles("reference");
      const before = await state();
      const words = JSON.parse(reference["event_types.json"]).filter((r: { slug: string }) => r.slug !== "action.requested");
      for (const file of ["action_handlers.json", "event_types.json"]) {
        // Remove one referenced word at a time. Deletes run in reverse order,
        // so removing both together never reaches the handler constraint.
        const handlers = file === "action_handlers.json" ? [] : [{ slug: "test" }, { slug: "unused" }];
        const root = passesRoot({ schema, reference: { ...reference, "action_handlers.json": JSON.stringify(handlers),
          "event_types.json": file === "event_types.json" ? JSON.stringify(words) : reference["event_types.json"] } });
        const table = file.slice(0, -5);
        const child = table === "event_types" ? "events" : "action_requests";
        expect(await applyChain({ root, target: target() })).toMatchObject({
          state: "pass-failed", pass: "reference", file, applied: [],
          message: expect.stringMatching(new RegExp('^update or delete on table "' + table +
            '" violates foreign key constraint "[a-z_]+" on table "' + child + '"$')),
        });
        await sameDatabase(before);
      }
      expect(await applyChain({ root: REAL_ROOT, target: target() })).toMatchObject({ state: "applied", applied: [] });
      await sameDatabase(before);
    });
}));
