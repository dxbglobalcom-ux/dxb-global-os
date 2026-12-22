// The sheet: one job, or one talk, with what was last written in it.
import { h } from "./dom.js";
import { askButton, button, liveLine, sign, spokenField, talkButton, talkRow, tieForm } from "./pieces.js";
import { reading } from "./reading.js";
import { KEY, answeredLast, data, jobById, liveOf, lost, talkById, talksOf, texts, view } from "./state.js";
import { TEXT, dateAndHour, shortDate } from "./strings.mjs";

const FILE_MARKS = /^<!-- dxb-(?:talk|held) .*-->$/gm; // what a kept file says to the server, not to him

/** The reading part of a talk. What was read once is not made again until something was said. */
function talkText(talk) {
  const known = texts.get(talk.id);
  if (!known) return h("p", { class: "none" }, TEXT.talk.loading);
  if (known.failed) return h("div", { class: "none", role: "alert" }, h("p", {}, TEXT.talk.failed), button("retry", { talk: talk.id }, TEXT.talk.again, { class: "plain" }));
  const { body } = known;
  const pictureAt = (path) => `/api/talk/${talk.id}/picture?key=${KEY}&path=${encodeURIComponent(path)}`;
  const same = JSON.stringify([talk.id, known.mark, view.whole]);
  if ([...document.querySelectorAll("[data-same]")].some((e) => e.dataset.same === same)) return h("div", { class: "text", "data-same": same });
  const inside = (words) => h("div", { class: "reading" }, reading(words, pictureAt));
  const heading = (words, at) => h("h3", {}, words, " ", h("time", {}, dateAndHour(at)));
  if (body.markdown !== undefined) return h("div", { class: "text", "data-same": same }, h("p", { class: "small" }, TEXT.talk.archived), inside(body.markdown.replace(FILE_MARKS, "")));

  const entry = (e) => {
    const name = TEXT.file[e.part === "note" ? "engineerWorking" : e.who];
    if (e.who === "opening") return h("details", { class: "entry" }, h("summary", {}, name, " ", h("time", {}, dateAndHour(e.at))), inside(e.text));
    return h("article", { class: `entry ${e.part ?? e.who}` }, h("h5", {}, name, " ", h("time", {}, dateAndHour(e.at))), inside(e.text));
  };
  return h("div", { class: "text", "data-same": same },
    body.lastAnswer ? [heading(TEXT.file.lastAnswer, body.lastAnswer.at), inside(body.lastAnswer.text)] : h("p", { class: "none" }, body.entries?.length ? TEXT.talk.noAnswer : TEXT.talk.empty),
    view.whole && h("div", { class: "whole" }, h("h3", {}, TEXT.file.talk), body.entries.map(entry)));
}

/** Whose words stand below, for a job: its talks are several, and one talk may belong to several jobs. */
function whichTalk(talk, job) {
  const others = talk.jobs.filter((id) => id !== job.id).map(jobById).filter(Boolean);
  return h("div", { class: "which" },
    h("p", {}, h("span", { class: "small" }, TEXT.talk.from, ", ", h("time", {}, talk.last ? dateAndHour(talk.last) : TEXT.talk.noTime)), h("b", {}, talk.title)),
    others.length > 0 && h("p", { class: "small" }, TEXT.talk.alsoOf, " ", others.map((j, i) => [i > 0 && ", ", button("job", { job: j.id }, j.title, { class: "link" })])));
}

function talkPart(talk, job = null) {
  return h("div", { class: "talk", "data-key": `talk-${talk.id}` },
    job && whichTalk(talk, job),
    talk.hisLast && h("p", { class: "his-word" }, h("span", {}, `${TEXT.talk.hisLast}, ${shortDate(talk.hisLast.at)}`), talk.hisLast.text),
    talkText(talk),
    h("div", { class: "acts" },
      texts.get(talk.id)?.body?.entries && button("whole", {}, view.whole ? TEXT.talk.lastOnly : TEXT.talk.whole, { class: "plain", "aria-expanded": String(view.whole) }),
      talk.file && askButton("show", { talk: talk.id }, TEXT.talk.openFile, { class: "plain" })));
}

function jobSheet(job) {
  const done = job.state === "done";
  const talks = talksOf(job);
  const shown = shownTalk();
  const picked = job.today?.date === data.today;
  const notes = job.log.filter((e) => e.change === "note").toReversed();
  return [
    h("div", { class: "sheet-head" },
      h("p", { class: "small" }, `${TEXT.areas[job.area]} · ${TEXT.job.started(job.started)}`), closeButton(),
      h("h2", { id: "sheet-title", tabindex: -1 }, job.title),
      liveLine(job),
      h("div", { class: "acts" }, done ? button("reopen", { job: job.id }, TEXT.job.reopen, { class: "strong" }) : [
        talkButton(job, { class: "strong" }),
        liveOf(job) && askButton("fresh", { job: job.id }, TEXT.job.fresh, { class: "plain" }),
        button(picked ? "unpick" : "pick", { job: job.id }, picked ? TEXT.job.unpickButton : TEXT.job.pickButton, { class: "plain" }),
        button("finish", { job: job.id }, TEXT.job.done, { class: "plain", "aria-label": TEXT.job.doneOf(job.title) }),
        button("drop", { job: job.id }, TEXT.job.drop, { class: "quiet", "aria-label": TEXT.job.dropOf(job.title) }),
      ])),
    job.what && h("p", { class: "what" }, job.what),
    h("div", { class: "two" },
      h("section", {}, h("h3", {}, TEXT.job.left), h("p", {}, job.left || TEXT.job.noLeft)),
      h("section", { class: "next" }, h("h3", {}, TEXT.job.next), h("p", {}, job.next || TEXT.job.noNext))),
    h("form", { class: "add note", "data-do": "note", "data-job": job.id, "data-key": `note-${job.id}` },
      h("label", { for: "note-text", class: "unseen" }, TEXT.job.note),
      spokenField("note-text", TEXT.job.noteHint, 1000), h("button", { class: "plain" }, TEXT.job.noteButton)),
    notes.length > 0 && h("ul", { class: "notes" }, notes.map((n) => h("li", {}, h("time", {}, shortDate(n.at)), h("span", {}, n.text)))),
    h("section", { class: "talks" }, h("h3", {}, TEXT.job.talks),
      talks.length ? h("ul", { class: "talk-list" }, talks.map((t) => talkRow(t, {
        current: t === shown, after: button("untie", { job: job.id, talk: t.id }, TEXT.job.untie, { class: "quiet", "aria-label": TEXT.job.untieOf(t.title) }),
      }))) : h("p", { class: "none" }, TEXT.job.noTalks),
      shown && talkPart(shown, job)),
    job.sources.length > 0 && h("section", {}, h("h3", {}, TEXT.job.sources),
      h("ul", { class: "sources" }, job.sources.map((path, i) => h("li", {}, askButton("show", { job: job.id, source: i }, path, { class: "link" }))))),
    h("details", { class: "history", "data-key": `history-${job.id}` }, h("summary", {}, TEXT.job.history), h("ol", {}, job.log.toReversed().map((e) => {
      const who = e.who === "ceo" ? "ceo" : "session";
      return h("li", {}, h("time", {}, dateAndHour(e.at)), h("span", {}, `${TEXT.who[who]} ${TEXT.log[who][e.change] ?? TEXT.log.other}`));
    }))),
  ];
}

function talkSheet(talk) {
  const jobs = talk.jobs.map(jobById).filter(Boolean);
  return [
    h("div", { class: "sheet-head" },
      h("p", { class: "small" }, talk.began ? `${TEXT.talk.began(talk.began)} · ${TEXT.talk.last(talk.last)}` : ""), closeButton(),
      h("h2", { id: "sheet-title", tabindex: -1 }, talk.title),
      talk.live && h("span", { class: `live ${talk.live}` }, sign(talk.live), TEXT.live[talk.live]),
      h("div", { class: "acts" }, talk.live && askButton("front", { talk: talk.id }, TEXT.loose.front, { class: "strong" }), tieForm(talk))),
    h("section", {}, h("h3", {}, TEXT.talk.ofJobs), jobs.length
      ? h("ul", { class: "sources" }, jobs.map((j) => h("li", {}, button("job", { job: j.id }, j.title, { class: "link" })))) : h("p", { class: "none" }, TEXT.talk.noJob)),
    talkPart(talk),
  ];
}

const closeButton = () => button("close", {}, "×", { class: "close", "aria-label": TEXT.job.close, title: TEXT.job.close });

/** The talk whose text the sheet shows: the one he chose, else the one answered last. */
export function shownTalk() {
  const { job, talk } = view.sheet;
  if (talk) return talkById(talk);
  const talks = talksOf(jobById(job));
  return talks.find((t) => t.id === view.talk) ?? answeredLast(talks);
}

/** What the sheet holds now, or null when there is nothing to show. */
export function sheetTree() {
  const job = view.sheet?.job && jobById(view.sheet.job);
  const talk = view.sheet?.talk && talkById(view.sheet.talk);
  if (!job && !talk) return null;
  return h("div", { class: "sheet-body", "data-key": JSON.stringify(view.sheet) },
    lost && h("p", { class: "notice bad", role: "alert" }, TEXT.lost(data.lookedAt)), job ? jobSheet(job) : talkSheet(talk));
}
