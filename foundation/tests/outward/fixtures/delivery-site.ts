import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { openStore } from "@dxb-foundation/store";
import { expect } from "vitest";
import { add, first, put, type Scene } from "../../birth/fixtures/scene.ts";
import { one } from "../../runs/fixtures/stage.ts";
import { folder } from "../../store/fixtures/disk.ts";

export const quality = ["site.browser", "site.walk1", "site.walk2", "site.walk3", "site.walk4", "site.visual"];
export const sample = { producer: "site.merge", checks: quality, gate: "client.approval" };
export const final = { producer: "final.build", checks: ["final.check"], gate: "delivery.final" };
export const kind = (rule: string) => rule.startsWith("site.walk") ? "walk" : "check";

export async function terms(w: Scene, profile: string, deal: string) {
  expect((await w.owner.query(`insert into os.commission_terms(deal_id,profile_id,output,check_rules,corrections)
    select $1,id,'Ship',check_rules,true from os.completion_profiles where id=$2`, [deal, profile])).rowCount).toBe(1);
}

// Install only the trial definition. job_open itself must assign the account,
// copy the obligations, order the graph and write all its initial instructions.
export async function install(w: Scene, distinct = false) {
  const required = ["halal.screen"];
  let position = 2;
  async function part(rule: string, seat: string, needs: number[], kind = "work") {
    const place = ++position;
    await first(w, { place, kind, origin: "class", rule, seat_role_id: seat, headline: rule, body: "Trial site" });
    for (const needs_place of needs) await put(w, "job_type_part_needs", { job_type_id: w.type, place, needs_place });
    if (!required.includes(rule)) required.push(rule);
    return place;
  }
  let gate = await part("ceo.choice", w.seat, [2]);
  for (const round of distinct ? [sample, final] : [sample]) {
    const producer = await part(round.producer, w.seat, [gate]);
    const checks: number[] = [];
    for (const rule of round.checks) checks.push(await part(rule, w.otherSeat, [producer], kind(rule)));
    const reader = await part("delivery.screen", w.otherSeat, [producer, ...checks], "check");
    gate = await part(round.gate, w.seat, [...checks, reader]);
  }
  const profile = await add(w, "completion_profiles", {
    company_id: w.company, job_type_id: w.type, book_id: w.book, trial: "site", required_rules: required,
    check_rules: distinct ? [...quality, ...final.checks] : quality, choice: true, acceptance: true,
    final: distinct, settlement: distinct ? "receipt" : "acceptance",
  });
  await terms(w, profile, w.deal);
  return profile;
}

export async function byRule(w: Scene, job: string, rule: string) {
  return (await one(w.reader, "select id from os.parts where job_id=$1 and rule=$2", [job, rule])).id as string;
}

export async function specNumber(w: Scene, part: string) {
  return (await one(w.reader, `select max(number) as n from os.desk_entries
    where part_id=$1 and kind='spec'`, [part])).n as number;
}

// Never pass the source directory to the reader. Read the verified copy in
// manifest order. A test failure must not print the files or leave them behind.
export async function verified(input: Record<string, Buffer>) {
  const base = await mkdtemp(join(tmpdir(), "outward-"));
  try {
    const store = await openStore(folder(join(base, "store")));
    const room = folder(join(base, "room"));
    const out = folder(join(room, "work/out"));
    for (const [path, bytes] of Object.entries(input)) {
      if (!path.split("/").every(p => /^[A-Za-z0-9_][A-Za-z0-9_.-]*$/.test(p))) throw Error("unsafe fixture path");
      const file = join(out, path);
      folder(dirname(file));
      await writeFile(file, bytes, { flag: "wx" });
    }
    const version = await store.take(room, "work/out");
    if ("refused" in version) throw Error("fixture collection refused");
    const into = join(folder(join(base, "private")), "copy");
    await store.layOut(version.files, version.hash, into);
    const paths = version.files.split("\n").slice(1, -1).map(row => row.split(" ")[2]);
    expect(paths).toEqual(Object.keys(input).sort());
    const files: Buffer[] = [];
    for (const path of paths) files.push(await readFile(join(into, path)));
    return { files, manifest: version.files, hash: version.hash };
  } finally { await rm(base, { recursive: true, force: true }); }
}
