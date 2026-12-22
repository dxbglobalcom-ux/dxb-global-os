// loads seed.json into the record named by OPEN_JOBS_RECORD through the one writer
import { readFileSync } from "node:fs";
import { changeRecord, readRecord } from "/home/dxb/DxB Global OS/tools/scripts/open-jobs/record.mjs";
const path = process.env.OPEN_JOBS_RECORD; if (!path) throw new Error("OPEN_JOBS_RECORD");
const who = "session";
for (const s of JSON.parse(readFileSync("/home/dxb/DxB Global OS/work/jobs/20261222-acik-isler/seed.json", "utf8"))) {
  const { talks, state, ...rest } = s;
  changeRecord(path, { kind: "add", ...rest }, { who });
  for (const talk of talks) changeRecord(path, { kind: "link", job: s.id, talk }, { who });
  if (state === "waits_for_his_eye") changeRecord(path, { kind: "set", job: s.id, fields: { state } }, { who });
}
const jobs = readRecord(path).jobs;
console.log(jobs.length, jobs.filter(j => j.turn === "his").length, jobs.filter(j => j.state === "waits_for_his_eye").map(j => j.id));
