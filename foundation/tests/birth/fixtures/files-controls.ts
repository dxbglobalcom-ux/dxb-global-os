import { card, claim, guard, migration, open, part, required } from "./files.ts";

export const extra = "functions/another.sql";
export const schema = "schema/9999-sample.sql";
export const propose = "functions/memory_propose.sql";
export const recall = "functions/memory_recall.sql";
export const decide = "functions/memory_decide.sql";
export const last = "functions/fn_memory_last.sql";
export const force = "functions/fn_memory_in_force.sql";
export const lock = "perform 1 from os.jobs j where j.id=parent for no key update;";
export const ask = "perform os.fn_run_may_act(run);";
export const body = (s: string, declarations = "") => "create or replace function os.sample() returns void language plpgsql as $test$ " +
  (declarations ? "declare " + declarations : "") + " begin " + s + " end $test$;";
export const insert = (name: string) => "insert into os." + name + " default values;";
export const joinRows = "select * from os.fn_memory_in_force(c,u,null,null) f join os.memory_proposals p on p.id=f.proposal;";
export const boundary = "select * from os.memory_entries e where e.company_id=company and e.client_id is not distinct from client;";
export const latest = "perform os.fn_memory_last(c,u,k,n);";
export const net = (field: string) => "perform os.fn_looks_secret(" + field + ");";
const screen = net("key") + net("headline") + net("body");
export const authority = "perform os.fn_is_ceo();perform os.fn_actor();";
export const giver = "if external then select p.id into who from os.principals p where p.contact_id=person;" +
  "else select p.id into who from os.principals p where p.is_ceo for no key update; end if;";
export const job = "insert into os.jobs (id,giver_id,owner_id) values (j,who,master);";
export const eligible = "from os.jobs j join os.parts p on p.job_id=j.id " +
  "where j.status in ('routed','working') and p.status='ready' and p.lane=run_claim.lane " +
  "and not exists (select 1 from os.fn_needs_unmet(null) m where m.book=j.book_id) " +
  "and not exists (select 1 from os.part_dependencies d join os.parts n on n.id=d.needs_id " +
  "where d.part_id=p.id and n.status <> 'done')";
export const candidates = (first: string, second: string) => "select j.id " + first +
  " group by j.id order by j.id;" + lock + " select p.id into chosen " + second + " order by p.id limit 1;";
const signed = "function os.fn_book_signed() returns trigger language plpgsql as $g$ begin return new; end $g$;";
export const examples = new Map([
  [propose, lock + ask + screen + latest + insert("memory_proposals")],
  [decide, authority + net("reason") + latest + insert("memory_decisions") + insert("memory_entries")],
  [recall, lock + ask + joinRows + insert("memory_reads")], [last, boundary], [force, latest],
  [card, joinRows], [open, giver + job + insert("job_births")],
  [part, insert("parts") + insert("part_dependencies")],
  [claim, candidates(eligible, eligible + " and j.id=candidate")],
]);

export function complete() {
  const files = new Map(required.map(f => [f, f.endsWith(".json") ? "[]" : "-- present"]));
  for (const [file, text] of examples) files.set(file, body(text));
  files.set(guard, "create or replace " + signed);
  files.set(migration, "set local role os_owner; create " + signed);
  return files;
}

export function spellings(name: string) {
  return [name, "os." + name, "OS." + name.toUpperCase(), '"os"."' + name + '"', 'os."' + name + '"',
    '"os".' + name, "os  .  " + name, "os\n.\n" + name, "os/* a */./* b */" + name,
    "postgres.os." + name, "os /* a /* nested */ b */ . " + name, "os -- a\n . -- b\n " + name];
}
