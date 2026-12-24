// His yes (CONTRACT-INSTALL.md, D): an entry of its own in the approvals ledger that names the offer by its id.
import { Refusal, isObject, objectIn, readText } from "./common.mjs";
import { kindAt } from "./folders.mjs";

/** The ledger's text, or null when it cannot be read as a file. */
function textOfLedger(file) {
  try {
    return kindAt(file) === "file" ? readText(file) : null;
  } catch {
    return null;
  }
}

/** Whether a value is a day of the calendar as `YYYY-MM-DD`: `2026-02-30` is none, whatever `Date` makes of it. */
function isDay(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const at = Date.parse(value);
  return !Number.isNaN(at) && new Date(at).toISOString().startsWith(value);
}

/** Refuses with the first cause of D that applies. `today` is the clock's local day, `YYYY-MM-DD`. */
export function refuseWithoutYes(file, id, { skill, offer, today }) {
  const refuse = (cause) => { throw new Refusal("E_LEDGER", `${id}: ${cause}`); };
  const isYesTo = (entry) => isObject(entry) && Object.hasOwn(entry, "installs") && entry.installs === `${skill} ${offer}`;

  // D1, the file and the entry.
  const ledger = objectIn(textOfLedger(file));
  if (!ledger) refuse(`the ledger ${file} is not a file that holds a JSON object`);
  if (id.startsWith("_") || !Object.hasOwn(ledger, id) || !isObject(ledger[id])) refuse("no such entry in the ledger");
  // D2, the offer.
  const { verbatim, date } = ledger[id];
  if (!isYesTo(ledger[id])) {
    refuse(`its field "installs" is not "${skill} ${offer}"; it takes a yes to this offer, in an entry of its own`);
  }
  // D3, his words.
  if (typeof verbatim !== "string" || !verbatim.trim()) refuse(`his words are missing from its field "verbatim"`);
  // D4, the day.
  if (!isDay(date) || date > today) refuse(`its field "date" must be a day as YYYY-MM-DD, ${today} at the latest`);
  // D5, one yes.
  const carriers = Object.keys(ledger).filter((key) => isYesTo(ledger[key]));
  if (carriers.length > 1) refuse(`${carriers.join(", ")} all carry the yes to ${skill} ${offer}; one of them was not written for it`);
}
