// What the server's stream last said, what he is looking at, and what follows from the two.
import { TEXT } from "./strings.mjs";

export const KEY = document.querySelector("meta[name=open-jobs-key]").content;

export let data = null; // the server's last state
export let lost = false; // nothing is heard from the server; what stands is from the last look
export function take(state) {
  if (lost) texts.clear();
  data = state;
  lost = false;
}
/** What was live then is not known to be live now. */
export function lose() {
  lost = true;
  if (data) data = { ...data, talks: data.talks.map((t) => ({ ...t, live: null })) };
}
/** The lists he can choose from; his Desktop only where the server sees one. */
export const tabsNow = () => Object.keys(TEXT.tabs).filter((tab) => tab !== "desktop" || data.desktop);

export const view = {
  tab: "his",
  sheet: null, // { job } or { talk }: what the sheet shows
  talk: null, // the talk being read in a job's sheet; null: the one answered last
  whole: false,
  asking: null, // the place of the button VS Code is being asked for
  word: null, // { text, bad, undo }
  born: null, // the job just added, to be shown
};
export const texts = new Map(); // talk id → { mark, body }, or { mark, failed: true }: talks already asked for

export const jobById = (id) => data.jobs.find((j) => j.id === id);
export const talkById = (id) => data.talks.find((t) => t.id === id);
export const talksOf = (job) => data.talks.filter((t) => job.talks.includes(t.id));
const LIVELY = ["working", "waiting", "open"];
/** The liveliest open talk of a job, or null; a finished job has rest. */
export const liveTalkOf = (job) => (job.state === "done" ? null
  : LIVELY.map((status) => talksOf(job).find((t) => t.live === status)).find(Boolean) ?? null);
export const liveOf = (job) => liveTalkOf(job)?.live ?? null;
/** The record cannot be read and no good reading of it is known: nothing may be said about the jobs. */
export const jobsUnknown = () => !data.record.ok && !data.jobs.length;
export const tabOf = (job) => {
  if (job.state === "done") return "done";
  return job.state === "waits_for_his_eye" ? "his" : { his: "his", ours: "ours", later: "later" }[job.turn];
};
export const picksToday = () => data.jobs.filter((j) => j.today?.date === data.today).sort((a, b) => a.today.order - b.today.order);
export const picksLeft = () => data.jobs.filter((j) => j.today && j.today.date < data.today && j.state !== "done").sort((a, b) => a.today.order - b.today.order);
export const finishedAt = (job) => job.log.findLast((e) => e.change === "finished")?.at ?? job.last_talked;
export const lastTalked = (job) => [job.last_talked, ...talksOf(job).map((t) => t.last).filter(Boolean)]
  .sort((a, b) => new Date(a) - new Date(b)).at(-1);
export const answeredLast = (talks) => talks.filter((t) => t.answered).sort((a, b) => b.answered.localeCompare(a.answered))[0] ?? talks[0] ?? null;

const THEME = "open-jobs-theme";
export const isDark = () => (document.documentElement.dataset.theme ?? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light")) === "dark";
export function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  localStorage.setItem(THEME, theme);
}
if (localStorage.getItem(THEME)) setTheme(localStorage.getItem(THEME));
