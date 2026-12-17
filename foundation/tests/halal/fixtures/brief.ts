import { expect } from "vitest";
import { opening, type Scene, type Row } from "../../birth/fixtures/scene.ts";
import { rejected, refusal } from "../../memory/fixtures/doors.ts";
import { one } from "../../runs/fixtures/stage.ts";
import { still } from "./watch.ts";

export async function stopped(w: Scene, args: Row, rule: string) {
  const fields = refusal("job_open", rule, await still(w, () => rejected(w.owner, opening(args))));
  expect(JSON.stringify(fields)).not.toMatch(/zorblat|quennit/i);
  return fields;
}

export async function retry(w: Scene, args: Row, answer: string, job: string) {
  await still(w, async () => expect(await one(w.owner, ...opening(args))).toEqual({ answer, job }));
}

// All columns, including JSON, arrays and any future log. Report locations
// and counts only. No value from a row is sent back to the test process.
export async function locations(w: Scene, phrase: string) {
  const { rows } = await w.reader.query(`select format(
    'select %L as location, count(*)::int n from %I.%I r where strpos(lower(r.%I::text),lower($1))>0 having count(*)>0',
    n.nspname||'.'||c.relname||'.'||a.attname,n.nspname,c.relname,a.attname) as probe
    from pg_class c join pg_namespace n on n.oid=c.relnamespace join pg_attribute a on a.attrelid=c.oid
    where c.relkind in ('r','p') and a.attnum>0 and not a.attisdropped
      and (n.nspname='os' or (n.nspname='realtime' and c.relname='messages'))`);
  expect(rows.length).toBeGreaterThan(0);
  // Bound the depth of UNION ALL on a wide catalogue.
  const found = [];
  for (let i = 0; i < rows.length; i += 100) {
    const sql = rows.slice(i, i + 100).map(row => row.probe).join(" union all ");
    found.push(...(await w.reader.query(sql, [phrase])).rows);
  }
  expect(w.wakes.some(m => m.payload.toLowerCase().includes(phrase.toLowerCase()))).toBe(false);
  return found.sort((a, b) => a.location.localeCompare(b.location));
}
