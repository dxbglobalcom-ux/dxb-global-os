import { expect } from "vitest";
import { LOOK_MS, type Step } from "../../roles/fixtures/the-run.ts";
import { THE_SHARED_TOPIC, theCompanysTopic } from "../../tells/fixtures/the-looks.ts";
import { constraint, exactLooks, jobTopic, numberOf, read, refused, writer, type Scope } from "../fixtures/evidence.ts";
import { insert, job, part, withWork } from "../fixtures/work.ts";

export function theWriter(test: Step) {
  test("L10 Narrowest scope, one private look and the three earlier scopes", LOOK_MS, () => withWork(async (w) => {
    const client = await job(w);
    const own = await job(w, { client_id: null });
    const child = await part(w, client);
    const ownChild = await part(w, own);
    const company = theCompanysTopic(w.company);
    const cases: [Scope, string | null, string | null, string | null, string][] = [
      [{ job: client }, w.company, w.client, client, jobTopic(client)],
      [{ part: child }, w.company, w.client, client, jobTopic(client)],
      [{ job: own }, w.company, null, own, jobTopic(own)],
      [{ part: ownChild }, w.company, null, own, jobTopic(own)],
      [{ company: w.company, client: w.client }, w.company, w.client, null, company],
      [{ company: w.company }, w.company, null, null, company],
      [{}, null, null, null, THE_SHARED_TOPIC],
    ];
    for (const [scope, company_id, client_id, job_id, topic] of cases) {
      const before = await read(w);
      const type = scope.part ? "part.ready" : "job.routed";
      const payload = { from: scope.part ? "waiting" : "received" };
      const id = await numberOf(w.owner, writer(w, scope, type, payload));
      const after = await read(w);
      exactLooks(before, after, topic, 1);
      expect(after).toEqual({ ...before, looks: after.looks, events: [...before.events, {
        id, type, actor_id: w.actor, company_id, client_id, job_id, part_id: scope.part ?? null, run_id: null,
        own: client_id === null, payload, happened_at: expect.any(String), look_failed: null,
      }] });
    }
  }));

  test("L10 Redundant ancestors and missing rows send nothing", LOOK_MS, () => withWork(async (w) => {
    const id = await job(w);
    const p = await part(w, id);
    const other = await job(w, { client_id: null });
    for (const scope of [
      { job: id, company: w.company }, { job: id, company: w.otherCompany },
      { job: id, client: w.client }, { job: id, client: w.neighbour },
      { job: other, client: w.client },
      { part: p, job: id }, { part: p, job: other }, { part: p, company: w.company },
      { part: p, company: w.otherCompany }, { part: p, client: w.client }, { part: p, client: w.neighbour },
      { job: w.missing }, { part: w.missing },
    ]) {
      await refused(w, writer(w, scope), { code: "22023", prefix: "os.fn_event:" });
    }
  }));

  test("L10 Direct event scope checks and composite references", LOOK_MS, () => withWork(async (w) => {
    const first = await job(w);
    const own = await job(w, { client_id: null });
    const p = await part(w, first);
    const same = await job(w);
    const base = { type: "job.routed", actor_id: w.actor, payload: {}, run_id: null, company_id: w.company, job_id: first, client_id: w.client };
    const event = (changes: object) => insert("events", { ...base, ...changes });
    await refused(w, event({ client_id: null }), constraint("23503", "events_job_own_fkey"));
    await refused(w, event({ client_id: w.neighbour }), constraint("23503", "events_job_client_fkey"));
    // Both references necessarily fail here. Neither has contractual precedence.
    const error = await refused(w, event({ job_id: own }), { code: "23503" });
    expect(["events_job_own_fkey", "events_job_client_fkey"]).toContain(error.constraint);
    await refused(w, event({ job_id: own, client_id: null, company_id: w.otherCompany }), constraint("23503", "events_job_fkey"));
    await refused(w, event({ job_id: same, part_id: p }), constraint("23503", "events_part_fkey"));
    await refused(w, event({ job_id: null, part_id: p }), constraint("23514", "events_part_check"));
    await refused(w, event({ job_id: own, client_id: null, company_id: null }), constraint("23514", "events_job_check"));
  }));
}
