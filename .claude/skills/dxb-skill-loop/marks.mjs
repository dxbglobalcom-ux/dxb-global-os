// What the corrected copy lost of the old side (contract §5.9): his marks, the skill's name and description, lines.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Refusal, collapse, readText, textOf, writeJson, writeText } from "./common.mjs";
import { filesOf } from "./workspace.mjs";

/** The text files of a folder, `[{ path, text }]`. */
const textsOf = (folder) => Object.keys(filesOf(folder))
  .map((path) => ({ path, bytes: readFileSync(join(folder, path)) }))
  .filter(({ bytes }) => !bytes.includes(0))
  .map(({ path, bytes }) => ({ path, text: bytes.toString("utf8") }));

function marksIn(texts) {
  const marks = new Map();
  for (const { text } of texts.filter(({ path }) => path.endsWith(".md"))) {
    for (const [, id] of text.matchAll(/<!--\s*CEO-OK\s*:\s*([a-z0-9-]+?)\s*-->/gi)) {
      marks.set(id.toLowerCase(), (marks.get(id.toLowerCase()) ?? 0) + 1);
    }
  }
  return marks;
}

/** A key's value in the frontmatter of a skill's page; undefined when it is not there. */
function frontmatterValue(folder, key) {
  const lines = readText(join(folder, "SKILL.md")).split("\n").map((line) => line.trimEnd());
  const block = lines[0] === "---" ? lines.slice(1, Math.max(1, lines.indexOf("---", 1))) : [];
  const first = block.findIndex((line) => line.startsWith(`${key}:`));
  if (first < 0) return undefined;
  const next = block.findIndex((line, i) => i > first && /^\p{L}/u.test(line));
  return block.slice(first, next < 0 ? undefined : next).join("\n").slice(key.length + 1).trim();
}

function linesNotFound(old, copy) {
  const pages = copy.map(({ text }) => collapse(text));
  return old.flatMap(({ path, text }) => text.split("\n").flatMap((line, i) => {
    const words = collapse(line);
    return !words || pages.some((page) => page.includes(words)) ? [] : [`${path}:${i + 1}: ${line.trim()}`];
  }));
}

/** The comparison as `marks.json` holds it, with the lines themselves beside it. */
function compareMarks(loop) {
  const oldFolder = loop.sideFolder(loop.oldToken), copyFolder = loop.sideFolder(loop.copyToken);
  const old = textsOf(oldFolder), copy = textsOf(copyFolder);
  const oldMarks = marksIn(old), copyMarks = marksIn(copy);
  const counts = [...new Set([...oldMarks.keys(), ...copyMarks.keys()])].sort()
    .map((id) => ({ id, old: oldMarks.get(id) ?? 0, copy: copyMarks.get(id) ?? 0 }));
  const isKept = (key) => frontmatterValue(oldFolder, key) === frontmatterValue(copyFolder, key);
  const missing = counts.filter((m) => m.copy < m.old), name = isKept("name"), description = isKept("description");
  const lines = linesNotFound(old, copy);
  return {
    lines,
    findings: {
      pass: !missing.length && name && description,
      missing, extra: counts.filter((m) => m.copy > m.old), name, description, linesNotFound: lines.length,
    },
  };
}

function refuseFailed({ pass, missing, name, description }, printed) {
  if (pass) return;
  const lost = missing.map((m) => `${m.id} stands ${m.copy} times, ${m.old} before`);
  const changed = [!name && "name changed", !description && "description changed"].filter(Boolean);
  throw new Refusal("E_MARKS", [...lost, ...changed].join("; "), printed);
}

export const refuseLostMarks = (loop) => refuseFailed(compareMarks(loop).findings);

/** Writes the round's two pages and returns what is printed; a failure prints it too. */
export function reportMarks(loop) {
  const { findings, lines } = compareMarks(loop);
  writeJson(loop.roundPath("marks.json"), findings);
  writeText(loop.roundPath("lines-not-found.md"), textOf(lines));
  const countLine = (word) => (m) => `${word} ${m.id} old ${m.old} copy ${m.copy}`;
  const printed = textOf([
    ...findings.missing.map(countLine("MISSING")),
    ...findings.extra.map(countLine("EXTRA")),
    ...["name", "description"].filter((key) => !findings[key]).map((key) => `CHANGED ${key}`),
    `LINES not found ${lines.length}`,
    `MARKS ${findings.pass ? "pass" : "fail"}`,
  ]);
  refuseFailed(findings, printed);
  return printed;
}
