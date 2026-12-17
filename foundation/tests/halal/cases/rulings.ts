import { setTimeout as pause } from "node:timers/promises";
import { expect } from "vitest";
import { check, installer, type Scene, type Step } from "../../birth/fixtures/scene.ts";
import { anAccountMade, asked, hisSession, signedIn, theAccountRemoved, type Answer } from "../../identity/fixtures/the-platform.ts";
import { refusal, rejected, rpc, transaction } from "../../memory/fixtures/doors.ts";
import { badLines, controls, edge, risky, tagged } from "../../memory/fixtures/samples.ts";
import { call, one } from "../../runs/fixtures/stage.ts";
import { request, type Term } from "../fixtures/rulings.ts";
import { still } from "../fixtures/watch.ts";

const write = (q: object) => rpc("ruling_write", q);
const sample: Term[] = [["zorblat", "word", "ask"], ["quennit", "start", "refuse"]];
const sampleRequest = request("levan", sample);

function refused(answer: Answer, rule: string) {
  expect(answer.status).toBe(rule === "42501" ? 403 : 400);
  refusal("ruling_write", rule, answer.body as Record<string, unknown>);
  expect(/zorblat|quennit|vexrum|zqvwx7|jivrak/i.test(JSON.stringify(answer))).toBe(false);
}

async function deny(w: Scene, q: object, rule = "22023") {
  refused(await still(w, () => write(q)), rule);
}

function permission(test: Step) {
  check(test, "R1 Only his sign-in writes even with a locked principal or forged claims", async w => {
    const account = await anAccountMade("vulaz");
    try {
      const other = await signedIn(account);
      const ask = (body: object) => still(w, () => rpc("ruling_write", body, other));
      const denied = await ask(sampleRequest);
      refused(denied, "42501");
      await transaction(w.owner, async () => {
        await one(w.owner, "select id from os.principals where is_ceo for update");
        for (const change of [{}, { key: null }, { covers: risky }, { effects: [] }]) {
          expect(await ask({ ...sampleRequest, ...change })).toStrictEqual(denied);
        }
        expect(await still(w, () => rpc("ruling_write", sampleRequest, "the anon key")))
          .toMatchObject({ status: 401, body: { code: "42501", message: "permission denied for schema os" } });
        expect(await one(w.owner, "select pg_current_xact_id_if_assigned() is not null held")).toEqual({ held: true });
      });
    } finally { expect(await theAccountRemoved(account.id)).toMatch(/^2\d\d /); }

    const q = call("ruling_write", ...Object.values(sampleRequest));
    expect(await still(w, () => rejected(w.engine, q))).toMatchObject({ code: "42501", message: "permission denied for function ruling_write" });
    await installer(async c => {
      refusal("ruling_write", "42501", await still(w, () => rejected(c, q)));
      await transaction(c, async () => {
        await c.query(`select set_config('request.jwt.claims',json_build_object(
          'sub',sign_in,'role','authenticated')::text,true) from os.principals where is_ceo`);
        await c.query("set local role authenticated");
        expect(await one(c, "select os.fn_is_ceo() yes")).toEqual({ yes: false });
        refusal("ruling_write", "42501", await still(w, () => rejected(c, q)));
      });
    });
    const bearer = await hisSession();
    const params = new URLSearchParams({ key: "livor", base: "0", covers: "Vuli", reach: "all", withdraws: "false",
      phrases: "{quennit}", matches: "{word}", effects: "{ask}" });
    expect((await still(w, () => asked({ method: "GET", bearer, path: "/rest/v1/rpc/ruling_write?" + params }))).status).toBe(405);
  });
}

// HTTP does not carry an array's lower bound. Build the malformed value
// as an invoker on his own data service connection, never as the owner.
function isolation(test: Step) {
  check(test, "R2 One-based lists and the order of shape, isolation and privacy", async w => {
    await w.owner.query(`create function os.vexa_bound(n integer) returns integer
      language sql security invoker set search_path=pg_catalog,pg_temp as $probe$
      select os.ruling_write('quavo',0,'Quri','own',false,
        case when n=1 then '[0:0]={quennit}'::text[] else array['quennit'] end,
        case when n=2 then '[2:2]={word}'::text[] else array['word'] end,
        case when n=3 then '[0:0]={ask}'::text[] else array['ask'] end)
      $probe$;
      create function os.vexa_repeat(p text) returns integer language plpgsql security invoker
        set default_transaction_isolation='repeatable read' set search_path=pg_catalog,pg_temp as $probe$
        begin
          if current_setting('transaction_isolation') <> 'repeatable read' then
            raise exception 'test did not reach repeatable read';
          end if;
          return os.ruling_write('quavo',0,p,'own',false,null,null,null);
        end $probe$;
      revoke all on function os.vexa_bound(integer),os.vexa_repeat(text) from public;
      grant execute on function os.vexa_bound(integer),os.vexa_repeat(text) to authenticated`);
    try {
      const probe = async (name: string, args: object) => {
        const run = () => still(w, () => rpc(name, args));
        const until = performance.now() + 15_000;
        let answer = await run();
        while (answer.status === 404 && performance.now() < until) {
          await pause(100);
          answer = await run();
        }
        return answer;
      };
      for (const n of [1, 2, 3]) refused(await probe("vexa_bound", { n }), "22023");
      refused(await probe("vexa_repeat", { p: "" }), "22023");
      for (const p of ["Zet", risky]) refused(await probe("vexa_repeat", { p }), "law.read_committed");
    } finally { await w.owner.query("drop function os.vexa_bound(integer),os.vexa_repeat(text)"); }
  });
}

function shapes(test: Step) {
  check(test, "R3 Each field, each list, normalized duplicates and empty forms", async w => {
    const bad = (edits: object) => deny(w, { ...sampleRequest, ...edits });
    for (const key of [null, "", "Ziv", "ş", "a--b", "a_", "-a", "a-", "a".repeat(65)]) await bad({ key });
    for (const base of [null, -1]) await bad({ base });
    for (const covers of [null, "", " ", controls + edge, "ç".repeat(2001), ...tagged]) await bad({ covers });
    for (const reach of [null, "", "vexrum"]) await bad({ reach });
    await bad({ withdraws: null });
    expect(await write(request("vezon"))).toEqual({ status: 200, body: 1 });
    const withdrawal = request("vezon", [], { base: 1, withdraws: true });
    for (const edits of [{ base: 0, key: "toven" }, { covers: "Vexrum" }, { reach: "all" },
      { phrases: ["quennit"], matches: ["word"], effects: ["ask"] }]) await deny(w, { ...withdrawal, ...edits });
    for (const k of ["phrases", "matches", "effects"] as const) {
      const pair = sampleRequest[k]!;
      for (const list of [null, [], [pair[0]], [pair], [pair[0], null]]) await bad({ [k]: list });
      await deny(w, { ...request("levan"), [k]: pair });
    }
    await bad({ phrases: [], matches: [], effects: [] });
    await bad({ phrases: [["zorblat", "quennit"]], matches: [["word", "start"]], effects: [["ask", "refuse"]] });
    await bad({ matches: ["word", "vexrum"] });
    await bad({ effects: ["ask", "vexrum"] });
    for (const phrase of [...badLines, ...tagged, "ş".repeat(101), "!!!", "🫧", "\ufe0f"]) {
      await bad({ phrases: ["zorblat", phrase] });
    }
    for (const phrase of ["zorblat", "ZORBLAT", "ｚｏｒｂｌａｔ", "zor\u200bblat!"]) {
      await bad({ phrases: ["zorblat", phrase], matches: ["word", "word"] });
    }
    // A wildcard match does not make the forms equal (§2.3, §2.5).
    expect(await write(request("zivru", [["qIz", "word", "ask"], ["qiz", "word", "refuse"]])))
      .toEqual({ status: 200, body: 1 });
    const terms: Term[] = Array.from({ length: 1001 }, (_, i) => ["zex" + i, "word", "refuse"]);
    await deny(w, request("qeva", terms));
    const key = "9" + "t".repeat(63);
    const covers = " \n" + "🌐".repeat(1997) + " ";
    const valid = request(key, [["ş".repeat(100), "start", "ask"], ["ş".repeat(100), "word", "refuse"]], { covers });
    expect(await write(valid)).toEqual({ status: 200, body: 1 });
    expect(await one(w.reader, "select covers from os.rulings where key=$1", [key])).toEqual({ covers });
    const thousand = request("qeva", terms.slice(0, 1000));
    expect(await write(thousand)).toEqual({ status: 200, body: 1 });
    const { rows } = await w.reader.query(`select t.number,t.phrase,t.match,t.effect from os.ruling_terms t
      join os.rulings r on t.ruling_id=r.id where r.key='qeva' order by t.number`);
    expect(rows).toEqual(terms.slice(0, 1000).map(([phrase, match, effect], i) => ({ number: i + 1, phrase, match, effect })));
    expect(await still(w, () => write(thousand))).toEqual({ status: 200, body: 1 });
  });

  check(test, "R4 Privacy and clear containment precede an obsolete base and the principal lock", async w => {
    const key = "zoral";
    const terms: Term[] = [["zorblat", "word", "refuse"], ["quennit", "start", "ask"]];
    const q = request(key, terms);
    await deny(w, { ...q, covers: risky }, "ruling.looks_secret");
    await deny(w, { ...q, phrases: ["zorblat", risky] }, "ruling.looks_secret");
    await deny(w, request(key, [...terms, ["jivrak", "word", "clear"]]), "ruling.clears_nothing");
    expect(await write(q)).toEqual({ status: 200, body: 1 });
    await transaction(w.owner, async () => {
      await one(w.owner, "select id from os.principals where is_ceo for no key update");
      await deny(w, { ...q, covers: risky, key: null });
      await deny(w, { ...q, covers: risky, effects: ["ask", "vexrum"] });
      await deny(w, { ...q, covers: risky }, "ruling.looks_secret");
      for (const phrases of [[risky, "quennit"], ["zorblat", risky]]) {
        await deny(w, { ...q, phrases }, "ruling.looks_secret");
      }
      const clear: Term = ["jivrak", "word", "clear"];
      await deny(w, request(key, [...terms, clear], { covers: risky }), "ruling.looks_secret");
      for (const phrase of ["jivrak", "xzorblat", "xquennit", "zex0"]) {
        await deny(w, request(key, [...terms, [phrase, "word", "clear"]]), "ruling.clears_nothing");
      }
      await deny(w, request(key, [clear]), "ruling.clears_nothing");
      expect(await one(w.owner, "select pg_current_xact_id_if_assigned() is not null held")).toEqual({ held: true });
    });
    const clears = request(key, [...terms, ["quennitx", "word", "clear"], ["zorblat zev", "word", "clear"]], { base: 1 });
    expect(await write(clears)).toEqual({ status: 200, body: 2 });
  });
}

function clears(test: Step) {
  check(test, "R9 A clear cannot silence a whole word refusal or question", async w => {
    for (const effect of ["refuse", "ask"]) {
      const hit: Term = ["zorblat", "word", effect];
      // One form twice under one match is already a wrong shape.
      for (const [match, rule] of [["start", "ruling.clears_whole"], ["anywhere", "ruling.clears_whole"], ["word", "22023"]]) {
        const clear: Term = ["ZORBLAT!", match, "clear"];
        await deny(w, request(w.id(), [hit, clear]), rule);
        await deny(w, request(w.id(), [clear, hit]), rule);
      }
    }
  });

  check(test, "R10 A word clear can share its form with a start or anywhere hit", async w => {
    for (const effect of ["refuse", "ask"]) {
      for (const match of ["start", "anywhere"]) {
        const q = request(w.id(), [["zorblat", match, effect], ["ZORBLAT!", "word", "clear"]]);
        expect(await write(q)).toEqual({ status: 200, body: 1 });
        const { rows } = await w.reader.query(`select t.match,t.effect from os.ruling_terms t
          join os.rulings r on t.ruling_id=r.id where r.key=$1 order by t.number`, [q.key]);
        expect(rows).toEqual([{ match, effect }, { match: "word", effect: "clear" }]);
      }
    }
  });
}

export function rulings(test: Step) {
  permission(test);
  isolation(test);
  shapes(test);
  clears(test);
}
