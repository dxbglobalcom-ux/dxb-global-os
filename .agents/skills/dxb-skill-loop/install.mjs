// Puts the measured copy over the live skill, on his registered yes (contract §5.10).
import { existsSync } from "node:fs";
import { join } from "node:path";
import { Refusal, localDay, readJson, textOf } from "./common.mjs";
import { refuseLostMarks } from "./marks.mjs";
import { copyOver, differences, filesOf } from "./workspace.mjs";

function verdictOf(loop) {
  const file = loop.roundPath("verdict.json");
  return existsSync(file) ? readJson(file) : {};
}

const textsIn = (value) => (typeof value === "string" ? [value]
  : value && typeof value === "object" ? Object.values(value).flatMap(textsIn) : []);

/** His yes must be an entry of the ledger, speak of this skill, and not be older than the verdict it answers. */
function refuseWithoutYes(ledgerFile, id, skill, verdictDay) {
  const refuse = (cause) => { throw new Refusal("E_LEDGER", `${id}: ${cause}`); };
  let ledger;
  try {
    ledger = readJson(ledgerFile);
  } catch (error) {
    refuse(`the ledger ${ledgerFile} cannot be read (${error.message})`);
  }
  const isObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
  if (!isObject(ledger)) refuse(`the ledger ${ledgerFile} is not an object`);
  if (id.startsWith("_") || !Object.hasOwn(ledger, id) || !isObject(ledger[id])) refuse("no such entry in the ledger");
  if (!textsIn(ledger[id]).some((text) => text.includes(skill))) refuse(`nothing in the entry names the skill ${skill}`);
  const { date } = ledger[id];
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date < verdictDay) refuse(`its date must be ${verdictDay} or later, as YYYY-MM-DD`);
}

/** Returns what is printed. */
export function install(loop, { ledger, now }, id) {
  loop.refuseNoRound();
  const verdict = verdictOf(loop), { skill, live } = loop.info;
  if (verdict.outcome !== "offer") throw new Refusal("E_NO_OFFER", `the verdict of round ${loop.round}: ${verdict.outcome ?? "none"}`);
  loop.refuseChangedSides([loop.copyToken]);
  refuseLostMarks(loop);
  const changed = differences(loop.key.sides[loop.oldToken].files, filesOf(live));
  if (changed.length) throw new Refusal("E_LIVE_CHANGED", `since the snapshot: ${changed.join(", ")}`);
  refuseWithoutYes(ledger, id, skill, localDay(new Date(verdict.at)));

  const copy = loop.sideFolder(loop.copyToken), wanted = filesOf(copy);
  const written = copyOver(copy, live);
  const left = Object.keys(filesOf(live)).filter((path) => !wanted[path]);
  loop.close(now, { why: "installed", ledgerId: id });
  return textOf([...written.map((path) => `WROTE ${join(live, path)}`), ...left.map((path) => `LEFT ${join(live, path)}`), "INSTALLED"]);
}
