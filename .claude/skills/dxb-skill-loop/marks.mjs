// What the corrected copy lost of the old side (contract §5.9): his marks, the skill's name and description, lines.
import { readFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { Refusal, collapse, namesPath, readText, textOf, writeJson, writeText } from "./common.mjs";
import { filesOf } from "./folders.mjs";

/** The text files of a folder, `[{ path, text }]`. */
const textsOf = (folder) => Object.keys(filesOf(folder))
  .map((path) => ({ path, bytes: readFileSync(join(folder, path)) }))
  .filter(({ bytes }) => !bytes.includes(0))
  .map(({ path, bytes }) => ({ path, text: bytes.toString("utf8") }));

const isPage = ({ path }) => path.endsWith(".md");
/** The ids of the marks in a text, one for each mark. */
const marksIn = (text) => [...text.matchAll(/<!--\s*CEO-OK\s*:\s*([a-z0-9-]+?)\s*-->/gi)].map(([, id]) => id.toLowerCase());

/** The paths of the pages each mark stands in, by id, one for each mark. */
const placesOfMarks = (texts) => new Map([...Map.groupBy(
  texts.filter(isPage).flatMap(({ path, text }) => marksIn(text).map((id) => ({ id, path }))), (mark) => mark.id,
)].map(([id, marks]) => [id, marks.map((mark) => mark.path)]));

/** The paths of the pages a reader is led to: `SKILL.md`, and every page that a reached one names. */
function reachedPages(texts) {
  const pages = texts.filter(isPage), reached = new Set(["SKILL.md"]);
  // A set that grows while it is walked: a page added is visited in its turn.
  for (const from of reached) {
    const text = pages.find(({ path }) => path === from)?.text ?? "";
    for (const { path } of pages) {
      const near = relative(dirname(from), path);
      if ([path, ...(near.startsWith("..") ? [] : [near])].some((name) => namesPath(text, name, { whole: true }))) reached.add(path);
    }
  }
  return reached;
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
    return !words || pages.some((page) => page.includes(words)) ? [] : [{ file: path, line: i + 1, text: line.trim() }];
  }));
}

/** The comparison as `marks.json` holds it, with the lines themselves beside it. */
function compareMarks(loop) {
  const oldFolder = loop.sideFolder(loop.oldToken), copyFolder = loop.sideFolder(loop.copyToken);
  const old = textsOf(oldFolder), copy = textsOf(copyFolder);
  const oldMarks = placesOfMarks(old), copyMarks = placesOfMarks(copy), reached = reachedPages(copy);
  const counts = [...new Set([...oldMarks.keys(), ...copyMarks.keys()])].sort()
    .map((id) => ({ id, old: oldMarks.get(id)?.length ?? 0, copy: copyMarks.get(id)?.length ?? 0 }));
  const isKept = (key) => frontmatterValue(oldFolder, key) === frontmatterValue(copyFolder, key);
  const missing = counts.filter((m) => m.copy < m.old), name = isKept("name"), description = isKept("description");
  const unreached = [...oldMarks.keys()].sort().map((id) => ({ id, pages: [...new Set(copyMarks.get(id))].sort() }))
    .filter(({ pages }) => pages.length && !pages.some((page) => reached.has(page)));
  const lines = linesNotFound(old, copy);
  const reworded = lines.filter(({ file }) => isPage({ path: file }))
    .flatMap(({ file, line, text }) => marksIn(text).map((id) => ({ id, file, line })));
  return {
    lines,
    findings: {
      pass: !missing.length && !unreached.length && name && description,
      missing, extra: counts.filter((m) => m.copy > m.old), unreached, reworded, name, description, linesNotFound: lines.length,
    },
  };
}

function refuseFailed({ pass, missing, unreached, name, description }, printed) {
  if (pass) return;
  const lost = missing.map((m) => `${m.id} stands ${m.copy} times, ${m.old} before`);
  const hidden = unreached.map((m) => `${m.id} stands only in ${m.pages.join(", ")}, which no reached page names`);
  const changed = [!name && "name changed", !description && "description changed"].filter(Boolean);
  throw new Refusal("E_MARKS", [...lost, ...hidden, ...changed].join("; "), printed);
}

export const refuseLostMarks = (loop) => refuseFailed(compareMarks(loop).findings);

/** Writes the round's two pages and returns what is printed; a failure prints it too. */
export function reportMarks(loop) {
  const { findings, lines } = compareMarks(loop);
  writeJson(loop.roundPath("marks.json"), findings);
  writeText(loop.roundPath("lines-not-found.md"), textOf(lines.map(({ file, line, text }) => `${file}:${line}: ${text}`)));
  const countLine = (word) => (m) => `${word} ${m.id} old ${m.old} copy ${m.copy}`;
  const printed = textOf([
    ...findings.missing.map(countLine("MISSING")),
    ...findings.unreached.map((m) => `UNREACHED ${m.id} in ${m.pages.join(", ")}`),
    ...findings.extra.map(countLine("EXTRA")),
    ...findings.reworded.map((m) => `REWORDED ${m.id} ${m.file}:${m.line}`),
    ...["name", "description"].filter((key) => !findings[key]).map((key) => `CHANGED ${key}`),
    `LINES not found ${lines.length}`,
    `MARKS ${findings.pass ? "pass" : "fail"}`,
  ]);
  refuseFailed(findings, printed);
  return printed;
}
