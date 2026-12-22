// The small pieces the table and the sheet share. A button says what it does in data-do; page.js holds the deeds.
import { h } from "./dom.js";
import { data, finishedAt, lastTalked, liveOf, view } from "./state.js";
import { TEXT, shortDate } from "./strings.mjs";

const act = (what, args = {}) => ({
  type: "button", "data-do": what, ...Object.fromEntries(Object.entries(args).map(([k, v]) => [`data-${k}`, v])),
});
export const button = (what, args, words, more = {}) => h("button", { ...act(what, args), ...more }, words);
/** The sign of life: turns only while a talk is really working. */
export const sign = (live) => live && h("span", { class: `sign ${live}`, "aria-hidden": "true" });

export function liveLine(job) {
  const live = liveOf(job);
  if (live) return h("span", { class: `live ${live}` }, sign(live), TEXT.liveJob[live]);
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

export function tick() {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("class", "tick");
  path.setAttribute("d", "M5 12.5l4.5 4.5L19 7.5");
  svg.append(path);
  return svg;
}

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
