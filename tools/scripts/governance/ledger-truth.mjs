#!/usr/bin/env node
// ledger-truth.mjs — the corpus tells the truth, or the battery goes red.
//
// WHY THIS EXISTS (CEO, 2026-07-28): "her gelen model bir şeyleri atlıyor
// mutlaka" — every arriving model misses something. Measured that night: two
// commitments were written in a document, never built, and tracked on no
// ledger at all. Without a gate the board's Law 1 ("if work is open anywhere in
// the corpus, it has a row here") and Law 5 (ledger parity) are honour rules,
// and so is LAW B (finished is not approved). This gate gives those laws teeth.
// It invents no new law.
//
// It reads only this repository's files: the board, the corpus (SCOPE below),
// the rule book (rules.json) and the approvals ledger (ceo-approvals.json).
//
// MARKERS (HTML comments — invisible when rendered, so the CEO's reading
// experience is unchanged):
//   <!-- OPEN: <board-row-id> -->                    work that is still open
//   <!-- HISTORY -->                                 a record of what happened once
//   <!-- STATE: <claim-id> = <value> @ <YYYY-MM-DD> --> a value as of its date
//   <!-- CEO-OK: <approval-id> -->                   his registered words behind a line
// Placement: on its own line (covers until the next marker or the next
// heading), or appended inside a table row's last cell (covers that row only).
// Inline wins where it is present — markdown tables cannot carry comment lines
// between their rows. A line covered by an OPEN, HISTORY or STATE marker is a
// record, and check 5's claim vocabulary does not ring on it. CEO-OK covers
// only its own line.
//
// CHECKS
//   2. dangling open       an OPEN marker names a board row that is absent or closed
//   4. one rule, one owner a rules.json fingerprint is missing from its owner or
//                          restated in another active instruction file
//   5. LAW B               a CEO-OK marker names an unregistered approval; an
//                          unmarked line claims his approval or rests work on his word
//   6. closure             a board row written as closed carries no registered CEO-OK
//   and the board itself:  a row outside any declared BOARD-SECTION
//
// CLI
//   node tools/scripts/governance/ledger-truth.mjs            check   (exit 0 = clean)
//   node tools/scripts/governance/ledger-truth.mjs --list      print every marker found
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

// fileURLToPath, not URL.pathname: this repository's directory name contains a
// space, and pathname hands back "DxB%20Global%20OS".
import { closuresWithoutHisWord, closedRowCount } from "./closure-guard.mjs";

// THE TREE IT READS. This repository — unless DXB_LEDGER_TRUTH_ROOT names another
// one, which is how tools/tests/governance/ledger-truth.test.ts runs the real gate on a
// small tree of its own (added 2026-11-17). A run pointed elsewhere says so on
// every run, because its green says nothing about this corpus.
const ROOT_OVERRIDE = process.env.DXB_LEDGER_TRUTH_ROOT;
const REPO = ROOT_OVERRIDE || path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
if (ROOT_OVERRIDE) console.error(`[ledger-truth] reading the tree at ${ROOT_OVERRIDE}, NOT this repository`);
const BOARD = "board/00-BOARD-OPEN-WORK.md";
const RULES = "tools/scripts/governance/rules.json";
const APPROVALS = "ceo/ceo-approvals.json";

// ---- checks 4 and 5, added 2026-07-30 under the CEO's context-architecture order ----------
//
// CHECK 4 — ONE RULE, ONE OWNER. Measured that day: the same rule lived in dozens of files and
// the copies had drifted, so a rule the CEO had given could sit in a ledger for nine days binding
// nobody. Registered fingerprints (rules.json) must appear in their owner and nowhere else in the
// ACTIVE instruction surfaces. Naming a rule is always fine; restating its text is not.
//
// CHECK 5 — LAW B: FINISHED IS NOT APPROVED. His words: "iş tamamlanınca bitti anlamına gelmez —
// ben bakmam lazım ne yazılmış ve yapılmış." His own example: the board said the rival analysis
// was done and approved; he had never approved it. A claim of his approval now needs a registered
// entry (ceo-approvals.json) named by a <!-- CEO-OK: id --> marker.

// Active instruction only. Every exclusion is named with its reason rather than left implicit:
// the adaptation table and the dated notes are RECORDS of what was decided on a day — annotating
// them would be rewriting history — and the CEO's own documents are never edited by us.
const DUP_SCOPE_FILES = [".claude/CLAUDE.md"];
const DUP_SCOPE_DIRS = [
  { dir: ".claude/skills", ext: ".md", recurse: true },
  { dir: ".claude/hooks", ext: ".sh", recurse: false },
  { dir: "board", ext: ".md", recurse: false },
  { dir: "ceo/directives", ext: ".md", recurse: false },
];
const DUP_EXCLUDE = (rel) =>
  rel.endsWith("00-INDEX.md") || path.basename(rel).startsWith("00-NOTE-");

// A claim that the CEO approved something. Deliberately tight: "CEO onayı gerekir" states a RULE
// (approval is required) and must not ring; only an assertion that he HAS approved does.
const APPROVAL_CLAIM =
  /\bCEO[- ](APPROVED|approved|accepted)\b|CEO ONAYI VERİLDİ|CEO onayı (verildi|alındı)|CEO kabul etti|Accepted by the CEO|CEO acceptance \d{4}-\d{2}-\d{2}/;

// THE QUOTATION-SHAPED CLAIM (added 2026-09-16, W15, audit F055). The hole this closes was
// named in this file's own comment below: a line saying "done on his word" or "on the CEO's
// order" asserts his authority just as hard as "CEO-approved", and check 5 could not see it.
// Measured that day: four such claims stood in the corpus with no entry behind them — a commit
// quoting "sadece bu ikisi", a migration header citing (CEO 2026-09-13, "düzelt"), the sentence
// "devir promtu yazma", and a Turkish-summary decision. All four are now registered.
const AUTHORITY_CLAIM = /\bon (his|the CEO'?s) (own )?(word|order)\b/i;
// The same five words state a RULE far more often than they claim an event: "waits on his word",
// "gate: his word", "(W14, on his word)" all say work MAY NOT START, which is the opposite of a
// claim that it did. A tripwire ringing on those teaches people to ignore it (measured 2026-09-16:
// 51 such lines against 4 real ones). So the claim must SAY the work happened — a completion verb
// standing before it, or his own quoted words standing right after it.
const AUTHORITY_ASSERTED_BEFORE =
  /\b(done|built|closed|purged|deleted|removed|written|registered|corrected|applied|made|taken|cancelled|struck|rewritten|amended|restored|accepted|approved|fixed|merged|installed|enabled|disabled|ran|run)\b[^.!?]{0,60}$/i;
const AUTHORITY_QUOTED_AFTER = /^\s*[*_`]*["“«]/;
// WHERE IT APPLIES. F055's own words name the danger: "CEO orders quoted as authority in standing
// files, hooks and migrations" — surfaces that BIND a future session. A rival-intel report or a
// study card saying "read live, on the CEO's order" is a dated record of what happened that day;
// annotating those is rewriting history, the same reason this file already excludes _ARCHIVE and
// the dated notes from its duplication scope. Measured 2026-09-16: 21 of the 25 lines the pattern
// found were such records, and 4 were on binding surfaces.
const AUTHORITY_SCOPE = (rel) => !rel.startsWith("library/");
// Naming the concept is not claiming the event. These forms describe a session that has NOT
// happened, a rule about how approval works, or a pipeline state called "CEO-approved" — none of
// them assert that he approved anything, and a tripwire that rings on them teaches people to
// ignore it. Each exclusion was measured against a real line on 2026-07-30, not imagined.
const APPROVAL_NOT_A_CLAIM =
  /acceptance session|approving his own work|→\s*CEO-approved|CEO-approved →|becomes `APPROVED`|only by explicit CEO acceptance|CEO-accepted states/;
const MARK_CEO_OK = /<!--\s*CEO-OK:\s*([a-z0-9\-]+)\s*-->/i;
// Every marker on a line is checked, not the first: the board's rows are single lines carrying many
// (row B43 carried 32 on 2026-09-14) and a non-global match saw only the first (audit 2026-09-14).
const MARK_CEO_OK_ALL = new RegExp(MARK_CEO_OK.source, "gi");

// The corpus this gate governs. Deliberately NOT included, each for a stated
// reason: `work/jobs/**` (execution tickets — one-shot by definition, not
// corpus), `.planning/phases/**` and `_ARCHIVE/**` (history the project keeps
// on purpose), `ceo/complaints/**` (the CEO's own documents — we do not annotate
// what he wrote), `board/rows/archive/**` (history: the text a row's
// file held before it was rewritten). Scope narrowing is named here, never silent.
// Every folder is read FLAT — the files directly in it, never its sub-folders —
// which is what keeps `archive/` out while `board/rows` (a board row's
// full text since 2026-09-28; in scope from 2026-11-17) is in.
const SCOPE = [
  "board",
  "ceo/directives",
  "work",
  "library",
  "library/study-cards",
  "library/rival-intel",
  "board/rows",
];
// His wishes left the plan's folder for ceo/, which also holds his letter and his complaints — his
// own documents, never corpus — so the wishes are named alone, here and in check 4's scope, and read
// only where they exist, as the folder was (the ten headings, 2026-12-10).
const SCOPE_FILES = ["ceo/00-CEO-WISHES.md"];
// Came from .planning/study-cards/ (the only file it held: speaches.md), a folder this scan never read;
// the move put it beside the scanned cards as speaches-2.md, so it is named out to keep the scan as it was.
const NOT_CORPUS = new Set(["library/study-cards/speaches-2.md"]);

const MARK_STATE = /<!--\s*STATE:\s*([a-z0-9_]+)\s*=\s*(.+?)\s*@\s*(\d{4}-\d{2}-\d{2})\s*-->/i;
const MARK_OPEN = /<!--\s*OPEN:\s*([A-Za-z0-9.\-]+)\s*-->/;
const MARK_HISTORY = /<!--\s*HISTORY\s*-->/;
const ANY_MARKER = /<!--\s*(STATE:|OPEN:|HISTORY)/;

const argv = process.argv.slice(2);
const LIST = argv.includes("--list");

// ------------------------------------------------------------- file walking
function corpusFiles() {
  const out = [];
  for (const dir of SCOPE) {
    const abs = path.join(REPO, dir);
    if (!existsSync(abs)) continue;
    for (const f of readdirSync(abs)) {
      if (f.endsWith(".md") && !NOT_CORPUS.has(path.join(dir, f))) out.push(path.join(dir, f));
    }
  }
  for (const f of SCOPE_FILES) if (existsSync(path.join(REPO, f))) out.push(f);
  return out.sort();
}

// A marker on its own line covers the lines that follow it until the next
// marker or the next markdown heading. A marker inside a line covers that line
// only, and wins over any block marker in force.
function coverageOf(lines) {
  const cover = new Array(lines.length).fill(null);
  let block = null;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const isOwnLine = /^\s*<!--/.test(line.trim());
    const m = line.match(MARK_STATE) || line.match(MARK_OPEN) || (MARK_HISTORY.test(line) ? ["history"] : null);
    if (m && isOwnLine) {
      block = kindOf(line);
      cover[i] = block;
      continue;
    }
    if (/^#{1,6}\s/.test(line)) block = null;
    cover[i] = m ? kindOf(line) : block;
  }
  return cover;
}

// EVERY marker on the line, not just the first. A table row can legitimately
// carry several markers in different cells; checking only the first would let a
// dangling OPEN ride along beside a live one — precisely the silent miss this
// tool exists to prevent. (Found and fixed while building it, 2026-07-28:
// the first version returned one marker per line and reported 5 claims where
// the corpus held 8.)
const ALL_MARKERS = /<!--\s*(?:STATE:\s*([a-z0-9_]+)\s*=\s*(.+?)\s*@\s*(\d{4}-\d{2}-\d{2})|OPEN:\s*([A-Za-z0-9.\-]+)|(HISTORY))\s*-->/gi;

function markersOn(line) {
  const out = [];
  for (const m of line.matchAll(ALL_MARKERS)) {
    if (m[5]) out.push({ kind: "history" });
    else if (m[4]) out.push({ kind: "open", row: m[4] });
    else out.push({ kind: "state", id: m[1], value: m[2], date: m[3] });
  }
  return out;
}

function kindOf(line) {
  return markersOn(line)[0] ?? null;
}

// ------------------------------------------------------------- board parsing
// The board organises itself into sections, each carrying one
// `<!-- BOARD-SECTION: open|closed -->` line, and the parser never guesses — a
// row found outside any declared section is a hard failure, not a default.
//
// BUT THE SECTION IS NOT THE WHOLE ANSWER, and believing it was cost this gate
// its teeth. Board laws 2 and 4 keep a CLOSED row exactly where it was opened,
// in historical order, inside a section that is still `open` because the rest
// of its rows are — so every one of the 13 rows that had closed by 2026-08-27
// still read as `open` to this parser, and check 2 (dangling open) could never
// convict anything. Measured that day, while answering the CEO's question
// "is all of this really finished?": `.planning/STATE-ARCHIVE.md` still carried
// `<!-- OPEN: B19 -->` a day after B19 closed, and only a hand count found it.
//
// So the ROW's own words win over its section. A row is closed when one of its
// cells OPENS with the ✓ CLOSED token — the closing entry's first characters.
// Three traps, all measured on this board:
//   · two table shapes live here (the B rows carry 7 columns, the C rows 6),
//     so a fixed column index reads the wrong cell — the closed token is looked
//     for in ANY cell instead;
//   · description cells carry pipes inside backticks, so the pipes are masked
//     before the split;
//   · a row may QUOTE another ledger's ✓ mid-sentence — B18 quotes complaint C9
//     as *"✓ CLOSED (help+ambient) / ◐ filters"* and is itself wide open — so
//     the token must be at the START of a cell, never merely present in it.
// Anchoring at the cell start is what separates B18 (open) from C36 (closed).
const BOARD_SECTION = /<!--\s*BOARD-SECTION:\s*(open|closed)\s*-->/i;
const ROW_CLOSED = /^(?:\*\*)?✓\s*(?:CLOSED|closed)\b/;

// Pipes inside `code spans` are not cell separators. Masking them before the
// split is what lets a row's cells be read at all on this board.
function boardCells(line) {
  let inTick = false;
  let masked = "";
  for (const ch of line) {
    if (ch === "`") inTick = !inTick;
    masked += ch === "|" && inTick ? "\u0000" : ch;
  }
  return masked.split("|").map((c) => c.trim());
}

function boardRows() {
  const text = readFileSync(path.join(REPO, BOARD), "utf8");
  const rows = new Map();
  let section = null;
  let lineNo = 0;
  for (const line of text.split("\n")) {
    lineNo++;
    const s = line.match(BOARD_SECTION);
    if (s) {
      section = s[1].toLowerCase();
      continue;
    }
    if (!/^\|/.test(line) || /^\|\s*-+/.test(line)) continue;
    const cells = boardCells(line);
    const id = cells[1];
    if (!/^[BC]\d+(-bis)?$/.test(id || "")) continue;
    if (!section) {
      failures.push(`${BOARD}:${lineNo} — row "${id}" sits outside any declared BOARD-SECTION; the gate will not guess whether it is open`);
      continue;
    }
    const closedHere = cells.slice(2).some((c) => ROW_CLOSED.test(c));
    rows.set(id, closedHere ? "closed" : section);
  }
  return rows;
}

// ------------------------------------------------------------------- checks
const failures = [];
const found = { state: 0, open: 0, history: 0, ceoOk: 0, rules: 0 };
const rules = JSON.parse(readFileSync(path.join(REPO, RULES), "utf8"));
const approvals = JSON.parse(readFileSync(path.join(REPO, APPROVALS), "utf8"));
const board = boardRows();

// ------------------------------------------ check 6: no closure without his word
//
// HIS ORDER, 2026-08-27 — "1-KOY". The rule itself lives in
// tools/scripts/governance/closure-guard.mjs so this gate and the test that guards
// this gate call THE SAME code; the file carries why it exists. Here it is only
// asked, and its answers are turned into failures.
{
  const boardText = readFileSync(path.join(REPO, BOARD), "utf8");
  for (const bad of closuresWithoutHisWord(boardText, approvals)) {
    failures.push(
      bad.reason === "no-marker"
        ? `${BOARD}:${bad.lineNo} — row "${bad.id}" is written as closed with no <!-- CEO-OK: … --> marker. LAW B: only his own eye closes a row. Register his acceptance in ${APPROVALS} and mark the row, or reopen it`
        : `${BOARD}:${bad.lineNo} — row "${bad.id}" is written as closed against approval "${bad.approvalId}", which is not registered in ${APPROVALS}`,
    );
  }
}

// ------------------------------------------------- check 4: one rule, one owner
function dupScopeFiles() {
  const out = [...DUP_SCOPE_FILES];
  const walk = (dir, ext, recurse) => {
    const abs = path.join(REPO, dir);
    if (!existsSync(abs)) return;
    for (const entry of readdirSync(abs, { withFileTypes: true })) {
      const rel = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (recurse) walk(rel, ext, recurse);
      } else if (entry.name.endsWith(ext) && !DUP_EXCLUDE(rel)) {
        out.push(rel);
      }
    }
  };
  for (const s of DUP_SCOPE_DIRS) walk(s.dir, s.ext, s.recurse);
  for (const f of SCOPE_FILES) if (existsSync(path.join(REPO, f))) out.push(f);
  return out;
}

for (const [id, rule] of Object.entries(rules)) {
  if (id.startsWith("_")) continue;
  found.rules++;
  const holders = [];
  for (const rel of dupScopeFiles()) {
    const text = readFileSync(path.join(REPO, rel), "utf8");
    if (text.includes(rule.fingerprint)) holders.push(rel);
  }
  if (!holders.includes(rule.owner)) {
    failures.push(
      `${RULES} — rule "${id}" claims ${rule.owner} owns it, but that file does not contain its text ("${rule.fingerprint}"). The rule has lost its home.`,
    );
  }
  for (const rel of holders) {
    if (rel === rule.owner) continue;
    failures.push(
      `${rel} — restates rule "${id}", which belongs to ${rule.owner}. Point at the owner instead of copying it: two homes become two different rules. [${rule.what}]`,
    );
  }
}
for (const rel of corpusFiles()) {
  const abs = path.join(REPO, rel);
  const raw = readFileSync(abs, "utf8");
  const lines = raw.split("\n");
  const cover = coverageOf(lines);

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    for (const here of markersOn(line)) {
      if (here.kind === "state") found.state++;

      // --- check 2: dangling open -----------------------------------------
      if (here.kind === "open") {
        found.open++;
        const status = board.get(here.row);
        if (!status) failures.push(`${rel}:${i + 1} — OPEN marker names board row "${here.row}", which does not exist`);
        else if (status === "closed")
          failures.push(`${rel}:${i + 1} — OPEN marker names board row "${here.row}", which is CLOSED: this text claims work that is finished`);
      }

      if (here.kind === "history") found.history++;
    }

    // --- check 5: an unregistered claim of the CEO's approval ---------------
    // LAW B. The board is NOT exempt here: its own rows are exactly where a
    // "he approved it" can hide, and his example of the defect was on it.
    // A CEO-OK marker is validated wherever it appears, not only on a line the
    // claim vocabulary happened to match. Found 2026-07-31 while closing B21:
    // the row was marked correctly and the gate never looked, because its
    // sentence was phrased as a quotation of the CEO rather than as an
    // assertion about him. A mistyped or stale approval id would have passed.
    const oks = [...line.matchAll(MARK_CEO_OK_ALL)];
    for (const m of oks) {
      found.ceoOk++;
      if (!approvals[m[1]]) {
        failures.push(
          `${rel}:${i + 1} — CEO-OK marker names approval "${m[1]}", which is not registered in ${APPROVALS}`,
        );
      }
    }
    const ok = oks.length > 0;

    // A quotation-shaped claim: "done on his word", "on the CEO's order". Only the asserting
    // form rings; the awaiting form ("waits on his word", "gate: his word") is a rule, not a claim.
    const auth = line.match(AUTHORITY_CLAIM);
    if (auth && !MARK_HISTORY.test(line) && !cover[i]) {
      const before = line.slice(0, auth.index);
      const after = line.slice(auth.index + auth[0].length);
      const asserts = AUTHORITY_ASSERTED_BEFORE.test(before) || AUTHORITY_QUOTED_AFTER.test(after);
      if (asserts && !ok && AUTHORITY_SCOPE(rel)) {
        failures.push(
          `${rel}:${i + 1} — rests work on the CEO's own word or order with no registered approval behind it (LAW B, audit F055). Register his words in ${APPROVALS} and mark the line with <!-- CEO-OK: id -->, or stop claiming it — ${line.trim().slice(0, 100)}`,
        );
      }
    }

    if (APPROVAL_CLAIM.test(line) && !APPROVAL_NOT_A_CLAIM.test(line)) {
      if (!ok && !MARK_HISTORY.test(line) && !cover[i]) {
        failures.push(
          `${rel}:${i + 1} — claims the CEO approved something with no registered approval behind it. LAW B: only his own eye accepts. Register it in ${APPROVALS} with his words and mark the line, or stop claiming it — ${line.trim().slice(0, 100)}`,
        );
      }
    }
  }
}

// -------------------------------------------------------------------- output
if (LIST) {
  console.log(
    `markers: STATE ${found.state} · OPEN ${found.open} · HISTORY ${found.history} · CEO-OK ${found.ceoOk}`,
  );
  console.log(`rules with a registered single owner: ${found.rules}`);
  console.log(`board rows parsed: ${board.size} (${[...board.values()].filter((v) => v === "open").length} open)`);
}

if (failures.length) {
  for (const f of failures) console.error("FAIL — " + f);
  console.error(`\n${failures.length} failure(s). The corpus and the system disagree.`);
  process.exit(1);
}

console.log(
  `ledger truth OK: ${found.open} open markers resolved against ${board.size} board rows, ` +
    `${found.rules} rules each in exactly one owner, ` +
    `${found.ceoOk} CEO approval claims each backed by a registered approval, ` +
    `${closedRowCount(readFileSync(path.join(REPO, BOARD), "utf8"))} closed board rows each carrying his own acceptance`,
);
