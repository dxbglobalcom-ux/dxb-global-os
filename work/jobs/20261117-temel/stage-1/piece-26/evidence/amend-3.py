"""Piece 26's contract after its three audits (2026-12-17): each sentence replaced stands once."""
import pathlib
p = pathlib.Path(__file__).resolve().parents[1] / "SPEC.md"
s = p.read_text()
def r(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a)
    s = s.replace(a, b)
# 4: which of them looks like a secret
r("`artifact.looks_secret`, over the name, the line and the paths;",
  "`artifact.looks_secret`, over the name, the line and the paths; it says which: the name, the line, or the first file by its place in the list, and never the value, for a dated picture's name may look like a card's number and the worker must know what to rename;")
# 11: the end of a gate's run
r("It is not met, and this run put a question, or the part has a need that is not done: the part goes back, `waiting` where a need is open, else `ready`; no attempt is counted, and the run stands as `done`. Neither: `part.not_asked`, and nothing is written: else a worker who asks nobody would be taken again for ever.",
  "It is not met, and this run put a question, or opened a part this gate needs (the event `part.opened` names the run; that part may be done already), or the part has a need that is not done: the part goes back, `waiting` where a need is open, else `ready`; no attempt is counted, and the run stands as `done`. Neither: `part.not_asked`, and nothing is written: else a worker who asks nobody would be taken again for ever.\n"
  "      **The run that put the question is done with asking it.** Where the yes came before that run ended and is not yet handed on (below), its end sends the gate back `ready`, as a no in the same moment does; any other run is refused. And where it is lost or breaks, no attempt is counted: else a gate at its cap would be blocked with his answer in it.\n"
  "      **No gate fails**: `failed` from `working` is `part.gate_cannot_fail`, as a screening's is, and nothing is written: else he would choose, the job would go on, and nobody would ever take his answer up.")
r("after the gate is done, `fn_desk_write` refuses a spec for a waiting or ready `work` part that needs a met gate when that version is not among its inputs,",
  "after the gate is done, `fn_desk_write` refuses a spec for a `work` part that needs a met gate, whatever that part's status (one at work or done takes no spec at all; one that failed or is blocked would come back with it), when that version is not among its inputs,")
# 14: an older word, and the alert
r("It writes the row, the event `approval.answered` (`ask`, `approved`), by the contact's principal,",
  "After the four, `approval.overtaken`: an answer of this job about this very version stands that says the other thing and was said at the same moment or later. So a yes that arrives late does not undo a newer no, nor a late no a newer yes: the client's newest word speaks.\n"
  "    It writes the row, the event `approval.answered` (`ask`, `approved`; with `lacking` and an alert where a need holds the job, as in decision 12), by the contact's principal,")
# 18: one root for one handle
r("`objects/` and `incoming/` are made in it or found there, and are judged in the same way each time.",
  "`objects/` and `incoming/` are made in it or found there, and are judged in the same way each time. The store is that very folder: where another stands under the path later, every call is `store.bad_root`, for a version taken into one would be sought in the other.")
# 5: the cases
r("Two gates of one kind, one after the other, each by its own question.",
  "Two gates of one kind, one after the other, each by its own question. **His yes while the asking run is still open**: its end sends the gate back, no attempt counted; a later run that does not hand it on: refused. The asking run lost, and broken, at a cap of 1, before the answer and after it: the gate `ready`, the next one takes the answer. New work opened before the gate and done before the gate's own run ends: back, not refused. A gate's run ended `failed`: refused, nothing written. The merge failed, and blocked, after the gate is done: a spec without the version refused in each, one with it taken.")
r("A no: the job goes on, and the next version needs its own.",
  "A no: the job goes on, and the next version needs its own. The same version asked about again: a yes said before the standing no, at its very instant, after it; a no said before a standing yes. A tool lacking when the client answers: one alert, also after the same message again.")
r("A folder that is a link; `root` a link, open to others, relative, absent.",
  "A folder that is a link; `root` a link, open to others, relative, absent; `root` moved away and another good folder under its path, before a `take` and before a `layOut`.")
r("Scenes in which a thing's `version` and its `number` differ.",
  "Scenes in which a thing's `version` and its `number` differ. A path that looks like a secret at the third place of five: the refusal says the third and not the path.")
# 6: limits
r("- **Names of files are plain Latin letters**;",
  "- **A gate's losses add up over its rounds**, those of a run that had asked apart: at its cap it is blocked with its alert, as any part.\n"
  "- **An empty folder that appears at `into` in the very moment a version is laid out is replaced by it**: only our own account can make one there, and nothing is lost.\n"
  "- **Names of files are plain Latin letters**;")
# 7: handed on
r("| 27 | the release's record,", "| 27 | in force is not approved: a gate's own run may hand in a newer version after the yes; the release's record,")
r("a changed mind is a later message |", "a changed mind is a later message, and a question holds one answer: how a \"wait, no\" before the gate ends is taken; one message that answers two questions, for a message's key answers one |")
r("and of every new part, while a gate is open, whether it stands before it or after it |",
  "and of every new part, while a gate is open, whether it stands before it or after it; a part opened behind a gate that is done is `ready` at once: its opening and its spec are one transaction, so that nobody takes it without the version he picked |")
r("a broom for `incoming/` and for files no version names;", "a broom for `incoming/`, for files no version names and for the half-written folder a killed `layOut` leaves beside `into`;")
s = s.rstrip("\n") + """

## 10. The code's three audits, and what was taken (2026-12-17)

Over `bb9f0002`, blind and at once: Fable 5.2 at high (7 minutes: one A, four B), Opus 5.5 at xhigh (13 minutes: four B), GPT-6.2 Sol at xhigh (8 minutes: two A, four B). The code had passed its 328 cases at its first run on the bench, and the store its 138.

**Taken**, each on its own case: the picked version could be dropped from a merge that failed or is blocked (all three); a gate could end `failed` and swallow his answer (Opus); a gate lost at its cap was blocked with the answer in it (Sol); a yes before the asking run's end cost the worker an attempt (Fable); new work done before the gate's run ended was taken for nothing (Fable); an older yes undid a newer no (Fable, Opus); a client's answer with a tool lacking raised no alert (all three); a refused name was not said (Opus); a store's handle could come to another folder (Sol).
**Not taken.** A part opened behind a gate already done is `ready` before it has a spec (Sol, A; the two others gave it to 39): the one door that opens parts for a worker is 39's, and a `ready` part without any instruction is its subject whole; §7 says it. An empty folder at `into` (Sol, B; Opus, a note): §6. The offer closed by the schema (Sol, B4): it names no fault, its one writer and the reading of the files stand.
Three sentences were cleared before the audits, after the code's first run: `chosen` is a choice gate's; a met gate with an open need waits; the two waits begin from `working` alone.
"""
p.write_text(s)
