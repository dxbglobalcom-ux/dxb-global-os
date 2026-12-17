// Numbers 1-3: the real os.artifact_put at 2,000 files near the byte limit, ordinary and slow paths, each step's share,
// and the locks a slow hand-in holds. Raised on the tree's own chain (db/ at 119b4f36), removed at the end.
import { describe, expect } from "vitest";
import { instance } from "../../../../../../foundation/tests/runs/fixtures/instance.ts";
import { add } from "../../../../../../foundation/tests/birth/fixtures/scene.ts";
import { scene } from "../../../../../../foundation/tests/birth/fixtures/screened.ts";
import { signIn, start } from "../../../../../../foundation/tests/artifacts/fixtures/world.ts";
import { call, one } from "../../../../../../foundation/tests/runs/fixtures/stage.ts";
import { say, thrice, timed } from "./common.ts";

const H = "artifact 1\n", HEX = "ab".repeat(32), SIZE = "1000000";
const pad = (i: number) => String(i).padStart(4, "0");
const shapes: Record<string, (i: number) => string> = {
  ordinary: i => {
    const head = `site/pages/chapter-${pad(i)}/`;
    return head + "section_of_the_page-".repeat(10).slice(0, 199 - head.length - 5) + ".html";
  },
  slashes: i => pad(i) + "/a".repeat(97),
  dashes: i => "1-".repeat(95) + "a" + pad(i),
};
const list = (paths: string[]) => H + paths.map(p => `${HEX} ${SIZE} ${p}\n`).join("");
const FILES_CHECK = String.raw`case when pg_catalog.octet_length($1) > 600000 then false else
    $1 collate pg_catalog."C" ~ E'^artifact 1(\n[0-9a-f]{64} (0|[1-9][0-9]{0,9}) [A-Za-z0-9_][A-Za-z0-9_./-]{0,199})+\n$'
    and $1 collate pg_catalog."C" !~ E'/[./\n-]'
    and pg_catalog.octet_length($1) - pg_catalog.octet_length(pg_catalog.replace($1, E'\n', '')) <= 2001 end`;
const HASH = `pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to($1, 'UTF8')), 'hex')`;
const sleep = (n: number) => new Promise(r => setTimeout(r, n));

describe("piece 26 measure A", () => instance((test, sysid) => {
  signIn(test, sysid);
  test("A numbers 1 to 3", 150_000, () => scene(async w => {
    w.giver = await add(w, "principals", { kind: "external", contact_id: w.contact });
    for (const c of [w.engine, w.owner, w.reader]) await c.query("set statement_timeout = '200s'");
    const { run } = await start(w);
    say(`server ${(await one(w.reader, "select version() v")).v.split(",")[0]}`);

    // 1. The check stands in the real table; the functions in it and their volatility.
    const vol = await w.reader.query(`select p.oid::regprocedure::text f, p.provolatile v from pg_proc p
      where p.proname in ('sha256','encode','convert_to') and p.pronamespace='pg_catalog'::regnamespace order by 1`);
    say("1. volatility: " + vol.rows.map(r => `${r.f}=${r.v}`).join(" "));
    const def = await one(w.reader, "select pg_get_constraintdef(oid) d from pg_constraint where conname='artifacts_hash_check'");
    say("1. stands as: " + def.d);

    for (const [shape, path] of Object.entries(shapes)) {
      const paths = Array.from({ length: 2000 }, (_, i) => path(i));
      const files = list(paths);
      say(`\n== ${shape}: ${paths.length} paths, path length ${paths[0].length}, list ${Buffer.byteLength(files)} bytes, ` +
        `separators per path ${paths[0].split("/").length - 1}`);
      // Whole door, three versions under three names.
      let pid = 0;
      pid = (await one(w.engine, "select pg_backend_pid() p")).p;
      await thrice(async i => {
        const p = one(w.engine, ...call("artifact_put", run, `${shape}-${i}`, 0, "Sheet", files));
        if (i === 0) {
          await sleep(300);
          const locks = await w.reader.query(`select locktype, coalesce(relation::regclass::text,'') rel, mode, granted
            from pg_locks where pid=$1 order by 1,2`, [pid]);
          const act = await one(w.reader, "select state, backend_xmin::text x, now()-query_start age from pg_stat_activity where pid=$1", [pid]);
          say(`  locks of the call at 300 ms (${act.state}, xmin ${act.x}): ` +
            (locks.rows.map(r => `${r.locktype}:${r.rel}:${r.mode}${r.granted ? "" : "(waiting)"}`).join(" ") || "none"));
        }
        expect(Object.values(await p)[0]).toEqual(expect.any(Number));
      }, `  2/3 ${shape} artifact_put whole`);
      // The loop alone: the last path out of order is refused after 1,999 lines.
      const parse = [...paths]; parse[1999] = parse[0];
      await thrice(() => one(w.engine, ...call("artifact_put", run, `${shape}-p`, 0, "Sheet", list(parse))),
        `  2 ${shape} loop to line 2000 (refused there)`);
      // Loop and the folder test: a file that is also a folder, refused after the sort.
      const folder = [...paths];
      if (folder[1].includes("/")) folder[0] = folder[1].slice(0, folder[1].lastIndexOf("/"));
      else folder[1] = folder[0] + "/x";
      await thrice(() => one(w.engine, ...call("artifact_put", run, `${shape}-f`, 0, "Sheet", list(folder))),
        `  3 ${shape} loop + folder sort (refused there)`);
      // The privacy test on the 2,000 paths, the real function, as the door calls it once per path.
      await thrice(() => w.owner.query(
        "select count(*) filter (where os.fn_looks_secret(p)) n from pg_catalog.unnest($1::text[]) p", [paths]),
        `  3 ${shape} os.fn_looks_secret x 2000`);
      const slowest = await one(w.owner, `select max(t) m from (select clock_timestamp() a, os.fn_looks_secret(p), clock_timestamp() b
        from pg_catalog.unnest($1::text[]) p) s, lateral (select extract(epoch from b-a)*1000 t) x`, [paths.slice(0, 50)]);
      say(`  3 ${shape} one fn_looks_secret call, slowest of 50: ${Number(slowest.m).toFixed(2)} ms`);
      // The insert's own checks: the list form and the hash, as the table says them.
      await thrice(() => w.owner.query(`select (${FILES_CHECK}) ok, ${HASH} h`, [files]), `  1 ${shape} files check + hash expression`);
      await thrice(() => w.owner.query(`select ${HASH} h`, [files]), `  1 ${shape} hash expression alone`);
    }
    const n = await one(w.reader, "select count(*)::int n, sum(octet_length(files))::int8 b from os.artifacts where run_id=$1", [run]);
    say(`\nversions made on the run: ${n.n}, bytes ${n.b}`);
    const t = await timed(() => one(w.engine, ...call("artifact_put", run, "late", 0, "Sheet", list(["x"]))));
    say(`a one-file put after them: ${t.t.toFixed(1)} ms ${t.error}`);
  }));
}));
