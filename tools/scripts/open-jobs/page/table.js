// The table: his state in one sentence, today's jobs, the open talks tied to nothing, and the lists.
import { desktopList } from "./desktop.js";
import { h } from "./dom.js";
import { askButton, button, liveLine, pickButton, sign, spokenField, takenAway, talkButton, talkRow, tick, tieForm } from "./pieces.js";
import { data, finishedAt, isDark, jobsUnknown, liveOf, lost, picksLeft, picksToday, tabOf, tabsNow, view } from "./state.js";
import { TEXT, dateAndDay } from "./strings.mjs";

function greeting() {
  const count = (test) => data.jobs.filter(test).length;
  const toLookAt = count((j) => j.state === "waits_for_his_eye");
  const waiting = count((j) => tabOf(j) === "his") - toLookAt;
  const working = data.talks.filter((t) => t.live === "working").length;
  const sentence = ([bold, rest], tab) => [button("tab", { tab }, bold, { class: "count" }), rest, " "];
  return h("header", { class: "head" },
    h("div", { class: "head-line" },
      h("p", { class: "hello" }, `${TEXT.greeting(new Date().getHours())}, ${TEXT.ceo}.`),
      h("p", { class: "clock" }, h("span", {}, dateAndDay(data.today)),
        h("span", { class: `look ${lost ? "lost" : ""}` }, h("i", { class: "beat", "aria-hidden": "true" }), TEXT.lastLook(data.lookedAt)),
        button("theme", {}, isDark() ? TEXT.light : TEXT.dark, { class: "quiet" }))),
    h("h1", {},
      !jobsUnknown() && (waiting || !toLookAt) ? sentence(TEXT.waiting(waiting), "his") : null,
      toLookAt ? sentence(TEXT.toLookAt(toLookAt), "his") : null,
      !lost && sentence(working ? TEXT.working(working) : TEXT.nobodyWorks, "talks")),
    lost && h("p", { class: "notice bad", role: "alert" }, TEXT.lost(data.lookedAt)),
    !data.record.ok && h("div", { class: "notice bad", role: "alert" }, h("p", {}, jobsUnknown() ? TEXT.brokenUnknown : TEXT.brokenRecord),
      h("p", { class: "small" }, TEXT.brokenDetail, " ", h("code", { lang: "en" }, data.record.detail))),
    data.reading.done < data.reading.total && h("p", { class: "notice" }, TEXT.reading(data.reading.done, data.reading.total)));
}

function station(job, current) {
  const done = job.state === "done";
  const live = liveOf(job);
  return h("li", { class: `station ${done ? "done" : ""} ${job === current ? "current" : ""}`, "data-key": job.id },
    h("span", { class: `number ${live ?? ""}`, "data-number": job.id }, sign(live), h("b", {}, done ? tick() : String(job.today.order))),
    h("div", { class: "station-body" },
      button("job", { job: job.id }, job.title, { class: "title" }),
      liveLine(job),
      done ? h("div", { class: "acts" }, button("reopen", { job: job.id }, TEXT.job.reopen, { class: "plain" }))
        : h("div", { class: "acts" },
          talkButton(job, { class: job === current ? "strong" : "plain" }),
          button("finish", { job: job.id }, TEXT.job.done, { class: "plain", "aria-label": TEXT.job.doneOf(job.title) }),
          job.today.order > 1 && button("earlier", { job: job.id }, TEXT.today.earlier, { class: "quiet", "aria-label": TEXT.today.earlierOf(job.title) }),
          button("unpick", { job: job.id }, TEXT.job.unpickButton, { class: "quiet", "aria-label": TEXT.today.removeOf(job.title) }))));
}

function today() {
  const picks = picksToday();
  const left = picksLeft();
  const current = picks.find((j) => j.state !== "done");
  return h("section", { class: "today", "aria-labelledby": "today-title" },
    h("h2", { id: "today-title" }, TEXT.today.title),
    left.length > 0 && h("div", { class: "left-over" }, h("p", {}, TEXT.today.left),
      h("ul", {}, left.map((j) => h("li", { "data-key": j.id }, button("pick", { job: j.id }, [h("b", {}, "+"), j.title], { "aria-label": TEXT.today.take(j.title), class: "chip" })))),
      h("div", { class: "acts" }, button("take-all", {}, TEXT.today.takeAll, { class: "strong" }), button("drop-all", {}, TEXT.today.dropAll, { class: "quiet" }))),
    picks.length > 0 && h("ol", { class: "route" }, picks.map((job) => station(job, current))),
    picks.length > 0 && !current && h("p", { class: "all-done" }, TEXT.today.allDone),
    !picks.length && !left.length && h("div", { class: "no-route" }, h("p", {}, TEXT.today.empty),
      h("p", { class: "small" }, data.jobs.some((j) => j.state !== "done") ? TEXT.today.emptyHow : TEXT.today.emptyNoJobs)));
}

function addLine() {
  return h("form", { class: "add", "data-do": "add" },
    h("label", { for: "add-text", class: "unseen" }, TEXT.add.label),
    spokenField("add-text", TEXT.add.hint, 4000),
    h("label", { class: "check" }, h("input", { type: "checkbox", name: "today" }), TEXT.add.today),
    h("button", { class: "plain" }, TEXT.add.button));
}

function looseTalks() {
  const loose = data.talks.filter((t) => t.live && !t.jobs.length);
  return loose.length > 0 && h("section", { class: "loose", "aria-labelledby": "loose-title" },
    h("h2", { id: "loose-title" }, TEXT.loose.title),
    h("ul", {}, loose.map((talk) => h("li", { "data-key": talk.id },
      h("div", {}, h("b", {}, talk.title), h("span", { class: `live ${talk.live}` }, sign(talk.live), TEXT.live[talk.live])),
      h("div", { class: "acts" },
        button("talk", { talk: talk.id }, TEXT.loose.read, { class: "plain", "aria-label": TEXT.talk.read(talk.title) }),
        askButton("front", { talk: talk.id }, TEXT.loose.front, { class: "plain" }),
        tieForm(talk))))));
}

function tabs() {
  const count = (tab) => (tab === "talks" ? data.talks.length : tab === "desktop" ? data.desktop.items.length : data.jobs.filter((j) => tabOf(j) === tab).length);
  return h("div", { class: "tabs", role: "tablist", "aria-label": TEXT.tabsLabel }, tabsNow().map((tab) => button("tab", { tab }, [TEXT.tabs[tab], h("span", {}, String(count(tab)))],
    { role: "tab", id: `tab-${tab}`, "aria-selected": String(view.tab === tab), "aria-controls": "list", tabindex: view.tab === tab ? 0 : -1 })));
}

function row(job, count) {
  const done = job.state === "done";
  return h("li", { class: `row ${done ? "done" : ""} ${view.born === job.id ? "born" : ""}`, "data-key": job.id },
    done ? h("span", { class: "pick is-done" }, tick()) : pickButton(job, count),
    h("div", { class: "row-body" },
      h("h4", {}, button("job", { job: job.id }, job.title, { class: "title" })),
      h("p", {}, done ? job.what : job.next || job.left || job.what),
      liveLine(job)));
}

function jobList(tab) {
  const jobs = data.jobs.filter((j) => tabOf(j) === tab);
  if (!jobs.length) return h("p", { class: "none" }, TEXT.emptyTab[tab]);
  const count = picksToday().length;
  const group = (key, name, list) => list.length > 0 && h("section", { class: `area ${key}`, "data-key": key }, h("h3", {}, name), h("ul", {}, list.map((j) => row(j, count))));
  if (tab === "done") return group("done", TEXT.tabs.done, jobs.toSorted((a, b) => new Date(finishedAt(b)) - new Date(finishedAt(a))));
  const forHisEye = jobs.filter((j) => j.state === "waits_for_his_eye");
  return [group("eye", TEXT.forHisEye, forHisEye),
    ...Object.entries(TEXT.areas).map(([area, name]) => group(area, name, jobs.filter((j) => j.area === area && !forHisEye.includes(j))))];
}

const talkList = () => (data.talks.length ? h("ul", { class: "talk-list" }, data.talks.map((t) => talkRow(t))) : h("p", { class: "none" }, TEXT.emptyTab.talks));

const dropped = () => takenAway(TEXT.dropped, data.dropped.map(({ id, title }) => [id, title, "bring-back", { job: id }]));
const LISTS = { talks: talkList, desktop: desktopList };

/** The whole table, as a list of elements. */
export function tableTree() {
  if (view.tab === "desktop" && !data.desktop) view.tab = "his";
  if (jobsUnknown()) {
    return [greeting(), h("section", { class: "jobs" }, h("h2", {}, TEXT.tabs.talks), h("div", { id: "list" }, talkList())),
      data.desktop && h("section", { class: "jobs" }, h("h2", {}, TEXT.tabs.desktop), desktopList())].filter(Boolean);
  }
  return [greeting(), today(), looseTalks() || h("section", { class: "loose", hidden: true }),
    h("section", { class: "jobs", "aria-label": TEXT.tabsLabel }, h("div", { class: "bar" }, tabs(), addLine()),
      h("div", { id: "list", role: "tabpanel", "aria-labelledby": `tab-${view.tab}`, "data-key": view.tab }, LISTS[view.tab]?.() ?? [jobList(view.tab), dropped()]))];
}
