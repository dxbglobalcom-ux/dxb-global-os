"""What two readers of the tests showed the contract left open; each old text must stand exactly once."""
import pathlib
f = pathlib.Path(__file__).resolve().parent.parent / "SPEC.md"; t = f.read_text()
def one(o, n):
    global t
    assert t.count(o) == 1, (t.count(o), o[:80]); t = t.replace(o, n)
one("the locks: the source's row, the question's, the job's. The same source", "the locks, each `for no key update`: the source's row, the question's, the job's. The same source")
one("are in force, the contact is not erased, the party", "are in force, the contact is not erased now, the party")
one("3. `approval.other_deal`: the deal named is the one the job was born on;", "3. `approval.other_deal`: the deal named is the one the job was born on; a job without a birth's deal has none;")
one("`rulings` for a screen's, `picked`", "`rulings` for a screen's (`at` is when the door wrote the answer, a client's too), `picked`")
one("onto a new unique of `os.job_births` |", "onto a new unique of `os.job_births`, in that order |")
one("onto a new unique of `os.runs` and", "onto a new unique `(id, job_id)` of `os.runs`, and")
one("`place` from 1 to 10, unique with the ask;", "`place` from 1 to 10, unique `(ask_id, place)`;")
one("a second design may stand beside it, for his words may ask for it.", "a second design may stand beside it, for his words may ask for it. **And it stays there**: after the gate is done, `fn_desk_write` refuses a spec for a waiting or ready `work` part that needs a met gate when that version is not among its inputs, `desk.answer_left_out`, judged after `desk.not_in_force`. While the gate works, a spec may still be without it: the gate's end asks.")
one("- **A second asker", "- **A second asker") if "- **A second asker" in t else None
one("is refused, and its run can end only as broken: a type puts its gates one after another (30).",
    "is refused, and so is one that meets a ruling's wait; its run can end only as broken: a type puts its gates one after another (30).\n- **Only a part that names the gate waits for it.** One the owner opens later without it may begin before the answer: the part door of 39 makes the owner say of each new part whether it comes before the gate or after it.")
one("a new part opened before the gate in the gate's own run |", "a new part opened before the gate in the gate's own run, and of every new part, while a gate is open, whether it stands before it or after it |")
one("with it, and with two: `done`, the merge ready.", "with it, and with two: `done`, the merge ready; after it, a spec that drops the version: `desk.answer_left_out`, one that keeps it beside another: taken.")
f.write_text(t)
