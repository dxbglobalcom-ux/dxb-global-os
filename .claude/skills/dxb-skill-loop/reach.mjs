// What an agent's calls reached: the live skill, its own side's page, the loop outside a judge's folder (contract §5.3).
import { relative } from "node:path";
import { withDescendants } from "./agents.mjs";
import { count, namesPath } from "./common.mjs";

const callsOf = (agent) => withDescendants(agent).flatMap((a) => a.calls);

/** Every string in a call's input, at any depth. */
function stringsIn(value) {
  if (typeof value === "string") return [value];
  return value && typeof value === "object" ? Object.values(value).flatMap(stringsIn) : [];
}

/** Whether a call names one of these paths; a space in it may be escaped as a shell needs it. */
const names = (call, paths) => stringsIn(call.input).map((text) => text.replace(/\\(?= )/g, ""))
  .some((text) => paths.some((path) => namesPath(text, path)));

/** The two ways a call can name the live folder: whole, and from the repository when it stands in it. */
function liveForms(live, repo) {
  const inside = relative(repo, live);
  return inside.startsWith("..") ? [live] : [live, inside];
}

/** How often an agent reached the live skill, and whether it used it in place of its own side's. */
export function reachOf(agent, token, { loop, repo }) {
  const { skill, live } = loop.info, own = loop.key.sides[token].files, old = loop.key.sides[loop.oldToken].files;
  const forms = liveForms(live, repo);
  const replaced = Object.keys(old).filter((path) => own[path]?.sha256 !== old[path].sha256)
    .flatMap((path) => forms.map((form) => `${form}/${path}`));
  const calls = callsOf(agent).map((call) => {
    const loads = call.name === "Skill" && call.input.skill === skill;
    return { touches: loads || names(call, forms), replaces: loads || names(call, replaced) };
  });
  return { touchedLive: calls.filter((c) => c.touches).length, usedLive: calls.some((c) => c.replaces) };
}

/** Whether a run opened the skill it is counted for. */
export const openedSkill = (agent, sideFolder) => callsOf(agent).some((call) => names(call, [`${sideFolder}/SKILL.md`]));

// A judge's paths, as a shell or a tool would resolve them. An end is what closes a path.

const END = "[\\s;|&<>(),`]", BEFORE_END = `(?=/|${END}|$)`, FIRST_END = new RegExp(`${END}|$`);
const CURRENT = new RegExp(`/\\.${BEFORE_END}`, "g");
const CLIMB = new RegExp(`/(?!\\.\\.${BEFORE_END})[^/\\s;|&<>(),\`]+/\\.\\.${BEFORE_END}`, "g");
const LONE_DOTS = /(?<![\p{L}\p{N}._-])\.\.(?![\p{L}\p{N}._-])/u;

function resolved(text) {
  const next = text.replace(/\/{2,}/g, "/").replace(CURRENT, "").replace(CLIMB, "");
  return next === text ? text : resolved(next);
}

/** Whether a judge named anything of the loop's folder outside its own, `/judges/<round>/<judge>` below it. */
export function lookedAround(agent, own, folder) {
  const leavesOwn = (rest) => {
    const path = rest.slice(0, rest.search(FIRST_END));
    return !(path === own || path.startsWith(`${own}/`)) || /[{$]|\/\./.test(path);
  };
  return callsOf(agent).flatMap((call) => stringsIn(call.input)).some((written) => {
    const plain = written.replace(/[\\"']/g, ""), text = resolved(plain);
    return count(text, folder) < count(plain, folder) || text.split(folder).slice(1).some(leavesOwn) ||
      (text.includes(folder) && LONE_DOTS.test(text));
  });
}
