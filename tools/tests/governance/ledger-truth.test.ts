// U41 — the gate that keeps the corpus honest, and its own regression.
//
// The gate itself (`tools/scripts/governance/ledger-truth.mjs`) reads only this
// repository's files: the board, the corpus, the rule book and the approvals
// ledger. No case here needs a database. The first group reads the real
// corpus; the second RUNS the gate on a small tree built for the case.
//
// Why these cases exist, each traceable to a defect measured on 2026-07-28:
//   - multi-marker lines: the first version of the gate read only the FIRST
//     marker on a line and reported 5 claims where the corpus held 8.
//   - declared sections: the board's open/closed state must never be guessed.
import { execFile } from "node:child_process";
import { readFileSync, existsSync, readdirSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, expect, it } from "vitest";

const REPO = process.cwd();
const SCRIPT = join(REPO, "tools/scripts/governance/ledger-truth.mjs");
const BOARD = join(REPO, "board/00-BOARD-OPEN-WORK.md");

const SCOPE = [
  "board",
  "ceo/directives",
  "work",
  "library",
  "library/study-cards",
  "library/rival-intel",
  "board/rows",
];
const SCOPE_FILES = ["ceo/00-CEO-WISHES.md"];

const ALL_MARKERS =
  /<!--\s*(?:STATE:\s*([a-z0-9_]+)\s*=\s*(.+?)\s*@\s*(\d{4}-\d{2}-\d{2})|OPEN:\s*([A-Za-z0-9.\-]+)|(HISTORY))\s*-->/gi;

function corpusFiles(): string[] {
  const out: string[] = [];
  for (const dir of SCOPE) {
    const abs = join(REPO, dir);
    if (!existsSync(abs)) continue;
    for (const f of readdirSync(abs)) if (f.endsWith(".md")) out.push(join(dir, f));
  }
  for (const f of SCOPE_FILES) if (existsSync(join(REPO, f))) out.push(f);
  return out;
}

function boardSections(): Map<string, "open" | "closed"> {
  const rows = new Map<string, "open" | "closed">();
  let section: "open" | "closed" | null = null;
  for (const line of readFileSync(BOARD, "utf8").split("\n")) {
    const s = line.match(/<!--\s*BOARD-SECTION:\s*(open|closed)\s*-->/i);
    if (s) {
      section = s[1].toLowerCase() as "open" | "closed";
      continue;
    }
    if (!/^\|/.test(line) || /^\|\s*-+/.test(line)) continue;
    const id = line.split("|").map((c) => c.trim())[1];
    if (!/^[BC]\d+(-bis)?$/.test(id ?? "")) continue;
    if (section) rows.set(id, section);
  }
  return rows;
}

describe("U41 ledger-truth gate", () => {
  it("reads EVERY marker on a line, not just the first", () => {
    // The real regression: this exact shape appears in E12.5-WORKFORCE-BASELINE,
    // where three STATE claims share one table row.
    const line =
      "| x | <!-- STATE: agents_total = 205 @ 2026-07-28 --> 205 · <!-- STATE: agents_active = 199 @ 2026-07-28 --> 199 · <!-- STATE: agents_archived = 6 @ 2026-07-28 --> 6 |";
    const ids = [...line.matchAll(ALL_MARKERS)].map((m) => m[1]);
    expect(ids).toEqual(["agents_total", "agents_active", "agents_archived"]);
  });

  it("every board row sits inside a declared open/closed section", () => {
    const text = readFileSync(BOARD, "utf8");
    const declared = boardSections();
    const allIds = text
      .split("\n")
      .filter((l) => /^\|/.test(l) && !/^\|\s*-+/.test(l))
      .map((l) => l.split("|").map((c) => c.trim())[1])
      .filter((id) => /^[BC]\d+(-bis)?$/.test(id ?? ""));
    const undeclared = allIds.filter((id) => !declared.has(id));
    expect(undeclared, `board rows outside any BOARD-SECTION: ${undeclared.join(", ")}`).toEqual([]);
    expect(declared.size).toBeGreaterThanOrEqual(53);
  });

  it("every OPEN marker in the corpus names a board row that exists and is open", () => {
    const board = boardSections();
    const bad: string[] = [];
    for (const rel of corpusFiles()) {
      const lines = readFileSync(join(REPO, rel), "utf8").split("\n");
      lines.forEach((line, i) => {
        for (const m of line.matchAll(ALL_MARKERS)) {
          if (!m[4]) continue;
          const status = board.get(m[4]);
          if (!status) bad.push(`${rel}:${i + 1} -> ${m[4]} does not exist`);
          else if (status === "closed") bad.push(`${rel}:${i + 1} -> ${m[4]} is closed`);
        }
      });
    }
    expect(bad, bad.join("; ")).toEqual([]);
  });

  it("the board still declares the law this gate enforces", () => {
    const text = readFileSync(BOARD, "utf8");
    expect(text).toMatch(/Ledger parity/);
    expect(text).toMatch(/Law 5 is enforced by machine \(U41/);
  });
});

// THE ROW FILES ARE CORPUS (2026-11-17). Since 2026-09-28 a board row's full
// text lives in `board/rows/<id>.md`, and the gate walked five folders
// that did not include it: measured that day, thirteen lines the gate would have
// convicted stood there unseen. These cases RUN the gate — the copy of its scope
// above can agree with itself while the real gate reads nothing (B39's lesson) —
// on a small tree built here, through the gate's seam for the tree it reads
// (DXB_LEDGER_TRUTH_ROOT). The tree holds only what the gate reads, so a gate
// that reached for any other file would fail every case below.
const BENCH_BOARD = [
  "<!-- BOARD-SECTION: open -->",
  "| id | opened | what |",
  "|---|---|---|",
  "| B90 | 2026-11-17 | a row that is open |",
  "| B91 | 2026-11-17 | **✓ CLOSED 2026-11-17** a row his eye closed <!-- CEO-OK: bench-b91-closed --> |",
].join("\n");
const BENCH_APPROVALS = {
  "bench-b91-closed": { date: "2026-11-17", what: "row B91 closed", verbatim: "kapat" },
  "bench-shells-deleted": { date: "2026-11-17", what: "the shells deleted", verbatim: "sil" },
};
const ROW_FILE = "board/rows/B90.md";
const ARCHIVED_ROW_FILE = "board/rows/archive/B90.md";

/** Run the real gate on a tree holding the bench board, an empty rule book, the bench approvals, and `files`. */
async function gateOn(files: Record<string, string>): Promise<{ code: number; out: string }> {
  const root = mkdtempSync(join(tmpdir(), "ledger-truth-"));
  const tree: Record<string, string> = {
    "board/00-BOARD-OPEN-WORK.md": BENCH_BOARD,
    "tools/scripts/governance/rules.json": "{}",
    "ceo/ceo-approvals.json": JSON.stringify(BENCH_APPROVALS),
    ...files,
  };
  for (const [rel, text] of Object.entries(tree)) {
    mkdirSync(dirname(join(root, rel)), { recursive: true });
    writeFileSync(join(root, rel), text);
  }
  try {
    return await new Promise((resolve) => {
      execFile(
        "node",
        [SCRIPT],
        { env: { ...process.env, DXB_LEDGER_TRUTH_ROOT: root }, timeout: 60_000 },
        (err, stdout, stderr) => resolve({ code: err ? Number(err.code ?? 1) : 0, out: stdout + stderr }),
      );
    });
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

/** Green ON THE BENCH TREE: a gate that ignored the seam and read the repository cannot say "2 board rows". */
function expectCleanBench(run: { code: number; out: string }) {
  expect(run.out).toContain("ledger truth OK");
  expect(run.out).toContain("against 2 board rows");
  expect(run.code).toBe(0);
}

describe("the gate reads the board's row files", () => {
  const SHELLS_DELETED = "Half shipped: the six nameless shells were deleted on his order, 2026-09-21.";

  it("a row file resting work on his order with no registered approval is reported", async () => {
    const run = await gateOn({ [ROW_FILE]: SHELLS_DELETED });
    expect(run.out).toContain(`${ROW_FILE}:1 — rests work on the CEO's own word or order`);
    expect(run.code).toBe(1);
  });

  it("the same line marked with his registered words is not", async () => {
    expectCleanBench(await gateOn({ [ROW_FILE]: `${SHELLS_DELETED} <!-- CEO-OK: bench-shells-deleted -->` }));
  });

  // The shape the four real files had: the file's HISTORY line stands above, a
  // heading follows it, and the row's first cell still carries its OPEN marker.
  const rowFileOf = (firstCell: string) =>
    ["<!-- HISTORY -->", "", "## What is open (plain language)", "", firstCell].join("\n");

  it("a row file whose OPEN marker names a row the board has closed is reported", async () => {
    const run = await gateOn({ [ROW_FILE]: rowFileOf("**A HAND COULD NOT HEAR STOP.** <!-- OPEN: B91 --> Found on the bench.") });
    expect(run.out).toContain(`${ROW_FILE}:5 — OPEN marker names board row "B91", which is CLOSED`);
    expect(run.code).toBe(1);
  });

  it("the same file with the marker taken off, as a closed row's file is kept, is not", async () => {
    expectCleanBench(await gateOn({ [ROW_FILE]: rowFileOf("**A HAND COULD NOT HEAR STOP.** Found on the bench.") }));
  });

  const UNKNOWN_APPROVAL = "The plan was shown to him. <!-- CEO-OK: bench-never-registered -->";

  it("a marker naming an unregistered approval is reported in a row file", async () => {
    const run = await gateOn({ [ROW_FILE]: UNKNOWN_APPROVAL });
    expect(run.out).toContain(`${ROW_FILE}:1 — CEO-OK marker names approval "bench-never-registered"`);
    expect(run.code).toBe(1);
  });

  it("the same file under the row folder's archive/ is history and is not read", async () => {
    expectCleanBench(await gateOn({ [ARCHIVED_ROW_FILE]: UNKNOWN_APPROVAL }));
  });
});

// The gate's other checks, each run once on the bench tree with the one defect it exists to catch.
describe("the gate's board, rule-book and approval checks", () => {
  const BOARD_FILE = "board/00-BOARD-OPEN-WORK.md";

  it("a claim that the CEO approved something, with no registered approval behind it, is reported", async () => {
    const run = await gateOn({ [ROW_FILE]: "The plan was Accepted by the CEO on the bench." });
    expect(run.out).toContain(`${ROW_FILE}:1 — claims the CEO approved something with no registered approval behind it`);
    expect(run.code).toBe(1);
  });

  it("an OPEN marker naming a row the board does not hold is reported", async () => {
    const run = await gateOn({ [ROW_FILE]: "Still to do. <!-- OPEN: B99 -->" });
    expect(run.out).toContain(`${ROW_FILE}:1 — OPEN marker names board row "B99", which does not exist`);
    expect(run.code).toBe(1);
  });

  it("a board row written as closed with no CEO-OK marker is reported", async () => {
    const run = await gateOn({ [BOARD_FILE]: `${BENCH_BOARD}\n| B92 | 2026-11-17 | **✓ CLOSED 2026-11-17** closed by a hand |` });
    expect(run.out).toContain(`row "B92" is written as closed with no <!-- CEO-OK: … --> marker`);
    expect(run.code).toBe(1);
  });

  it("a board row outside any declared section is reported", async () => {
    const run = await gateOn({ [BOARD_FILE]: `| B93 | 2026-11-17 | a row with no section |\n${BENCH_BOARD}` });
    expect(run.out).toContain(`row "B93" sits outside any declared BOARD-SECTION`);
    expect(run.code).toBe(1);
  });

  it("a registered rule restated outside its owner is reported", async () => {
    const run = await gateOn({
      "tools/scripts/governance/rules.json": JSON.stringify({
        "bench-rule": { owner: ".claude/CLAUDE.md", fingerprint: "the bench rule sentence", what: "a bench rule" },
      }),
      ".claude/CLAUDE.md": "Owner: the bench rule sentence.",
      ".claude/skills/bench/SKILL.md": "A copy: the bench rule sentence.",
    });
    expect(run.out).toContain(`.claude/skills/bench/SKILL.md — restates rule "bench-rule", which belongs to .claude/CLAUDE.md`);
    expect(run.code).toBe(1);
  });
});
