#!/usr/bin/env node
// The roster of dxb-team3 (.claude/skills/dxb-team3/seats.json) put to work. The roster is the one place that says
// which model sits in which seat; this script carries it to the two places a program reads a model from.
//   seats.mjs show    the roster as the table he is shown
//   seats.mjs check   exit 1 when a hand's file or the auditor's profile differs from the roster
//   seats.mjs apply   set them (the installed profile too)
// A new model: change its line in the roster, `apply`, `show`, commit.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROSTER = process.env.DXB_SEATS_FILE ?? join(HERE, "../../../.claude/skills/dxb-team3/seats.json");
const AGENTS = process.env.DXB_SEATS_AGENTS ?? join(homedir(), ".claude/agents");
const PROFILE = process.env.DXB_SEATS_PROFILE ?? join(HERE, "codex-refuter.config.toml");
const LEVELS = ["low", "medium", "high", "xhigh", "max"];

const fail = (why) => { console.error(`SEATS_FAIL: ${why}`); process.exit(1); };

function read() {
  const { models, seats } = JSON.parse(readFileSync(ROSTER, "utf8"));
  const by = Object.fromEntries(seats.map((s) => [s.seat, s]));
  for (const s of seats) {
    if (!models[s.model]) fail(`${s.seat}: no model "${s.model}" in the roster`);
    if (!LEVELS.includes(s.effort)) fail(`${s.seat}: "${s.effort}" is not a level`);
  }
  for (const need of ["lead", "maker", "auditor"]) if (!by[need]) fail(`the roster has no ${need}`);
  if (models[by.maker.model].maker === models[by.auditor.model].maker)
    fail("the maker's and the auditor's models come from the same company");
  return { models, seats, by };
}

/** Replaces a `key: value` line of the front matter alone; the body is prose. */
function frontMatter(text, file, values) {
  const end = text.indexOf("\n---", 3);
  if (!text.startsWith("---\n") || end < 0) fail(`${file} has no front matter`);
  let head = text.slice(0, end);
  for (const [key, value] of Object.entries(values)) {
    const line = new RegExp(`^${key}:.*$`, "m");
    if (!line.test(head)) fail(`${file} has no ${key} line`);
    head = head.replace(line, `${key}: ${value}`);
  }
  return head + text.slice(end);
}

function wanted({ models, seats, by }) {
  const files = seats.filter((s) => s.agent).map((s) => {
    const file = join(AGENTS, `${s.agent}.md`);
    if (!existsSync(file)) fail(`${s.seat}: ${file} is missing`);
    const now = readFileSync(file, "utf8");
    return { file, now, next: frontMatter(now, file, { model: models[s.model].id, effort: s.effort }) };
  });
  const now = readFileSync(PROFILE, "utf8");
  if ((now.match(/^model = /gm) ?? []).length !== 1) fail(`${PROFILE} does not name exactly one model`);
  files.push({ file: PROFILE, now, next: now.replace(/^model = .*$/m, `model = "${models[by.auditor.model].id}"`) });
  return files;
}

const command = process.argv[2];
if (command === "show") {
  const { models, seats } = read();
  console.log("| Koltuk | Kim | Seviye | Not |\n|---|---|---|---|");
  for (const s of seats) console.log(`| ${s.tr} | ${models[s.model].name} | ${s.effort} | ${s.note ?? ""} |`);
} else if (command === "check") {
  const stale = wanted(read()).filter((f) => f.now !== f.next);
  for (const f of stale) console.error(`SEATS_STALE: ${f.file}`);
  if (stale.length) process.exit(1);
  console.log("SEATS_OK");
} else if (command === "apply") {
  for (const f of wanted(read()).filter((x) => x.now !== x.next)) {
    writeFileSync(`${f.file}.new`, f.next);
    renameSync(`${f.file}.new`, f.file);
    console.log(`set ${f.file}`);
  }
  if (!process.env.DXB_SEATS_PROFILE) {
    const r = spawnSync("bash", [join(HERE, "refuter.sh"), "--install-profile"], { stdio: "inherit" });
    if (r.status !== 0) fail("the auditor's profile was not installed");
  }
  console.log("SEATS_OK — hands opened in a new session use it");
} else fail("usage: seats.mjs show | check | apply");
