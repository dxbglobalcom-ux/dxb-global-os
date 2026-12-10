// B43 — THE RECORDS RULER OF 2026-09-19: does any record still say his eye has NOT come where the
// ledger says it HAS?
//
// Why this file exists. On 2026-09-19 the CEO opened a session and was told "W5 and the W9 plan
// wait for his word". He had accepted both on 2026-09-15 15:5x. The sentence had been false for
// four days and 57 commits touched the file without removing it; two sessions on 2026-09-16 had
// swept the same class by hand and missed it. The ruler he ordered the same day ("plan hazırla
// cetvelle birlikte inşaatçıya ver") is this file. It is dictated by the checker session
// (dxb-global-os-25, Fable 5.1) and committed by the builder (dxb-global-os-bd, Opus 5), under
// the audit law of 2026-09-15.
//
// The fourth rule, R4, is why the ruler cannot be forgotten: an acceptance of his eye registered
// in the ledger from 2026-09-15 on with no row here turns the ruler red until its row is added.
//
// What it is NOT. It is not the inverse acceptance gate he closed on 2026-09-16
// (inverse-gate-closed-both-said-no-2026-09-16): that gate scanned prose for a pattern and rang on
// correct trees. This ruler scans for NAMED subjects only — each row of ACCEPTED is one ledger
// entry of his eye, spelled the way the records spell it — and it rings only when a sentence
// names such a subject AND says his eye or his word has not come. A new acceptance adds one row
// here by hand; the ruler cannot guess subjects, and does not try. It touches ledger-truth.mjs
// in no way; rule R1 merely runs it.
//
// R5 (CEO 2026-09-28, "Tamam bu iki küçük şeyi yaz bakalım." — board-thin-row-ceiling-2026-09-28):
// an open row on the board stays thin. The thinning of 2026-09-28 left each row its six parts and
// moved the rest to board/rows/<ID>.md; the same evening a session wrote a new leg with
// its measurements straight into B43 (2,415 → 3,534 bytes) and nothing rang, because the rule lived
// only in the approvals ledger. A row over the ceiling now turns the ruler red until its detail
// moves to its own file.
//
// R6 (CEO 2026-10-09, "Güncellenmeler yerinde ve düzgün yapılmıyor. Hep bir kopukluk oluyor. Önce bu
// kesinlikle düzeltilmeli" — "benim sorunum. her zaman güncellenmesi herşeyin otomatik olarak."):
// an open row on the board keeps up with the work committed on it. Board row B51 was last edited
// 2026-09-28 while commits scoped to B51 landed on 2026-10-04 (d364e81a, 71811fb0, fbd51308) and
// 2026-10-08, and the row went on describing a defect already fixed. A commit names a row only when
// the row's id stands inside its subject's scope parentheses — `type(B51 move 5, bundle 2): …`; the
// body is never read (it gave 8 false positives out of 9). The newest such commit later than the
// row line's last edit (git blame of the working tree, so an uncommitted rewrite counts as fresh)
// turns the ruler red until the row is rewritten. Pre-commit cannot see the commit being made, so
// the commit-msg hook (tools/scripts/hooks/commit-msg) runs `--commit-msg`: a commit that stages STATE and
// names an open row in its scope must change that row's line in the staged board too.
//
// Usage:
//   node --no-warnings tools/tests/records/records-truth.ts              — the table, exit 1 on any failure
//   node --no-warnings tools/tests/records/records-truth.ts --verdicts   — plus one RULER-VERDICT line per rule
//   node --no-warnings tools/tests/records/records-truth.ts --stale      — R6 only, one STALE line per row, always exit 0 (session-start hook)
//   node --no-warnings tools/tests/records/records-truth.ts --commit-msg <file> — R6 on the commit being made, exit 1 on a refusal (commit-msg hook)
//   npx vitest run --config tools/tests/vitest.config.ts tools/tests/records/records-truth.test.ts — the ruler bites, and the tree passes
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

/** THE CONSTANTS — every subject, pattern and path of this ruler lives here. */
export const C = {
  /** the two records the CEO's position is read from */
  records: ["work/STATE.md", "board/00-BOARD-OPEN-WORK.md"],
  ledger: "ceo/ceo-approvals.json",
  ledgerGate: "tools/scripts/governance/ledger-truth.mjs",
  board: "board/00-BOARD-OPEN-WORK.md",
  /** R5 — the most UTF-8 bytes one open row may carry (the longest thin row measured 1,566 that day) */
  rowCeiling: 1600,
  /**
   * WHAT HIS EYE HAS COVERED — one row per ledger entry, the subject spelled as the records spell
   * it. A sentence naming one of these subjects may no longer say his eye or his word is awaited.
   */
  accepted: [
    { id: "w1-records-accepted-2026-09-15", subject: /\bW1\b(?![…/])/ },
    { id: "studio-seats-w5-to-w6c-accepted-2026-09-15", subject: /\bW5b?\b|\bW6[bc]?\b/ },
    { id: "studio-b08-step0-w9-w7-w8-accepted-2026-09-15", subject: /\bW[79]\b|\bW8\b(?! guard)|B08 step \(0\)/ },
    { id: "studio-b43-road-accepted-by-his-eye-2026-09-16", subject: /\bW1[0-3]\b|his eye on the clock/ },
    { id: "w14-and-w15-accepted-by-his-eye-2026-09-16", subject: /\bW1[45]\b/ },
    { id: "b44-and-b45-accepted-by-his-eye-2026-09-16", subject: /\bB4[45]\b/ },
    { id: "sept14-block-accepted-and-the-gate-asks-both-first-2026-09-16", subject: /2026-09-14 block/ },
    { id: "b47-accepted-by-his-eye-2026-09-19", subject: /\bB47\b/ },
    { id: "b39-closed-by-his-eye-2026-09-19", subject: /\bB39\b/ },
    { id: "b46-closed-by-his-word-2026-09-21", subject: /\bB46\b/ },
    { id: "b48-accepted-by-his-eye-2026-09-21", subject: /\bB48\b/ },
    { id: "b49-accepted-by-his-eye-2026-09-21", subject: /\bB49\b/ },
    // HIS CLICK ON THE DELETE LIST — and the subject is spelled as narrowly as the thing he
    // actually approved: the folder-by-folder list with sizes that had to stand in front of him
    // before anything was removed (his gate of 2026-09-05, "ne 15 gb yaaa"). It is deliberately
    // NOT /\bB50\b/. B50 is an OPEN row whose record must still be able to say his eye has not
    // closed it (LAW B); a row spelled B50 would make R2 forbid exactly the sentence LAW B
    // requires, and the ruler would enforce one of his laws by breaking another.
    {
      id: "b50-sweep-click-2026-09-21",
      subject: /\b(folder-by-folder )?list with sizes\b|\bhis click of 19:12\b|\bthe sweep he clicked\b/i,
    },
    { id: "b50-accepted-by-his-eye-2026-09-21", subject: /\bB50\b/ },
    { id: "b52-accepted-by-his-eye-2026-09-22", subject: /\bB52\b/ },
    { id: "b54-accepted-by-his-eye-2026-09-24", subject: /\bB54\b/ },
    // K1 — stage 1 of the research door (the KAPSAMA / coverage engine), accepted by his eye 2026-09-26 ~16:00; spelled "K1" in STATE and on board B56.
    { id: "research-k1-coverage-engine-accepted-by-his-eye-2026-09-26", subject: /\bK1\b/ },
    // K2 — stage 2 of the research door (the KANIT / evidence engine), accepted by his eye 2026-09-26 ~21:10 ("tmmdır."); spelled "K2" in STATE and on board B56.
    { id: "research-k2-kanit-engine-accepted-by-his-eye-2026-09-26", subject: /\bK2\b/ },
    // K3 stage 1 — SORU AYRIŞTIRMA (the question split before the fleet runs), accepted by his eye 2026-09-27 03:15 ("göz kontrolleri de tmm şimdiye kadar"); spelled "K3 STAGE 1" / "K3 stage 1" / "stage 1 soru ayrıştırma" in STATE and on board B56. Deliberately NOT /\bK3\b/: stages 3 and 2 of K3 are open and their records must still be able to say his eye is awaited (LAW B, the B50 lesson above).
    { id: "research-k3-stage1-accepted-by-his-eye-2026-09-27", subject: /\bK3 (STAGE|stage) 1\b|\bstage 1 soru ayrıştırma\b/ },
    // B59 — the context gate as a hook, accepted by his eye 2026-09-27 03:15 (the same sentence).
    { id: "b59-accepted-by-his-eye-2026-09-27", subject: /\bB59\b/ },
    // B60 — the 80 % quota rule with its three repairs, accepted by his eye 2026-09-27 03:15 (the same sentence).
    { id: "b60-accepted-by-his-eye-2026-09-27", subject: /\bB60\b/ },
    // P6-UC — the three answers side by side (P6-UC-CEVAP-YAN-YANA-2026-09-26.md), accepted by his eye 2026-09-27 03:15 (the same sentence).
    { id: "p6-uc-accepted-by-his-eye-2026-09-27", subject: /\bP6-UC\b/ },
    // K3 stage 3 — AYRI DENETÇİ (the independent auditor), accepted by his eye 2026-09-27 ~07:17 ("Göz kısmı tamam."); spelled "K3 STAGE 3" / "K3 stage 3" / "stage 3 (ayrı denetçi)" / "stage 3's page" in STATE and on board B56. Deliberately NOT /\bK3\b/: stage 2 of K3 is open (LAW B, the B50 lesson above).
    { id: "research-k3-stage3-accepted-by-his-eye-2026-09-27", subject: /\bK3 (STAGE|stage) 3\b|\b(STAGE|stage) 3 \(ayrı denetçi\)\b|\bstage 3's page\b/ },
    // K3 stage 2 — ŞEKİL (rapor tipine göre şekil), accepted by his eye 2026-09-27 ~13:29 ("göz tmm okadar."); spelled "K3 stage 2" / "stage 2 (rapor tipine göre şekil)" / "stage 2's page" in STATE and on board B56.
    { id: "research-k3-stage2-accepted-by-his-eye-2026-09-27", subject: /\bK3 (STAGE|stage) 2\b|\b(STAGE|stage) 2 \(rapor tipine göre şekil\)\b|\bstage 2's page\b/ },
    // B56's older defect list, repaired 2026-09-27 08:33→10:47 through dxb-team1, accepted by his eye 2026-09-27 ~13:29 (the same sentence); spelled "older defect list" / "older B56 defect list" in STATE and on board B56.
    { id: "b56-older-defect-list-repair-accepted-2026-09-27", subject: /\bolder (B56 )?defect list\b/i },
    // B57 — dxb-team1, the second orchestrator door, accepted by his eye 2026-09-27 23:31 ("57 göz tmm kapat bir daha gözüme görülmesin tahtada da kapananlara at defet gitsin"); spelled "B57" in STATE and on the board.
    { id: "b57-accepted-by-his-eye-2026-09-27", subject: /\bB57\b/ },
    // B56 — the research door, closed by his word 2026-09-27 23:44 ("evet b56 yı onayladık bitti"); spelled "B56" in STATE and on the board.
    { id: "b56-accepted-by-his-eye-2026-09-27", subject: /\bB56\b/ },
    // B61 — the context line 50 / 55, closed by his eye 2026-09-28 ("ben de gördüm %50 de devrediordu"); spelled "B61".
    { id: "b61-accepted-by-his-eye-2026-09-28", subject: /\bB61\b/ },
    // dxb-team2 job 1 — Sol's read-only reach, accepted by his eye 2026-09-28 ("Onaylıyorum. Göz geçimi
    // tamam."); the records spell it "job 1" / "Job 1" and its folder "sol-db-reach".
    { id: "sol-db-reach-accepted-by-his-eye-2026-09-28", subject: /\b[Jj]ob 1\b|sol-db-reach/ },
    // C1 — the company's memory drawer on the company's desk, accepted 2026-10-04 on his waiver of the eye
    // ("gözüm tmm boşver onayla bunu."); the records spell it "C1" / "memory drawer".
    { id: "company-memory-drawer-accepted-2026-10-04", subject: /\bC1\b|memory drawer/ },
    // His list item 1 — the old patterns removed from the 213 employee personas (B51 move 5 persona text + cards
    // H13-H17, H21), accepted by his eye 2026-10-04 ("göz tmm"); the records spell it "old patterns in the employee personas".
    { id: "persona-old-patterns-accepted-by-his-eye-2026-10-04", subject: /old patterns in the employee personas/ },
    // His list item 2 — the locked tool resolved by the system itself, accepted by his eye 2026-10-04
    // ("bkatım tmmdır."); the records spell it "A locked tool resolved by the system itself".
    { id: "locked-tool-accepted-by-his-eye-2026-10-04", subject: /locked tool resolved by the system itself/i },
    // The day's work on the lean dxb-team2 door, accepted by his eye 2026-10-06 ("Göz tamam."); the
    // records spell it "the lean dxb-team2 door".
    { id: "dxb-team2-lean-day-accepted-by-his-eye-2026-10-06", subject: /lean dxb-team2 door/i },
    // Sol's dumps swept after 90 days, his eye given in advance 2026-10-06 ("Gözümü de şimdiden onay veriyorum").
    { id: "sol-dumps-swept-after-90-days-2026-10-06", subject: /Sol's (raw )?dumps.{0,40}90 days/i },
    // Everything STATE listed as waiting for his eye, accepted by his word 2026-10-08 ("Gözüm bekleyen şeyleri
    // onayladım. Kapat orayı."); the records spell its items "four equal arrangements", "code bundle 2",
    // "the auto-memory fixes" and "the outside review's item 4".
    { id: "eye-waiting-list-accepted-2026-10-08", subject: /four equal arrangements|code bundle 2|auto-memory fixes|outside review's item 4/i },
    // Runtime isolation phase 3, accepted by his word 2026-10-19; the records spell it "isolation phase 3" / "Phase 3 of the runtime isolation".
    { id: "isolation-phase3-accepted-by-his-word-2026-10-19", subject: /isolation phase 3|phase 3 of the runtime isolation/i },
    // The merged olive-farm landing page (Yeldeğirmeni, 25 Oct), accepted as it stands by his eye 2026-10-26; the records spell it "the merged olive page".
    { id: "olive-merged-page-accepted-by-his-eye-2026-10-26", subject: /merged olive page/i },
    // The effort arrangement and the manager seats (dxb-team3 §2, §3), accepted by his eye 2026-11-10 night after an evening of working with both; the records spell them "the session sets its own effort" and "works as a manager".
    { id: "eye-accepted-effort-and-manager-seats-2026-11-10", subject: /session sets its own effort|works as a manager/i },
    // The orchestrator's points in dxb-team3 and the link door's one-reader-one-judge arrangement, accepted by his eye
    // 2026-11-11 evening ("Gözümden geçti onlar. … Gözüm beklenenleri okeyledim."); the records spell them
    // "the orchestrator's points" and "the link door".
    { id: "eye-accepted-orchestrator-points-and-link-door-2026-11-11", subject: /orchestrator's points|the link door/i },
  ],
  /**
   * R4 — the ruler cannot be forgotten: every acceptance of his eye registered in the ledger from
   * the day the ruler law was made (2026-09-15) must have a row above, or the ruler is red with
   * the row it wants. An acceptance is recognised by its id ("-accepted") or its opening words.
   */
  acceptanceSince: "2026-09-15",
  acceptanceId: /-accepted(-|$)/,
  acceptanceOpening: /^(HIS EYE|ACCEPTED BY HIS|.{0,40}ACCEPTED BY (THE CEO'S OWN|HIS) EYE)/,
  /** the awaiting form — the sentence says his eye or his word has not come */
  awaiting:
    /\bwait(s|ing)? (only )?(on|for) (him|his (word|eye))\b|\bhis eye on\b|\bnot yet (looked at|accepted|confirmed)\b|\bhis word did not cover\b|\bNOT ACCEPTED BY HIS EYE\b|\bstill waits on\b/i,
  /** a sentence that itself says the eye came, or names its own correction, is not a claim of waiting */
  cleared: /(?<!\bnot )(?<!\bNOT )\baccepted by his eye\b|\bwas given\b|\bwere accepted\b|\bcorrected 2026-09-19\b|\bnothing( anywhere)? waits on him\b/i,
  /** a sentence boundary in these records: a full stop, a semicolon, or the middle dot they use as a list separator */
  sentenceBreak: /(?<=[.;])\s+|\s·\s/,
};

export type Verdict = { rule: string; pass: boolean; failures: string[] };
export type RulerReport = { verdicts: Verdict[]; pass: boolean };

const here = fileURLToPath(new URL(".", import.meta.url));
/** repository root: three levels above tools/tests/records — or the root handed in */
export const repoRoot = (root?: string) => root ?? join(here, "..", "..", "..");

export function readLedger(root: string): Record<string, unknown> {
  return JSON.parse(readFileSync(join(root, C.ledger), "utf8")) as Record<string, unknown>;
}

/** R1 — the records' own gate, ledger-truth.mjs, exits 0 (run, not re-implemented). */
export function r1LedgerGate(root: string): Verdict {
  try {
    execFileSync("node", [join(root, C.ledgerGate)], { cwd: root, stdio: ["ignore", "pipe", "pipe"] });
    return { rule: "R1 ledger-truth exits 0", pass: true, failures: [] };
  } catch (e) {
    const err = e as { stdout?: Buffer; stderr?: Buffer; status?: number };
    const tail = `${err.stdout ?? ""}${err.stderr ?? ""}`.trim().split("\n").slice(-6).join("\n");
    return { rule: "R1 ledger-truth exits 0", pass: false, failures: [`exit ${err.status}: ${tail}`] };
  }
}

/** R2 — no sentence in the records names an accepted subject and still says his eye or word is awaited. */
export function r2NoAwaitingOnAccepted(root: string, texts?: Record<string, string>): Verdict {
  const failures: string[] = [];
  for (const rel of C.records) {
    const text = texts?.[rel] ?? readFileSync(join(root, rel), "utf8");
    text.split("\n").forEach((line, i) => {
      for (const sentence of line.split(C.sentenceBreak)) {
        if (!C.awaiting.test(sentence) || C.cleared.test(sentence)) continue;
        for (const row of C.accepted) {
          if (row.subject.test(sentence)) {
            failures.push(`${rel}:${i + 1} — says his eye/word is awaited on a subject the ledger holds as accepted (${row.id}): "${sentence.trim().slice(0, 140)}"`);
          }
        }
      }
    });
  }
  return { rule: "R2 no awaiting sentence on an accepted subject", pass: failures.length === 0, failures };
}

/** R3 — every ledger id this ruler names exists in the ledger (the ruler's own table cannot lie). */
export function r3TableIsRegistered(root: string): Verdict {
  const ledger = readLedger(root);
  const failures = C.accepted.filter((r) => !ledger[r.id]).map((r) => `${r.id} is not in ${C.ledger}`);
  return { rule: "R3 every subject row names a registered approval", pass: failures.length === 0, failures };
}

/** R4 — every acceptance of his eye in the ledger since the ruler law has its row here. */
export function r4NoAcceptanceWithoutARow(root: string, ledgerOverride?: Record<string, unknown>): Verdict {
  const ledger = (ledgerOverride ?? readLedger(root)) as Record<string, { date?: string; what?: string }>;
  const named = new Set(C.accepted.map((r) => r.id));
  const failures = Object.keys(ledger)
    .filter((id) => !id.startsWith("_"))
    .filter((id) => (ledger[id].date ?? "") >= C.acceptanceSince)
    .filter((id) => C.acceptanceId.test(id) || C.acceptanceOpening.test(ledger[id].what ?? ""))
    .filter((id) => !named.has(id))
    .map((id) => `${id} (${ledger[id].date}) is an acceptance of his eye with no row in C.accepted — add its row, spelled as the records spell its subject`);
  return { rule: "R4 every acceptance since the ruler law has its row", pass: failures.length === 0, failures };
}

/** R5 — every open row on the board stays under the ceiling; its detail lives in its own file. */
export function r5OpenRowsStayThin(root: string, boardOverride?: string): Verdict {
  const text = boardOverride ?? readFileSync(join(root, C.board), "utf8");
  const failures: string[] = [];
  let section = "";
  for (const line of text.split("\n")) {
    const mark = /<!-- BOARD-SECTION: (\w+) -->/.exec(line);
    if (mark) { section = mark[1]; continue; }
    if (section !== "open" || !/^\| [A-Z]+[0-9]/.test(line)) continue;
    const size = Buffer.byteLength(line, "utf8");
    if (size > C.rowCeiling) {
      const id = line.split("|")[1].trim();
      failures.push(`${id} is ${size} bytes, over ${C.rowCeiling} — move its detail word for word to board/rows/${id}.md and keep the six parts on the row`);
    }
  }
  return { rule: `R5 every open board row stays under ${C.rowCeiling} bytes`, pass: failures.length === 0, failures };
}

export type Commit = { ct: number; hash: string; date: string; subject: string };
export type StaleRow = { id: string; line: number; rowEdited: number; commit: Commit };

/**
 * R6 — a commit names a row only when the id stands inside its subject's scope parentheses: `type(B51 move 5, bundle 2): …`.
 * A `-` belongs to an id (`B03-bis`), so it is never a boundary: `fix(B03-bis)` names B03-bis and not B03.
 */
export const scopeNames = (id: string) =>
  new RegExp(`^[a-z-]+\\(([^)]*[^A-Za-z0-9-])?${id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^A-Za-z0-9-][^)]*)?\\)`);

/** the ids among `ids` that a commit subject names in its scope, in the order given */
export const scopeIds = (subject: string, ids: string[]) => ids.filter((id) => scopeNames(id).test(subject));

/** the ids of the open rows on a board text */
export function openRowIds(boardText: string): string[] {
  const ids: string[] = [];
  let section = "";
  for (const line of boardText.split("\n")) {
    const mark = /<!-- BOARD-SECTION: (\w+) -->/.exec(line);
    if (mark) { section = mark[1]; continue; }
    if (section === "open" && /^\| [A-Z]+[0-9]/.test(line)) ids.push(line.split("|")[1].trim());
  }
  return ids;
}

/**
 * R6, pure — every open row whose newest naming commit is later than the row line's last edit.
 * `lastEdit` takes the 0-based line index in boardText and answers epoch seconds.
 */
export function staleRows(boardText: string, lastEdit: (lineIndex0: number) => number, commits: Commit[]): StaleRow[] {
  const stale: StaleRow[] = [];
  let section = "";
  boardText.split("\n").forEach((line, i) => {
    const mark = /<!-- BOARD-SECTION: (\w+) -->/.exec(line);
    if (mark) { section = mark[1]; return; }
    if (section !== "open" || !/^\| [A-Z]+[0-9]/.test(line)) return;
    const id = line.split("|")[1].trim();
    const names = scopeNames(id);
    let newest: Commit | undefined;
    for (const c of commits) if (names.test(c.subject) && (!newest || c.ct > newest.ct)) newest = c;
    const rowEdited = lastEdit(i);
    if (newest && newest.ct > rowEdited) stale.push({ id, line: i + 1, rowEdited, commit: newest });
  });
  return stale;
}

/** R6 on the real tree — ONE git log, ONE git blame of the working tree's board. */
export function staleRowsOfTree(root: string): StaleRow[] {
  const git = (args: string[]) => execFileSync("git", ["-C", root, ...args], { encoding: "utf8", maxBuffer: 256 * 1024 * 1024, stdio: ["ignore", "pipe", "pipe"] });
  const commits = git(["log", "--format=%ct%x09%h%x09%cs%x09%s"]).split("\n").filter(Boolean).map((l) => {
    const [ct, hash, date, ...subject] = l.split("\t");
    return { ct: Number(ct), hash, date, subject: subject.join("\t") };
  });
  // --line-porcelain: one header per line; a line not yet committed carries the all-zero hash
  // ("Not Committed Yet") and counts as edited now.
  const now = Math.floor(Date.now() / 1000);
  const times: number[] = [];
  let ct = 0;
  let uncommitted = false;
  for (const l of git(["blame", "--line-porcelain", "--", C.board]).split("\n")) {
    if (/^[0-9a-f]{40} /.test(l)) { uncommitted = /^0{40} /.test(l); continue; }
    if (l.startsWith("committer-time ")) ct = Number(l.slice(15));
    else if (l.startsWith("\t")) times.push(uncommitted ? now : ct);
  }
  const board = readFileSync(join(root, C.board), "utf8");
  return staleRows(board, (i) => times[i] ?? now, commits);
}

/** a calendar day in the machine's local time — the same day git's %cs prints, not the UTC day */
const day = (s: number) => {
  const d = new Date(s * 1000);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

/** R6 — every open board row keeps up with the work committed on it. */
export function r6RowsKeepUpWithWork(root: string): Verdict {
  const failures = staleRowsOfTree(root).map(
    (s) => `${s.id} — work committed after the row's last edit: ${s.commit.hash} ${s.commit.date} "${s.commit.subject}" (row last edited ${day(s.rowEdited)}). Rewrite the row: what finished as one dated note line, what remains open.`,
  );
  return { rule: "R6 every open board row keeps up with the work committed on it", pass: failures.length === 0, failures };
}

/**
 * R6 at commit time, pure — the commit being made. Pre-commit runs before the commit exists, so R6
 * cannot see its subject; the commit-msg hook can. When STATE is staged, every open row named in the
 * subject's scope must have its line changed in the staged board (a `+| <ID> |` line in its diff).
 * Only a commit that ADVANCES work is held to it — one staging at least one path outside the records
 * (STATE, the board, the ledger, work/, board/, library/ — what came from .planning/): a records-only STATE commit at a job's end, whose row was
 * already rewritten by the job's own commit, is measured by pre-commit's R6 instead (Fable, 2026-10-09).
 * Answers the ids that are not.
 */
/** under library/ but never records: they came from references/ and docs/, not from .planning/ (8fcc70a3) */
const NOT_RECORDS = ["library/design-direction/", "library/engineering-craft/", "library/kelam/"];
const isRecord = (f: string) =>
  ((f.startsWith("work/") || f.startsWith("board/") || f.startsWith("library/")) && !NOT_RECORDS.some((p) => f.startsWith(p))) ||
  f === C.board || f === C.ledger;

export function commitMsgRefusals(subject: string, staged: string[], boardText: string, boardDiff: string): string[] {
  if (!staged.includes(C.records[0])) return [];
  const recordsOnly = staged.every(isRecord);
  if (recordsOnly) return [];
  const changed = new Set(boardDiff.split("\n").filter((l) => l.startsWith("+| ")).map((l) => l.slice(1).split("|")[1].trim()));
  return scopeIds(subject, openRowIds(boardText)).filter((id) => !changed.has(id));
}

/** R6 at commit time on the real index — the message file's first line against the staged STATE and board. */
export function commitMsgRefusalsOfIndex(root: string, msgFile: string): string[] {
  const git = (args: string[]) => execFileSync("git", ["-C", root, ...args], { encoding: "utf8", maxBuffer: 256 * 1024 * 1024, stdio: ["ignore", "pipe", "pipe"] });
  const subject = readFileSync(msgFile, "utf8").split("\n")[0];
  const staged = git(["diff", "--cached", "--name-only"]).split("\n").filter(Boolean);
  if (!staged.includes(C.records[0])) return [];
  // the board as it will be committed; a board not in the index at all is read from the working tree
  let board: string;
  try { board = git(["show", `:${C.board}`]); } catch { board = readFileSync(join(root, C.board), "utf8"); }
  return commitMsgRefusals(subject, staged, board, git(["diff", "--cached", "-U0", "--", C.board]));
}

export function runRuler(opts: { root?: string; texts?: Record<string, string> } = {}): RulerReport {
  const root = repoRoot(opts.root);
  const verdicts = [r1LedgerGate(root), r2NoAwaitingOnAccepted(root, opts.texts), r3TableIsRegistered(root), r4NoAcceptanceWithoutARow(root), r5OpenRowsStayThin(root), r6RowsKeepUpWithWork(root)];
  return { verdicts, pass: verdicts.every((v) => v.pass) };
}

function main() {
  const msgAt = process.argv.indexOf("--commit-msg");
  if (msgAt !== -1) {
    const msgFile = process.argv[msgAt + 1];
    if (!msgFile) { console.error("records-truth --commit-msg: needs the message file"); process.exit(1); }
    const refused = commitMsgRefusalsOfIndex(repoRoot(), msgFile);
    for (const id of refused) {
      console.error(`COMMIT DURDURULDU — R6: the subject's scope names ${id} and STATE is staged, but the staged board does not change ${id}'s row.`);
      console.error(`  Fix: node tools/scripts/board/note-done.mjs ${id} "<what finished>"  then  git add ${C.board}  and commit again.`);
    }
    process.exit(refused.length === 0 ? 0 : 1);
  }
  if (process.argv.includes("--stale")) {
    // the session-start hook must never be stopped by this line, so a failing git is said on stderr and still exits 0
    try {
      for (const s of staleRowsOfTree(repoRoot())) {
        console.log(`STALE ${s.id} — ${s.commit.hash} ${s.commit.date} "${s.commit.subject}" after the row's last edit ${day(s.rowEdited)}`);
      }
    } catch (e) {
      console.error(`records-truth --stale: ${(e as Error).message.split("\n")[0]}`);
    }
    process.exit(0);
  }
  const wantVerdicts = process.argv.includes("--verdicts");
  const report = runRuler();
  console.log("RECORDS RULER 2026-09-19 — " + C.records.join(" · "));
  for (const v of report.verdicts) {
    console.log(`  ${v.pass ? "PASS" : "FAIL"}  ${v.rule}`);
    for (const f of v.failures) console.log(`        ${f}`);
    if (wantVerdicts) console.log(`RULER-VERDICT ${v.rule} ${v.pass ? "PASS" : "FAIL"} ${v.failures.length}`);
  }
  const failed = report.verdicts.filter((v) => !v.pass).length;
  console.log(`${report.verdicts.length - failed}/${report.verdicts.length} PASS, ${report.verdicts.reduce((n, v) => n + v.failures.length, 0)} failures`);
  process.exit(report.pass ? 0 : 1);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main();
