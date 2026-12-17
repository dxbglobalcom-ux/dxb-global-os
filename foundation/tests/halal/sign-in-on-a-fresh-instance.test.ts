import { describe, expect } from "vitest";
import { mail, own, type Scene } from "../birth/fixtures/scene.ts";
import { endings } from "../desk/fixtures/barrier.ts";
import { anAccountMade, theAccountRemoved, type Answer } from "../identity/fixtures/the-platform.ts";
import { refusal, rpc, signIn } from "../memory/fixtures/doors.ts";
import { instance } from "../runs/fixtures/instance.ts";
import { one } from "../runs/fixtures/stage.ts";
import { ask, decide, seated, worker } from "./fixtures/answers.ts";
import { hit } from "./fixtures/brief.ts";
import { blocked } from "./fixtures/gate.ts";
import { request, writeRuling } from "./fixtures/rulings.ts";
import { still } from "./fixtures/watch.ts";

type End = typeof endings[number];
type Wait = {
  table: "principals" | "screenings" | "jobs" | "message_sources";
  id: string;
  call: () => Promise<Answer>;
};

// Keep the original account bound until the real HTTP call has passed
// its first check. Release the row and the binding in the same transaction.
async function rebind(w: Scene, wait: Wait, end: End) {
  const { sign_in } = await one(w.owner, "select sign_in from os.principals where is_ceo and sign_in is not null");
  const account = await anAccountMade("vexun");
  try {
    await w.owner.query("begin");
    const table = "os." + wait.table;
    const { pid } = await one(w.owner, "select pg_backend_pid() pid from " + table + " where id=$1 for update", [wait.id]);
    const reply = wait.call();
    const settled = Promise.allSettled([reply]);
    try {
      const caller = await blocked(w, pid, table);
      // A foreign key check in the insert could also wait on the principal.
      // The waiter must be here before it starts either write.
      expect((await w.reader.query(`select relation::regclass from pg_locks where pid=$1
        and mode='RowExclusiveLock' and relation in ('os.rulings'::regclass,'os.screening_answers'::regclass)`,
        [caller])).rows).toEqual([]);
      expect((await w.owner.query("update os.principals set sign_in=$1 where is_ceo and sign_in=$2",
        [account.id, sign_in])).rowCount).toBe(1);
      await w.owner.query(end);
    } finally {
      await w.owner.query("rollback");
      await settled;
    }
    expect(await rpc("fn_is_ceo", {})).toEqual({ status: 200, body: end === "rollback" });
    return await reply;
  } finally {
    await w.owner.query("rollback");
    await w.owner.query("update os.principals set sign_in=$1 where is_ceo and sign_in=$2", [sign_in, account.id]);
    expect(await theAccountRemoved(account.id)).toMatch(/^2\d\d /);
    expect(await rpc("fn_is_ceo", {})).toEqual({ status: 200, body: true });
  }
}

async function refused(w: Scene, wait: Wait, door: string) {
  const reply = await still(w, () => rebind(w, wait, "commit"));
  expect(reply.status).toBe(403);
  refusal(door, "42501", reply.body as Record<string, unknown>);
}

const waits = ["part question", "job", "brief question", "client message", "own message"] as const;

async function question(w: Scene, where: typeof waits[number]): Promise<{ screening: string; wait: Wait }> {
  if (where === "part question" || where === "job") {
    const seat = await seated(w);
    const screening = await ask(w, seat);
    const call = () => decide(screening);
    return { screening, wait: where === "job"
      ? { table: "jobs", id: seat.job, call }
      : { table: "screenings", id: screening, call } };
  }
  const ruling = await writeRuling(w.owner, w.slug, [["quennit", "word", "ask"]]);
  const order = where === "own message" ? own(w) : mail(w);
  const screening = await hit(w, { ...order, words: "Quennit" }, "asked", [{ ruling_id: ruling.id, term: 1 }]);
  const call = () => decide(screening);
  const rows = {
    "brief question": { table: "screenings", id: screening },
    "client message": { table: "message_sources", id: w.source },
    "own message": { table: "principals", id: w.ceo },
  } as const;
  return { screening, wait: { ...rows[where], call } };
}

describe("piece 25 — his right after the last wait", () => instance((test, sysid) => {
  signIn(test, sysid);
  for (const end of endings) {
    worker(test, "R Sign-in changed while ruling_write waits for his principal / " + end, async w => {
      const args = request(w.slug, [["quennit", "word", "ask"]]);
      const wait: Wait = { table: "principals", id: w.ceo, call: () => rpc("ruling_write", args) };
      if (end === "commit") return refused(w, wait, "ruling_write");
      expect(await rebind(w, wait, end)).toEqual({ status: 200, body: 1 });
      expect(await one(w.reader, `select r.version,r.written_by,t.number,t.phrase,t.match,t.effect
        from os.rulings r join os.ruling_terms t on t.ruling_id=r.id where r.key=$1`, [w.slug]))
        .toEqual({ version: 1, written_by: w.ceo, number: 1, phrase: "quennit", match: "word", effect: "ask" });
    });
    for (const where of waits) {
      worker(test, "A Sign-in changed while screen_decide waits for the " + where + " / " + end, async w => {
        const { screening, wait } = await question(w, where);
        if (end === "commit") return refused(w, wait, "screen_decide");
        expect(await rebind(w, wait, end)).toEqual({ status: 200, body: "allowed" });
        expect(await one(w.reader, "select allowed,decided_by from os.screening_answers where screening_id=$1", [screening]))
          .toEqual({ allowed: true, decided_by: w.ceo });
      });
    }
  }
}));
