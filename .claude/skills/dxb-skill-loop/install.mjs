// Puts the measured copy in the place of the live skill, on his yes to that very offer, and the way out of an install that
// did not end (work/jobs/20261223-skill-loop/CONTRACT-INSTALL.md). The checks of C stand here in their order; what is done
// under the claim is in install-run.mjs.
import { Refusal, localDay } from "./common.mjs";
import { fileIn } from "./folders.mjs";
import { filesToWrite, sideOf } from "./install-files.mjs";
import { claimToRestore, refuseInstalling } from "./install-guard.mjs";
import { refuseWithoutYes } from "./install-ledger.mjs";
import { LiveSkill } from "./install-live.mjs";
import { LoopFiles } from "./install-loop.mjs";
import { Run } from "./install-run.mjs";

/**
 * `install --ledger-id`. `deriveVerdict` gives the round's verdict anew from the records and refuses as `verdict --check`
 * does; `reach` is the function of the fault points. Returns what is printed. Nothing is written before C12 is passed.
 */
export function install(loop, { skills, ledger, now }, { ledgerId, deriveVerdict, reach }) {
  const loopFiles = new LoopFiles(loop), { skill } = loop.info, live = new LiveSkill(skills, skill);
  refuseInstalling(live.path);                                              // C2
  loop.refuseClosed();                                                      // C3
  live.refuseElsewhere(loop.info.live);                                     // C4
  loop.refuseNoRound();                                                     // C5
  loopFiles.refuseWithoutVerdict();                                         // C6
  const { outcome, offer } = deriveVerdict();                               // C7
  if (outcome !== "offer") {                                                // C8
    throw new Refusal("E_NO_OFFER", `the verdict of round ${loop.round}: ${outcome}`);
  }
  const old = sideOf(loop, loop.oldToken), copy = sideOf(loop, loop.copyToken);
  refuseLackingCopy(old, copy);                                             // C9
  const look = live.lookFor(old.files);                                     // C10, C11
  refuseWithoutYes(ledger, ledgerId, { skill, offer, today: localDay(now) }); // C12

  return new Run({ loop, live, old, copy, now, reach }).install(loopFiles, { ledgerId, offer }, filesToWrite(old, copy, look));
}

/** C9: `install` deletes nothing, so the live skill would keep a file that was not measured. */
function refuseLackingCopy(old, copy) {
  const lacks = Object.keys(old.files).filter((path) => !fileIn(copy.files, path));
  if (lacks.length) throw new Refusal("E_COPY_LACKS", `${lacks.join(", ")}: the live skill would keep it unmeasured`);
}

/** `install --restore`: the only way out of a standing claim (F). A closed loop is not refused. Returns what is printed. */
export function restore(loop, { skills, now }, reach) {
  const live = new LiveSkill(skills, loop.info.skill);
  live.refuseElsewhere(loop.info.live);                                     // R2
  const claim = claimToRestore(live.path, loop.folder);                     // R3, R4
  const old = sideOf(loop, loop.oldToken), copy = sideOf(loop, installedToken(loop));
  return new Run({ loop, live, old, copy, now, reach }).restore(claim);
}

/** The copy a claim is of: the last one sealed. A `round` that was under way when the claim came may have opened another since (G4). */
function installedToken(loop) {
  return loop.tokens.filter((token) => loop.isSealed(token))
    .reduce((last, token) => (loop.key.sides[token].round > loop.key.sides[last].round ? token : last));
}
