import { expect, it } from "vitest";
import { body, separate } from "../fixtures/files-sql.ts";
import { close } from "../../memory/fixtures/comparisons.ts";
import { open } from "../fixtures/files.ts";
import { body as routine, spellings } from "../fixtures/files-controls.ts";

const first = "functions/fn_first_parts.sql";

// Read direct calls in the routine body. A grant, comment or quoted
// statement cannot stand in for the call, nor can another schema's door.
function calls(sql: string[], name: string) {
  return sql.flatMap((word, i) => {
    if (word !== name || sql[i + 1] !== "(" || (sql[i - 1] === "." && sql[i - 2] !== "os")) return [];
    return [{ at: i, args: separate(sql.slice(i + 2, close(sql, i + 1))).map(arg => arg.join("")) }];
  });
}

function firstPartsInOrder(text: string, parts: string) {
  const birth = body(text), start = body(parts);
  const delegated = calls(birth, "fn_first_parts");
  const opens = calls(start, "fn_part_open"), writes = calls(start, "fn_desk_write");
  if (delegated.length !== 1 || calls(birth, "fn_part_open").length || opens.length !== 1 || writes.length !== 1) return false;
  const opened = opens[0], written = writes[0];
  const assignment = start.lastIndexOf(":=", opened.at);
  const sorted = start.findIndex((word, i) => word === "order" && start[i + 1] === "by");
  const loop = start.indexOf("loop", sorted);
  if (sorted < 0 || loop < 0 || loop > assignment || !start.slice(sorted, loop).includes("place") ||
      start.slice(sorted, loop).includes("desc") || start.indexOf("loop", loop + 1) <= written.at) return false;
  const child = start[assignment - 1];
  return delegated[0].args.length === 5 && opened.at < written.at && assignment >= 1 &&
    opened.args.length === 14 && opened.args[13] === "null" &&
    written.args.length === 14 && written.args[5] === "'spec" && written.args[6] === child &&
    ["pg_catalog.gen_random_uuid()", "gen_random_uuid()"].includes(written.args[4]) &&
    written.args[0] === opened.args[0] && written.args[3] === opened.args[1] &&
    written.args.slice(1, 3).every(arg => arg === "null");
}

export function firstParts() {
  it("L The birth delegates its first parts and each part receives its own runless spec", () => {
    const delegate = "perform os.fn_first_parts(j,a,r,parts,needs);";
    const opening = "p := os.fn_part_open(j,a,r,k,o,null,rule,m,l,s,null,c,needs,null);";
    const instruction = "perform os.fn_desk_write(j,null,null,a,pg_catalog.gen_random_uuid(),'spec',p,h,b,null,false,null,null,null);";
    const sorted = "for i in select place from unnest(parts) order by place loop ";
    const test = (job: string, start: string, walk = sorted) =>
      firstPartsInOrder(routine(job), routine(walk + start + "end loop;"));
    for (const [name, sample] of [["fn_first_parts", delegate], ["fn_part_open", opening], ["fn_desk_write", instruction]]) {
      const probe = (s: string) => test(delegate.replace(sample, s), (opening + instruction).replace(sample, s));
      for (const form of spellings(name)) expect(probe(sample.replace("os." + name, form)), form).toBe(true);
      for (const fake of ["", "-- " + sample + "\n", "perform $s$" + sample + "$s$;", sample + sample,
        sample.replace("os.", "other.")]) expect(probe(fake), fake).toBe(false);
    }
    for (const bad of [instruction + opening, opening.replace("needs,null", "needs,before") + instruction,
      ...["'spec'", ",p,", "pg_catalog.gen_random_uuid()", ",a,", ",null,null,", "(j,"].map(token =>
        opening + instruction.replace(token, token === "'spec'" ? "'plan'" : token.replace(/\w+/, "other")))]) {
      expect(test(delegate, bad), bad).toBe(false);
    }
    for (const bad of [sorted.replace("order by place", ""), sorted.replace("by place", "by place desc"),
      sorted.replace("by place", "by cap")]) expect(test(delegate, opening + instruction, bad)).toBe(false);
    expect(test(delegate + opening, opening + instruction)).toBe(false);
  });
}

export function checkFirstParts(files: Map<string, string>) {
  expect(firstPartsInOrder(files.get(open) ?? "", files.get(first) ?? ""), first).toBe(true);
}
