import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { linkSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, expect, it } from "vitest";

const prompt = "Opus 5.6 ile iki gün önce yaptığımız renkli çizim";
const folder = "work/Codex/2026-12-23 - Drawing review";
const png = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
  "base64",
);
const other = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGP4z8AAAAMBAQDJ/pLvAAAAAElFTkSuQmCC",
  "base64",
);
const drawing = {
  path: "Single Master.png",
  title: "Untrusted title",
  labels: ["drawing", "sketch", "color", "people", "clinic", "master"],
  author: "opus 5.6",
  date: "2026-12-21",
  sha256: createHash("sha256").update(png).digest("hex"),
};
let root: string;
let job: string;

function catalog(...rows: (typeof drawing)[]) {
  writeFileSync(join(job, "Drawings.json"), JSON.stringify(rows));
}

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), "drawing-recall-"));
  job = join(root, folder);
  mkdirSync(job, { recursive: true });
  writeFileSync(join(job, drawing.path), png);
  catalog(drawing);
});

afterEach(() => rmSync(root, { force: true, recursive: true }));

function lookup(question = prompt, shared = false) {
  const script = `
import sys
from datetime import date
from pathlib import Path
sys.path.insert(0, "tools/scripts/ops")
root, prompt = Path(sys.argv[1]), sys.argv[2]
if sys.argv[3] == "shared":
    import dxb_project_memory as memory
    # Keep Git and the owner index out of the fixture. Use real drawing lookup.
    memory._records = lambda root: ({}, {}, {})
    memory._owners = lambda *args: ([[]], "")
    result = memory.project_references(prompt, root)
else:
    from dxb_artifacts import hint
    result = hint(prompt, root, today=date(2026, 12, 23))
sys.stdout.write(result)
`;
  return execFileSync("python3", ["-B", "-c", script, root, question, shared ? "shared" : "hint"], {
    encoding: "utf8",
    stdio: "pipe",
  });
}

it("uses the drawing date, returns a repository-relative path and omits the title", () => {
  const result = lookup();
  expect(result).toContain(join(folder, drawing.path));
  expect(result).not.toContain(root);
  expect(result).not.toContain(drawing.title);
});

it("abstains for a different date or changed file contents", () => {
  catalog({ ...drawing, date: "2026-12-22" });
  expect(lookup()).toBe("");
  catalog(drawing);
  writeFileSync(join(job, drawing.path), other);
  expect(lookup()).toBe("");
});

it.each(["../Outside.png", "secret.png", "Single Master.txt"])("rejects %s even with the right hash", (path) => {
  writeFileSync(join(job, path), png);
  catalog({ ...drawing, path });
  expect(lookup()).toBe("");
});

it("rejects absolute paths and symlinked images", () => {
  const outside = join(root, "Outside.png");
  writeFileSync(outside, png);
  catalog({ ...drawing, path: outside });
  expect(lookup()).toBe("");
  symlinkSync(outside, join(job, "Link.png"));
  catalog({ ...drawing, path: "Link.png" });
  expect(lookup()).toBe("");
});

it("does not mistake another question about the same author for a drawing request", () => {
  expect(lookup("Opus 5.6 kotası ne zaman yenileniyor?")).toBe("");
});

it("abstains when two different drawings match equally well", () => {
  writeFileSync(join(job, "Second.png"), other);
  catalog(drawing, { ...drawing, path: "Second.png", sha256: createHash("sha256").update(other).digest("hex") });
  expect(lookup()).toBe("");
});

it("includes the drawing in shared project references only with both the catalog and image", () => {
  mkdirSync(join(root, ".git"));
  const references = () => lookup("Opus 5.6 renkli çizim", true);
  expect(references()).toContain(join(folder, drawing.path));
  rmSync(join(job, "Drawings.json"));
  expect(references()).not.toContain(drawing.path);
  catalog(drawing);
  rmSync(join(job, drawing.path));
  expect(references()).not.toContain(drawing.path);
});

it("recognizes indirect Turkish requests with a named illustrator", () => {
  for (const q of ["Opus 5.6 ile ilgili bir çizim", "İki gün önce Opus 5.6 tarafından çizilen renkli resmi aç"]) {
    expect(lookup(q)).toContain(join(folder, drawing.path));
  }
});

it("does not discard an unfamiliar subject or accept a digest for a fake image", () => {
  expect(lookup("Opus 5.6 renkli çizim 東京")).toBe("");
  const fake = "A text preview only";
  writeFileSync(join(job, drawing.path), fake);
  catalog({ ...drawing, sha256: createHash("sha256").update(fake).digest("hex") });
  expect(lookup()).toBe("");
});

it("rejects a hard link outside the catalog", () => {
  linkSync(join(job, drawing.path), join(root, "Elsewhere.png"));
  expect(lookup()).toBe("");
});

it("distinguishes the depicted workflow date from its illustration date", () => {
  catalog({ ...drawing, labels: ["drawing", "workflow"], date: "2026-12-23", depicted: "2026-12-16" });
  expect(lookup("The 16 December engineering workflow drawing")).toContain(drawing.path);
  expect(lookup("The 15 December engineering workflow drawing")).toBe("");
  expect(lookup("yesterday's engineering workflow drawing")).toBe("");
});
