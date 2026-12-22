// One Markdown file for each talk, word for word, the newest answer first: ~/DxB Konuşmalar/<day>/<hour> - <title>.md
import { closeSync, openSync, readdirSync, readFileSync, readSync, renameSync } from "node:fs";
import { basename, join } from "node:path";
import { privateFolder, writePrivate } from "./private-file.mjs";
import { dayOf, wordsWithin } from "./record.mjs";
import { TEXT, dateAndHour, hour } from "./page/strings.mjs";

const NAME_LIMIT = 120;
const HEAD_LIMIT = 16384;
const MARK = /^<!-- dxb-talk (\{.*\}) -->$/m;

const headingOf = (entry) => TEXT.file[entry.part === "note" ? "engineerWorking" : entry.who];

export function talkMarkdown(talk) {
  const { id, title, began, last, entries, lastAnswer } = talk;
  // ">" is written as its JSON escape, so that no title can close the comment.
  const mark = JSON.stringify({ id, title, began, last }).replaceAll(">", "\\u003e");
  const inLastAnswer = lastAnswer ? entriesOfLastAnswer(entries, lastAnswer) : new Set();
  const part = (entry) => `### ${headingOf(entry)} — ${dateAndHour(entry.at)}\n\n${inLastAnswer.has(entry) ? TEXT.file.standsAbove : entry.text}`;
  return `${[
    `# ${title}`,
    `<!-- dxb-talk ${mark} -->`,
    lastAnswer ? `## ${TEXT.file.lastAnswer} — ${dateAndHour(lastAnswer.at)}` : `## ${TEXT.file.lastAnswer}`,
    lastAnswer ? lastAnswer.text : TEXT.file.noAnswer,
    `## ${TEXT.file.talk}`,
    ...entries.map(part),
  ].join("\n\n")}\n`;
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
  const plain = title.replace(/[/\\:*?"<>|\p{Cc}]/gu, " ").replace(/\s+/g, " ").replace(/^[. ]+|[. ]+$/g, "");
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
  return new Map(days.flatMap((d) => marksIn(join(folder, d.name))).map((talk) => [talk.id, talk]));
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
  const taken = new Set(listed(day));
  const nth = (n) => (n === 1 ? `${name}.md` : `${name} (${n}).md`);
  let n = 1;
  while (taken.has(nth(n)) && join(day, nth(n)) !== present) n += 1;
  // A file that already bears this title with a number keeps it, though the first name has become free.
  const numbered = present && basename(present).startsWith(`${name} (`) && /^ \(\d+\)\.md$/.test(basename(present).slice(name.length));
  const path = numbered ? present : join(day, nth(n));
  if (present && present !== path) renameSync(present, path);

  const text = talkMarkdown(talk);
  if (present && readFileSync(path, "utf8") === text) return { path, written: false };
  writePrivate(path, text);
  return { path, written: true };
}
