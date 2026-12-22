// One Markdown file for each talk, word for word, the newest answer first: ~/DxB Konuşmalar/<day>/<hour> - <title>.md
import { createHash } from "node:crypto";
import { closeSync, existsSync, openSync, readdirSync, readFileSync, readSync, renameSync, rmSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { privateFolder, writePrivate } from "./private-file.mjs";
import { dayOf, wordsWithin } from "./record.mjs";
import { TEXT, dateAndHour, hour } from "./page/strings.mjs";

const NAME_LIMIT = 120;
const HEAD_LIMIT = 16384;
const MARK = /^<!-- dxb-talk (\{.*\}) -->$/m;
const EARLIER = "<!-- dxb-talk-earlier "; // the mark of a file set aside: no longer the talk's own
const HELD = /^<!-- dxb-held (\{.*\}) -->$/m;
const LEFT_OVER = /^\..*\.\d+\.tmp$/; // of a writer that was killed

const headingOf = (entry) => TEXT.file[entry.part === "note" ? "engineerWorking" : entry.who];

export function talkMarkdown(talk) {
  const { id, title, began, last, entries, lastAnswer, rows } = talk;
  // ">" is written as its JSON escape, so that no title can close the comment.
  const mark = JSON.stringify({ id, title, began, last }).replaceAll(">", "\\u003e");
  const inLastAnswer = lastAnswer ? entriesOfLastAnswer(entries, lastAnswer) : new Set();
  const part = (entry) => `### ${headingOf(entry)} — ${dateAndHour(entry.at)}\n\n${inLastAnswer.has(entry) ? TEXT.file.standsAbove : entry.text}`;
  return `${[
    `# ${title}`,
    `<!-- dxb-talk ${mark} -->${rows ? `\n<!-- dxb-held ${JSON.stringify({ entries: rows.length, print: printOf(rows) })} -->` : ""}`,
    lastAnswer ? `## ${TEXT.file.lastAnswer} — ${dateAndHour(lastAnswer.at)}` : `## ${TEXT.file.lastAnswer}`,
    lastAnswer ? lastAnswer.text : TEXT.file.noAnswer,
    `## ${TEXT.file.talk}`,
    ...entries.map(part),
  ].join("\n\n")}\n`;
}

const printOf = (rows) => createHash("sha256").update(rows.join("\n")).digest("hex").slice(0, 16);

/** Whether a talk still begins with all that its file holds. Written by the first version, a file tells only its times. */
function stillHolds(talk, text) {
  if (!talk.rows) return true;
  const held = text.match(HELD);
  if (held) {
    const { entries, print } = JSON.parse(held[1]);
    return talk.rows.length >= entries && printOf(talk.rows.slice(0, entries)) === print;
  }
  const { began, last } = JSON.parse(text.match(MARK)[1]);
  return began === talk.began && last <= talk.last;
}

/** Keeps a file beside the one that will take its place, every word of it: its session file was cut or replaced. */
function setAside(path, text) {
  const nth = (n) => path.replace(/\.md$/, ` (${TEXT.file.earlier}${n === 1 ? "" : ` ${n}`}).md`);
  let n = 1;
  while (existsSync(nth(n))) n += 1;
  writePrivate(nth(n), text.replace("<!-- dxb-talk ", EARLIER));
}

// The last answer is made of the last answers of the talk, joined; walk back until their joined text is that answer.
function entriesOfLastAnswer(entries, { text }) {
  const parts = [];
  for (const entry of entries.toReversed().filter((e) => e.part === "answer")) {
    parts.unshift(entry);
    if (parts.map((e) => e.text).join("\n\n") === text) return new Set(parts);
  }
  return new Set();
}

function fileTitle(title) {
  const plain = title.replace(/[/\\:*?"<>|`\p{Cc}\p{Zl}\p{Zp}]/gu, " ").replace(/\s+/g, " ").replace(/^[. ]+|[. ]+$/g, "");
  return wordsWithin(plain, NAME_LIMIT).replace(/[. ]+$/, "") || TEXT.file.untitled;
}

/** The talk a file was made of, from its first lines; null for any other file. */
function markOf(path) {
  const file = openSync(path, "r");
  try {
    const head = Buffer.alloc(HEAD_LIMIT);
    const mark = head.toString("utf8", 0, readSync(file, head, 0, HEAD_LIMIT, 0)).match(MARK);
    const talk = mark && JSON.parse(mark[1]);
    return talk?.id ? { ...talk, path } : null;
  } catch {
    return null;
  } finally {
    closeSync(file);
  }
}

const listed = (folder, options) => {
  try {
    return readdirSync(folder, options);
  } catch (error) {
    if (error.code === "ENOENT") return [];
    throw error;
  }
};
const marksIn = (day) => listed(day, { withFileTypes: true }).filter((f) => f.isFile() && f.name.endsWith(".md") && !f.name.startsWith("."))
  .map((f) => markOf(join(day, f.name))).filter(Boolean);

export function keptTalks(folder) {
  const days = listed(folder, { withFileTypes: true }).filter((d) => d.isDirectory());
  // Of two files of one talk, begun anew on another day, the one that goes on longest is its own.
  const talks = days.flatMap((d) => marksIn(join(folder, d.name))).sort((a, b) => String(a.last).localeCompare(String(b.last)));
  return new Map(talks.map((talk) => [talk.id, talk]));
}

/**
 * Hides in every file, its text and its name, what was learned since it was written: also in the files whose talk is
 * gone, and in those set aside. `hidden` is the shelf's HiddenWords.
 */
export async function hideInFiles(folder, hidden) {
  for (const { name: day } of listed(folder, { withFileTypes: true }).filter((d) => d.isDirectory())) {
    for (const name of listed(join(folder, day))) {
      const path = join(folder, day, name);
      if (LEFT_OVER.test(name)) rmSync(path, { force: true });
      if (!name.endsWith(".md") || name.startsWith(".")) continue;
      await hidden.recall([readFileSync(path, "utf8"), name]);
      if (existsSync(path)) hideInFile(path, hidden); // it may have got another name meanwhile, and is clean then
    }
  }
}

function hideInFile(path, hidden) {
  const text = readFileSync(path, "utf8");
  if (!MARK.test(text) && !text.includes(`\n${EARLIER}`)) return; // not a file of ours
  const now = hidden.hide(text);
  if (now !== text) writePrivate(path, now);
  const plain = hidden.hide(basename(path, ".md"));
  const nth = (n) => join(dirname(path), `${plain}${n === 1 ? "" : ` (${n})`}.md`);
  if (nth(1) === path) return;
  let n = 1;
  while (existsSync(nth(n))) n += 1;
  renameSync(path, nth(n));
}

/** Brings the talk's file up to date; writes nothing when it already says the same. */
export function keepTalk(folder, talk) {
  if (!talk.began) return { path: null, written: false };
  const began = new Date(talk.began);
  const day = join(folder, dayOf(began));
  privateFolder(folder);
  privateFolder(day);
  const name = `${hour(began).replace(":", ".")} - ${fileTitle(talk.title)}`;
  const present = marksIn(day).find((t) => t.id === talk.id)?.path;
  const before = present && readFileSync(present, "utf8");
  if (present && !stillHolds(talk, before)) setAside(present, before);
  const taken = new Set(listed(day));
  const nth = (n) => (n === 1 ? `${name}.md` : `${name} (${n}).md`);
  let n = 1;
  while (taken.has(nth(n)) && join(day, nth(n)) !== present) n += 1;
  // A file that already bears this title with a number keeps it, though the first name has become free.
  const numbered = present && basename(present).startsWith(`${name} (`) && /^ \(\d+\)\.md$/.test(basename(present).slice(name.length));
  const path = numbered ? present : join(day, nth(n));
  if (present && present !== path) renameSync(present, path);

  const text = talkMarkdown(talk);
  if (before === text) return { path, written: false };
  writePrivate(path, text);
  return { path, written: true };
}
