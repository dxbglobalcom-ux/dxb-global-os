// His screen: what the server's stream says, drawn anew at each change, and his clicks sent back.
import { h, morphChildren } from "./dom.js";
import { button } from "./pieces.js";
import { sheetTree, shownTalk } from "./sheet.js";
import { KEY, TABS, data, isDark, jobById, lose, picksLeft, setTheme, tabOf, take, talkById, texts, view } from "./state.js";
import { TEXT } from "./strings.mjs";
import { tableTree } from "./table.js";

const SAID_FOR = 9000; // milliseconds a good word stands; a bad one stands until he closes it
const table = document.querySelector("#table");
const sheet = document.querySelector("#sheet");
const sheetInside = document.querySelector("#sheet-inside");
const said = document.querySelector("#said");

// ── Drawing ──────────────────────────────────────────────────────────────────────────────────────────────────────

function drawSheet() {
  const tree = sheetTree();
  if (!tree) {
    if (sheet.open) sheet.close();
    return;
  }
  const talk = shownTalk();
  if (talk) fetchTalk(talk);
  morphChildren(sheetInside, [tree]);
  if (!sheet.open) {
    sheet.showModal();
    sheet.querySelector("#sheet-title").focus();
  }
}

function draw() {
  if (!data) return;
  morphChildren(table, tableTree());
  drawSheet();
  drawWord();
}

function drawWord() {
  const { word } = view;
  // Inside an open dialog the rest of the page cannot be reached, so the word goes where he is.
  (sheet.open ? sheet : document.body).append(said);
  morphChildren(said, word ? [h("div", { class: `word ${word.bad ? "bad" : ""}`, "data-key": word.text }, h("p", {}, word.text),
    word.undo && button("undo", {}, TEXT.say.undo, { class: "plain" }), button("dismiss", {}, "×", { class: "close", "aria-label": TEXT.say.dismiss }))] : []);
}

let wordTimer = null;
function say(text, { bad = false, undo = null } = {}) {
  view.word = { text, bad, undo };
  clearTimeout(wordTimer);
  if (!bad) wordTimer = setTimeout(() => { view.word = null; drawWord(); }, SAID_FOR);
  drawWord();
}
const sayWhyNot = (code) => say(TEXT.whyNot[code] ?? TEXT.whyNot.failed, { bad: true });

/** Draws with the picked number flying from the row to the day, or back, where the browser can. */
async function drawFlying(jobId, change) {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches || !document.startViewTransition || sheet.open;
  const rowCircle = () => table.querySelector(`.row .pick[data-job="${jobId}"]`);
  const number = () => table.querySelector(`[data-number="${jobId}"]`);
  const from = calm ? null : number() ?? rowCircle();
  const toDay = from && from === rowCircle();
  await change();
  if (!from) return draw();
  from.style.viewTransitionName = "flying";
  let to = null;
  const flight = document.startViewTransition(() => {
    from.style.viewTransitionName = "";
    draw();
    to = toDay ? number() : rowCircle();
    if (to) to.style.viewTransitionName = "flying";
  });
  await flight.finished.catch(() => {});
  if (to) to.style.viewTransitionName = "";
  return undefined;
}

// ── Talking with the server ──────────────────────────────────────────────────────────────────────────────────────

async function call(path, body) {
  let response;
  try {
    response = await fetch(path, {
      method: body ? "POST" : "GET", headers: { "X-Open-Jobs-Key": KEY, ...(body && { "Content-Type": "application/json" }) }, body: body && JSON.stringify(body),
    });
  } catch {
    throw Object.assign(new Error("unreachable"), { code: "unreachable" });
  }
  const answer = await response.json();
  if (!response.ok) throw Object.assign(new Error(answer.detail), { code: answer.error });
  return answer;
}

/** Makes a change in the record; the drawing follows from the stream, and at once from the job in the answer. */
async function change(body) {
  const { job } = await call("/api/change", body);
  const at = data.jobs.findIndex((j) => j.id === job.id);
  if (at === -1) data.jobs.push(job);
  else data.jobs[at] = job;
  return job;
}

const fetching = new Set();
async function fetchTalk({ id, answered, last }) {
  const known = texts.get(id);
  if (fetching.has(id) || (known && known.answered === answered && known.last === last)) return;
  fetching.add(id);
  try {
    texts.set(id, { answered, last, body: await call(`/api/talk/${id}`) });
  } catch (error) {
    texts.set(id, { answered, last, body: { entries: [], lastAnswer: null } });
    sayWhyNot(error.code);
  } finally {
    fetching.delete(id);
  }
  draw();
}

async function askEditor(place, path, body, good) {
  if (view.asking) return;
  view.asking = place;
  draw();
  try {
    const { ok, result, reason } = await call(path, body);
    if (ok) say(good(result));
    else sayWhyNot(reason);
  } finally {
    view.asking = null;
    draw();
  }
}

// ── His clicks ───────────────────────────────────────────────────────────────────────────────────────────────────

const pick = (job) => change({ kind: "pick", job, date: data.today });
const titleOf = (job) => jobById(job).title;
const openedWord = (job) => (result) => (result === "front" ? TEXT.say.front : TEXT.say.opened)(titleOf(job));

function openSheet(what) {
  Object.assign(view, { sheet: what, talk: null, whole: false });
  draw();
  sheetInside.scrollTop = 0;
}

const ACTS = {
  tab: ({ tab }) => { view.tab = tab; view.born = null; draw(); },
  job: ({ job }) => openSheet({ job }),
  talk: ({ talk }) => {
    if (!view.sheet?.job) return openSheet({ talk });
    Object.assign(view, { talk, whole: false });
    return draw();
  },
  close: () => sheet.close(),
  whole: () => { view.whole = !view.whole; draw(); },
  theme: () => { setTheme(isDark() ? "light" : "dark"); draw(); },
  dismiss: () => { view.word = null; drawWord(); },
  undo: () => { const { undo } = view.word; view.word = null; return undo().then(draw); },

  pick: ({ job }) => drawFlying(job, () => pick(job)),
  unpick: ({ job }) => drawFlying(job, () => change({ kind: "unpick", job })),
  earlier: async ({ job }) => { await change({ kind: "pick", job, date: data.today, order: jobById(job).today.order - 1 }); draw(); },
  "take-all": async () => { for (const { id } of picksLeft()) await pick(id); draw(); },
  "drop-all": async () => { for (const { id } of picksLeft()) await change({ kind: "unpick", job: id }); draw(); },
  finish: async ({ job }) => {
    await change({ kind: "finish", job });
    say(TEXT.say.finished(titleOf(job)), { undo: () => change({ kind: "reopen", job }) });
    draw();
  },
  reopen: async ({ job }) => {
    await change({ kind: "reopen", job });
    say(TEXT.say.reopened(titleOf(job)));
    draw();
  },
  untie: async ({ job, talk }) => {
    await change({ kind: "unlink", job, talk });
    say(TEXT.say.untied, { undo: () => change({ kind: "link", job, talk }) });
    draw();
  },

  open: ({ job, place }) => askEditor(place, "/api/open", { job }, openedWord(job)),
  fresh: ({ job, place }) => askEditor(place, "/api/open", { job, fresh: true }, openedWord(job)),
  front: ({ talk, place }) => askEditor(place, "/api/open", { talk }, () => TEXT.say.front(talkById(talk).title)),
  show: ({ talk, job, source, place }) => askEditor(place, "/api/show", talk ? { talk } : { job, source: Number(source) }, () => TEXT.say.shown),
};

const FORMS = {
  add: async (form) => {
    const text = form.elements.text.value.trim();
    if (!text) return say(TEXT.add.empty, { bad: true });
    const job = await change({ kind: "line", text, ...(form.elements.today.checked && { today: data.today }) });
    form.reset();
    Object.assign(view, { tab: tabOf(job), born: job.id });
    say(TEXT.say.added(job.title));
    draw();
    return table.querySelector(".row.born")?.scrollIntoView({ block: "nearest" });
  },
  note: async (form) => {
    const text = form.elements.text.value.trim();
    if (!text) return say(TEXT.job.noteEmpty, { bad: true });
    await change({ kind: "note", job: form.dataset.job, text });
    form.reset();
    say(TEXT.say.noted);
    return draw();
  },
  tie: async (form) => {
    const job = form.elements.job.value;
    if (!job) return form.elements.job.focus();
    await change({ kind: "link", job, talk: form.dataset.talk });
    say(TEXT.say.tied(titleOf(job)));
    return draw();
  },
};
const orSayWhyNot = (work) => Promise.resolve().then(work).catch((error) => {
  if (!error.code) console.error(error);
  sayWhyNot(error.code ?? "failed");
});

document.addEventListener("click", (event) => {
  const link = event.target.closest("a[href]");
  // In VS Code the page stands in a frame that opens no window; the extension opens the address outside.
  if (link && window.parent !== window) {
    event.preventDefault();
    window.parent.postMessage({ openJobsLink: link.href }, "*");
    return;
  }
  const from = event.target.closest("button[data-do]");
  if (from) orSayWhyNot(() => ACTS[from.dataset.do](from.dataset));
  else if (event.target === sheet) sheet.close();
});
document.addEventListener("submit", (event) => {
  event.preventDefault();
  orSayWhyNot(() => FORMS[event.target.dataset.do](event.target));
});
document.addEventListener("keydown", (event) => {
  const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
  if (!step || event.target.getAttribute("role") !== "tab") return;
  ACTS.tab({ tab: TABS[(TABS.indexOf(view.tab) + step + TABS.length) % TABS.length] });
  table.querySelector(`#tab-${view.tab}`).focus();
});
sheet.addEventListener("close", () => { view.sheet = null; draw(); });

// ── The stream ────────────────────────────────────────────────────────────────────────────────

function listen() {
  const stream = new EventSource(`/api/stream?key=${KEY}`);
  stream.onmessage = (event) => {
    take(JSON.parse(event.data));
    draw();
    // One beat for each real look.
    table.querySelector(".beat")?.getAnimations().forEach((a) => { a.cancel(); a.play(); });
  };
  stream.onerror = () => {
    lose();
    draw();
    if (stream.readyState === EventSource.CLOSED) setTimeout(listen, 3000);
  };
}
listen();
