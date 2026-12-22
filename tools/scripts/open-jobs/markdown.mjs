// A small Markdown reader for the talks. It gives plain objects, never HTML: the page makes elements of them with text
// nodes, so nothing written in a talk can become live. Runs in the page and in Node.
//
// Every search either moves forward for good or is remembered as fruitless, so a hostile text costs no more than its length.

const DEPTH_LIMIT = 8;
const FENCE = /^ {0,3}(`{3,}|~{3,})([^`]*)$/;
const HEADING = /^ {0,3}(#{1,6})(?:[ \t]+(.*))?$/;
const RULE = /^ {0,3}([-*_])(?:[ \t]*\1){2,}[ \t]*$/;
const QUOTE = /^ {0,3}> ?/;
const ITEM = /^( *)([-*+]|\d{1,9}[.)])(?:[ \t]+(.*))?$/;
const TABLE_LINE = /^[ \t]*\|?[ \t]*:?-+:?[ \t]*(?:\|[ \t]*:?-+:?[ \t]*)*\|?[ \t]*$/;
const PICTURE = /^[^*?{}<>|\n]*[^*?{}<>|\n/]\.(?:png|jpe?g|webp|gif)$/i;
const SCHEME = /^[a-z][a-z0-9+.-]*:/i;
const SAFE_LINK = /^(?:https?:\/\/|mailto:)[^\s]+$/i;

export function parseMarkdown(text) {
  return parseBlocks(String(text ?? "").replace(/\r\n?/g, "\n").replaceAll("\t", "    ").split("\n"), 0);
}

/** The paths of all pictures of a text, in order, each once. */
export function picturePaths(blocks) {
  const paths = new Set();
  const walk = (node) => {
    if (Array.isArray(node)) node.forEach(walk);
    else if (node && typeof node === "object") {
      if (node.type === "picture") paths.add(node.path);
      else Object.values(node).forEach(walk);
    }
  };
  walk(blocks);
  return [...paths];
}

// ── Blocks ───────────────────────────────────────────────────────────────────────────────────────────────────────

const isBlank = (line) => line.trim() === "";
const indentOf = (line) => line.length - line.trimStart().length;
const startsTable = (lines, at) => lines[at].includes("|") && at + 1 < lines.length && lines[at + 1].includes("-")
  && TABLE_LINE.test(lines[at + 1]) && cellsOf(lines[at]).length === cellsOf(lines[at + 1]).length;

function parseBlocks(lines, depth) {
  const blocks = [];
  const nested = depth < DEPTH_LIMIT;
  let at = 0;
  while (at < lines.length) {
    const line = lines[at];
    const readers = [
      [() => isBlank(line), () => ({ next: at + 1 })],
      [() => FENCE.test(line), () => readCode(lines, at)],
      [() => HEADING.test(line), () => readHeading(line, at)],
      [() => RULE.test(line), () => ({ block: { type: "rule" }, next: at + 1 })],
      [() => nested && QUOTE.test(line), () => readQuote(lines, at, depth)],
      [() => nested && ITEM.test(line), () => readList(lines, at, depth)],
      [() => startsTable(lines, at), () => readTable(lines, at)],
      [() => indentOf(line) >= 4, () => readIndented(lines, at)],
      [() => true, () => readParagraph(lines, at, nested)],
    ];
    const { block, next } = readers.find(([fits]) => fits())[1]();
    if (block) blocks.push(block);
    at = next;
  }
  return blocks;
}

function readCode(lines, at) {
  const [, fence, info] = lines[at].match(FENCE);
  const indent = indentOf(lines[at]);
  const body = [];
  let next = at + 1;
  for (; next < lines.length; next += 1) {
    const line = lines[next].trim();
    if (line.length >= fence.length && indentOf(lines[next]) < 4 && line === fence[0].repeat(line.length)) break;
    body.push(lines[next].slice(Math.min(indent, indentOf(lines[next]))));
  }
  return { block: { type: "code", lang: info.trim().split(" ")[0], text: body.join("\n") }, next: next + 1 };
}

function readIndented(lines, at) {
  let next = at;
  while (next < lines.length && (isBlank(lines[next]) || indentOf(lines[next]) >= 4)) next += 1;
  const body = lines.slice(at, next).map((l) => l.slice(4));
  return { block: { type: "code", lang: "", text: body.join("\n").trimEnd() }, next };
}

function readHeading(line, at) {
  const [, marks, words = ""] = line.match(HEADING);
  return { block: { type: "heading", level: marks.length, children: parseInline(words.trim().replace(/(?:^| )#+$/, "").trim()) }, next: at + 1 };
}

function readQuote(lines, at, depth) {
  let next = at;
  while (next < lines.length && QUOTE.test(lines[next])) next += 1;
  return { block: { type: "quote", blocks: parseBlocks(lines.slice(at, next).map((l) => l.replace(QUOTE, "")), depth + 1) }, next };
}

function readList(lines, at, depth) {
  const [, , firstMark] = lines[at].match(ITEM);
  const ordered = /\d/.test(firstMark);
  const items = [];
  let next = at;
  while (next < lines.length) {
    const start = lines[next].match(ITEM);
    if (!start || RULE.test(lines[next]) || /\d/.test(start[2]) !== ordered || (ordered ? start[2].at(-1) !== firstMark.at(-1) : start[2] !== firstMark)) break;
    const inside = start[1].length + 2; // from here on a line belongs to the item
    const full = start[1].length + start[2].length + 1;
    const body = [start[3] ?? ""];
    next += 1;
    for (; next < lines.length; next += 1) {
      const line = lines[next];
      if (isBlank(line)) {
        const after = lines.slice(next, next + 3).findIndex((l) => !isBlank(l));
        if (after === -1 || indentOf(lines[next + after]) < inside) break;
      } else if (indentOf(line) < inside && (isBlank(lines[next - 1]) || ITEM.test(line) || beginsBlock(lines, next, true))) break;
      body.push(line.slice(Math.min(full, indentOf(line))));
    }
    const box = body[0].match(/^\[([ xX])\] +/);
    if (box) body[0] = body[0].slice(box[0].length);
    items.push({ checked: box ? box[1] !== " " : null, blocks: parseBlocks(body, depth + 1) });
    let following = next;
    while (following < lines.length && isBlank(lines[following])) following += 1;
    if (following < lines.length && ITEM.test(lines[following])) next = following;
  }
  return { block: { type: "list", ordered, start: ordered ? Number.parseInt(firstMark, 10) : 1, items }, next };
}

function cellsOf(line) {
  const cells = line.trim().replace(/^\|/, "").split(/(?<!\\)\|/);
  if (cells.length > 1 && isBlank(cells.at(-1))) cells.pop();
  return cells.map((c) => c.replaceAll("\\|", "|").trim());
}

function readTable(lines, at) {
  const head = cellsOf(lines[at]);
  const align = cellsOf(lines[at + 1]).map((c) => {
    const [left, right] = [c.startsWith(":"), c.endsWith(":")];
    if (left && right) return "center";
    if (right) return "right";
    return left ? "left" : null;
  });
  const rows = [];
  let next = at + 2;
  for (; next < lines.length && lines[next].includes("|"); next += 1) {
    const cells = cellsOf(lines[next]);
    rows.push(head.map((_, i) => parseInline(cells[i] ?? "")));
  }
  return { block: { type: "table", align, head: head.map((c) => parseInline(c)), rows }, next };
}

function beginsBlock(lines, at, nested) {
  const line = lines[at];
  const item = nested && line.match(ITEM);
  return FENCE.test(line) || HEADING.test(line) || RULE.test(line) || (nested && QUOTE.test(line))
    || Boolean(item && item[3] && !(/\d/.test(item[2]) && Number.parseInt(item[2], 10) !== 1)) || startsTable(lines, at);
}

function readParagraph(lines, at, nested) {
  let next = at + 1;
  while (next < lines.length && !isBlank(lines[next]) && !beginsBlock(lines, next, nested)) next += 1;
  return { block: { type: "paragraph", children: parseInline(lines.slice(at, next).map((l) => l.trim()).join("\n")) }, next };
}

// ── Words inside a block ─────────────────────────────────────────────────────────────────────────────────────────

const SPECIAL = /[\\`*_~[!<\n]|https?:\/\//gi;
const LINK = /(!?)\[([^[\]]*)\]\(((?:[^()\n]|\([^()\n]*\))*)\)/y;
const ADDRESS = /https?:\/\/[^\s<>"'`]+/iy;
const ESCAPED = /\\([!-/:-@[-`{-~])/y;
const EMPHASIS = { "*1": "em", "*2": "strong", _1: "em", _2: "strong", "~2": "strike" };
const isWord = (c) => c !== undefined && /[\p{L}\p{N}]/u.test(c);
const isSpace = (c) => c === undefined || /\s/.test(c);

const matchAt = (pattern, text, at) => {
  pattern.lastIndex = at;
  return pattern.exec(text);
};

/** A link's or picture's target without its angle brackets and title. */
const targetOf = (raw) => raw.trim().replace(/ +"[^"]*"$/, "").replace(/^<(.*)>$/, "$1").trim();

function parseInline(text, depth = 0, insideLink = false) {
  const out = [];
  const say = (words) => {
    if (!words) return;
    if (out.at(-1)?.type === "text") out.at(-1).text += words;
    else out.push({ type: "text", text: words });
  };
  const runs = runsOf(text);
  const fruitless = new Set();
  let at = 0;

  const code = () => {
    const run = runs.at(at);
    const end = runs.next(run, (r) => r.length === run.length, `\`${run.length}`, fruitless);
    if (!end) return say(text.slice(at, at += run.length));
    const words = text.slice(at + run.length, end.at).replaceAll("\n", " ");
    const bare = /^ .*[^ ].* $/.test(words) ? words.slice(1, -1) : words;
    at = end.at + end.length;
    return out.push(!SCHEME.test(bare) && PICTURE.test(bare) ? { type: "picture", path: bare, alt: "" } : { type: "code", text: bare });
  };

  const emphasis = () => {
    const run = runs.at(at);
    const { mark, length } = run;
    const type = EMPHASIS[mark + Math.min(length, 2)];
    const opens = length <= 3 && type && depth < DEPTH_LIMIT && !isSpace(text[at + length]) && !isWord(text[at - 1]);
    const closes = (r) => (r.length === length || (r.length === 3 && length < 3)) && !isSpace(text[r.at - 1])
      && text[r.at - 1] !== "\\" && (mark !== "_" || !isWord(text[r.at + r.length]));
    const end = opens && runs.next(run, closes, mark + length, fruitless);
    if (!end) return say(text.slice(at, at += length));
    const children = parseInline(text.slice(at + length, end.at + end.length - length), depth + 1, insideLink);
    at = end.at + end.length;
    return out.push({ type, children: length === 3 && mark !== "~" ? [{ type: "em", children }] : children });
  };

  const link = () => {
    const found = matchAt(LINK, text, at);
    if (!found || (text[at] === "!" && !found[1])) return say(text[at++]);
    const [whole, isPicture, words, raw] = found;
    const target = targetOf(raw);
    at += whole.length;
    const local = target !== "" && !SCHEME.test(target);
    if (local && PICTURE.test(target)) return out.push({ type: "picture", path: target, alt: words });
    const children = parseInline(words, depth + 1, true);
    if (SAFE_LINK.test(target) && !insideLink) return out.push({ type: "link", href: target, children: children.length || isPicture ? orAddress(children, target) : [] });
    children.forEach((c) => (c.type === "text" ? say(c.text) : out.push(c)));
    if (local && target !== words) say(` (${target})`);
    return undefined;
  };

  const address = () => {
    const [found] = matchAt(ADDRESS, text, at);
    let href = found.replace(/[.,;:!?*_~\]]+$/, "");
    if (href.endsWith(")") && !href.includes("(")) href = href.replace(/[).,;:!?*_~\]]+$/, "");
    if (insideLink || !SAFE_LINK.test(href)) return say(text.slice(at, at += found.length));
    at += href.length;
    return out.push({ type: "link", href, children: [{ type: "text", text: href }] });
  };

  const angle = () => {
    const inside = matchAt(/<(https?:\/\/[^\s<>]+)>/iy, text, at);
    if (!inside || insideLink) return say(text[at++]);
    at += inside[0].length;
    return out.push({ type: "link", href: inside[1], children: [{ type: "text", text: inside[1] }] });
  };

  const escaped = () => {
    const found = matchAt(ESCAPED, text, at);
    say(found ? found[1] : "\\");
    at += found ? 2 : 1;
  };

  const lineBreak = () => {
    out.push({ type: "break" });
    at += 1;
  };

  const READERS = { "\\": escaped, "`": code, "*": emphasis, _: emphasis, "~": emphasis, "[": link, "!": link, "<": angle, "\n": lineBreak };
  while (at < text.length) {
    const special = matchAt(SPECIAL, text, at);
    say(text.slice(at, special ? special.index : text.length));
    if (!special) break;
    at = special.index;
    (READERS[special[0]] ?? address)();
  }
  return out;
}

const orAddress = (children, href) => (children.length ? children : [{ type: "text", text: href }]);

/** The runs of the marks ` * _ ~ in a text, and the search for the run that closes one. */
function runsOf(text) {
  const byMark = { "`": [], "*": [], _: [], "~": [] };
  const byPlace = new Map();
  for (const { 0: run, index } of text.matchAll(/`+|\*+|_+|~+/g)) {
    const list = byMark[run[0]];
    const entry = { mark: run[0], at: index, length: run.length, order: list.length };
    list.push(entry);
    byPlace.set(index, entry);
  }
  return {
    // A backslash may have taken the first mark of a run; what is left of it stands alone.
    at(place) {
      if (byPlace.has(place)) return byPlace.get(place);
      const mark = text[place];
      let end = place;
      while (text[end] === mark) end += 1;
      const list = byMark[mark];
      const order = list.findIndex((r) => r.at + r.length === end);
      return { mark, at: place, length: end - place, order };
    },
    // Whether a run closes does not depend on the one it closes: once none is found, none stands further on either.
    next(run, closes, kind, fruitless) {
      if (fruitless.has(kind)) return null;
      const list = byMark[run.mark];
      for (let i = run.order + 1; i < list.length; i += 1) if (closes(list[i])) return list[i];
      fruitless.add(kind);
      return null;
    },
  };
}
