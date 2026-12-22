// The small pieces the table and the sheet share. A button says what it does in data-do; page.js holds the deeds.
import { h } from "./dom.js";
import { data, finishedAt, lastTalked, liveOf, liveTalkOf, view } from "./state.js";
import { TEXT, shortDate } from "./strings.mjs";

const act = (what, args = {}) => ({
  type: "button", "data-do": what, ...Object.fromEntries(Object.entries(args).map(([k, v]) => [`data-${k}`, v])),
});
export const button = (what, args, words, more = {}) => h("button", { ...act(what, args), ...more }, words);
/** The sign of life: turns only while a talk is really working. */
export const sign = (live) => live && h("span", { class: `sign ${live}`, "aria-hidden": "true" });

export function liveLine(job) {
  const talk = liveTalkOf(job);
  if (talk) return h("span", { class: `live ${talk.live}` }, sign(talk.live), talk.jobs.length > 1 ? TEXT.liveShared[talk.live](talk.title) : TEXT.liveJob[talk.live]);
  return h("span", { class: "when" }, job.state === "done" ? TEXT.job.finishedOn(finishedAt(job)) : TEXT.job.talkedOn(lastTalked(job)));
}

export function askButton(what, args, words, more = {}) {
  const place = JSON.stringify([what, args]);
  const asking = view.asking === place;
  return button(what, args, asking ? TEXT.say.asking : words, { ...more, "data-place": place, "aria-busy": asking && "true", class: `${more.class ?? ""}${asking ? " asking" : ""}` });
}
export const talkButton = (job, more) => (liveOf(job)
  ? askButton("open", { job: job.id }, TEXT.job.back, { "aria-label": TEXT.job.backOf(job.title), ...more })
  : askButton("open", { job: job.id }, TEXT.job.talk, { "aria-label": TEXT.job.talkOf(job.title), ...more }));

export function pickButton(job, count) {
  const picked = job.today?.date === data.today;
  const n = picked ? job.today.order : count + 1;
  return h("button", {
    ...act(picked ? "unpick" : "pick", { job: job.id }), class: "pick", "aria-pressed": String(picked),
    "aria-label": (picked ? TEXT.job.picked : TEXT.job.pick)(n, job.title), title: (picked ? TEXT.job.picked : TEXT.job.pick)(n, job.title),
  }, h("span", {}, String(n)));
}

/** A small line drawing on a field of 24. */
export function drawing(name, line) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("class", name);
  svg.setAttribute("aria-hidden", "true");
  path.setAttribute("d", line);
  svg.append(path);
  return svg;
}
export const tick = () => drawing("tick", "M5 12.5l4.5 4.5L19 7.5");

/** What he took away in this view, each with its way back. `rows`: [key, title, the deed that brings it back, its words]. */
export const takenAway = (heading, rows) => rows.length > 0 && h("section", { class: "taken-away", "data-key": "taken-away" }, h("h3", {}, heading),
  h("ul", {}, rows.map(([key, title, deed, args]) => h("li", { "data-key": key }, h("span", {}, title),
    button(deed, args, TEXT.say.undo, { class: "quiet", "aria-label": TEXT.say.undoOf(title) })))));

/** A field for what he dictates: it grows with it. Enter sends, Shift and Enter begin a new line. */
export const spokenField = (id, hint, limit) => h("textarea", { id, name: "text", rows: 1, placeholder: hint, autocomplete: "off", maxlength: limit });

export function tieForm(talk) {
  const areas = Object.keys(TEXT.areas).map((area) => [area, data.jobs.filter((j) => j.area === area && j.state !== "done" && !j.talks.includes(talk.id))]);
  return h("form", { class: "tie", "data-do": "tie", "data-talk": talk.id },
    h("select", { name: "job", "aria-label": TEXT.talk.tie }, h("option", { value: "" }, TEXT.talk.tie),
      areas.filter(([, jobs]) => jobs.length).map(([area, jobs]) => h("optgroup", { label: TEXT.areas[area] }, jobs.map((j) => h("option", { value: j.id }, j.title))))),
    h("button", { class: "plain" }, TEXT.talk.tieButton));
}

export function talkRow(talk, more = {}) {
  return h("li", { class: "talk-row", "data-key": talk.id },
    button("talk", { talk: talk.id }, [
      h("time", {}, talk.last ? shortDate(talk.last) : TEXT.talk.noTime),
      h("b", {}, talk.title), sign(talk.live), talk.live && h("span", { class: `live ${talk.live}` }, TEXT.live[talk.live]),
    ], { "aria-label": TEXT.talk.read(talk.title), "aria-current": more.current && "true" }), more.after);
}
