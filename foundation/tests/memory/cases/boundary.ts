import { expect } from "vitest";
import { call, move, one, stage } from "../../runs/fixtures/stage.ts";
import { THE_HOLDING } from "../../shape/fixtures/the-shape.ts";
import { accept, addClient, decide, deny, fact, open, own, propose, read, rejected, unchanged, type Step } from "../fixtures/doors.ts";
import { item, list, named } from "../fixtures/reading.ts";

export function boundary(test: Step) {
  test("B Six desks share a name and two versions across two companies and one common party", 60_000, () => stage(async w => {
    const fourth = w.id();
    await addClient(w, fourth, w.otherCompany, w.client);

    const scopes = [
      [w.company, w.client, fact, "A"], [w.company, w.neighbour, fact, "B"],
      [w.otherCompany, w.foreign, fact, "C"], [w.otherCompany, fourth, fact, "D"],
      [w.company, null, own, "E"], [w.otherCompany, null, own, "F"],
    ] as const;
    const request = w.id();
    const later = [];
    for (const [company, client, kind, letter] of scopes) {
      const s = await open(w, client, company);
      await accept(w, s.run, { kind, headline: letter + "1" });
      const headline = letter + "2";
      const body = "Tür " + letter;
      const id = await accept(w, s.run, { kind, headline, body, request, origin: "outside", replaces: 1 }, 2);
      expect(await one(w.reader, `select *,isfinite(proposed_at) finite from os.memory_proposals where id=$1`, [id])).toEqual({
        id, job_id: s.job, part_id: s.part, run_id: s.run, request_id: request, proposed_by: w.worker,
        company_id: company, client_id: client, own: client === null, about: client === null ? "company" : "client",
        kind, front: false, key: "ink", base: 1, replaces: 1, withdraws: false, headline, body, origin: "outside", evidence: 1,
        proposed_at: expect.any(Date), scope_id: client ?? company, finite: true,
      });
      expect(await one(w.reader, "select * from os.memory_entries where proposal_id=$1", [id])).toEqual({
        proposal_id: id, accepted: true, company_id: company, client_id: client, scope_id: client ?? company,
        kind, key: "ink", base: 1, version: 2, before: 1,
      });
      await move(w, "job", s.job, "cancelled");
      later.push({ company, client, expected: item(id, "ink", headline, body, 2, kind, false, "outside") });
    }
    for (const { company, client, expected } of later) {
      const s = await open(w, client, company);
      await named(w, s, expected, 7);
      await list(w, s, [expected], 2);
      await list(w, s, [expected], 2, expected.kind);
      const other = client ? own : fact;
      await deny(w, read(s.run, other, "ink"), "memory.no_such_entry");
      await list(w, s, [], 0, other);
      for (const name of ["fn_memory_last", "fn_memory_in_force"]) {
        const answer = { proposal: expected.id, kind: expected.kind, key: "ink", version: 2, front: false,
          ...(name === "fn_memory_last" ? { withdraws: false } : {}) };
        for (const pair of [[null, null], [expected.kind, "ink"]]) {
          const result = await w.owner.query(...call(name, company, client, ...pair));
          expect(result.fields.map(f => f.name)).toEqual(Object.keys(answer));
          expect(result.rows).toEqual([answer]);
          if (client) expect((await w.owner.query(...call(name, company === w.company ? w.otherCompany : w.company,
            client, ...pair))).rows).toEqual([]);
        }
      }
    }
  }));

  test("B The holding recalls its own fact by name and list, two other companies cannot", 30_000, () => stage(async w => {
    const writer = await open(w, null, THE_HOLDING);
    const id = await accept(w, writer.run, { kind: own, key: "charter", headline: "Rule", body: "Blue" });
    await move(w, "job", writer.job, "cancelled");
    const holding = await open(w, null, THE_HOLDING);
    const charter = item(id, "charter", "Rule", "Blue", 1, own);
    await named(w, holding, charter, 8);
    await list(w, holding, [charter], 4);
    for (const company of [w.company, w.otherCompany]) {
      const other = await open(w, null, company);
      await deny(w, read(other.run, own, "charter"), "memory.no_such_entry");
      await list(w, other, [], 0);
    }
  }));

  test("B Foreign, pending, refused, withdrawn and unknown names have identical server fields", 30_000, () => stage(async w => {
    const s = await open(w);
    const neighbour = await open(w, w.neighbour);
    await accept(w, neighbour.run, { key: "neighbour", headline: "canary foreign" });
    await propose(w, s.run, { key: "pending", headline: "canary pending" });
    const no = await propose(w, s.run, { key: "negative", headline: "canary negative" });
    expect(await decide(no, false, "canary reason")).toEqual({ status: 200, body: null });
    await accept(w, s.run, { key: "gone", headline: "canary old" });
    const gone = await accept(w, s.run, { key: "gone", withdraws: true, replaces: 1 }, 2);
    const missing = (key: string) => deny(w, read(s.run, fact, key), "memory.no_such_entry");
    const absent = await missing("canary-never");
    for (const key of ["neighbour", "pending", "negative", "gone"]) expect(await missing(key)).toStrictEqual(absent);
    await list(w, s, [], 0);
    await list(w, s, [], 0, fact);
    for (const pair of [[null, null], [fact, "gone"]]) {
      expect(await one(w.owner, ...call("fn_memory_last", w.company, w.client, ...pair))).toEqual({
        proposal: gone, kind: fact, key: "gone", version: 2, front: false, withdraws: true,
      });
      expect((await w.owner.query(...call("fn_memory_in_force", w.company, w.client, ...pair))).rows).toEqual([]);
    }
    for (const name of ["fn_memory_last", "fn_memory_in_force"]) {
      for (const args of [[null, w.client, fact, "ink"], [w.company, null, fact, null], [w.company, w.client, null, "ink"]]) {
        // The helper may relay fn_memory_last's shape error.
        const fields = await unchanged(w, () => rejected(w.owner, call(name, ...args)));
        expect(fields.code).toBe("22023");
        expect(fields.message).toMatch(/^os\.fn_memory_(last|in_force): .+/);
      }
    }
  }));
}
